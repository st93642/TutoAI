'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
} from '@/components/common/Canvas3DWrapper';

function lossSurface(x: number, z: number): number {
  return 0.19 * (x * x + 0.85 * z * z) + 0.28 * Math.sin(x * 1.1) * Math.cos(z * 0.9) + 0.35;
}

function lossGrad(x: number, z: number): [number, number] {
  const dx = 0.38 * x + 0.28 * 1.1 * Math.cos(x * 1.1) * Math.cos(z * 0.9);
  const dz = 0.323 * z - 0.28 * 0.9 * Math.sin(x * 1.1) * Math.sin(z * 0.9);
  return [dx, dz];
}

export function Module6Scene() {
  const [lr, setLr] = useState(0.22);
  const lrRef = useRef(0.22);
  const resetBallRef = useRef<(() => void) | null>(null);

  const updateLr = (val: number) => {
    setLr(val);
    lrRef.current = val;
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, requestRender } = ctx;

    // Grounded plinth
    const baseMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#171E28' : '#E3E7E2',
      roughness: 0.8,
      metalness: 0.1,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 7.2), baseMat);
    base.position.y = -0.15;
    scene.add(base);

    // Sculpted 3D Loss Valley
    const geo = new THREE.PlaneGeometry(6.6, 6.6, 44, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cMin = new THREE.Color('#2F7D6D');
    const cMid = new THREE.Color('#2B6CB0');
    const cMax = new THREE.Color('#C53030');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = lossSurface(x, z);
      pos.setY(i, y);
      const u = THREE.MathUtils.clamp((y - 0.1) / 3.8, 0, 1);
      if (u < 0.45) tmp.copy(cMin).lerp(cMid, u / 0.45);
      else tmp.copy(cMid).lerp(cMax, (u - 0.45) / 0.55);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const valley = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.55,
        metalness: 0.12,
        side: THREE.DoubleSide,
      })
    );
    valley.receiveShadow = true;
    scene.add(valley);

    const wire = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: palette.isDark ? '#E6ECF2' : '#1C242B',
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      })
    );
    wire.position.y = 0.015;
    scene.add(wire);

    // Minimum target beacon at valley bottom
    const targetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.03, 12, 32),
      new THREE.MeshStandardMaterial({
        color: '#5EEAD4',
        emissive: '#2F7D6D',
        emissiveIntensity: 0.6,
      })
    );
    targetRing.rotation.x = Math.PI / 2;
    targetRing.position.set(0, lossSurface(0, 0) + 0.05, 0);
    scene.add(targetRing);

    // Rolling Gradient Descent composite sphere
    const ballGroup = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        emissive: palette.warm,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.45,
      })
    );
    ballGroup.add(sphere);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.025, 10, 28),
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.25, metalness: 0.8 })
    );
    ballGroup.add(band);
    scene.add(ballGroup);

    // Dynamic trail line
    const maxTrail = 60;
    const trailPositions = new Float32Array(maxTrail * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: palette.warm })
    );
    scene.add(trailLine);

    const state = {
      x: -2.6,
      z: -2.1,
      stepTimer: 0,
      trailCount: 0,
    };

    const pushTrail = (x: number, y: number, z: number) => {
      if (state.trailCount < maxTrail) {
        const idx = state.trailCount * 3;
        trailPositions[idx] = x;
        trailPositions[idx + 1] = y + 0.12;
        trailPositions[idx + 2] = z;
        state.trailCount++;
      } else {
        trailPositions.copyWithin(0, 3);
        const idx = (maxTrail - 1) * 3;
        trailPositions[idx] = x;
        trailPositions[idx + 1] = y + 0.12;
        trailPositions[idx + 2] = z;
      }
      trailGeo.setDrawRange(0, state.trailCount);
      trailGeo.attributes.position.needsUpdate = true;
    };

    const resetBall = () => {
      state.x = -2.6;
      state.z = -2.1;
      state.trailCount = 0;
      const y = lossSurface(state.x, state.z);
      ballGroup.position.set(state.x, y + 0.22, state.z);
      pushTrail(state.x, y, state.z);
      requestRender();
    };

    resetBallRef.current = resetBall;
    resetBall();

    return {
      update: (delta, elapsed, isPlaying) => {
        if (!isPlaying) return;
        band.rotation.x = elapsed * 2;
        band.rotation.y = elapsed * 1.4;

        state.stepTimer += delta;
        if (state.stepTimer >= 0.16) {
          state.stepTimer = 0;
          const [gx, gz] = lossGrad(state.x, state.z);
          const rate = lrRef.current * 1.9;
          state.x = THREE.MathUtils.clamp(state.x - rate * gx, -3.1, 3.1);
          state.z = THREE.MathUtils.clamp(state.z - rate * gz, -3.1, 3.1);
          const y = lossSurface(state.x, state.z);
          pushTrail(state.x, y, state.z);
        }

        const ty = lossSurface(state.x, state.z) + 0.22;
        const k = 1 - Math.exp(-10 * Math.max(delta, 0.016));
        ballGroup.position.x = THREE.MathUtils.lerp(ballGroup.position.x, state.x, k);
        ballGroup.position.y = THREE.MathUtils.lerp(ballGroup.position.y, ty, k);
        ballGroup.position.z = THREE.MathUtils.lerp(ballGroup.position.z, state.z, k);
      },
      onThemeChange: (nextPalette) => {
        baseMat.color.set(nextPalette.isDark ? '#171E28' : '#E3E7E2');
      },
    };
  }, []);

  const lrLabel =
    lr < 0.12
      ? 'Lēna rāpošana'
      : lr <= 0.48
      ? 'Gluda saplūšana minimumā'
      : 'Pārāk liels solis (pāršaušana!)';

  return (
    <Canvas3DWrapper
      description="Kļūdas virsma ielejas formā, pa kuru bumbiņa ripo uz zemāko punktu, atstājot pēdas. Tās kustība ir atkarīga no izvēlētā mācīšanās ātruma."
      title="3D Gradienta nolaišanās kļūdas ielejā"
      statusText={`Mācīšanās ātrums η = ${lr.toFixed(2)} · ${lrLabel}`}
      defaultCamera={[6.2, 5.4, 6.6]}
      defaultTarget={[0, 1.0, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <span className="whitespace-nowrap">Ātrums η:</span>
            <input
              type="range"
              min={0.04}
              max={0.95}
              step={0.02}
              value={lr}
              onChange={(e) => updateLr(Number(e.target.value))}
              className="w-28"
            />
            <span className="w-9 font-mono text-[var(--accent-primary)] tabular-nums">
              {lr.toFixed(2)}
            </span>
          </label>
          <button
            type="button"
            onClick={() => resetBallRef.current?.()}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-medium text-[var(--on-accent-primary)] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ripināt no jauna</span>
          </button>
        </div>
      }
    />
  );
}
