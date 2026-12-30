'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';

const DIGIT_GRIDS: Record<'3' | '7' | '0', number[][]> = {
  '3': [
    [1, 1, 1, 1, 0],
    [0, 0, 0, 1, 0],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 1, 0],
    [1, 1, 1, 1, 0],
  ],
  '7': [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
  ],
  '0': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
};

const PREDICTIONS: Record<'3' | '7' | '0', [number, number, number]> = {
  '0': [0.94, 0.04, 0.02],
  '3': [0.05, 0.91, 0.04],
  '7': [0.03, 0.06, 0.91],
};

export function Module7Scene() {
  const [digit, setDigit] = useState<'3' | '7' | '0'>('3');
  const digitRef = useRef<'3' | '7' | '0'>('3');
  const updateDigitRef = useRef<((d: '3' | '7' | '0') => void) | null>(null);

  const selectDigit = (d: '3' | '7' | '0') => {
    setDigit(d);
    digitRef.current = d;
    updateDigitRef.current?.(d);
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, requestRender } = ctx;

    // Ground architectural platform
    const floorMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#171E28' : '#E3E7E2',
      roughness: 0.78,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.2, 4.4), floorMat);
    floor.position.set(0, -1.75, 0);
    floor.receiveShadow = true;
    scene.add(floor);

    // Layer 1: Input 5x5 pixel grid at x = -4.2
    const inputCells: THREE.Mesh[][] = [];
    const cellGeo = new THREE.BoxGeometry(0.14, 0.34, 0.34);
    for (let r = 0; r < 5; r++) {
      const row: THREE.Mesh[] = [];
      for (let c = 0; c < 5; c++) {
        const mat = new THREE.MeshStandardMaterial({
          color: palette.subtle,
          roughness: 0.35,
          metalness: 0.2,
          emissive: new THREE.Color(palette.primary),
          emissiveIntensity: 0,
        });
        const m = new THREE.Mesh(cellGeo, mat);
        m.position.set(-4.2, (2 - r) * 0.42, (c - 2) * 0.42);
        scene.add(m);
        row.push(m);
      }
      inputCells.push(row);
    }

    // Layer 2: Convolutional feature maps (3 parallel translucent plates) at x = -1.8
    const convPlates: THREE.Mesh[] = [];
    [-0.95, 0, 0.95].forEach((zOff, idx) => {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.55, 0.78),
        new THREE.MeshPhysicalMaterial({
          color: idx === 1 ? palette.secondary : palette.primary,
          roughness: 0.2,
          metalness: 0.25,
          transparent: true,
          opacity: 0.72,
          emissive: new THREE.Color(palette.secondary),
          emissiveIntensity: 0.15,
        })
      );
      plate.position.set(-1.8, 0, zOff);
      scene.add(plate);
      convPlates.push(plate);
    });

    // Layer 3: Pooling layer at x = 0.2
    const poolNodes: THREE.Mesh[] = [];
    [-0.7, 0.7].forEach((zOff) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.0, 0.65),
        new THREE.MeshStandardMaterial({
          color: palette.warm,
          roughness: 0.28,
          metalness: 0.45,
          emissive: new THREE.Color(palette.warm),
          emissiveIntensity: 0.12,
        })
      );
      m.position.set(0.2, 0, zOff);
      scene.add(m);
      poolNodes.push(m);
    });

    // Layer 4: Dense hidden neurons (5 spheres) at x = 2.1
    const denseNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 18, 16),
        new THREE.MeshStandardMaterial({
          color: palette.primary,
          roughness: 0.25,
          metalness: 0.55,
          emissive: new THREE.Color(palette.primary),
          emissiveIntensity: 0.2,
        })
      );
      m.position.set(2.1, (2 - i) * 0.55, 0);
      scene.add(m);
      denseNodes.push(m);
    }

    // Layer 5: Output prediction bars for '0', '3', '7' at x = 4.1
    const barGeo = new THREE.BoxGeometry(0.45, 1, 0.45);
    barGeo.translate(0, 0.5, 0);
    const outLabels = ['0', '3', '7'];
    const outBars: THREE.Mesh[] = [];
    outLabels.forEach((lbl, idx) => {
      const z = (idx - 1) * 1.1;
      const bar = new THREE.Mesh(
        barGeo,
        new THREE.MeshStandardMaterial({
          color: palette.secondary,
          roughness: 0.25,
          metalness: 0.3,
          emissive: new THREE.Color(palette.secondary),
          emissiveIntensity: 0.2,
        })
      );
      bar.position.set(4.1, -1.6, z);
      scene.add(bar);
      outBars.push(bar);

      const sp = createLabelSprite(`Cipars ${lbl}`, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        fontSize: 22,
      });
      sp.position.set(4.1, -1.35, z);
      scene.add(sp);
    });

    // Stage captions above layers
    [
      { x: -4.2, t: 'Ieeja 5×5' },
      { x: -1.8, t: 'Konvolūcija' },
      { x: 0.2, t: 'Apvienošana' },
      { x: 2.1, t: 'Blīvais slānis' },
      { x: 4.1, t: 'Prognoze' },
    ].forEach((s) => {
      const sp = createLabelSprite(s.t, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        fontSize: 22,
      });
      sp.position.set(s.x, 1.9, 0);
      scene.add(sp);
    });

    // Flowing light signal pulses moving from x=-4.2 to x=4.1
    const pulses: THREE.Mesh[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.09, 12, 10);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: palette.warm,
      emissiveIntensity: 0.9,
    });
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Mesh(pulseGeo, pulseMat);
      p.position.set(-4 + (i / 12) * 8, ((i % 3) - 1) * 0.55, ((i % 2) - 0.5) * 0.8);
      scene.add(p);
      pulses.push(p);
    }

    const barHeights = [0.2, 2.2, 0.2];

    const applyDigit = (d: '3' | '7' | '0') => {
      const grid = DIGIT_GRIDS[d];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const on = grid[r][c] === 1;
          const mat = inputCells[r][c].material as THREE.MeshStandardMaterial;
          mat.color.set(on ? palette.primary : palette.subtle);
          mat.emissiveIntensity = on ? 0.55 : 0;
        }
      }
      requestRender();
    };

    updateDigitRef.current = applyDigit;
    applyDigit(digitRef.current);

    return {
      update: (delta, elapsed, isPlaying) => {
        const preds = PREDICTIONS[digitRef.current];
        const dt = Math.max(delta, 0.016);
        preds.forEach((prob, idx) => {
          const targetH = 0.25 + prob * 2.4;
          barHeights[idx] = isPlaying ? THREE.MathUtils.damp(barHeights[idx], targetH, 6, dt) : targetH;
          outBars[idx].scale.y = barHeights[idx];
          const mat = outBars[idx].material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = prob > 0.5 ? 0.55 : 0.06;
        });

        if (isPlaying) {
          pulses.forEach((p, i) => {
            const t = ((elapsed * 0.48 + i / pulses.length) % 1);
            p.position.x = -4.1 + t * 8.2;
            p.position.y = Math.sin(t * Math.PI * 2 + i) * 0.55;
            p.position.z = Math.cos(t * Math.PI * 1.5 + i) * 0.65;
          });
          convPlates.forEach((pl, i) => {
            pl.position.y = Math.sin(elapsed * 1.4 + i) * 0.06;
          });
          denseNodes.forEach((dn, i) => {
            const mat = dn.material as THREE.MeshStandardMaterial;
            mat.emissiveIntensity = 0.18 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * 3.5 - i * 0.7));
          });
        }
      },
      onThemeChange: (nextPalette) => {
        floorMat.color.set(nextPalette.isDark ? '#171E28' : '#E3E7E2');
      },
    };
  }, []);

  return (
    <Canvas3DWrapper
      description="Pieci secīgi neironu tīkla slāņi: ieejas pikseļu režģis, konvolūcija, apvienošana, blīvais slānis un prognoze. Gaismas signāli pāriet no viena slāņa uz nākamo līdz prognozētajam ciparam."
      title={`3D Dziļā tīkla plūsma · Atpazīts cipars: ${digit}`}
      statusText="Izvēlieties ieejas ciparu apakšējā joslā, lai redzētu aktivāciju kaskādi līdz prognozei"
      defaultCamera={[0.6, 3.2, 9.6]}
      defaultTarget={[0, 0, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex items-center gap-1">
          {(['3', '7', '0'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => selectDigit(d)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                digit === d
                  ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              Ieeja: {d}
            </button>
          ))}
        </div>
      }
    />
  );
}
