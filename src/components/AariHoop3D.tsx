import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  AtelierModeId,
  CameraPresetId,
  Language,
  MOTIF_PATTERNS,
  MotifPatternId,
  SILK_SHADES,
  SilkShadeId,
  UI_COPY,
} from '../data/studioData';

interface AariHoop3DProps {
  lang: Language;
  silkShade: SilkShadeId;
  onSilkShadeChange: (shade: SilkShadeId) => void;
  motif: MotifPatternId;
  onMotifChange: (motif: MotifPatternId) => void;
}

const CAMERA_PRESETS_BY_MODE: Record<
  AtelierModeId,
  Record<CameraPresetId, { pos: [number, number, number]; target: [number, number, number] }>
> = {
  hoop: {
    hero: { pos: [0.35, 3.15, 3.55], target: [0, 0.08, 0] },
    macro: { pos: [0.72, 1.38, 1.32], target: [0.1, 0.14, 0.06] },
    top: { pos: [0, 4.35, 0.35], target: [0, 0.05, 0] },
  },
  saree: {
    hero: { pos: [0.18, 3.35, 3.95], target: [-0.08, 0.28, 0.02] },
    macro: { pos: [0.85, 1.48, 1.52], target: [0.42, 0.39, 0.14] },
    top: { pos: [-0.08, 4.75, 0.38], target: [-0.08, 0.34, 0] },
  },
};

