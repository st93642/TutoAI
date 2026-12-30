'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';

type NodeId = 'rain' | 'sprinkler' | 'wet' | 'slippery';

interface EvidenceState {
  rain: boolean | null;
  sprinkler: boolean | null;
  wet: boolean | null;
  slippery: boolean | null;
}

// Exact joint enumeration for Rain -> WetGrass <- Sprinkler -> SlipperySidewalk
function computeBayesianBeliefs(ev: EvidenceState): Record<NodeId, number> {
  const pRain = 0.25;
  const pSprinkGivenRain = (r: number) => (r ? 0.05 : 0.35);
  const pWetGivenRS = (r: number, s: number) => {
    if (r && s) return 0.99;
    if (r && !s) return 0.88;
    if (!r && s) return 0.85;
    return 0.03;
  };
  const pSlipGivenW = (w: number) => (w ? 0.78 : 0.05);

  let z = 0;
  const marg: Record<NodeId, number> = { rain: 0, sprinkler: 0, wet: 0, slippery: 0 };

  for (const r of [0, 1]) {
    if (ev.rain !== null && Boolean(r) !== ev.rain) continue;
    for (const s of [0, 1]) {
      if (ev.sprinkler !== null && Boolean(s) !== ev.sprinkler) continue;
      for (const w of [0, 1]) {
        if (ev.wet !== null && Boolean(w) !== ev.wet) continue;
        for (const sl of [0, 1]) {
          if (ev.slippery !== null && Boolean(sl) !== ev.slippery) continue;
          const pr = r ? pRain : 1 - pRain;
          const ps = s ? pSprinkGivenRain(r) : 1 - pSprinkGivenRain(r);
          const pw = w ? pWetGivenRS(r, s) : 1 - pWetGivenRS(r, s);
          const psl = sl ? pSlipGivenW(w) : 1 - pSlipGivenW(w);
          const joint = pr * ps * pw * psl;
          z += joint;
          if (r) marg.rain += joint;
          if (s) marg.sprinkler += joint;
          if (w) marg.wet += joint;
          if (sl) marg.slippery += joint;
        }
      }
    }
  }

  if (z === 0) return { rain: 0, sprinkler: 0, wet: 0, slippery: 0 };
  return {
    rain: marg.rain / z,
    sprinkler: marg.sprinkler / z,
    wet: marg.wet / z,
    slippery: marg.slippery / z,
  };
}

const NODE_DEFS: { id: NodeId; label: string; pos: [number, number, number] }[] = [
  { id: 'rain', label: 'Lietus', pos: [-2.4, 1.5, -0.8] },
  { id: 'sprinkler', label: 'Laistītājs', pos: [2.4, 1.5, -0.8] },
  { id: 'wet', label: 'Slapja zāle', pos: [0, 0, 0.3] },
  { id: 'slippery', label: 'Slidena ietve', pos: [0, -1.65, 1.5] },
];

const EDGES: [NodeId, NodeId][] = [
  ['rain', 'sprinkler'],
  ['rain', 'wet'],
  ['sprinkler', 'wet'],
  ['wet', 'slippery'],
];

