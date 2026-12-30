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

interface StationDef {
  id: string;
  name: string;
  pos: [number, number, number];
  cam: [number, number, number];
  note: string;
}

const STATIONS: StationDef[] = [
  {
    id: 'hospital',
    name: 'Slimnīca (Medicīna)',
    pos: [-2.1, 0, -1.6],
    cam: [-4.6, 3.0, 1.4],
    note: 'MI palīdz agrīni pamanīt slimības attēlos, taču ārsts vienmēr apstiprina diagnozi.',
  },
  {
    id: 'transit',
    name: 'Autonomais transports',
    pos: [2.1, 0, -1.6],
    cam: [5.0, 2.8, 1.5],
    note: 'Sensoru un datorredzes saplūšana drošākai satiksmei ar stingru drošības auditu.',
  },
  {
    id: 'robotics',
    name: 'Robotikas laboratorija',
    pos: [-2.1, 0, 1.8],
    cam: [-4.8, 2.8, 5.0],
    note: 'Sadurbības roboti (koboti) pārņem smago un precīzo darbu cilvēka uzraudzībā.',
  },
  {
    id: 'privacy',
    name: 'Privātuma vairogs',
    pos: [2.1, 0, 1.8],
    cam: [4.8, 2.8, 5.0],
    note: 'Datu šifrēšana, minimizēšana un caurspīdīgums aizsargā cilvēku pamattiesības.',
  },
];

