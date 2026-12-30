'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';

interface OntologyNode {
  id: string;
  label: string;
  pos: [number, number, number];
  kind: 'root' | 'class' | 'instance' | 'trait';
  traits: string[];
}

const NODES: OntologyNode[] = [
  { id: 'dzivnieks', label: 'Dzīvnieks', pos: [0, 2.5, 0], kind: 'root', traits: ['Elpo skābekli', 'Kustas'] },
  { id: 'putns', label: 'Putns', pos: [-2.2, 0.9, 0.5], kind: 'class', traits: ['Ir spalvas', 'Dēj olas', 'Elpo skābekli'] },
  { id: 'ziditajs', label: 'Zīdītājs', pos: [2.2, 0.9, -0.4], kind: 'class', traits: ['Siltasiņu', 'Baro ar pienu', 'Elpo skābekli'] },
  { id: 'erglis', label: 'Ērglis', pos: [-3.3, -1.0, 1.5], kind: 'instance', traits: ['Lido', 'Ir spalvas', 'Dēj olas', 'Asa redze'] },
  { id: 'pingvins', label: 'Pingvīns', pos: [-1.1, -1.0, 1.6], kind: 'instance', traits: ['Peld', 'Nelido (izņēmums)', 'Ir spalvas', 'Dēj olas'] },
  { id: 'delfins', label: 'Delfīns', pos: [2.4, -1.0, 1.2], kind: 'instance', traits: ['Peld', 'Baro ar pienu', 'Elpo skābekli'] },
  { id: 'spalvas', label: 'Spalvas', pos: [-3.4, 1.1, -1.5], kind: 'trait', traits: ['Īpašība (piemīt Putniem)'] },
  { id: 'peld', label: 'Prot peldēt', pos: [0.6, -1.3, -1.7], kind: 'trait', traits: ['Prasme (Pingvīns & Delfīns)'] },
];

const EDGES: { from: string; to: string; rel: string }[] = [
  { from: 'putns', to: 'dzivnieks', rel: 'ir-veids' },
  { from: 'ziditajs', to: 'dzivnieks', rel: 'ir-veids' },
  { from: 'erglis', to: 'putns', rel: 'ir-veids' },
  { from: 'pingvins', to: 'putns', rel: 'ir-veids' },
  { from: 'delfins', to: 'ziditajs', rel: 'ir-veids' },
  { from: 'putns', to: 'spalvas', rel: 'piemīt' },
  { from: 'pingvins', to: 'peld', rel: 'prot' },
  { from: 'delfins', to: 'peld', rel: 'prot' },
];

function getRelatedIds(nodeId: string): Set<string> {
  const related = new Set<string>([nodeId]);
  // Traverse ancestors & connected traits
  let changed = true;
  while (changed) {
    changed = false;
    for (const e of EDGES) {
      if (related.has(e.from) && !related.has(e.to)) {
        related.add(e.to);
        changed = true;
      }
    }
  }
  return related;
}