// Pre-allocated math helpers outside animation loop (zero per-frame GC)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4E2A1A';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const grain = Math.sin(y * 0.08) * 14 + Math.sin(y * 0.23) * 6;
    const r = Math.min(255, Math.max(0, 82 + grain));
    const g = Math.min(255, Math.max(0, 44 + grain * 0.6));
    const b = Math.min(255, Math.max(0, 26 + grain * 0.4));
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.strokeStyle = 'rgba(26, 12, 6, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    const baseY = (i / 42) * 512;
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.02 + i) * 5);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 248);
  grad.addColorStop(0, 'rgba(12, 3, 6, 0.62)');
  grad.addColorStop(0.55, 'rgba(12, 3, 6, 0.34)');
  grad.addColorStop(0.85, 'rgba(12, 3, 6, 0.08)');
  grad.addColorStop(1, 'rgba(12, 3, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSilkAndZariTextures(
  shadeId: SilkShadeId,
  motif: MotifPatternId,
  maxAnisotropy: number
): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const shade = SILK_SHADES.find((s) => s.id === shadeId) || SILK_SHADES[0];
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // 1. Kanchipuram Silk Base & Iridescent Sheen
  const baseGrad = ctx.createRadialGradient(cx - 90, cy - 110, 40, cx, cy, 520);
  baseGrad.addColorStop(0, shade.sheenHex);
  baseGrad.addColorStop(0.55, shade.hex);
  baseGrad.addColorStop(1, shade.hex);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);

  // Fine woven silk cross-hatch threads
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.045)';
  ctx.lineWidth = 1;
  bCtx.strokeStyle = 'rgba(110, 110, 110, 0.25)';
  bCtx.lineWidth = 1;
  for (let i = 0; i < size; i += 6) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, i);
    bCtx.lineTo(size, i);
    bCtx.stroke();
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
  for (let i = 0; i < size; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  // Subtle shadow near hoop rim for stretched fabric depth
  const rimShadow = ctx.createRadialGradient(cx, cy, 380, cx, cy, 505);
  rimShadow.addColorStop(0, 'rgba(0,0,0,0)');
  rimShadow.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = rimShadow;
  ctx.fillRect(0, 0, size, size);

  // Helper to draw synchronized antique gold zari stitch on both color and bump maps
  const drawZariRing = (radius: number, width: number, dashed = false) => {
    const apply = (c: CanvasRenderingContext2D, stroke: string) => {
      c.save();
      c.strokeStyle = stroke;
      c.lineWidth = width;
      if (dashed) c.setLineDash([8, 6]);
      c.beginPath();
      c.arc(cx, cy, radius, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    };
    apply(ctx, shade.accentHex);
    apply(bCtx, '#D8D8D8');
  };

  // Outer traditional zari border rings
  drawZariRing(412, 8);
  drawZariRing(396, 3.5, true);
  drawZariRing(376, 6);

  // Scalloped Aari arch border around outer ring
  const archCount = 32;
  for (let i = 0; i < archCount; i++) {
    const a1 = (i / archCount) * Math.PI * 2;
    const aMid = ((i + 0.5) / archCount) * Math.PI * 2;
    const x = cx + Math.cos(aMid) * 356;
    const y = cy + Math.sin(aMid) * 356;

    ctx.save();
    ctx.strokeStyle = shade.accentHex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, 22, a1 + Math.PI * 0.15, a1 + Math.PI * 1.05);
    ctx.stroke();

    // Small pearl dot inside each arch
    ctx.fillStyle = '#FAF3E3';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(aMid) * 348, cy + Math.sin(aMid) * 348, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bCtx.save();
    bCtx.strokeStyle = '#E6E6E6';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.arc(x, y, 22, a1 + Math.PI * 0.15, a1 + Math.PI * 1.05);
    bCtx.stroke();
    bCtx.fillStyle = '#FFFFFF';
    bCtx.beginPath();
    bCtx.arc(cx + Math.cos(aMid) * 348, cy + Math.sin(aMid) * 348, 5, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  }

  // Motif-specific intricate Aari embroidery artwork
  if (motif === 'lotus') {
    const drawLotusLayer = (petals: number, innerR: number, outerR: number, widthFactor: number, rotOffset: number) => {
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2 + rotOffset;
        const paintPetal = (c: CanvasRenderingContext2D, stroke: string, fill: string) => {
          c.save();
          c.translate(cx, cy);
          c.rotate(angle);
          c.beginPath();
          c.moveTo(0, -innerR);
          c.bezierCurveTo(
            outerR * widthFactor,
            -innerR - (outerR - innerR) * 0.45,
            outerR * widthFactor * 0.65,
            -outerR * 0.92,
            0,
            -outerR
          );
          c.bezierCurveTo(
            -outerR * widthFactor * 0.65,
            -outerR * 0.92,
            -outerR * widthFactor,
            -innerR - (outerR - innerR) * 0.45,
            0,
            -innerR
          );
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 5;
          c.stroke();

          // Internal zari feather stitch lines
          c.lineWidth = 2;
          for (let s = 1; s <= 5; s++) {
            const t = s / 6;
            const py = -innerR - (outerR - innerR) * t;
            const spread = Math.sin(t * Math.PI) * outerR * widthFactor * 0.45;
            c.beginPath();
            c.moveTo(0, py + 12);
            c.lineTo(spread, py);
            c.moveTo(0, py + 12);
            c.lineTo(-spread, py);
            c.stroke();
          }
          c.restore();
        };

        paintPetal(ctx, shade.accentHex, 'rgba(218, 178, 86, 0.24)');
        paintPetal(bCtx, '#F5F5F5', '#9C9C9C');
      }
    };

    drawLotusLayer(12, 115, 295, 0.34, 0);
    drawLotusLayer(12, 65, 200, 0.28, Math.PI / 12);
    drawZariRing(104, 6);
    drawZariRing(54, 4.5);
  } else if (motif === 'peacock') {
    // 8 radiant peacock feather plumes & scalloped zari paisley fans
    const plumes = 8;
    for (let i = 0; i < plumes; i++) {
      const angle = (i / plumes) * Math.PI * 2;
      const paintPlume = (c: CanvasRenderingContext2D, stroke: string, accent: string, isBump: boolean) => {
        c.save();
        c.translate(cx, cy);
        c.rotate(angle);

        // Curved mango/paisley plume silhouette
        c.beginPath();
        c.moveTo(0, -68);
        c.bezierCurveTo(95, -135, 92, -260, 0, -308);
        c.bezierCurveTo(-92, -260, -95, -135, 0, -68);
        c.fillStyle = isBump ? '#9A9A9A' : 'rgba(216, 177, 84, 0.2)';
        c.fill();
        c.strokeStyle = stroke;
        c.lineWidth = 5.5;
        c.stroke();

        // Peacock eye medallion inside each plume
        c.beginPath();
        c.ellipse(0, -218, 28, 42, 0, 0, Math.PI * 2);
        c.fillStyle = isBump ? '#C8C8C8' : accent;
        c.fill();
        c.strokeStyle = stroke;
        c.lineWidth = 4;
        c.stroke();

        c.beginPath();
        c.ellipse(0, -222, 12, 19, 0, 0, Math.PI * 2);
        c.fillStyle = isBump ? '#FFFFFF' : '#F6E2B3';
        c.fill();

        // Fine radiating zari barbs
        c.lineWidth = 2;
        for (let b = -3; b <= 3; b++) {
          c.beginPath();
          c.moveTo(0, -140);
          c.lineTo(b * 18, -172);
          c.stroke();
        }
        c.restore();
      };

      const eyeColor = shadeId === 'emerald' ? 'rgba(135, 22, 54, 0.72)' : 'rgba(16, 94, 68, 0.65)';
      paintPlume(ctx, shade.accentHex, eyeColor, false);
      paintPlume(bCtx, '#F0F0F0', '#DCDCDC', true);
    }
    drawZariRing(76, 6);
  } else {
    // Kasu Floral: traditional coin ring + radiating vines & floral buttas
    const coins = 20;
    for (let i = 0; i < coins; i++) {
      const angle = (i / coins) * Math.PI * 2;
      const x = cx + Math.cos(angle) * 248;
      const y = cy + Math.sin(angle) * 248;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220, 180, 86, 0.34)';
      ctx.fill();
      ctx.strokeStyle = shade.accentHex;
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      bCtx.save();
      bCtx.beginPath();
      bCtx.arc(x, y, 28, 0, Math.PI * 2);
      bCtx.fillStyle = '#CECECE';
      bCtx.fill();
      bCtx.strokeStyle = '#FFFFFF';
      bCtx.lineWidth = 5;
      bCtx.stroke();
      bCtx.restore();
    }

    // Inner floral star & vine lattice
    const petals = 16;
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = shade.accentHex;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.quadraticCurveTo(32, -110, 0, -178);
      ctx.quadraticCurveTo(-32, -110, 0, -52);
      ctx.stroke();
      ctx.restore();

      bCtx.save();
      bCtx.translate(cx, cy);
      bCtx.rotate(angle);
      bCtx.strokeStyle = '#ECECEC';
      bCtx.lineWidth = 4.5;
      bCtx.beginPath();
      bCtx.moveTo(0, -52);
      bCtx.quadraticCurveTo(32, -110, 0, -178);
      bCtx.quadraticCurveTo(-32, -110, 0, -52);
      bCtx.stroke();
      bCtx.restore();
    }
    drawZariRing(295, 5);
    drawZariRing(196, 5);
    drawZariRing(62, 5);
  }

  // Central ornamental medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = shade.accentHex;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#FAF2DE';
  ctx.fill();
  ctx.restore();

  bCtx.save();
  bCtx.beginPath();
  bCtx.arc(cx, cy, 34, 0, Math.PI * 2);
  bCtx.fillStyle = '#FFFFFF';
  bCtx.fill();
  bCtx.restore();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