export function Module9Scene() {
  const [activeId, setActiveId] = useState<string>('hospital');
  const focusStationRef = useRef<((id: string) => void) | null>(null);

  const selectStation = (id: string) => {
    setActiveId(id);
    focusStationRef.current?.(id);
  };

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, isSoftwareGl, setCameraGoal } = ctx;

    // Grounded miniature diorama octagonal island + contact shadow
    const islandGroup = new THREE.Group();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(palette.isDark),
        transparent: true,
        depthWrite: false,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.34;
    islandGroup.add(shadow);

    const earthMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#1E2734' : '#DCE4DC',
      roughness: 0.85,
      metalness: 0.05,
    });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.34, 8), earthMat);
    plinth.position.y = -0.17;
    plinth.receiveShadow = true;
    islandGroup.add(plinth);

    // Central connecting pathways (offset Y +0.02 to prevent Z-fighting)
    const pathMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#283342' : '#C7D1C9',
      roughness: 0.72,
    });
    const pathX = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.04, 0.65), pathMat);
    pathX.position.y = 0.02;
    islandGroup.add(pathX);
    const pathZ = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 6.8), pathMat);
    pathZ.position.y = 0.02;
    islandGroup.add(pathZ);

    // Central ethics hub sculpture
    const hubBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.35, metalness: 0.6 })
    );
    hubBase.position.y = 0.08;
    islandGroup.add(hubBase);

    const hitTargets: THREE.Object3D[] = [];
    const registerHit = (mesh: THREE.Object3D, stationId: string) => {
      mesh.userData.stationId = stationId;
      hitTargets.push(mesh);
    };

    // --- Station 1: Composite Hospital (6 parts) ---
    const hosp = new THREE.Group();
    hosp.position.set(-2.1, 0, -1.6);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#F1F5F2', roughness: 0.68, metalness: 0.06 });
    const trimBlue = new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.28, metalness: 0.55 });
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.05), wallMat);
    mainWing.position.y = 0.575;
    mainWing.castShadow = true;
    registerHit(mainWing, 'hospital');
    hosp.add(mainWing);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.15), trimBlue);
    roofTrim.position.y = 1.18;
    hosp.add(roofTrim);
    const crossMat = new THREE.MeshStandardMaterial({ color: palette.secondary, emissive: palette.secondary, emissiveIntensity: 0.3, roughness: 0.3 });
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), crossMat);
    crossH.position.set(0, 0.72, 0.54);
    hosp.add(crossH);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.08), crossMat);
    crossV.position.set(0, 0.72, 0.54);
    hosp.add(crossV);
    const helipad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20), trimBlue);
    helipad.position.set(0, 1.25, 0);
    hosp.add(helipad);
    islandGroup.add(hosp);

    // --- Station 2: Composite Autonomous Shuttle (7 parts) ---
    const transit = new THREE.Group();
    transit.position.set(2.1, 0, -1.6);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.1, 0.08, 28),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.78 })
    );
    pad.position.y = 0.04;
    transit.add(pad);
    const shuttle = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.48, 0.68),
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.25, metalness: 0.55 })
    );
    hull.position.y = 0.36;
    hull.castShadow = true;
    registerHit(hull, 'transit');
    shuttle.add(hull);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.3, 0.62),
      new THREE.MeshPhysicalMaterial({ color: '#CBD5E1', roughness: 0.15, metalness: 0.2, clearcoat: 1 })
    );
    cabin.position.y = 0.72;
    shuttle.add(cabin);
    const lidar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: palette.warm, emissive: palette.warm, emissiveIntensity: 0.5 })
    );
    lidar.position.y = 0.92;
    shuttle.add(lidar);
    const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#1C242B', roughness: 0.85 });
    [
      [-0.38, 0.16, 0.35],
      [0.38, 0.16, 0.35],
      [-0.38, 0.16, -0.35],
      [0.38, 0.16, -0.35],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, wy, wz);
      shuttle.add(w);
    });
    transit.add(shuttle);
    islandGroup.add(transit);

    // --- Station 3: Composite Robotic Arm Lab (6 parts) ---
    const robo = new THREE.Group();
    robo.position.set(-2.1, 0, 1.8);
    const bench = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.9, 0.2, 24),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.6, metalness: 0.35 })
    );
    bench.position.y = 0.1;
    registerHit(bench, 'robotics');
    robo.add(bench);
    const armPivot = new THREE.Group();
    armPivot.position.y = 0.2;
    const armLower = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.82, 0.18),
      new THREE.MeshStandardMaterial({ color: palette.warm, roughness: 0.3, metalness: 0.65 })
    );
    armLower.position.set(0, 0.4, 0);
    armLower.rotation.z = -0.25;
    registerHit(armLower, 'robotics');
    armPivot.add(armLower);
    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.35, metalness: 0.8 })
    );
    joint.position.set(0.12, 0.78, 0);
    armPivot.add(joint);
    const armUpper = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.14, 0.14),
      new THREE.MeshStandardMaterial({ color: palette.secondary, roughness: 0.3, metalness: 0.6 })
    );
    armUpper.position.set(0.42, 0.86, 0);
    armUpper.rotation.z = 0.22;
    armPivot.add(armUpper);
    robo.add(armPivot);
    islandGroup.add(robo);

    // --- Station 4: Composite Privacy Shield Vault (5 parts) ---
    const priv = new THREE.Group();
    priv.position.set(2.1, 0, 1.8);
    const vaultBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.88, 0.24, 6),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.65 })
    );
    vaultBase.position.y = 0.12;
    priv.add(vaultBase);
    const dataCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: palette.secondary,
        emissive: palette.secondary,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    dataCore.position.y = 0.78;
    priv.add(dataCore);
    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.74, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: palette.primary,
        roughness: 0.12,
        transparent: true,
        opacity: isSoftwareGl ? 0.32 : 0.25,
        clearcoat: 1,
        depthWrite: false,
      })
    );
    shieldDome.position.y = 0.78;
    registerHit(shieldDome, 'privacy');
    priv.add(shieldDome);
    islandGroup.add(priv);

    // Labels for each station
    STATIONS.forEach((st) => {
      const sp = createLabelSprite(st.name, {
        bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
        color: palette.text,
        border: palette.primary,
        fontSize: 22,
      });
      sp.position.set(st.pos[0], 1.85, st.pos[2]);
      islandGroup.add(sp);
    });

    scene.add(islandGroup);

    focusStationRef.current = (id: string) => {
      const st = STATIONS.find((s) => s.id === id);
      if (st) {
        setCameraGoal(st.cam, [st.pos[0], 0.65, st.pos[2]]);
      }
    };

    return {
      update: (delta, elapsed, isPlaying) => {
        if (!isPlaying) return;
        shuttle.rotation.y = Math.sin(elapsed * 0.8) * 0.25;
        armPivot.rotation.y = Math.sin(elapsed * 1.1) * 0.55;
        dataCore.rotation.y += delta * 1.1;
        dataCore.position.y = 0.78 + Math.sin(elapsed * 2) * 0.06;
      },
      onThemeChange: (nextPalette) => {
        earthMat.color.set(nextPalette.isDark ? '#1E2734' : '#DCE4DC');
        pathMat.color.set(nextPalette.isDark ? '#283342' : '#C7D1C9');
      },
      onPointerClick: (raycaster) => {
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const stId = hits[0].object.userData.stationId as string;
          if (stId) selectStation(stId);
        }
      },
      onPointerHover: (raycaster) => raycaster.intersectObjects(hitTargets, false).length > 0,
    };
  }, []);

  const active = STATIONS.find((s) => s.id === activeId) ?? STATIONS[0];

  return (
    <Canvas3DWrapper
      description="Maza sala ar ētikas centru vidū un četrām stacijām apkārt: slimnīca, autonomais transports, robotikas laboratorija un privātuma vairogs. Staciju var izvēlēties ar pogām zem modeļa."
      title={`Stacija: ${active.name}`}
      statusText={active.note}
      defaultCamera={[0, 5.8, 8.8]}
      defaultTarget={[0, 0.3, 0]}
      buildScene={buildScene}
      dockControls={
        <div className="flex flex-wrap items-center gap-1">
          {STATIONS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => selectStation(st.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeId === st.id
                  ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>
      }
    />
  );
}
