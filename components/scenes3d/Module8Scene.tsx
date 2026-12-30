'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';

interface WordPoint {
  word: string;
  cluster: 'royalty' | 'animals' | 'cities' | 'food' | 'tech';
  pos: [number, number, number];
}

const WORDS: WordPoint[] = [
  // Royalty & Gender (aligned for Karalis - Vīrietis + Sieviete ≈ Karaliene)
  { word: 'Karalis', cluster: 'royalty', pos: [1.6, 2.1, 0.5] },
  { word: 'Karaliene', cluster: 'royalty', pos: [1.6, 2.1, -1.7] },
  { word: 'Vīrietis', cluster: 'royalty', pos: [0.0, 0.7, 0.5] },
  { word: 'Sieviete', cluster: 'royalty', pos: [0.0, 0.7, -1.7] },
  { word: 'Princis', cluster: 'royalty', pos: [2.2, 1.4, 0.9] },
  { word: 'Princese', cluster: 'royalty', pos: [2.2, 1.4, -1.3] },
  // Animals
  { word: 'Kaķis', cluster: 'animals', pos: [-2.6, 1.2, 1.5] },
  { word: 'Suns', cluster: 'animals', pos: [-2.2, 0.8, 1.9] },
  { word: 'Vilks', cluster: 'animals', pos: [-3.1, 0.5, 1.1] },
  { word: 'Putns', cluster: 'animals', pos: [-2.4, 1.8, 0.8] },
  { word: 'Lācis', cluster: 'animals', pos: [-3.2, 1.0, 2.0] },
  // Cities
  { word: 'Rīga', cluster: 'cities', pos: [-2.3, -1.1, -1.8] },
  { word: 'Tallina', cluster: 'cities', pos: [-1.8, -1.4, -2.3] },
  { word: 'Viļņa', cluster: 'cities', pos: [-2.7, -1.5, -1.3] },
  { word: 'Liepāja', cluster: 'cities', pos: [-1.6, -0.8, -1.6] },
  { word: 'Berlīne', cluster: 'cities', pos: [-2.9, -0.9, -2.4] },
  // Food
  { word: 'Ābols', cluster: 'food', pos: [2.5, -1.2, 1.8] },
  { word: 'Maize', cluster: 'food', pos: [1.9, -1.5, 2.2] },
  { word: 'Kafija', cluster: 'food', pos: [2.8, -0.8, 2.4] },
  { word: 'Tēja', cluster: 'food', pos: [2.3, -0.6, 2.6] },
  { word: 'Siers', cluster: 'food', pos: [1.7, -1.1, 1.5] },
  // Tech
  { word: 'Dators', cluster: 'tech', pos: [2.6, -0.9, -1.9] },
  { word: 'Algoritms', cluster: 'tech', pos: [2.1, -1.4, -2.4] },
  { word: 'Neirons', cluster: 'tech', pos: [3.1, -1.2, -1.5] },
  { word: 'Robots', cluster: 'tech', pos: [2.9, -0.4, -2.2] },
  { word: 'Dati', cluster: 'tech', pos: [1.8, -0.7, -2.1] },
];

const CLUSTER_COLORS: Record<WordPoint['cluster'], string> = {
  royalty: '#B7791F',
  animals: '#2F7D6D',
  cities: '#2B6CB0',
  food: '#C53030',
  tech: '#6366F1',
};