export function Module4Scene() {
  const [evidence, setEvidence] = useState<EvidenceState>({
    rain: null,
    sprinkler: null,
    wet: true,
    slippery: null,
  });

  const beliefs = computeBayesianBeliefs(evidence);
  const beliefsRef = useRef(beliefs);
  const evidenceRef = useRef(evidence);

  const pulseRef = useRef(0);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    beliefsRef.current = beliefs;
    evidenceRef.current = evidence;
    requestRenderRef.current?.();
  }, [beliefs, evidence]);

  const toggleEvidence = (id: NodeId) => {
    setEvidence((prev) => ({
      ...prev,
      [id]: prev[id] === true ? null : true,
    }));
    pulseRef.current = 1.0;
    requestRenderRef.current?.();
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, isSoftwareGl, requestRender } = ctx;
    requestRenderRef.current = requestRender;

    const grid = new THREE.GridHelper(10, 10, palette.gridMain, palette.gridSub);
    grid.position.y = -2.65;
    scene.add(grid);

    const cylinders = new Map<
      NodeId,
      {
        liquid: THREE.Mesh;
        ringMat: THREE.MeshStandardMaterial;
        currentVal: number;
      }
    >();
    const hitTargets: THREE.Object3D[] = [];
    const nodePos = new Map(NODE_DEFS.map((n) => [n.id, new THREE.Vector3(...n.pos)]));

    NODE_DEFS.forEach((n) => {
      const g = new THREE.Group();
      g.position.set(n.pos[0], n.pos[1], n.pos[2]);

      // Base metallic cap
      const capMat = new THREE.MeshStandardMaterial({
        color: palette.isDark ? '#283342' : '#CBD4CE',
        roughness: 0.35,
        metalness: 0.65,
      });
      const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.14, 28), capMat);
      bottomCap.position.y = -0.78;
      g.add(bottomCap);

      const topRingMat = new THREE.MeshStandardMaterial({
        color: palette.primary,
        roughness: 0.25,
        metalness: 0.7,
        emissive: new THREE.Color(palette.primary),
        emissiveIntensity: 0.1,
      });
      const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 12, 32), topRingMat);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.y = 0.72;
      g.add(topRing);

      // Outer translucent glass vessel
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: palette.isDark ? '#94A3B8' : '#FFFFFF',
        roughness: 0.12,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.26 : 0.22,
        clearcoat: 1,
        depthWrite: false,
      });
      const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.44, 28), glassMat);
      vessel.renderOrder = 3;
      vessel.userData.nodeId = n.id;
      g.add(vessel);
      hitTargets.push(vessel);

      // Inner liquid column pivoted at bottom
      const liquidGeo = new THREE.CylinderGeometry(0.49, 0.49, 1.36, 24);
      liquidGeo.translate(0, 0.68, 0);
      const liquidMat = new THREE.MeshStandardMaterial({
        color: n.id === 'wet' ? palette.primary : n.id === 'slippery' ? palette.warm : palette.secondary,
        roughness: 0.22,
        metalness: 0.18,
        emissive: new THREE.Color(palette.primary),
        emissiveIntensity: 0.18,
      });
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.y = -0.7;
      g.add(liquid);

      const label = createLabelSprite(n.label, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        border: palette.primary,
        fontSize: 25,
      });
      label.position.y = 1.15;
      g.add(label);

      scene.add(g);
      cylinders.set(n.id, { liquid, ringMat: topRingMat, currentVal: beliefsRef.current[n.id] });
    });

    // Edge tubes + animated belief pulse orbs
    const edgeCurves: THREE.LineCurve3[] = [];
    const pulseOrbs: THREE.Mesh[] = [];
    EDGES.forEach(([aId, bId]) => {
      const a = nodePos.get(aId)!;
      const b = nodePos.get(bId)!;
      const curve = new THREE.LineCurve3(a, b);
      edgeCurves.push(curve);

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 8, 0.035, 8, false),
        new THREE.MeshStandardMaterial({
          color: palette.gridMain,
          roughness: 0.45,
          metalness: 0.3,
        })
      );
      scene.add(tube);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 12),
        new THREE.MeshStandardMaterial({
          color: palette.warm,
          emissive: palette.warm,
          emissiveIntensity: 0.8,
        })
      );
      scene.add(orb);
      pulseOrbs.push(orb);
    });

    const _v = new THREE.Vector3();

    return {
      update: (delta, elapsed, isPlaying) => {
        NODE_DEFS.forEach((n) => {
          const item = cylinders.get(n.id)!;
          const target = Math.max(0.03, beliefsRef.current[n.id]);
          item.currentVal = isPlaying ? THREE.MathUtils.damp(item.currentVal, target, 6, Math.max(delta, 0.016)) : target;
          item.liquid.scale.y = item.currentVal;
          const observed = evidenceRef.current[n.id] === true;
          item.ringMat.emissiveIntensity = observed ? 0.85 : 0.1;
          item.ringMat.color.set(observed ? palette.warm : palette.primary);
        });

        if (isPlaying) {
          edgeCurves.forEach((curve, idx) => {
            const t = (elapsed * 0.55 + idx * 0.25) % 1;
            curve.getPointAt(t, _v);
            pulseOrbs[idx].position.copy(_v);
            pulseOrbs[idx].scale.setScalar(0.8 + pulseRef.current * 0.6);
          });
          pulseRef.current = Math.max(0, pulseRef.current - delta * 1.2);
        }
      },
      onPointerClick: (raycaster) => {
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.nodeId as NodeId;
          if (id) toggleEvidence(id);
        }
      },
      onPointerHover: (raycaster) => raycaster.intersectObjects(hitTargets, false).length > 0,
    };
  }, []);

  return (
    <Canvas3DWrapper
      description="Četri caurspīdīgi cilindri, kuru šķidruma līmenis rāda lietus, laistītāja, slapjas zāles un slidenas ietves ticamību. Lietus un laistītājs ietekmē slapju zāli, bet slapja zāle ietekmē slidenu ietvi. Novērojumus var mainīt ar pogām zem modeļa."
      title="Beijesa tīkls: klikšķiniet uz cilindra, lai fiksētu novērojumu"
      statusText={`Lietus ${Math.round(beliefs.rain * 100)}% · Laistītājs ${Math.round(
        beliefs.sprinkler * 100
      )}% · Slapja zāle ${Math.round(beliefs.wet * 100)}% · Slidena ietve ${Math.round(
        beliefs.slippery * 100
      )}%`}
      defaultCamera={[0, 2.2, 8.2]}
      defaultTarget={[0, 0.1, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex flex-wrap items-center gap-1">
          {NODE_DEFS.map((n) => {
            const active = evidence[n.id] === true;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => toggleEvidence(n.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-[var(--accent-warm)] text-[var(--on-accent-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {n.label}: {Math.round(beliefs[n.id] * 100)}%
              </button>
            );
          })}
        </div>
      }
    />
  );
}
