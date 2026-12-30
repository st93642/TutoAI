'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  Canvas3DWrapper,
  SceneBuildContext,
  SceneController,
  createLabelSprite,
} from '@/components/common/Canvas3DWrapper';
import { computeFuzzyFanSpeed } from '@/components/labs2d/Module5Lab';

interface Module5SceneProps {
  temp: number;
  humidity: number;
}

export function Module5Scene({ temp, humidity }: Module5SceneProps) {
  const paramsRef = useRef({ temp, humidity });
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    paramsRef.current = { temp, humidity };
    requestRenderRef.current?.();
  }, [temp, humidity]);

  const buildScene = useCallback((ctx: SceneBuildContext): SceneController => {
    const { scene, palette, requestRender } = ctx;
    requestRenderRef.current = requestRender;

    // Ground base frame
    const baseMat = new THREE.MeshStandardMaterial({
      color: palette.isDark ? '#171E28' : '#E3E7E2',
      roughness: 0.78,
      metalness: 0.12,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.25, 6.8), baseMat);
    base.position.y = -0.15;
    base.receiveShadow = true;
    scene.add(base);

    // Smooth color-mapped Fuzzy Control Surface: X = Temp (10..38), Z = Humidity (20..95), Y = Fan Speed (0..100)
    const seg = 40;
    const geo = new THREE.PlaneGeometry(6.2, 6.2, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color('#2B6CB0');
    const cMid = new THREE.Color('#2F7D6D');
    const cHigh = new THREE.Color('#D9822B');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i); // -3.1 .. 3.1
      const z = pos.getZ(i); // -3.1 .. 3.1
      const tVal = 10 + ((x + 3.1) / 6.2) * 28;
      const hVal = 20 + ((z + 3.1) / 6.2) * 75;
      const { fanSpeed } = computeFuzzyFanSpeed(tVal, hVal);
      const y = (fanSpeed / 100) * 3.1;
      pos.setY(i, y);

      const u = THREE.MathUtils.clamp(fanSpeed / 100, 0, 1);
      if (u < 0.5) tmp.copy(cLow).lerp(cMid, u * 2);
      else tmp.copy(cMid).lerp(cHigh, (u - 0.5) * 2);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const surface = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.48,
        metalness: 0.14,
        side: THREE.DoubleSide,
      })
    );
    surface.castShadow = true;
    surface.receiveShadow = true;
    scene.add(surface);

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

    // Axis labels
    const xLbl = createLabelSprite('Temperatūra (10°C → 38°C)', {
      bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
      color: palette.text,
      fontSize: 22,
    });
    xLbl.position.set(0, 0.25, 3.85);
    scene.add(xLbl);

    const zLbl = createLabelSprite('Mitrums (20% → 95%)', {
      bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
      color: palette.text,
      fontSize: 22,
    });
    zLbl.position.set(3.95, 0.25, 0);
    scene.add(zLbl);

    const yLbl = createLabelSprite('Jauda (%)', {
      bg: palette.isDark ? 'rgba(23,30,40,0.92)' : 'rgba(255,255,255,0.94)',
      color: palette.text,
      fontSize: 22,
    });
    yLbl.position.set(-3.4, 3.35, -3.2);
    scene.add(yLbl);

    // Composite vertical probe marker synchronized with 2D sliders
    const marker = new THREE.Group();
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1, 12),
      new THREE.MeshStandardMaterial({ color: palette.text, roughness: 0.4, metalness: 0.6 })
    );
    marker.add(stem);

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        emissive: palette.warm,
        emissiveIntensity: 0.65,
        roughness: 0.15,
        metalness: 0.35,
      })
    );
    marker.add(ball);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.03, 12, 32),
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.25, metalness: 0.75 })
    );
    ring.rotation.x = Math.PI / 2;
    marker.add(ring);

    scene.add(marker);

    const cur = { x: 0, y: 1.5, z: 0 };

    return {
      update: (delta, elapsed, isPlaying) => {
        const { temp: tVal, humidity: hVal } = paramsRef.current;
        const { fanSpeed } = computeFuzzyFanSpeed(tVal, hVal);
        const tx = ((tVal - 10) / 28) * 6.2 - 3.1;
        const tz = ((hVal - 20) / 75) * 6.2 - 3.1;
        const ty = (fanSpeed / 100) * 3.1;

        const dt = Math.max(delta, 0.016);
        cur.x = isPlaying ? THREE.MathUtils.damp(cur.x, tx, 8, dt) : tx;
        cur.y = isPlaying ? THREE.MathUtils.damp(cur.y, ty, 8, dt) : ty;
        cur.z = isPlaying ? THREE.MathUtils.damp(cur.z, tz, 8, dt) : tz;

        marker.position.set(cur.x, 0, cur.z);
        stem.scale.y = Math.max(0.05, cur.y);
        stem.position.y = cur.y * 0.5;
        ball.position.y = cur.y + 0.18;
        ring.position.y = cur.y + 0.18;
        ring.rotation.z = elapsed * 1.6;
      },
      onThemeChange: (nextPalette) => {
        baseMat.color.set(nextPalette.isDark ? '#171E28' : '#E3E7E2');
      },
    };
  }, []);

  const { fanSpeed } = computeFuzzyFanSpeed(temp, humidity);

  return (
    <Canvas3DWrapper
      description="Krāsaina virsma attēlo ventilatora jaudu atkarībā no temperatūras un mitruma. Vertikāls marķieris rāda pašreizējo punktu un pārvietojas kopā ar 2D slīdņiem."
      title="3D Neskaidrās vadības virsma (sinhr. ar 2D slīdņiem)"
      statusText={`Aktīvais punkts: ${temp}°C · ${humidity}% mitrums → Ventilatora jauda ${fanSpeed}%`}
      defaultCamera={[6.4, 5.2, 6.8]}
      defaultTarget={[0, 1.1, 0]}
      buildScene={buildScene}
    />
  );
}
