'use client';

import React, { Component, useEffect, useId, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw, Box, ZoomIn, ZoomOut } from 'lucide-react';
import { ScenePalette, useTheme } from '@/context/ThemeContext';

export interface SceneBuildContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  palette: ScenePalette;
  isSoftwareGl: boolean;
  requestRender: () => void;
  setCameraGoal: (position: [number, number, number], target: [number, number, number]) => void;
}

export interface SceneController {
  update?: (delta: number, elapsed: number, isPlaying: boolean) => void;
  onThemeChange?: (palette: ScenePalette) => void;
  onPointerClick?: (raycaster: THREE.Raycaster) => void;
  onPointerHover?: (raycaster: THREE.Raycaster) => boolean;
  dispose?: () => void;
}

export type SceneBuilder = (ctx: SceneBuildContext) => SceneController;

interface LabelSpriteOptions {
  bg?: string;
  color?: string;
  border?: string;
  fontSize?: number;
  scale?: number;
  maxWidth?: number;
}

function drawLabelCanvas(text: string, options?: LabelSpriteOptions): HTMLCanvasElement {
  const fontSize = options?.fontSize ?? 28;
  const paddingX = 20;
  const paddingY = 12;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const w = Math.ceil(metrics.width + paddingX * 2);
  const h = Math.ceil(fontSize + paddingY * 2);
  canvas.width = Math.max(64, w);
  canvas.height = Math.max(36, h);

  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const r = 12;
  ctx.fillStyle = options?.bg ?? 'rgba(255, 255, 255, 0.95)';
  ctx.strokeStyle = options?.border ?? 'rgba(24, 28, 53, 0.16)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(r, 1);
  ctx.lineTo(canvas.width - r, 1);
  ctx.quadraticCurveTo(canvas.width - 1, 1, canvas.width - 1, r);
  ctx.lineTo(canvas.width - 1, canvas.height - r);
  ctx.quadraticCurveTo(canvas.width - 1, canvas.height - 1, canvas.width - r, canvas.height - 1);
  ctx.lineTo(r, canvas.height - 1);
  ctx.quadraticCurveTo(1, canvas.height - 1, 1, canvas.height - r);
  ctx.lineTo(1, r);
  ctx.quadraticCurveTo(1, 1, r, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = options?.color ?? '#181c35';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);
  return canvas;
}

export function createLabelSprite(
  text: string,
  options?: LabelSpriteOptions
): THREE.Sprite {
  const canvas = drawLabelCanvas(text, options);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const scaleFactor = options?.scale ?? 0.0085;
  sprite.scale.set(canvas.width * scaleFactor, canvas.height * scaleFactor, 1);
  sprite.userData.labelMeta = {
    text,
    fontSize: options?.fontSize,
    scale: scaleFactor,
    border: options?.border,
    isMuted: options?.color === '#52606D' || options?.color === '#94A3B8' || options?.color === '#59627a' || options?.color === '#b1b8cf',
  };
  return sprite;
}

function refreshSceneLabels(scene: THREE.Scene, palette: ScenePalette) {
  scene.traverse((obj) => {
    if (!(obj instanceof THREE.Sprite) || !obj.userData.labelMeta) return;
    const meta = obj.userData.labelMeta as {
      text: string;
      fontSize?: number;
      scale: number;
      border?: string;
      isMuted?: boolean;
    };
    const isNeutralBorder =
      !meta.border ||
      meta.border === '#E3E7E2' ||
      meta.border === '#283342' ||
      meta.border === '#e4e6f0' ||
      meta.border === '#343854';
    const canvas = drawLabelCanvas(meta.text, {
      bg: palette.isDark ? 'rgba(25, 28, 48, 0.94)' : 'rgba(255, 255, 255, 0.95)',
      color: meta.isMuted ? palette.muted : palette.text,
      border: isNeutralBorder ? palette.border : meta.border,
      fontSize: meta.fontSize,
    });
    const nextTex = new THREE.CanvasTexture(canvas);
    nextTex.colorSpace = THREE.SRGBColorSpace;
    nextTex.needsUpdate = true;
    const oldTex = obj.material.map;
    obj.material.map = nextTex;
    obj.material.needsUpdate = true;
    oldTex?.dispose();
    obj.scale.set(canvas.width * meta.scale, canvas.height * meta.scale, 1);
  });
}