export function Module8Scene() {
  const [showVectorMath, setShowVectorMath] = useState(true);
  const showRef = useRef(true);
  const focusAnalogyRef = useRef<(() => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  const toggleMath = () => {
    const next = !showVectorMath;
    setShowVectorMath(next);
    showRef.current = next;
    if (next) focusAnalogyRef.current?.();
    requestRenderRef.current?.();
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, setCameraGoal, requestRender } = ctx;
    requestRenderRef.current = requestRender;

    const spaceGroup = new THREE.Group();
    scene.add(spaceGroup);

    // Subtle 3D coordinate axes
    const axisMat = new THREE.LineBasicMaterial({ color: palette.gridMain, transparent: true, opacity: 0.45 });
    const mkAxis = (a: THREE.Vector3, b: THREE.Vector3) => {
      const g = new THREE.BufferGeometry().setFromPoints([a, b]);
      return new THREE.Line(g, axisMat);
    };
    spaceGroup.add(mkAxis(new THREE.Vector3(-4, 0, 0), new THREE.Vector3(4, 0, 0)));
    spaceGroup.add(mkAxis(new THREE.Vector3(0, -3, 0), new THREE.Vector3(0, 3, 0)));
    spaceGroup.add(mkAxis(new THREE.Vector3(0, 0, -3.5), new THREE.Vector3(0, 0, 3.5)));

    const grid = new THREE.GridHelper(8.5, 10, palette.gridMain, palette.gridSub);
    grid.position.y = -2.3;
    scene.add(grid);

    // Word points + labels
    const sphereGeo = new THREE.SphereGeometry(0.14, 16, 14);
    WORDS.forEach((w) => {
      const col = CLUSTER_COLORS[w.cluster];
      const isFormulaWord = ['Karalis', 'Karaliene', 'Vīrietis', 'Sieviete'].includes(w.word);
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.25,
          metalness: 0.45,
          emissive: new THREE.Color(col),
          emissiveIntensity: isFormulaWord ? 0.5 : 0.15,
        })
      );
      mesh.position.set(w.pos[0], w.pos[1], w.pos[2]);
      if (isFormulaWord) mesh.scale.setScalar(1.35);
      spaceGroup.add(mesh);

      const sp = createLabelSprite(w.word, {
        bg: palette.isDark ? 'rgba(23,30,40,0.9)' : 'rgba(255,255,255,0.92)',
        color: palette.text,
        border: col,
        fontSize: isFormulaWord ? 24 : 19,
        scale: isFormulaWord ? 0.0085 : 0.007,
      });
      sp.position.set(w.pos[0], w.pos[1] + 0.34, w.pos[2]);
      spaceGroup.add(sp);
    });

    // Vector arithmetic arrows: Karalis -> Vīrietis (subtract), Vīrietis -> Sieviete (shift), Karalis -> Karaliene (parallel!)
    const mathGroup = new THREE.Group();
    const pKaralis = new THREE.Vector3(1.6, 2.1, 0.5);
    const pKaraliene = new THREE.Vector3(1.6, 2.1, -1.7);
    const pVirietis = new THREE.Vector3(0.0, 0.7, 0.5);
    const pSieviete = new THREE.Vector3(0.0, 0.7, -1.7);

    const addArrow = (from: THREE.Vector3, to: THREE.Vector3, color: string) => {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const arrow = new THREE.ArrowHelper(dir.normalize(), from, len - 0.18, color, 0.32, 0.18);
      mathGroup.add(arrow);
    };

    addArrow(pVirietis, pSieviete, palette.primary);
    addArrow(pKaralis, pKaraliene, palette.warm);
    addArrow(pVirietis, pKaralis, palette.secondary);
    addArrow(pSieviete, pKaraliene, palette.secondary);

    const pulseOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 14, 12),
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        emissive: palette.warm,
        emissiveIntensity: 0.9,
      })
    );
    mathGroup.add(pulseOrb);

    spaceGroup.add(mathGroup);

    focusAnalogyRef.current = () => {
      setCameraGoal([5.2, 3.2, 3.6], [0.8, 1.2, -0.6]);
    };

    return {
      update: (delta, elapsed, isPlaying) => {
        mathGroup.visible = showRef.current;
        if (!isPlaying) return;
        spaceGroup.rotation.y += delta * 0.12;
        if (showRef.current) {
          const t = (elapsed * 0.55) % 1;
          pulseOrb.position.lerpVectors(pKaralis, pKaraliene, t);
        }
      },
    };
  }, []);

  return (
    <Canvas3DWrapper
      description="Aptuveni 36 vārdi telpā sadalīti piecās nozīmes grupās: karaliskie vārdi, dzīvnieki, pilsētas, ēdiens un tehnoloģijas. Bultiņas parāda vektoru aprēķinu no vārdiem «Karalis», «Vīrietis» un «Sieviete» līdz vārdam «Karaliene»."
      title="3D Word2Vec semantiskā telpa (5 jēdzienu klasteri)"
      statusText="Vektoru aritmētika: Karalis − Vīrietis + Sieviete ≈ Karaliene (paralēli vektori telpā)"
      defaultCamera={[5.6, 3.1, 6.2]}
      defaultTarget={[0.2, 0.3, -0.2]}
      buildScene={buildScene}
      dockControls={
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMath}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              showVectorMath
                ? 'bg-[var(--accent-warm)] text-[var(--on-accent-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {showVectorMath ? 'Paslēpt vektoru formulu' : 'Rādīt: Karalis − Vīrietis + Sieviete'}
          </button>
        </div>
      }
    />
  );
}