export function Module3Scene() {
  const [selectedId, setSelectedId] = useState<string>('pingvins');
  const selectedRef = useRef<string>('pingvins');
  const updateVisualsRef = useRef<((id: string) => void) | null>(null);

  const selectNode = (id: string) => {
    setSelectedId(id);
    selectedRef.current = id;
    updateVisualsRef.current?.(id);
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, requestRender } = ctx;

    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    // Subtle grounded reference grid
    const grid = new THREE.GridHelper(10, 10, palette.gridMain, palette.gridSub);
    grid.position.y = -2.2;
    scene.add(grid);

    const nodeMap = new Map<string, { group: THREE.Group; coreMat: THREE.MeshStandardMaterial; ringMat: THREE.MeshStandardMaterial }>();
    const edgeMeshes: { from: string; to: string; mat: THREE.MeshStandardMaterial }[] = [];
    const hitTargets: THREE.Object3D[] = [];

    const kindColor = (kind: OntologyNode['kind'], p = palette) => {
      if (kind === 'root') return p.warm;
      if (kind === 'class') return p.primary;
      if (kind === 'instance') return p.secondary;
      return p.muted;
    };

    NODES.forEach((n) => {
      const g = new THREE.Group();
      g.position.set(n.pos[0], n.pos[1], n.pos[2]);

      const col = kindColor(n.kind);
      const coreMat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.28,
        metalness: 0.35,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.15,
      });
      const radius = n.kind === 'root' ? 0.42 : n.kind === 'class' ? 0.35 : 0.29;
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 2), coreMat);
      core.userData.nodeId = n.id;
      core.castShadow = true;
      g.add(core);
      hitTargets.push(core);

      const ringMat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.2,
        metalness: 0.78,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.11, 0.025, 12, 32), ringMat);
      ring.rotation.x = Math.PI / 2.4;
      g.add(ring);

      const lbl = createLabelSprite(n.label, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        border: col,
        fontSize: 26,
      });
      lbl.position.y = radius + 0.45;
      g.add(lbl);

      graphGroup.add(g);
      nodeMap.set(n.id, { group: g, coreMat, ringMat });
    });

    const nodePos = new Map(NODES.map((n) => [n.id, new THREE.Vector3(...n.pos)]));
    EDGES.forEach((e) => {
      const a = nodePos.get(e.from)!;
      const b = nodePos.get(e.to)!;
      const curve = new THREE.LineCurve3(a, b);
      const mat = new THREE.MeshStandardMaterial({
        color: palette.gridMain,
        roughness: 0.4,
        metalness: 0.2,
        transparent: true,
        opacity: 0.5,
      });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.032, 8, false), mat);
      graphGroup.add(tube);
      edgeMeshes.push({ from: e.from, to: e.to, mat });

      // Edge relation label at midpoint
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const relSprite = createLabelSprite(e.rel, {
        bg: palette.isDark ? 'rgba(30,39,52,0.88)' : 'rgba(239,242,238,0.92)',
        color: palette.muted,
        border: palette.border,
        fontSize: 20,
        scale: 0.007,
      });
      relSprite.position.copy(mid);
      graphGroup.add(relSprite);
    });

    const applyHighlight = (id: string) => {
      const rel = getRelatedIds(id);
      NODES.forEach((n) => {
        const entry = nodeMap.get(n.id)!;
        const active = rel.has(n.id);
        const isPrimary = n.id === id;
        entry.coreMat.emissiveIntensity = isPrimary ? 0.65 : active ? 0.35 : 0.04;
        entry.group.scale.setScalar(isPrimary ? 1.18 : active ? 1.05 : 0.88);
      });
      edgeMeshes.forEach((em) => {
        const active = rel.has(em.from) && rel.has(em.to);
        em.mat.color.set(active ? palette.primary : palette.gridMain);
        em.mat.opacity = active ? 0.95 : 0.25;
      });
      requestRender();
    };

    updateVisualsRef.current = applyHighlight;
    applyHighlight(selectedRef.current);

    return {
      update: (delta, elapsed, isPlaying) => {
        if (!isPlaying) return;
        graphGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.25;
        NODES.forEach((n, idx) => {
          const entry = nodeMap.get(n.id);
          if (entry) {
            entry.group.position.y = n.pos[1] + Math.sin(elapsed * 1.3 + idx) * 0.05;
          }
        });
      },
      onPointerClick: (raycaster) => {
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.nodeId as string;
          if (id) {
            setSelectedId(id);
            selectedRef.current = id;
            applyHighlight(id);
          }
        }
      },
      onPointerHover: (raycaster) => raycaster.intersectObjects(hitTargets, false).length > 0,
    };
  }, []);

  const selectedNode = NODES.find((n) => n.id === selectedId) ?? NODES[0];

  return (
    <Canvas3DWrapper
      description="Semantiskais tīkls, kurā jēdzienu mezgli ir hierarhiski savienoti ar to īpašībām. Izvēloties mezglu ar pogām zem modeļa, tiek izceltas tā saites un īpašības."
      title={`Mezgls: ${selectedNode.label}`}
      statusText={`Mantotās un tiešās īpašības: ${selectedNode.traits.join(' · ')}`}
      defaultCamera={[0.8, 2.2, 8.8]}
      defaultTarget={[0, 0.2, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex flex-wrap items-center gap-1">
          {NODES.filter((n) => n.kind !== 'trait').map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => selectNode(n.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedId === n.id
                  ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      }
    />
  );
}