export function createRadialShadowTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  const alpha = isDark ? 0.5 : 0.24;
  grad.addColorStop(0, `rgba(15, 20, 27, ${alpha})`);
  grad.addColorStop(0.55, `rgba(15, 20, 27, ${alpha * 0.45})`);
  grad.addColorStop(1, 'rgba(15, 20, 27, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => disposeMaterial(m));
      } else if (mat) {
        disposeMaterial(mat);
      }
    } else if (obj instanceof THREE.Sprite) {
      disposeMaterial(obj.material);
    }
  });
}

function disposeMaterial(mat: THREE.Material) {
  const record = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const val = record[key];
    if (val instanceof THREE.Texture) {
      val.dispose();
    }
  }
  mat.dispose();
}

function detectSoftwareWebGL(): boolean | null {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function UnavailableScene({ title }: { title: string }) {
  return (
    <div role="status" className="flex flex-col items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-6 py-12 text-center">
      <Box className="mb-3 size-8 text-[var(--text-muted)]" />
      <p className="font-display font-semibold">3D skats pašlaik nav pieejams</p>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Neizdevās ielādēt modeli “{title}”. Pārbaudiet, vai pārlūkprogrammā ir iespējots WebGL 2.
        Varat turpināt ar 2D laboratoriju un pašpārbaudi.
      </p>
    </div>
  );
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; title: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; title: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <UnavailableScene title={this.props.title} />;
    }
    return this.props.children;
  }
}

type CameraAction = 'left' | 'right' | 'in' | 'out';

interface Canvas3DWrapperProps {
  title: string;
  description: string;
  hint?: string;
  defaultCamera?: [number, number, number];
  defaultTarget?: [number, number, number];
  buildScene: SceneBuilder;
  dockControls?: React.ReactNode;
  heightClass?: string;
  statusText?: string;
}

