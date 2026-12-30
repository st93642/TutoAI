'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
  createRadialShadowTexture,
} from '@/components/common/Canvas3DWrapper';

interface LayerInfo {
  id: number;
  name: string;
  en: string;
  radius: number;
  colorLight: string;
  colorDark: string;
  examples: string;
  camDist: number;
}

const LAYERS: LayerInfo[] = [
  {
    id: 0,
    name: 'Mākslīgais intelekts',
    en: 'Artificial Intelligence',
    radius: 2.8,
    colorLight: '#2B6CB0',
    colorDark: '#63B3ED',
    examples: 'Ekspertsistēmas, loģika, meklēšanas algoritmi, šaha programmas',
    camDist: 8.6,
  },
  {
    id: 1,
    name: 'Mašīnmācīšanās',
    en: 'Machine Learning',
    radius: 2.05,
    colorLight: '#2F7D6D',
    colorDark: '#5EEAD4',
    examples: 'Regresija, lēmumu koki, k-NN, surogātpasta filtri, klasterizācija',
    camDist: 6.4,
  },
  {
    id: 2,
    name: 'Dziļā mācīšanās',
    en: 'Deep Learning',
    radius: 1.32,
    colorLight: '#B7791F',
    colorDark: '#F6AD55',
    examples: 'Daudzslāņu neironu tīkli (MLP), CNN attēliem, RNN/LSTM secībām',
    camDist: 4.5,
  },
  {
    id: 3,
    name: 'Dziļo tīklu GenAI piemērs',
    en: 'Deep generative model example',
    radius: 0.68,
    colorLight: '#C53030',
    colorDark: '#FC8181',
    examples: 'Lielie valodas modeļi (LLM), tekstu, koda un attēlu ģenerēšana',
    camDist: 3.1,
  },
];

