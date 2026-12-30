'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';

function terrainHeight(x: number, z: number): number {
  // Central high-cost mountain ridge + smaller side hills
  const peak1 = 2.1 * Math.exp(-((x - 0.1) ** 2 + (z - 0.1) ** 2) / 2.2);
  const peak2 = 1.15 * Math.exp(-((x + 2.2) ** 2 + (z - 1.8) ** 2) / 2.0);
  const peak3 = 1.1 * Math.exp(-((x - 2.4) ** 2 + (z + 1.9) ** 2) / 2.4);
  const ripple = 0.12 * Math.sin(x * 1.1) * Math.cos(z * 1.1);
  return Math.max(0.02, peak1 + peak2 + peak3 + ripple);
}

export function Module2Scene({ mode: externalMode }: { mode?: 'astar' | 'bfs' }) {
  const [override, setOverride] = useState<{
    ext: 'astar' | 'bfs' | undefined;
    val: 'astar' | 'bfs';
  } | null>(null);
  const mode: 'astar' | 'bfs' =
    override && override.ext === externalMode ? override.val : externalMode ?? 'astar';

  const modeRef = useRef<'astar' | 'bfs'>(mode);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    requestRenderRef.current?.();
  }, [mode]);

  const switchMode = (next: 'astar' | 'bfs') => {
    setOverride({ ext: externalMode, val: next });
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, requestRender } = ctx;
    requestRenderRef.current = requestRender;

    // Grounded plinth base under the terrain
    const plinthMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#171E28' : '#E3E7E2',
      roughness: 0.82,
      metalness: 0.1,
    });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 9.2), plinthMat);
    plinth.position.y = -0.2;
    plinth.receiveShadow = true;
    scene.add(plinth);

    // Sculpted vertex-colored Cost Landscape
    const seg = 56;
    const terrainGeo = new THREE.PlaneGeometry(8.8, 8.8, seg, seg);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(palette.isDark ? '#1F4B43' : '#65A695');
    const cMid = new THREE.Color(palette.isDark ? '#355A7A' : '#8CB5D9');
    const cHigh = new THREE.Color(palette.isDark ? '#B7791F' : '#D99B52');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);
      const t = THREE.MathUtils.clamp(h / 2.2, 0, 1);
      if (t < 0.5) tmp.copy(cLow).lerp(cMid, t * 2);
      else tmp.copy(cMid).lerp(cHigh, (t - 0.5) * 2);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.68,
      metalness: 0.08,
      flatShading: false,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    terrain.castShadow = true;
    scene.add(terrain);

    // Subtle contour wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: palette.isDark ? '#94A3B8' : '#1C242B',
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const wire = new THREE.Mesh(terrainGeo, wireMat);
    wire.position.y = 0.015;
    scene.add(wire);

    // Start & Goal composite beacons (3-part pedestals)
    const createBeacon = (x: number, z: number, colorHex: string, text: string) => {
      const g = new THREE.Group();
      const y = terrainHeight(x, z);
      g.position.set(x, y, z);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5, metalness: 0.6 })
      );
      base.position.y = 0.07;
      g.add(base);

      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.7, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.25, metalness: 0.7 })
      );
      mast.position.y = 0.45;
      g.add(mast);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 20, 16),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.45,
          roughness: 0.2,
        })
      );
      orb.position.y = 0.85;
      g.add(orb);

      const lbl = createLabelSprite(text, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        border: colorHex,
        fontSize: 26,
      });
      lbl.position.y = 1.38;
      g.add(lbl);

      scene.add(g);
    };

    createBeacon(-3.3, -2.6, palette.secondary, 'Sākums (S)');
    createBeacon(3.3, 2.7, palette.warm, 'Mērķis (M)');

    // A* curved valley path around the high-cost central ridge
    const astarPts: THREE.Vector3[] = [];
    const ctrl = [
      new THREE.Vector2(-3.3, -2.6),
      new THREE.Vector2(-1.4, -2.9),
      new THREE.Vector2(1.2, -2.4),
      new THREE.Vector2(2.7, -0.5),
      new THREE.Vector2(3.3, 2.7),
    ];
    const curve2d = new THREE.SplineCurve(ctrl);
    curve2d.getPoints(48).forEach((p) => {
      astarPts.push(new THREE.Vector3(p.x, terrainHeight(p.x, p.y) + 0.14, p.y));
    });
    const astarCurve = new THREE.CatmullRomCurve3(astarPts);
    const astarTube = new THREE.Mesh(
      new THREE.TubeGeometry(astarCurve, 72, 0.06, 12, false),
      new THREE.MeshStandardMaterial({
        color: palette.primary,
        emissive: palette.primary,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    scene.add(astarTube);

    // BFS expanding wave rings (visualizing uninformed flood-fill)
    const bfsGroup = new THREE.Group();
    const bfsRings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.8 + i * 1.1, 0.035, 10, 48),
        new THREE.MeshStandardMaterial({
          color: palette.secondary,
          emissive: palette.secondary,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.65,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-3.3, 0.45, -2.6);
      bfsGroup.add(ring);
      bfsRings.push(ring);
    }
    scene.add(bfsGroup);

    // Composite 4-part glowing explorer drone orb gliding along A* path
    const agent = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        emissive: palette.primary,
        emissiveIntensity: 0.65,
        roughness: 0.15,
        metalness: 0.3,
      })
    );
    agent.add(core);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.03, 12, 32),
      new THREE.MeshStandardMaterial({ color: palette.warm, roughness: 0.25, metalness: 0.8 })
    );
    halo.rotation.x = Math.PI / 2;
    agent.add(halo);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.3, metalness: 0.6 })
    );
    cap.position.y = 0.28;
    agent.add(cap);
    scene.add(agent);

    const _pt = new THREE.Vector3();
    let progress = 0;

    return {
      update: (delta, elapsed, isPlaying) => {
        const isAstar = modeRef.current === 'astar';
        astarTube.visible = isAstar;
        agent.visible = isAstar;
        bfsGroup.visible = !isAstar;

        if (isPlaying) {
          progress = (progress + delta * 0.22) % 1;
          astarCurve.getPointAt(progress, _pt);
          agent.position.copy(_pt);
          agent.position.y += 0.2 + Math.sin(elapsed * 4) * 0.04;
          halo.rotation.z = elapsed * 2.2;

          bfsRings.forEach((ring, idx) => {
            const t = ((elapsed * 0.45 + idx * 0.25) % 1);
            const s = 0.35 + t * 5.2;
            ring.scale.set(s, s, 1);
            ring.position.y = 0.35 + Math.sin(t * Math.PI) * 1.1;
            (ring.material as THREE.MeshStandardMaterial).opacity = (1 - t) * 0.7;
          });
        }
      },
      onThemeChange: (nextPalette) => {
        plinthMat.color.set(nextPalette.isDark ? '#171E28' : '#E3E7E2');
        wireMat.color.set(nextPalette.isDark ? '#94A3B8' : '#1C242B');
      },
    };
  }, []);

  return (
    <Canvas3DWrapper
      description={mode === 'astar' ? 'Reljefs ar augstu centrālo kalnu, mazākiem pauguriem un ielejām starp sākuma un mērķa punktu. A* izvēlas ceļu caur ieleju ap kalnu.' : 'Reljefs ar augstu centrālo kalnu, mazākiem pauguriem un ielejām starp sākuma un mērķa punktu. BFS izplešas viļņveidīgi visos virzienos.'}
      title={
        mode === 'astar'
          ? 'A* heiristiskais ceļš ap augsto izmaksu kalnu'
          : 'BFS neinformētais vilnis uz visām pusēm'
      }
      statusText="Augstums = šķērsošanas izmaksas · Zaļā ieleja = mazāk izmaksu, dzeltenais kalns = dārgi"
      defaultCamera={[6.8, 6.2, 7.6]}
      defaultTarget={[0, 0.4, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => switchMode('astar')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'astar'
                ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            A* ceļš pa ieleju
          </button>
          <button
            type="button"
            onClick={() => switchMode('bfs')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'bfs'
                ? 'bg-[var(--accent-secondary)] text-[var(--on-accent-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            BFS viļņa izplešanās
          </button>
        </div>
      }
    />
  );
}