function Canvas3DInner({
  title,
  description,
  hint = 'Velciet ar peli, lai pagrieztu · Ritiniet, lai pietuvinātu',
  defaultCamera = [6, 4.5, 7],
  defaultTarget = [0, 0.5, 0],
  buildScene,
  dockControls,
  heightClass = 'h-[330px] sm:h-[460px]',
  statusText,
  isSoftwareGl,
}: Canvas3DWrapperProps & { isSoftwareGl: boolean }) {
  const { palette, reducedMotion } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [playState, setPlayState] = useState<{ reduced: boolean; playing: boolean }>({
    reduced: reducedMotion,
    playing: !reducedMotion,
  });
  const isPlaying = playState.reduced === reducedMotion ? playState.playing : !reducedMotion;

  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const paletteRef = useRef(palette);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const resetCamFnRef = useRef<(() => void) | null>(null);
  const cameraActionRef = useRef<((action: CameraAction) => void) | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  const descriptionId = useId();

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  // Update theme colors in live scene without recreating WebGL context
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bgCol = new THREE.Color(palette.bg);
    scene.background = bgCol;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(bgCol);
    }
    controllerRef.current?.onThemeChange?.(palette);
    refreshSceneLabels(scene, palette);
    requestRenderRef.current?.();
  }, [palette]);

  useEffect(() => {
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const width = Math.max(mount.clientWidth, 320);
    const height = Math.max(mount.clientHeight, 320);

    const scene = new THREE.Scene();
    const bgCol = new THREE.Color(paletteRef.current.bg);
    scene.background = bgCol;
    scene.fog = new THREE.FogExp2(bgCol.getHex(), 0.022);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 160);
    camera.position.set(defaultCamera[0], defaultCamera[1], defaultCamera[2]);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Studio RoomEnvironment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTarget = pmrem.fromScene(room, 0.04);
    room.dispose();
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Balanced 3-point studio lighting (warm key + cool hemisphere fill + rim)
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0xcbd5e1, 0.72);
    hemi.position.set(0, 18, 0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.35);
    keyLight.position.set(8, 12, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    const d = 10;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbfe0ff, 0.45);
    rimLight.position.set(-7, 6, -8);
    scene.add(rimLight);

    // Damped OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(defaultTarget[0], defaultTarget[1], defaultTarget[2]);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.5;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // Camera transition state
    let camGoalPos: THREE.Vector3 | null = null;
    let camGoalTarget: THREE.Vector3 | null = null;

    const setCameraGoal = (pos: [number, number, number], target: [number, number, number]) => {
      camGoalPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
      camGoalTarget = new THREE.Vector3(target[0], target[1], target[2]);
      requestRender();
    };

    resetCamFnRef.current = () => {
      setCameraGoal(defaultCamera, defaultTarget);
    };

    const cancelCamGoal = () => {
      camGoalPos = null;
      camGoalTarget = null;
    };
    // Keyboard and button controls move the camera immediately, without animation.
    cameraActionRef.current = (action) => {
      cancelCamGoal();
      const offset = camera.position.clone().sub(controls.target);
      if (action === 'left' || action === 'right') {
        offset.applyAxisAngle(camera.up, action === 'left' ? Math.PI / 12 : -Math.PI / 12);
      } else {
        const distance = THREE.MathUtils.clamp(
          offset.length() * (action === 'in' ? 0.8 : 1.25),
          controls.minDistance,
          controls.maxDistance
        );
        offset.setLength(distance);
      }
      camera.position.copy(controls.target).add(offset);
      controls.update();
      requestRender();
    };
    controls.addEventListener('start', cancelCamGoal);

    // Render loop & visibility management
    let frameId = 0;
    let disposed = false;
    let visible = true;
    let lastFrame = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    let scheduled = false;
    function requestRender() {
      if (disposed || scheduled) return;
      scheduled = true;
      frameId = requestAnimationFrame(tick);
    }
    requestRenderRef.current = requestRender;

    // Build custom scene
    const controller = buildScene({
      scene,
      camera,
      renderer,
      controls,
      palette: paletteRef.current,
      isSoftwareGl,
      requestRender,
      setCameraGoal,
    });
    controllerRef.current = controller;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting (click & throttled hover)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHover = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return;
      if (!controller.onPointerClick) return;
      updatePointer(e);
      controller.onPointerClick(raycaster);
      requestRender();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!controller.onPointerHover) return;
      const now = performance.now();
      if (now - lastHover < 60) return;
      lastHover = now;
      updatePointer(e);
      const hit = controller.onPointerHover(raycaster);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let lost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      setContextLost(true);
    };
    const onContextRestored = () => {
      lost = false;
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onControlsChange = () => {
      if (!isPlayingRef.current) requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 260);
      camera.aspect = w / h;
      // Preserve horizontal space on narrow screens so the model stays in frame.
      camera.zoom = Math.min(1, camera.aspect / 1.2);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(mount);

    // IntersectionObserver to pause off-screen
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !disposed) {
          lastFrame = performance.now();
          requestRender();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    function tick() {
      if (disposed) return;
      scheduled = false;
      if (!visible || lost) return;
      const now = performance.now();
      const delta = Math.min((now - lastFrame) / 1000, 0.1);
      lastFrame = now;
      if (isPlayingRef.current) elapsed += delta;

      let camAnimating = false;
      if (camGoalPos && camGoalTarget) {
        const k = reducedMotionRef.current ? 1 : 1 - Math.exp(-6 * Math.max(delta, 0.016));
        camera.position.lerp(camGoalPos, k);
        controls.target.lerp(camGoalTarget, k);
        if (
          camera.position.distanceTo(camGoalPos) < 0.03 &&
          controls.target.distanceTo(camGoalTarget) < 0.03
        ) {
          camera.position.copy(camGoalPos);
          controls.target.copy(camGoalTarget);
          cancelCamGoal();
        } else {
          camAnimating = true;
        }
      }

      controls.update();
      controller.update?.(delta, elapsed, isPlayingRef.current);
      renderer.render(scene, camera);

      const keepLooping = visible && (isPlayingRef.current || camAnimating);
      if (keepLooping && !scheduled) {
        scheduled = true;
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    }

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      io.disconnect();
      controls.removeEventListener('start', cancelCamGoal);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controller.dispose?.();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      requestRenderRef.current = null;
      resetCamFnRef.current = null;
      cameraActionRef.current = null;
      sceneRef.current = null;
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildScene, isSoftwareGl]);

  // Kick loop when user toggles Play
  useEffect(() => {
    if (isPlaying) {
      requestRenderRef.current?.();
    }
  }, [isPlaying]);

  return (
    <div ref={containerRef} className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-hairline)] px-4 py-3">
        <p className="font-display text-sm font-semibold">{title}</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">{statusText ?? hint}</p>
      </div>
      <div className="relative">
        <div ref={mountRef} role="img" aria-label={title} aria-describedby={descriptionId} className={`w-full bg-[var(--bg-page)] ${heightClass}`} />
        <p id={descriptionId} className="sr-only">{description}</p>
        {contextLost && (
          <div className="absolute inset-0 grid place-items-center bg-[var(--bg-subtle)]" role="status">
            Atjauno 3D skatu…
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--border-hairline)] p-3">
        {dockControls && (
          <button type="button" className="scene-action" aria-expanded={dockOpen} onClick={() => setDockOpen(!dockOpen)}>
            {dockOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
            {dockOpen ? 'Paslēpt vadību' : 'Rādīt vadību'}
          </button>
        )}
        <button type="button" className="scene-action" onClick={() => setPlayState({ reduced: reducedMotion, playing: !isPlaying })}>
          {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          {isPlaying ? 'Pauze' : 'Atskaņot'}
        </button>
        <button type="button" className="scene-action" onClick={() => resetCamFnRef.current?.()}>
          <RotateCcw size={15} aria-hidden="true" /> Atiestatīt skatu
        </button>
        <div role="group" aria-label="Kameras vadība" className="flex w-full flex-wrap items-center justify-center gap-2">
          <button type="button" className="scene-action" onClick={() => cameraActionRef.current?.('left')}>
            <ChevronLeft size={16} aria-hidden="true" /> Pagriezt pa kreisi
          </button>
          <button type="button" className="scene-action" onClick={() => cameraActionRef.current?.('right')}>
            <ChevronRight size={16} aria-hidden="true" /> Pagriezt pa labi
          </button>
          <button type="button" className="scene-action" onClick={() => cameraActionRef.current?.('in')}>
            <ZoomIn size={15} aria-hidden="true" /> Pietuvināt
          </button>
          <button type="button" className="scene-action" onClick={() => cameraActionRef.current?.('out')}>
            <ZoomOut size={15} aria-hidden="true" /> Attālināt
          </button>
        </div>
        {dockOpen && dockControls && (
          <div className="order-first flex w-full flex-wrap justify-center [&>div]:flex-wrap [&>div]:justify-center [&_button]:min-h-9">
            {dockControls}
          </div>
        )}
      </div>
    </div>
  );
}

export function Canvas3DWrapper(props: Canvas3DWrapperProps) {
  const [isSoftwareGl] = useState(detectSoftwareWebGL);
  if (isSoftwareGl === null) return <UnavailableScene title={props.title} />;
  return (
    <CanvasErrorBoundary title={props.title}>
      <Canvas3DInner {...props} isSoftwareGl={isSoftwareGl} />
    </CanvasErrorBoundary>
  );
}