export function Module1Scene() {
  const [selectedLayer, setSelectedLayer] = useState<number>(0);
  const selectedRef = useRef<number>(0);
  const focusFnRef = useRef<((idx: number) => void) | null>(null);

  const selectLayer = (idx: number) => {
    setSelectedLayer(idx);
    selectedRef.current = idx;
    focusFnRef.current?.(idx);
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, isSoftwareGl, setCameraGoal } = ctx;

    // Ground contact shadow + architectural concentric pedestal (composite multi-part base)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -3.15, 0);

    const shadowTex = createRadialShadowTexture(palette.isDark);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    pedestalGroup.add(shadowPlane);

    const baseMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#252941' : '#e4e6f0',
      roughness: 0.72,
      metalness: 0.15,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#b4a7ff' : '#5a43d9',
      roughness: 0.25,
      metalness: 0.75,
    });

    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.35, 0.22, 48), baseMat);
    baseDisc.position.y = 0.11;
    baseDisc.receiveShadow = true;
    pedestalGroup.add(baseDisc);

    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.045, 16, 64), trimMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.22;
    pedestalGroup.add(rimRing);

    const innerColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.4, 32), baseMat);
    innerColumn.position.y = 0.35;
    pedestalGroup.add(innerColumn);

    scene.add(pedestalGroup);

    // Concentric spheres + orbital brass/steel rings + example satellites
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, 0.25, 0);
    scene.add(rootGroup);

    const shellMeshes: THREE.Mesh[] = [];
    const ringMeshes: THREE.Mesh[] = [];
    const orbitGroups: THREE.Group[] = [];
    const labelSprites: THREE.Sprite[] = [];
    const hitMeshes: THREE.Object3D[] = [];

    LAYERS.forEach((layer, idx) => {
      const hex = palette.isDark ? layer.colorDark : layer.colorLight;
      const isCore = idx === 3;

      const mat = isCore
        ? new THREE.MeshPhysicalMaterial({
            color: hex,
            roughness: 0.18,
            metalness: 0.35,
            clearcoat: 0.9,
            emissive: new THREE.Color(hex),
            emissiveIntensity: 0.22,
          })
        : new THREE.MeshPhysicalMaterial({
            color: hex,
            roughness: 0.14,
            metalness: 0.08,
            transparent: true,
            opacity: idx === 0 ? 0.16 : idx === 1 ? 0.22 : 0.32,
            transmission: isSoftwareGl ? 0 : 0.22,
            clearcoat: 0.85,
            depthWrite: false,
          });

      const sphere = new THREE.Mesh(new THREE.SphereGeometry(layer.radius, 40, 32), mat);
      sphere.renderOrder = 4 - idx;
      sphere.userData.layerId = idx;
      rootGroup.add(sphere);
      shellMeshes.push(sphere);
      hitMeshes.push(sphere);

      // Equator precision ring for each shell
      const ringMat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.28,
        metalness: 0.65,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(layer.radius + 0.03, 0.022, 12, 64), ringMat);
      ring.rotation.x = Math.PI / 2 + idx * 0.22;
      ring.rotation.y = idx * 0.45;
      rootGroup.add(ring);
      ringMeshes.push(ring);

      // Orbiting example satellites inside each shell
      const orbit = new THREE.Group();
      const satCount = 4;
      const satGeo = new THREE.OctahedronGeometry(0.11 - idx * 0.015, 0);
      const satMat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.3,
        metalness: 0.55,
      });
      for (let s = 0; s < satCount; s++) {
        const angle = (s / satCount) * Math.PI * 2 + idx;
        const rOrbit = Math.max(0.42, layer.radius - 0.32);
        const sat = new THREE.Mesh(satGeo, satMat);
        sat.position.set(
          Math.cos(angle) * rOrbit,
          Math.sin(angle * 2) * 0.32,
          Math.sin(angle) * rOrbit
        );
        orbit.add(sat);
      }
      rootGroup.add(orbit);
      orbitGroups.push(orbit);

      const label = createLabelSprite(layer.name, {
        bg: palette.isDark ? 'rgba(25, 28, 48, 0.94)' : 'rgba(255, 255, 255, 0.95)',
        color: palette.text,
        border: hex,
        fontSize: 24,
        scale: 0.008,
      });
      const labelOffsets: [number, number, number][] = [
        [-2.05, 2.35, 0.45],
        [2.1, 1.55, 0.35],
        [-1.65, 0.45, 0.8],
        [1.55, -0.55, 0.75],
      ];
      const [lx, ly, lz] = labelOffsets[idx];
      label.position.set(lx, ly, lz);
      rootGroup.add(label);
      labelSprites.push(label);
    });

    const applyHighlight = (idx: number) => {
      LAYERS.forEach((layer, i) => {
        const mat = shellMeshes[i].material as THREE.MeshPhysicalMaterial;
        const ringMat = ringMeshes[i].material as THREE.MeshStandardMaterial;
        if (i === 3) {
          mat.emissiveIntensity = idx === 3 ? 0.55 : 0.18;
        } else {
          const baseOp = i === 0 ? 0.14 : i === 1 ? 0.2 : 0.3;
          mat.opacity = idx === i ? baseOp + 0.18 : i < idx ? 0.07 : baseOp;
        }
        ringMat.emissive = new THREE.Color(palette.isDark ? layer.colorDark : layer.colorLight);
        ringMat.emissiveIntensity = idx === i ? 0.5 : 0.05;
      });
    };

    focusFnRef.current = (idx: number) => {
      applyHighlight(idx);
      const l = LAYERS[idx];
      setCameraGoal([l.camDist * 0.72, l.camDist * 0.45, l.camDist * 0.85], [0, 0.25, 0]);
    };

    applyHighlight(selectedRef.current);

    return {
      update: (delta, elapsed, isPlaying) => {
        if (!isPlaying) return;
        orbitGroups.forEach((grp, idx) => {
          grp.rotation.y += delta * (0.28 + idx * 0.16) * (idx % 2 === 0 ? 1 : -1);
        });
        ringMeshes.forEach((ring, idx) => {
          ring.rotation.z += delta * (0.12 + idx * 0.06);
        });
        rootGroup.position.y = 0.25 + Math.sin(elapsed * 0.9) * 0.06;
      },
      onThemeChange: (nextPalette) => {
        baseMat.color.set(nextPalette.isDark ? '#252941' : '#e4e6f0');
        trimMat.color.set(nextPalette.isDark ? '#b4a7ff' : '#5a43d9');
        LAYERS.forEach((layer, idx) => {
          const hex = nextPalette.isDark ? layer.colorDark : layer.colorLight;
          (shellMeshes[idx].material as THREE.MeshPhysicalMaterial).color.set(hex);
          (ringMeshes[idx].material as THREE.MeshStandardMaterial).color.set(hex);
        });
        applyHighlight(selectedRef.current);
      },
      onPointerClick: (raycaster) => {
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          // Pick innermost intersected sphere if clicking near center
          const innermost = hits[hits.length - 1];
          const layerId = innermost.object.userData.layerId as number;
          if (typeof layerId === 'number') {
            setSelectedLayer(layerId);
            selectedRef.current = layerId;
            focusFnRef.current?.(layerId);
          }
        }
      },
      onPointerHover: (raycaster) => raycaster.intersectObjects(hitMeshes, false).length > 0,
    };
  }, []);

  const current = LAYERS[selectedLayer];

  return (
    <div className="space-y-3">
      <Canvas3DWrapper
        description="Četras caurspīdīgas, cita citā ievietotas sfēras attēlo mākslīgo intelektu, mašīnmācīšanos, dziļo mācīšanos un ģeneratīvo mākslīgo intelektu. Slāni var izvēlēties ar pogām zem modeļa."
        title={`Slānis: ${current.name} (${current.en})`}
        statusText={`Piemēri: ${current.examples}`}
        defaultCamera={[6.2, 3.8, 7.2]}
        defaultTarget={[0, 0.2, 0]}
        buildScene={buildScene}
        dockControls={
          <div className="flex flex-wrap items-center gap-1">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                aria-pressed={selectedLayer === layer.id}
                onClick={() => selectLayer(layer.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedLayer === layer.id
                    ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:text-[var(--accent-primary)]'
                }`}
              >
                {layer.name}
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}