export default function AariHoop3D({
  lang,
  silkShade,
  onSilkShadeChange,
  motif,
  onMotifChange,
}: AariHoop3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [atelierMode, setAtelierMode] = useState<AtelierModeId>('hoop');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    window.matchMedia('(max-width: 639px)').matches
  );
  const [webglFailed, setWebglFailed] = useState(false);

  const atelierModeRef = useRef<AtelierModeId>(atelierMode);
  const cameraPresetRef = useRef<CameraPresetId>(cameraPreset);
  const silkShadeRef = useRef(silkShade);
  const motifRef = useRef(motif);
  const updateSilkTextureRef = useRef<((shade: SilkShadeId, pattern: MotifPatternId) => void) | null>(null);
  const setAtelierModeRef = useRef<((mode: AtelierModeId) => void) | null>(null);
  const setCameraPresetRef = useRef<((preset: CameraPresetId) => void) | null>(null);
  const zoomCameraRef = useRef<((factor: number) => void) | null>(null);

  const copy = UI_COPY[lang];

  // Keyboard shortcut 'H' to toggle bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync React silk/motif changes into the live WebGL scene without recreating renderer
  useEffect(() => {
    silkShadeRef.current = silkShade;
    motifRef.current = motif;
    updateSilkTextureRef.current?.(silkShade, motif);
  }, [silkShade, motif]);

  const handleAtelierMode = (mode: AtelierModeId) => {
    if (mode === atelierMode) return;
    atelierModeRef.current = mode;
    setAtelierMode(mode);
    setAtelierModeRef.current?.(mode);
  };

  const handleCameraPreset = (preset: CameraPresetId) => {
    cameraPresetRef.current = preset;
    setCameraPreset(preset);
    setCameraPresetRef.current?.(preset);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.setAttribute(
      'aria-label',
      'Interactive 3D Aari embroidery hoop with antique gold zari'
    );
    container.innerHTML = '';
    container.appendChild(canvasEl);

    // Scene & Peacock Emerald Silk Atelier Atmosphere (makes crimson/gold zari embroidery pop)
    const scene = new THREE.Scene();
    const bgHex = 0x0a2924;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.045);

    // Studio Environment Reflection (mandatory on every device for brushed gold & brass PBR)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const initialPreset = CAMERA_PRESETS_BY_MODE[atelierModeRef.current][cameraPresetRef.current];
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, canvasEl);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = false; // Prevent wheel scroll hijack so page scrolling stays silky smooth
    controls.minDistance = 1.75;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    // Balanced 3-Point Studio Lighting Rig (Warm Key + Cool Fill + Warm Gold Rim)
    const hemiLight = new THREE.HemisphereLight(0xf6ebe0, 0x113d36, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
    keyLight.position.set(3.8, 5.6, 3.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf2c879, 1.35);
    rimLight.position.set(-4.2, 2.8, -3.6);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xd9b89c, 0.75, 12, 2);
    fillLight.position.set(-2.4, 2.2, 3.1);
    scene.add(fillLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff4e0, 2.4, 3.6, 2.2);
      softbox.position.set(1.5, 4.2, 1.8);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // =========================================================================
    // COMPOSITE MULTI-PART 3D AARI EMBROIDERY HOOP (10+ Crafted Sub-Components)
    // =========================================================================
    const atelierRoot = new THREE.Group();
    scene.add(atelierRoot);

    const hoopGroup = new THREE.Group();
    // Slight sculptural pitch toward the viewer while sitting cleanly over the contact plane
    hoopGroup.position.set(0, 0.16, 0);
    hoopGroup.rotation.x = 0.08;
    atelierRoot.add(hoopGroup);

    // Shared PBR Materials
    const woodTex = createWoodTexture(maxAnisotropy);
    const rosewoodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.52,
      metalness: 0.05,
    });

    const innerWoodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xb9825c,
      roughness: 0.65,
      metalness: 0.02,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9b153,
      metalness: 0.94,
      roughness: 0.2,
      anisotropy: 0.75,
      clearcoat: 0.35,
    });

    const zariGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6be5c,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.8,
      clearcoat: 0.25,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf4e4,
      metalness: 0.06,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xfff5e4),
    });

    const kundanMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8e7,
      metalness: 0.15,
      roughness: 0.05,
      clearcoat: 1.0,
      ior: 2.1,
    });

    const steelNeedleMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      metalness: 0.96,
      roughness: 0.14,
    });

    // Part 1: Outer Bevelled Rosewood Hoop Ring (LatheGeometry profile)
    const outerProfile = [
      new THREE.Vector2(1.42, -0.14),
      new THREE.Vector2(1.52, -0.14),
      new THREE.Vector2(1.55, -0.11),
      new THREE.Vector2(1.55, 0.11),
      new THREE.Vector2(1.52, 0.14),
      new THREE.Vector2(1.42, 0.14),
      new THREE.Vector2(1.40, 0.11),
      new THREE.Vector2(1.40, -0.11),
      new THREE.Vector2(1.42, -0.14),
    ];
    const outerHoopGeo = new THREE.LatheGeometry(outerProfile, 96);
    const outerHoop = new THREE.Mesh(outerHoopGeo, rosewoodMat);
    outerHoop.castShadow = !isSoftwareGl;
    outerHoop.receiveShadow = !isSoftwareGl;
    hoopGroup.add(outerHoop);

    // Part 2: Inner Tension Hoop Ring
    const innerProfile = [
      new THREE.Vector2(1.33, -0.12),
      new THREE.Vector2(1.395, -0.12),
      new THREE.Vector2(1.395, 0.125),
      new THREE.Vector2(1.33, 0.125),
      new THREE.Vector2(1.315, 0.10),
      new THREE.Vector2(1.315, -0.10),
      new THREE.Vector2(1.33, -0.12),
    ];
    const innerHoopGeo = new THREE.LatheGeometry(innerProfile, 84);
    const innerHoop = new THREE.Mesh(innerHoopGeo, innerWoodMat);
    innerHoop.castShadow = !isSoftwareGl;
    innerHoop.receiveShadow = !isSoftwareGl;
    hoopGroup.add(innerHoop);

    // Part 3: Brushed Brass Tension Hardware Assembly at 12 o'clock (-Z)
    const hardwareGroup = new THREE.Group();
    hardwareGroup.position.set(0, 0, -1.55);
    hoopGroup.add(hardwareGroup);

    const clampBlockGeo = new THREE.BoxGeometry(0.11, 0.22, 0.18);
    const leftClamp = new THREE.Mesh(clampBlockGeo, brassMat);
    leftClamp.position.set(-0.08, 0, -0.04);
    const rightClamp = new THREE.Mesh(clampBlockGeo, brassMat);
    rightClamp.position.set(0.08, 0, -0.04);
    hardwareGroup.add(leftClamp, rightClamp);

    const screwRodGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.42, 20);
    screwRodGeo.rotateZ(Math.PI / 2);
    const screwRod = new THREE.Mesh(screwRodGeo, brassMat);
    screwRod.position.set(0.03, 0, -0.08);
    hardwareGroup.add(screwRod);

    const nutProfile = [
      new THREE.Vector2(0.0, -0.045),
      new THREE.Vector2(0.075, -0.045),
      new THREE.Vector2(0.082, -0.025),
      new THREE.Vector2(0.082, 0.025),
      new THREE.Vector2(0.075, 0.045),
      new THREE.Vector2(0.0, 0.045),
    ];
    const knurledNutGeo = new THREE.LatheGeometry(nutProfile, 24);
    knurledNutGeo.rotateZ(Math.PI / 2);
    const knurledNut = new THREE.Mesh(knurledNutGeo, brassMat);
    knurledNut.position.set(0.22, 0, -0.08);
    hardwareGroup.add(knurledNut);

    // Part 4: Stretched Kanchipuram Silk Canvas (PBR Sheen + Procedural Zari Embroidery + Bump)
    const initialTex = createSilkAndZariTextures(silkShadeRef.current, motifRef.current, maxAnisotropy);
    let currentColorTex = initialTex.colorMap;
    let currentBumpTex = initialTex.bumpMap;

    const silkGeo = new THREE.CircleGeometry(1.37, 96);
    silkGeo.rotateX(-Math.PI / 2);
    const silkMat = new THREE.MeshPhysicalMaterial({
      map: currentColorTex,
      bumpMap: currentBumpTex,
      bumpScale: 0.032,
      roughness: 0.48,
      metalness: 0.08,
      sheen: 0.9,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(SILK_SHADES[0].sheenHex),
      side: THREE.DoubleSide,
    });
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.position.y = 0.035;
    silkMesh.receiveShadow = !isSoftwareGl;
    hoopGroup.add(silkMesh);

    // Part 5: Raised 3D Metallic Gold Zari Filigree Rings on top of silk
    const zariGroup = new THREE.Group();
    zariGroup.position.y = 0.044;
    hoopGroup.add(zariGroup);

    const outerZariTorus = new THREE.Mesh(new THREE.TorusGeometry(1.10, 0.014, 12, 96), zariGoldMat);
    outerZariTorus.rotation.x = Math.PI / 2;
    const midZariTorus = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.01, 10, 84), zariGoldMat);
    midZariTorus.rotation.x = Math.PI / 2;
    const centerZariTorus = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 12, 64), zariGoldMat);
    centerZariTorus.rotation.x = Math.PI / 2;
    zariGroup.add(outerZariTorus, midZariTorus, centerZariTorus);

    // Sculpted 3D lotus/mandala gold zari petal arcs (TubeGeometry)
    const petalCurvesGroup = new THREE.Group();
    zariGroup.add(petalCurvesGroup);
    const petalCount = 12;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const aLeft = a - 0.15;
      const aRight = a + 0.15;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.29, 0.004, Math.sin(a) * 0.29),
        new THREE.Vector3(Math.cos(aLeft) * 0.56, 0.016, Math.sin(aLeft) * 0.56),
        new THREE.Vector3(Math.cos(a) * 0.79, 0.012, Math.sin(a) * 0.79),
        new THREE.Vector3(Math.cos(aRight) * 0.56, 0.016, Math.sin(aRight) * 0.56),
        new THREE.Vector3(Math.cos(a) * 0.29, 0.004, Math.sin(a) * 0.29),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.0085, 8, false);
      const tubeMesh = new THREE.Mesh(tubeGeo, zariGoldMat);
      petalCurvesGroup.add(tubeMesh);
    }

    // Part 6: Instanced Ivory Seed Pearls (128 pearls along zari borders & mandala)
    const pearlPositions: [number, number, number, number][] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pearlPositions.push([Math.cos(a) * 1.055, 0.012, Math.sin(a) * 1.055, 1.0]);
    }
    for (let i = 0; i < 32; i++) {
      const a = ((i + 0.5) / 32) * Math.PI * 2;
      pearlPositions.push([Math.cos(a) * 0.93, 0.014, Math.sin(a) * 0.93, 1.15]);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pearlPositions.push([Math.cos(a) * 0.24, 0.013, Math.sin(a) * 0.24, 0.92]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pearlPositions.push([Math.cos(a) * 0.81, 0.016, Math.sin(a) * 0.81, 1.2]);
    }

    const pearlGeo = new THREE.SphereGeometry(0.018, 14, 12);
    const pearlInstanced = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlPositions.length);
    const dummy = new THREE.Object3D();
    pearlPositions.forEach(([x, y, z, sc], idx) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(sc, sc * 0.82, sc);
      dummy.updateMatrix();
      pearlInstanced.setMatrixAt(idx, dummy.matrix);
    });
    pearlInstanced.instanceMatrix.needsUpdate = true;
    pearlInstanced.computeBoundingSphere();
    zariGroup.add(pearlInstanced);

    // Part 7: Instanced Kundan Stones + Gold Bezels around inner flower
    const kundanGeo = new THREE.OctahedronGeometry(0.032, 1);
    const kundanBezelGeo = new THREE.TorusGeometry(0.036, 0.008, 10, 20);
    kundanBezelGeo.rotateX(Math.PI / 2);
    const kundanCount = 12;
    const kundanStones = new THREE.InstancedMesh(kundanGeo, kundanMat, kundanCount);
    const kundanBezels = new THREE.InstancedMesh(kundanBezelGeo, zariGoldMat, kundanCount);

    for (let i = 0; i < kundanCount; i++) {
      const a = ((i + 0.5) / kundanCount) * Math.PI * 2;
      const r = 0.56;
      dummy.position.set(Math.cos(a) * r, 0.014, Math.sin(a) * r);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1.25, 0.45, 0.85);
      dummy.updateMatrix();
      kundanStones.setMatrixAt(i, dummy.matrix);

      dummy.position.set(Math.cos(a) * r, 0.009, Math.sin(a) * r);
      dummy.scale.set(1.25, 1, 0.9);
      dummy.updateMatrix();
      kundanBezels.setMatrixAt(i, dummy.matrix);
    }
    kundanStones.instanceMatrix.needsUpdate = true;
    kundanBezels.instanceMatrix.needsUpdate = true;
    kundanStones.computeBoundingSphere();
    kundanBezels.computeBoundingSphere();
    zariGroup.add(kundanStones, kundanBezels);

    // Central Kundan Medallion
    const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 2), kundanMat);
    centerGem.scale.set(1, 0.42, 1);
    centerGem.position.y = 0.02;
    const centerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 12, 32), zariGoldMat);
    centerBezel.rotation.x = Math.PI / 2;
    centerBezel.position.y = 0.014;
    zariGroup.add(centerGem, centerBezel);

    // Part 8: Sculpted Artisan Aari Hook Needle (Wood Handle + Brass Ferrule + Steel Hook)
    const needleGroup = new THREE.Group();
    const handleProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.026, 0.02),
      new THREE.Vector2(0.036, 0.24),
      new THREE.Vector2(0.042, 0.52),
      new THREE.Vector2(0.032, 0.78),
      new THREE.Vector2(0.020, 0.95),
      new THREE.Vector2(0.0, 0.98),
    ];
    const needleHandle = new THREE.Mesh(new THREE.LatheGeometry(handleProfile, 24), rosewoodMat);
    needleHandle.position.y = 0.36;
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.02, 0.14, 20), brassMat);
    ferrule.position.y = 0.30;
    const steelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.005, 0.32, 14), steelNeedleMat);
    steelShaft.position.y = 0.14;
    needleGroup.add(needleHandle, ferrule, steelShaft);

    needleGroup.position.set(0.32, 0.08, 0.24);
    needleGroup.rotation.set(0.42, 0.2, -0.58);
    hoopGroup.add(needleGroup);

    // Part 9: Flowing Golden Zari Thread arcing from silk stitch through needle
    const threadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.31, 0.05, 0.23),
      new THREE.Vector3(0.46, 0.36, 0.18),
      new THREE.Vector3(0.74, 0.52, 0.34),
      new THREE.Vector3(1.18, 0.30, 0.52),
      new THREE.Vector3(1.62, 0.03, 0.68),
      new THREE.Vector3(1.84, -0.02, 0.56),
    ]);
    const threadGeo = new THREE.TubeGeometry(threadCurve, 48, 0.0075, 8, false);
    const threadMesh = new THREE.Mesh(threadGeo, zariGoldMat);
    hoopGroup.add(threadMesh);

    // Part 10: Companion Studio Silk Zari Thread Spools grounded beside the hoop
    const buildSpool = (threadColorHex: number, x: number, z: number, rotY: number) => {
      const spool = new THREE.Group();
      const flangeGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.035, 32);
      const bottomFlange = new THREE.Mesh(flangeGeo, rosewoodMat);
      bottomFlange.position.y = 0.0175;
      const topFlange = new THREE.Mesh(flangeGeo, rosewoodMat);
      topFlange.position.y = 0.345;
      const coreGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.30, 32);
      const threadSpoolMat = new THREE.MeshPhysicalMaterial({
        color: threadColorHex,
        metalness: threadColorHex === 0xdab250 ? 0.85 : 0.15,
        roughness: threadColorHex === 0xdab250 ? 0.28 : 0.42,
        sheen: 0.8,
      });
      const woundThread = new THREE.Mesh(coreGeo, threadSpoolMat);
      woundThread.position.y = 0.18;
      woundThread.castShadow = !isSoftwareGl;
      spool.add(bottomFlange, topFlange, woundThread);
      spool.position.set(x, 0, z);
      spool.rotation.y = rotY;
      return spool;
    };

    const goldSpool = buildSpool(0xdab250, 1.88, 0.52, 0.3);
    const crimsonSpool = buildSpool(0x7c1732, 1.66, 0.96, -0.4);
    atelierRoot.add(goldSpool, crimsonSpool);

    // Contact Shadow Grounding Plane (offset cleanly at y = 0 so nothing floats or Z-fights)
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    atelierRoot.add(shadowPlane);

    // Subtle Atelier Table Surface Ring
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0f3630,
      roughness: 0.78,
      metalness: 0.08,
    });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.7, 0.08, 72), pedestalMat);
    pedestal.position.y = -0.055;
    pedestal.receiveShadow = !isSoftwareGl;
    atelierRoot.add(pedestal);

    const pedestalGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.012, 10, 96), brassMat);
    pedestalGoldTrim.rotation.x = Math.PI / 2;
    pedestalGoldTrim.position.y = -0.015;
    atelierRoot.add(pedestalGoldTrim);

    // Pre-warm shaders for the Hoop assembly on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    hoopGroup.visible = true;
    renderer.shadowMap.needsUpdate = true;

    // Pure On-Demand Coalesced Render Engine (0% GPU/CPU usage while scrolling the page!)
    let activeTransition = false;
    let isPointerDragging = false;
    let dampingFramesLeft = 0;
    let isInViewport = true;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDisposed = false;

    const afterDraw = (cb: () => void) => {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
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
    };

    const clock = new THREE.Clock();

    const stepAndRender = () => {
      if (isDisposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);

      if (activeTransition) {
        const lambda = prefersReducedMotion ? 24 : 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, lambda, dt);

        if (
          camera.position.distanceTo(_camTargetPos) < 0.015 &&
          controls.target.distanceTo(_camTargetLook) < 0.015
        ) {
          camera.position.copy(_camTargetPos);
          controls.target.copy(_camTargetLook);
          activeTransition = false;
        } else {
          renderDirty = true;
        }
      }

      controls.update();

      // Keep settling damping briefly after pointer release, then go completely idle
      if (controls.enableDamping && (isPointerDragging || dampingFramesLeft > 0)) {
        if (!isPointerDragging) dampingFramesLeft -= 1;
        renderDirty = true;
      }

      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (isDisposed || !isInViewport) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        stepAndRender();
        const done = () => {
          renderBusy = false;
          if (renderDirty && !isDisposed && isInViewport) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    updateSilkTextureRef.current = (shadeId: SilkShadeId, pattern: MotifPatternId) => {
      const next = createSilkAndZariTextures(shadeId, pattern, maxAnisotropy);
      const shadeObj = SILK_SHADES.find((s) => s.id === shadeId) || SILK_SHADES[0];
      silkMat.map = next.colorMap;
      silkMat.bumpMap = next.bumpMap;
      silkMat.sheenColor.set(shadeObj.sheenHex);
      silkMat.needsUpdate = true;

      currentColorTex.dispose();
      currentBumpTex.dispose();
      currentColorTex = next.colorMap;
      currentBumpTex = next.bumpMap;

      requestRender();
    };

    setAtelierModeRef.current = (mode: AtelierModeId) => {
      hoopGroup.visible = mode === 'hoop';
      renderer.shadowMap.needsUpdate = true;

      const cfg = CAMERA_PRESETS_BY_MODE[mode][cameraPresetRef.current];
      _camTargetPos.set(...cfg.pos);
      _camTargetLook.set(...cfg.target);
      activeTransition = true;
      clock.getDelta();
      requestRender();
    };

    setCameraPresetRef.current = (preset: CameraPresetId) => {
      const cfg = CAMERA_PRESETS_BY_MODE[atelierModeRef.current][preset];
      _camTargetPos.set(...cfg.pos);
      _camTargetLook.set(...cfg.target);
      activeTransition = true;
      clock.getDelta();
      requestRender();
    };

    zoomCameraRef.current = (factor: number) => {
      const offset = _camTargetPos.copy(camera.position).sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
      offset.setLength(nextLen).add(controls.target);
      _camTargetLook.copy(controls.target);
      activeTransition = true;
      clock.getDelta();
      requestRender();
    };

    const onControlsStart = () => {
      activeTransition = false;
      isPointerDragging = true;
      dampingFramesLeft = 28;
      requestRender();
    };
    const onControlsEnd = () => {
      isPointerDragging = false;
      dampingFramesLeft = 28;
      requestRender();
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);
    controls.addEventListener('change', onControlsChange);

    // Pause WebGL completely whenever the 3D stage is scrolled out of view
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isInViewport = visible;
        if (visible) requestRender();
      },
      { threshold: 0.02 }
    );
    visibilityObserver.observe(container);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
      renderer.shadowMap.needsUpdate = true;
      requestRender();
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed || !container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial high-craft frame render
    requestRender();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('end', onControlsEnd);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      // Dispose geometries, materials, and textures cleanly
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      currentColorTex.dispose();
      currentBumpTex.dispose();
      woodTex.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] md:h-[500px] lg:h-[580px] rounded-2xl overflow-hidden bg-[#0A2924] border border-[#D4AF5A]/25 select-none">
      {/* Isolated WebGL Canvas Container */}
      {!webglFailed ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="relative w-full h-full">
          <img
            src="/src/assets/images/atelier_aari_craftsmanship_1796145590102.webp"
            alt="இழை Designers hand-crafted Aari embroidery hoop in rosewood and silk"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2924]/90 via-[#0A2924]/20 to-transparent" />
        </div>
      )}

      {/* Subtle Top Instruction Line + Non-Hijacking Zoom & Reset Controls */}
      <div className="pointer-events-none absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 flex items-center justify-between gap-2 sm:gap-4 z-10">
        <p
          className={
            lang === 'en'
              ? 'font-display italic text-xs sm:text-[15px] tracking-wide text-[#F3E5C8]/90'
              : 'text-xs font-medium text-[#F3E5C8]/90'
          }
        >
          <span className="sm:hidden">{lang === 'ta' ? 'தொட்டு ஆராயுங்கள்' : 'Drag to explore'}</span>
          <span className="hidden sm:inline">
            {copy.hero.dragHint.split(/(\d+)/).map((part, idx) =>
              /^\d+$/.test(part) ? (
                <span key={idx} className="font-numeral not-italic text-[13px] font-medium">
                  {part}
                </span>
              ) : (
                part
              )
            )}
          </span>
        </p>
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => zoomCameraRef.current?.(0.8)}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#082420]/90 hover:bg-[#13423B] text-sm font-medium text-[#D4AF5A] border border-[#D4AF5A]/30 transition-colors cursor-pointer"
            aria-label="Zoom in 3D hoop"
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomCameraRef.current?.(1.25)}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#082420]/90 hover:bg-[#13423B] text-sm font-medium text-[#D4AF5A] border border-[#D4AF5A]/30 transition-colors cursor-pointer"
            aria-label="Zoom out 3D hoop"
            title="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => handleCameraPreset('hero')}
            className="inline-flex items-center justify-center px-2.5 sm:px-3 h-8 sm:h-9 rounded-lg bg-[#082420]/90 hover:bg-[#13423B] text-xs font-medium text-[#F5E6C8] border border-[#D4AF5A]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Reset 3D camera"
          >
            <span>{copy.dock.heroView}</span>
          </button>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Solid/Translucent — NO backdrop-filter over WebGL) */}
      <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 w-[min(96%,1120px)] z-20 flex flex-col items-center">
        <div className="mb-1.5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-[#082420]/95 hover:bg-[#13423B] text-[#F5E6C8] text-xs font-medium border border-[#D4AF5A]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{dockCollapsed ? copy.dock.show : copy.dock.hide}</span>
          </button>
        </div>

        {!dockCollapsed && (
          <div className="max-h-[45%] w-full overflow-y-auto rounded-2xl bg-[#082420]/95 border border-[#D4AF5A]/40 px-4 sm:px-6 lg:px-7 py-3.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-5 gap-y-3">
              {/* Silk Shade Swatches */}
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8D7B8]/65 whitespace-nowrap shrink-0">
                  {copy.dock.silk}
                </span>
                <div className="flex items-center gap-2.5" role="radiogroup" aria-label={copy.dock.silk}>
                  {SILK_SHADES.map((shade) => {
                    const active = silkShade === shade.id;
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        onClick={() => onSilkShadeChange(shade.id)}
                        title={lang === 'ta' ? shade.nameTa : shade.nameEn}
                        aria-label={lang === 'ta' ? shade.nameTa : shade.nameEn}
                        aria-checked={active}
                        role="radio"
                        className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                          active
                            ? 'border-[#D17A5F] scale-110 ring-2 ring-[#AD6E57]/45'
                            : 'border-[#AD6E57] hover:border-[#D17A5F] hover:scale-105'
                        }`}
                        style={{ backgroundColor: shade.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <span className="hidden lg:block h-7 w-px bg-[#D4AF5A]/30 shrink-0" aria-hidden="true" />

              {/* Zari Motif Selector */}
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8D7B8]/65 whitespace-nowrap shrink-0">
                  {copy.dock.motif}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[#051614] border border-[#D4AF5A]/25">
                  {MOTIF_PATTERNS.map((item) => {
                    const active = motif === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onMotifChange(item.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#D4AF5A] text-[#061A17]'
                            : 'text-[#E8D7B8]/85 hover:text-white'
                        }`}
                      >
                        {lang === 'ta' ? item.nameTa : item.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span className="hidden lg:block h-7 w-px bg-[#D4AF5A]/30 shrink-0" aria-hidden="true" />

              {/* Camera Angle Presets */}
              <div className="flex items-center gap-1 rounded-xl bg-[#051614] p-1 border border-[#D4AF5A]/25 shrink-0">
                {(['hero', 'macro', 'top'] as CameraPresetId[]).map((preset) => {
                  const active = cameraPreset === preset;
                  const label =
                    preset === 'hero'
                      ? copy.dock.heroView
                      : preset === 'macro'
                      ? copy.dock.macroView
                      : copy.dock.topView;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleCameraPreset(preset)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F4EDE3] text-[#082420] border-[#F4EDE3]'
                          : 'bg-transparent text-[#E8D7B8]/85 border-transparent hover:bg-[#D4AF5A]/10'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
