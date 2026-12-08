import * as THREE from 'three';
import { MotifPatternId, SILK_SHADES, SilkShadeId } from '../data/studioData';

export interface SareeSharedMaterials {
  rosewoodMat: THREE.MeshStandardMaterial;
  innerWoodMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshPhysicalMaterial;
  zariGoldMat: THREE.MeshPhysicalMaterial;
  pearlMat: THREE.MeshPhysicalMaterial;
  kundanMat: THREE.MeshPhysicalMaterial;
  steelNeedleMat: THREE.MeshStandardMaterial;
}

export interface SareeAariRig {
  group: THREE.Group;
  updateStyle: (shadeId: SilkShadeId, motif: MotifPatternId) => void;
  disposeTextures: () => void;
}

function createSareeAariTextures(
  shadeId: SilkShadeId,
  motif: MotifPatternId,
  maxAnisotropy: number
): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const shade = SILK_SHADES.find((s) => s.id === shadeId) || SILK_SHADES[0];
  const w = 1536;
  const h = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // 1. Rich Kanchipuram Silk Saree Base with Iridescent Diagonal Sheen
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, shade.hex);
  baseGrad.addColorStop(0.38, shade.sheenHex);
  baseGrad.addColorStop(0.72, shade.hex);
  baseGrad.addColorStop(1, shade.sheenHex);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, w, h);

  // Fine woven silk warp & weft micro-texture
  ctx.strokeStyle = 'rgba(255, 245, 222, 0.045)';
  ctx.lineWidth = 1;
  bCtx.strokeStyle = 'rgba(108, 108, 108, 0.22)';
  bCtx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(w, y);
    bCtx.stroke();
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.045)';
  for (let x = 0; x < w; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Contrast Korvai / Zari Border Band Shading (Top & Bottom)
  const borderBandH = 148;
  const drawBorderTint = (y0: number) => {
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + borderBandH);
    grad.addColorStop(0, 'rgba(218, 178, 86, 0.28)');
    grad.addColorStop(0.5, 'rgba(218, 178, 86, 0.16)');
    grad.addColorStop(1, 'rgba(218, 178, 86, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, w, borderBandH);

    bCtx.fillStyle = '#626262';
    bCtx.fillRect(0, y0, w, borderBandH);
  };
  drawBorderTint(18);
  drawBorderTint(h - borderBandH - 18);

  // Grand Right-Side Pallu (Mundhanai) Panel starting at x = 1040
  const palluX = 1040;
  const palluGrad = ctx.createLinearGradient(palluX, 0, w, 0);
  palluGrad.addColorStop(0, 'rgba(218, 178, 86, 0.34)');
  palluGrad.addColorStop(0.5, 'rgba(218, 178, 86, 0.22)');
  palluGrad.addColorStop(1, 'rgba(218, 178, 86, 0.40)');
  ctx.fillStyle = palluGrad;
  ctx.fillRect(palluX, borderBandH + 18, w - palluX, h - (borderBandH + 18) * 2);

  // Helper to paint synchronized gold zari strokes on color + bump canvases
  const drawLineBoth = (x1: number, y1: number, x2: number, y2: number, width: number, dashed = false) => {
    const paint = (c: CanvasRenderingContext2D, stroke: string) => {
      c.save();
      c.strokeStyle = stroke;
      c.lineWidth = width;
      if (dashed) c.setLineDash([10, 7]);
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.restore();
    };
    paint(ctx, shade.accentHex);
    paint(bCtx, '#E5E5E5');
  };

  // Top & Bottom Double Gold Zari Lines
  [26, 46, 152, 168, h - 168, h - 152, h - 46, h - 26].forEach((yPos, idx) => {
    drawLineBoth(14, yPos, w - 14, yPos, idx % 2 === 0 ? 7 : 3.5, idx === 1 || idx === 6);
  });

  // Traditional Kanchipuram Gopuram (Temple Triangle) Korvai Border along Top & Bottom
  const drawTempleRow = (baseY: number, dir: number) => {
    const step = 44;
    for (let x = 24; x < w - 24; x += step) {
      const paintTri = (c: CanvasRenderingContext2D, fill: string, stroke: string) => {
        c.save();
        c.beginPath();
        c.moveTo(x, baseY);
        c.lineTo(x + step * 0.5, baseY + dir * 38);
        c.lineTo(x + step, baseY);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = stroke;
        c.lineWidth = 3;
        c.stroke();

        // Pearl dot at temple spire tip
        c.fillStyle = stroke === '#FFFFFF' ? '#FFFFFF' : '#FAF3E3';
        c.beginPath();
        c.arc(x + step * 0.5, baseY + dir * 44, 4, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };
      paintTri(ctx, 'rgba(222, 184, 92, 0.42)', shade.accentHex);
      paintTri(bCtx, '#BDBDBD', '#FFFFFF');
    }
  };
  drawTempleRow(168, 1);
  drawTempleRow(h - 168, -1);

  // Scalloped Aari Diamond Lattice inside both Top & Bottom Borders
  const drawBorderDiamondLattice = (centerY: number) => {
    const step = 64;
    for (let x = 44; x < w - 44; x += step) {
      const paintDiamond = (c: CanvasRenderingContext2D, stroke: string, dot: string) => {
        c.save();
        c.strokeStyle = stroke;
        c.lineWidth = 3.2;
        c.beginPath();
        c.moveTo(x, centerY - 34);
        c.lineTo(x + 24, centerY);
        c.lineTo(x, centerY + 34);
        c.lineTo(x - 24, centerY);
        c.closePath();
        c.stroke();

        c.fillStyle = dot;
        c.beginPath();
        c.arc(x, centerY, 7, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };
      paintDiamond(ctx, shade.accentHex, '#FAF2DE');
      paintDiamond(bCtx, '#EBEBEB', '#FFFFFF');
    }
  };
  drawBorderDiamondLattice(99);
  drawBorderDiamondLattice(h - 99);

  // Vertical Pallu Divider Zari Bands (at x = 1040 and x = 1068 and right edge x = 1492)
  drawLineBoth(palluX, 168, palluX, h - 168, 9);
  drawLineBoth(palluX + 24, 168, palluX + 24, h - 168, 4, true);
  drawLineBoth(palluX + 44, 168, palluX + 44, h - 168, 6);
  drawLineBoth(w - 38, 168, w - 38, h - 168, 8);
  drawLineBoth(w - 58, 168, w - 58, h - 168, 3.5, true);

  // 2. Motif-Specific Saree Body & Grand Pallu Aari Embroidery
  const bodyCenterX = 525;
  const midY = h / 2;
  const palluCenterX = 1272;

  // Delicate Aari Buttas scattered across the Silk Saree Body (Left Field)
  const drawSareeButta = (bx: number, by: number, scale = 1) => {
    const paint = (c: CanvasRenderingContext2D, stroke: string, fill: string, isBump: boolean) => {
      c.save();
      c.translate(bx, by);
      c.scale(scale, scale);

      if (motif === 'lotus') {
        for (let p = -2; p <= 2; p++) {
          c.save();
          c.rotate(p * 0.36);
          c.beginPath();
          c.moveTo(0, 12);
          c.bezierCurveTo(14, -4, 10, -24, 0, -32);
          c.bezierCurveTo(-10, -24, -14, -4, 0, 12);
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 2.8;
          c.stroke();
          c.restore();
        }
      } else if (motif === 'peacock') {
        // Stylized Mango-Peacock Paisley Butta
        c.beginPath();
        c.moveTo(0, 22);
        c.bezierCurveTo(28, 12, 26, -22, 2, -32);
        c.bezierCurveTo(-18, -22, -26, 8, 0, 22);
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = stroke;
        c.lineWidth = 3;
        c.stroke();

        c.beginPath();
        c.arc(2, -8, 8, 0, Math.PI * 2);
        c.fillStyle = isBump ? '#FFFFFF' : shadeId === 'emerald' ? '#9B1B3D' : '#126449';
        c.fill();
        c.stroke();
      } else {
        // Kasu Floral Medallion Butta
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          c.beginPath();
          c.arc(Math.cos(a) * 14, Math.sin(a) * 14, 8, 0, Math.PI * 2);
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 2.5;
          c.stroke();
        }
      }

      // Central pearl dot
      c.beginPath();
      c.arc(0, 0, 5.5, 0, Math.PI * 2);
      c.fillStyle = isBump ? '#FFFFFF' : '#FAF3E3';
      c.fill();
      c.restore();
    };

    paint(ctx, shade.accentHex, 'rgba(224, 185, 92, 0.28)', false);
    paint(bCtx, '#F0F0F0', '#A4A4A4', true);
  };

  // Staggered bridal diamond grid of Aari buttas across saree body
  const buttaRows = [305, 445, 585, 725];
  buttaRows.forEach((ry, rIdx) => {
    const startX = rIdx % 2 === 0 ? 115 : 195;
    for (let bx = startX; bx <= 955; bx += 165) {
      drawSareeButta(bx, ry, 1.0);
    }
  });

  // Flowing Saree Aari Vine Creeper running parallel to the Pallu Divider (active stitch area)
  const drawAariCreeper = (vx: number) => {
    const paint = (c: CanvasRenderingContext2D, stroke: string, isBump: boolean) => {
      c.save();
      c.strokeStyle = stroke;
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(vx, 224);
      for (let y = 224; y <= h - 224; y += 16) {
        const wave = Math.sin((y - 224) * 0.032) * 26;
        c.lineTo(vx + wave, y);
      }
      c.stroke();

      // Leaves & pearl buds along the creeper
      for (let y = 250; y <= h - 250; y += 64) {
        const side = Math.sin((y - 224) * 0.032) >= 0 ? 1 : -1;
        c.beginPath();
        c.ellipse(vx + side * 28, y, 16, 8, side * 0.45, 0, Math.PI * 2);
        c.fillStyle = isBump ? '#C4C4C4' : 'rgba(222, 184, 92, 0.38)';
        c.fill();
        c.stroke();

        c.beginPath();
        c.arc(vx - side * 18, y + 14, 5, 0, Math.PI * 2);
        c.fillStyle = isBump ? '#FFFFFF' : '#FAF3E3';
        c.fill();
      }
      c.restore();
    };
    paint(ctx, shade.accentHex, false);
    paint(bCtx, '#F2F2F2', true);
  };
  drawAariCreeper(988);

  // 3. Grand Bridal Aari Centerpiece Medallion on the Saree Pallu (Right Panel)
  const drawPalluMedallion = () => {
    const paintRing = (r: number, lw: number, dashed = false) => {
      const apply = (c: CanvasRenderingContext2D, stroke: string) => {
        c.save();
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        if (dashed) c.setLineDash([7, 5]);
        c.beginPath();
        c.arc(palluCenterX, midY, r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      };
      apply(ctx, shade.accentHex);
      apply(bCtx, '#ECECEC');
    };

    paintRing(168, 6);
    paintRing(150, 3, true);
    paintRing(64, 5);

    if (motif === 'lotus') {
      const petals = 12;
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2;
        const paint = (c: CanvasRenderingContext2D, stroke: string, fill: string) => {
          c.save();
          c.translate(palluCenterX, midY);
          c.rotate(angle);
          c.beginPath();
          c.moveTo(0, -56);
          c.bezierCurveTo(44, -92, 34, -138, 0, -156);
          c.bezierCurveTo(-34, -138, -44, -92, 0, -56);
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 4;
          c.stroke();
          c.restore();
        };
        paint(ctx, shade.accentHex, 'rgba(222, 184, 92, 0.34)');
        paint(bCtx, '#F8F8F8', '#B6B6B6');
      }
    } else if (motif === 'peacock') {
      const plumes = 8;
      for (let i = 0; i < plumes; i++) {
        const angle = (i / plumes) * Math.PI * 2;
        const paint = (c: CanvasRenderingContext2D, stroke: string, isBump: boolean) => {
          c.save();
          c.translate(palluCenterX, midY);
          c.rotate(angle);
          c.beginPath();
          c.moveTo(0, -48);
          c.bezierCurveTo(54, -84, 48, -142, 0, -162);
          c.bezierCurveTo(-48, -142, -54, -84, 0, -48);
          c.fillStyle = isBump ? '#A6A6A6' : 'rgba(222, 184, 92, 0.25)';
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 4.5;
          c.stroke();

          c.beginPath();
          c.ellipse(0, -118, 16, 24, 0, 0, Math.PI * 2);
          c.fillStyle = isBump ? '#D8D8D8' : shadeId === 'emerald' ? 'rgba(145, 24, 58, 0.78)' : 'rgba(15, 92, 68, 0.72)';
          c.fill();
          c.stroke();
          c.restore();
        };
        paint(ctx, shade.accentHex, false);
        paint(bCtx, '#F4F4F4', true);
      }
    } else {
      // Kasu Coin Crown around Pallu Medallion
      const coins = 14;
      for (let i = 0; i < coins; i++) {
        const a = (i / coins) * Math.PI * 2;
        const cx = palluCenterX + Math.cos(a) * 124;
        const cy = midY + Math.sin(a) * 124;
        const paint = (c: CanvasRenderingContext2D, stroke: string, fill: string) => {
          c.save();
          c.beginPath();
          c.arc(cx, cy, 20, 0, Math.PI * 2);
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 4;
          c.stroke();
          c.restore();
        };
        paint(ctx, shade.accentHex, 'rgba(222, 184, 92, 0.42)');
        paint(bCtx, '#FFFFFF', '#D0D0D0');
      }
    }

    // Corner Paisley Scrolls framing top & bottom of Pallu
    drawSareeButta(palluCenterX - 115, 290, 1.3);
    drawSareeButta(palluCenterX + 115, 290, 1.3);
    drawSareeButta(palluCenterX - 115, h - 290, 1.3);
    drawSareeButta(palluCenterX + 115, h - 290, 1.3);

    // Center Kundan Accent Dot
    ctx.save();
    ctx.beginPath();
    ctx.arc(palluCenterX, midY, 24, 0, Math.PI * 2);
    ctx.fillStyle = shade.accentHex;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(palluCenterX, midY, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF2DE';
    ctx.fill();
    ctx.restore();

    bCtx.save();
    bCtx.beginPath();
    bCtx.arc(palluCenterX, midY, 24, 0, Math.PI * 2);
    bCtx.fillStyle = '#FFFFFF';
    bCtx.fill();
    bCtx.restore();
  };
  drawPalluMedallion();

  // Subtle depth shadow around the four wooden frame edges
  const edgeTop = ctx.createLinearGradient(0, 0, 0, 56);
  edgeTop.addColorStop(0, 'rgba(0,0,0,0.34)');
  edgeTop.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = edgeTop;
  ctx.fillRect(0, 0, w, 56);

  const edgeBot = ctx.createLinearGradient(0, h - 56, 0, h);
  edgeBot.addColorStop(0, 'rgba(0,0,0,0)');
  edgeBot.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = edgeBot;
  ctx.fillRect(0, h - 56, w, 56);

  // Keep bodyCenterX referenced cleanly by painting a subtle radial silk sheen center
  const centerGlow = ctx.createRadialGradient(bodyCenterX, midY, 30, bodyCenterX, midY, 440);
  centerGlow.addColorStop(0, 'rgba(255, 246, 224, 0.08)');
  centerGlow.addColorStop(1, 'rgba(255, 246, 224, 0)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, w, h);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

function createSareeDrapeTexture(
  shadeId: SilkShadeId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const shade = SILK_SHADES.find((s) => s.id === shadeId) || SILK_SHADES[0];
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, shade.hex);
  grad.addColorStop(0.45, shade.sheenHex);
  grad.addColorStop(1, shade.hex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven silk sheen
  ctx.strokeStyle = 'rgba(255, 244, 218, 0.05)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Continuous Kanchipuram Gold Zari Border Stripes along top & bottom edges of the drape
  const borderBand = 76;
  ctx.fillStyle = 'rgba(218, 178, 86, 0.24)';
  ctx.fillRect(0, 8, w, borderBand);
  ctx.fillRect(0, h - borderBand - 8, w, borderBand);

  ctx.strokeStyle = shade.accentHex;
  [14, 28, 76, 86, h - 86, h - 76, h - 28, h - 14].forEach((y, idx) => {
    ctx.lineWidth = idx % 2 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  });

  // Mini temple checks along draped zari borders
  for (let x = 16; x < w; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 86);
    ctx.lineTo(x + 14, 108);
    ctx.lineTo(x + 28, 86);
    ctx.closePath();
    ctx.fillStyle = 'rgba(222, 184, 92, 0.45)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, h - 86);
    ctx.lineTo(x + 14, h - 108);
    ctx.lineTo(x + 28, h - 86);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDrapedSareeCascadeGeometry(): THREE.BufferGeometry {
  // Smooth continuous silk drape cascading from left frame edge (x = -1.18) over the left
  // rosewood beam (x = -1.34, y = 0.402), falling softly into natural pleated folds on the
  // studio pedestal (y = 0.008) out to x = -2.14 (well within pedestal radius 2.55).
  const segU = 36; // along cascade path
  const segV = 32; // across saree width Z (-0.82 to +0.82)
  const positions = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU; // 0 = frame edge, 1 = resting pool on pedestal
    let baseX: number;
    let baseY: number;

    if (u < 0.22) {
      // Arch cleanly over the left wooden Maggam beam (beam center x=-1.34, top y=0.388)
      const t = u / 0.22;
      baseX = THREE.MathUtils.lerp(-1.18, -1.42, t);
      baseY = 0.382 + Math.sin(t * Math.PI) * 0.036 - t * 0.014;
    } else if (u < 0.68) {
      // Soft vertical-diagonal cascade down toward the studio table
      const t = (u - 0.22) / 0.46;
      const ease = t * t * (3 - 2 * t);
      baseX = THREE.MathUtils.lerp(-1.42, -1.78, t);
      baseY = THREE.MathUtils.lerp(0.368, 0.014, ease);
    } else {
      // Gentle pooling silk fold resting cleanly above pedestal y = -0.015
      const t = (u - 0.68) / 0.32;
      baseX = THREE.MathUtils.lerp(-1.78, -2.14, t);
      baseY = 0.014 + Math.sin(t * Math.PI * 1.5) * 0.016 * (1 - t * 0.4);
    }

    // Natural graceful pleat narrowing slightly as silk drapes down
    const halfWidthZ = THREE.MathUtils.lerp(0.83, 0.72, Math.pow(u, 0.8));
    const rippleStrength = u < 0.14 ? 0 : Math.sin(Math.min(1, (u - 0.14) / 0.86) * Math.PI) * 0.042;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0..1 across saree width Z
      const zBase = (v - 0.5) * 2 * halfWidthZ;
      const pleatWave = Math.sin(v * Math.PI * 5.0 + u * 1.4) * rippleStrength;
      const xWave = Math.cos(v * Math.PI * 4.0) * rippleStrength * 0.65;

      const idx = iu * (segV + 1) + iv;
      positions[idx * 3] = baseX + xWave;
      positions[idx * 3 + 1] = Math.max(0.002, baseY + pleatWave);
      positions[idx * 3 + 2] = zBase;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * (segV + 1) + iv;
      const b = a + 1;
      const c = (iu + 1) * (segV + 1) + iv;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildSareeAariRig(
  initialShade: SilkShadeId,
  initialMotif: MotifPatternId,
  materials: SareeSharedMaterials,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): SareeAariRig {
  const {
    rosewoodMat,
    innerWoodMat,
    brassMat,
    zariGoldMat,
    pearlMat,
    kundanMat,
    steelNeedleMat,
  } = materials;

  const group = new THREE.Group();
  const FRAME_Y = 0.34;
  const SILK_Y = 0.382;

  // =========================================================================
  // PART 1: Traditional Rosewood Aari Maggam Cot Frame (4 Legs + 4 Beams)
  // =========================================================================
  const legProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.056, 0.0),
    new THREE.Vector2(0.052, 0.05),
    new THREE.Vector2(0.036, 0.14),
    new THREE.Vector2(0.050, 0.23),
    new THREE.Vector2(0.044, 0.34),
    new THREE.Vector2(0.054, 0.38),
    new THREE.Vector2(0.048, 0.42),
    new THREE.Vector2(0.022, 0.445),
    new THREE.Vector2(0.0, 0.45),
  ];
  const legGeo = new THREE.LatheGeometry(legProfile, 24);
  const legCorners: [number, number][] = [
    [-1.34, -0.88],
    [1.34, -0.88],
    [-1.34, 0.88],
    [1.34, 0.88],
  ];

  const brassCollarGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.045, 24);
  const brassPegGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.09, 14);
  brassPegGeo.rotateZ(Math.PI / 2);

  legCorners.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, rosewoodMat);
    leg.position.set(lx, -0.015, lz); // Flush with pedestal top y = -0.015
    leg.castShadow = !isSoftwareGl;
    leg.receiveShadow = !isSoftwareGl;
    group.add(leg);

    const collar = new THREE.Mesh(brassCollarGeo, brassMat);
    collar.position.set(lx, FRAME_Y, lz);
    group.add(collar);

    const peg = new THREE.Mesh(brassPegGeo, brassMat);
    peg.position.set(lx + Math.sign(lx) * 0.055, FRAME_Y, lz);
    group.add(peg);
  });

  // Front & Back horizontal cylindrical rosewood stretcher beams
  const longBeamGeo = new THREE.CylinderGeometry(0.050, 0.050, 2.94, 24);
  longBeamGeo.rotateZ(Math.PI / 2);
  [-0.88, 0.88].forEach((bz) => {
    const beam = new THREE.Mesh(longBeamGeo, rosewoodMat);
    beam.position.set(0, FRAME_Y, bz);
    beam.castShadow = !isSoftwareGl;
    beam.receiveShadow = !isSoftwareGl;
    group.add(beam);
  });

  // Left & Right side rosewood rails
  const sideBeamGeo = new THREE.CylinderGeometry(0.046, 0.046, 2.02, 24);
  sideBeamGeo.rotateX(Math.PI / 2);
  [-1.34, 1.34].forEach((bx) => {
    const rail = new THREE.Mesh(sideBeamGeo, innerWoodMat);
    rail.position.set(bx, FRAME_Y, 0);
    rail.castShadow = !isSoftwareGl;
    rail.receiveShadow = !isSoftwareGl;
    group.add(rail);
  });

  // =========================================================================
  // PART 2: Authentic Ivory Cotton Tension Lacing Cords (Left & Right Rails)
  // =========================================================================
  const cottonCordMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead5,
    roughness: 0.82,
    metalness: 0.0,
  });
  const cordGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.175, 8);
  cordGeo.rotateZ(Math.PI / 2);
  const cordCount = 22;
  const cordInstanced = new THREE.InstancedMesh(cordGeo, cottonCordMat, cordCount);
  const dummy = new THREE.Object3D();
  let cIdx = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 11; i++) {
      const zPos = THREE.MathUtils.lerp(-0.74, 0.74, i / 10);
      dummy.position.set(side * 1.26, 0.372, zPos);
      dummy.rotation.set(0, side * (i % 2 === 0 ? 0.28 : -0.28), side * 0.12);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cordInstanced.setMatrixAt(cIdx++, dummy.matrix);
    }
  }
  cordInstanced.instanceMatrix.needsUpdate = true;
  cordInstanced.computeBoundingSphere();
  group.add(cordInstanced);

  // =========================================================================
  // PART 3: Stretched Kanchipuram Silk Saree Canvas (PBR Sheen + Zari Bump)
  // =========================================================================
  const initialTex = createSareeAariTextures(initialShade, initialMotif, maxAnisotropy);
  let currentColorTex = initialTex.colorMap;
  let currentBumpTex = initialTex.bumpMap;

  const initialShadeObj = SILK_SHADES.find((s) => s.id === initialShade) || SILK_SHADES[0];
  const sareeSilkMat = new THREE.MeshPhysicalMaterial({
    map: currentColorTex,
    bumpMap: currentBumpTex,
    bumpScale: 0.032,
    roughness: 0.46,
    metalness: 0.08,
    sheen: 0.92,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(initialShadeObj.sheenHex),
    side: THREE.DoubleSide,
  });

  const sareePlaneGeo = new THREE.PlaneGeometry(2.38, 1.68, 28, 18);
  sareePlaneGeo.rotateX(-Math.PI / 2);
  // Subtle natural center tension sag (-0.007) for lifelike taut cloth feel
  const posAttr = sareePlaneGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const pz = posAttr.getZ(i);
    const nx = px / 1.19;
    const nz = pz / 0.84;
    const sag = -0.0075 * Math.max(0, 1 - (nx * nx + nz * nz) * 0.55);
    posAttr.setY(i, sag);
  }
  posAttr.needsUpdate = true;
  sareePlaneGeo.computeVertexNormals();

  const sareeCanvasMesh = new THREE.Mesh(sareePlaneGeo, sareeSilkMat);
  sareeCanvasMesh.position.y = SILK_Y;
  sareeCanvasMesh.receiveShadow = !isSoftwareGl;
  group.add(sareeCanvasMesh);

  // =========================================================================
  // PART 4: Cascading Draped Silk Saree Waterfall on Left Side of Frame
  // =========================================================================
  let currentDrapeTex = createSareeDrapeTexture(initialShade, maxAnisotropy);
  const drapeMat = new THREE.MeshPhysicalMaterial({
    map: currentDrapeTex,
    roughness: 0.44,
    metalness: 0.07,
    sheen: 0.95,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color(initialShadeObj.sheenHex),
    side: THREE.DoubleSide,
  });

  const drapeGeo = createDrapedSareeCascadeGeometry();
  const drapeMesh = new THREE.Mesh(drapeGeo, drapeMat);
  drapeMesh.castShadow = !isSoftwareGl;
  drapeMesh.receiveShadow = !isSoftwareGl;
  group.add(drapeMesh);

  // =========================================================================
  // PART 5: Hand-Knotted Silk & Gold Zari Pallu Tassels (Kuchu) on Right Edge
  // =========================================================================
  const tasselMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialShadeObj.hex),
    roughness: 0.5,
    metalness: 0.05,
    sheen: 0.85,
    sheenColor: new THREE.Color(initialShadeObj.sheenHex),
  });
  const tasselBeadGeo = new THREE.SphereGeometry(0.015, 12, 10);
  const tasselSkirtGeo = new THREE.ConeGeometry(0.022, 0.12, 12);
  const tasselCount = 13;
  const tasselBeads = new THREE.InstancedMesh(tasselBeadGeo, brassMat, tasselCount);
  const tasselSkirts = new THREE.InstancedMesh(tasselSkirtGeo, tasselMat, tasselCount);

  for (let i = 0; i < tasselCount; i++) {
    const tz = THREE.MathUtils.lerp(-0.72, 0.72, i / (tasselCount - 1));
    dummy.position.set(1.205, SILK_Y - 0.018, tz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tasselBeads.setMatrixAt(i, dummy.matrix);

    dummy.position.set(1.225, SILK_Y - 0.088, tz);
    dummy.rotation.set(0, 0, 0.22);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tasselSkirts.setMatrixAt(i, dummy.matrix);
  }
  tasselBeads.instanceMatrix.needsUpdate = true;
  tasselSkirts.instanceMatrix.needsUpdate = true;
  tasselBeads.computeBoundingSphere();
  tasselSkirts.computeBoundingSphere();
  group.add(tasselBeads, tasselSkirts);

  // =========================================================================
  // PART 6: Raised 3D Metallic Gold Zari Border Rails & Pallu Filigree
  // =========================================================================
  const zariSurfaceGroup = new THREE.Group();
  zariSurfaceGroup.position.y = SILK_Y + 0.008;
  group.add(zariSurfaceGroup);

  // Twin Top & Bottom Raised Gold Zari Korvai Border Rails
  const hBorderGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 2.30, 10);
  hBorderGeo.rotateZ(Math.PI / 2);
  [-0.78, -0.57, 0.57, 0.78].forEach((bz) => {
    const bar = new THREE.Mesh(hBorderGeo, zariGoldMat);
    bar.position.set(0, 0.002, bz);
    zariSurfaceGroup.add(bar);
  });

  // Vertical Pallu Divider Raised Gold Zari Bars
  const vPalluGeo = new THREE.CylinderGeometry(0.009, 0.009, 1.14, 10);
  vPalluGeo.rotateX(Math.PI / 2);
  [0.42, 0.49, 1.13].forEach((bx) => {
    const bar = new THREE.Mesh(vPalluGeo, zariGoldMat);
    bar.position.set(bx, 0.002, 0);
    zariSurfaceGroup.add(bar);
  });

  // Raised 3D Pallu Medallion Gold Zari Ring & 8 Sculpted Filigree Petals
  const palluCenterX = 0.78;
  const palluRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.009, 10, 64), zariGoldMat);
  palluRingOuter.rotation.x = Math.PI / 2;
  palluRingOuter.position.set(palluCenterX, 0.003, 0);
  const palluRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.008, 10, 48), zariGoldMat);
  palluRingInner.rotation.x = Math.PI / 2;
  palluRingInner.position.set(palluCenterX, 0.003, 0);
  zariSurfaceGroup.add(palluRingOuter, palluRingInner);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const aL = a - 0.22;
    const aR = a + 0.22;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(palluCenterX + Math.cos(a) * 0.105, 0.004, Math.sin(a) * 0.105),
      new THREE.Vector3(palluCenterX + Math.cos(aL) * 0.185, 0.013, Math.sin(aL) * 0.185),
      new THREE.Vector3(palluCenterX + Math.cos(a) * 0.245, 0.009, Math.sin(a) * 0.245),
      new THREE.Vector3(palluCenterX + Math.cos(aR) * 0.185, 0.013, Math.sin(aR) * 0.185),
      new THREE.Vector3(palluCenterX + Math.cos(a) * 0.105, 0.004, Math.sin(a) * 0.105),
    ]);
    const petalTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.006, 7, false), zariGoldMat);
    zariSurfaceGroup.add(petalTube);
  }

  // Raised 3D Saree Aari Creeper Vine (active embroidery line at x ≈ 0.34)
  const vinePts: THREE.Vector3[] = [];
  for (let s = 0; s <= 18; s++) {
    const t = s / 18;
    const vz = THREE.MathUtils.lerp(-0.48, 0.48, t);
    const vx = 0.34 + Math.sin(t * Math.PI * 4) * 0.042;
    vinePts.push(new THREE.Vector3(vx, 0.006, vz));
  }
  const vineTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vinePts), 42, 0.007, 8, false),
    zariGoldMat
  );
  zariSurfaceGroup.add(vineTube);

  // =========================================================================
  // PART 7: Instanced Ivory Seed Pearls Along Temple Borders & Pallu
  // =========================================================================
  const pearlCoords: [number, number, number][] = [];
  // Top & bottom korvai border pearl rows
  for (let i = 0; i < 28; i++) {
    const px = THREE.MathUtils.lerp(-1.10, 1.10, i / 27);
    pearlCoords.push([px, -0.605, 0.92]);
    pearlCoords.push([px, 0.605, 0.92]);
  }
  // Vertical pallu divider pearl line
  for (let i = 0; i < 16; i++) {
    const pz = THREE.MathUtils.lerp(-0.50, 0.50, i / 15);
    pearlCoords.push([0.455, pz, 0.96]);
  }
  // Pallu medallion circular pearls
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pearlCoords.push([palluCenterX + Math.cos(a) * 0.29, Math.sin(a) * 0.29, 1.05]);
  }
  // Saree body butta pearl centers
  const bodyZRows = [-0.34, -0.11, 0.11, 0.34];
  bodyZRows.forEach((bz, rIdx) => {
    const startX = rIdx % 2 === 0 ? -1.01 : -0.88;
    for (let bx = startX; bx <= 0.26; bx += 0.255) {
      pearlCoords.push([bx, bz, 1.08]);
    }
  });

  const pearlGeo = new THREE.SphereGeometry(0.015, 12, 10);
  const sareePearls = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlCoords.length);
  pearlCoords.forEach(([px, pz, sc], idx) => {
    dummy.position.set(px, 0.008, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(sc, sc * 0.78, sc);
    dummy.updateMatrix();
    sareePearls.setMatrixAt(idx, dummy.matrix);
  });
  sareePearls.instanceMatrix.needsUpdate = true;
  sareePearls.computeBoundingSphere();
  zariSurfaceGroup.add(sareePearls);

  // =========================================================================
  // PART 8: Instanced Faceted Kundan Stones & Antique Gold Bezels
  // =========================================================================
  const kundanCoords: [number, number, number][] = [];
  // Border diamond kundans
  for (let i = 0; i < 8; i++) {
    const kx = THREE.MathUtils.lerp(-0.98, 0.98, i / 7);
    kundanCoords.push([kx, -0.675, 0]);
    kundanCoords.push([kx, 0.675, 0]);
  }
  // Pallu medallion ring kundans
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    kundanCoords.push([palluCenterX + Math.cos(a) * 0.18, Math.sin(a) * 0.18, -a]);
  }

  const kundanGeo = new THREE.OctahedronGeometry(0.024, 1);
  const bezelGeo = new THREE.TorusGeometry(0.028, 0.0065, 8, 18);
  bezelGeo.rotateX(Math.PI / 2);

  const kundanStones = new THREE.InstancedMesh(kundanGeo, kundanMat, kundanCoords.length);
  const kundanBezels = new THREE.InstancedMesh(bezelGeo, zariGoldMat, kundanCoords.length);

  kundanCoords.forEach(([kx, kz, rotY], idx) => {
    dummy.position.set(kx, 0.010, kz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1.2, 0.42, 0.85);
    dummy.updateMatrix();
    kundanStones.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(kx, 0.006, kz);
    dummy.scale.set(1.2, 1, 0.88);
    dummy.updateMatrix();
    kundanBezels.setMatrixAt(idx, dummy.matrix);
  });
  kundanStones.instanceMatrix.needsUpdate = true;
  kundanBezels.instanceMatrix.needsUpdate = true;
  kundanStones.computeBoundingSphere();
  kundanBezels.computeBoundingSphere();
  zariSurfaceGroup.add(kundanStones, kundanBezels);

  // Grand Pallu Center Kundan Medallion
  const palluGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 2), kundanMat);
  palluGem.scale.set(1, 0.42, 1);
  palluGem.position.set(palluCenterX, 0.015, 0);
  const palluGemBezel = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.011, 10, 28), zariGoldMat);
  palluGemBezel.rotation.x = Math.PI / 2;
  palluGemBezel.position.set(palluCenterX, 0.010, 0);
  zariSurfaceGroup.add(palluGem, palluGemBezel);

  // =========================================================================
  // PART 9: Artisan Aari Hook Needle Actively Stitching the Saree Pallu Vine
  // =========================================================================
  const needleGroup = new THREE.Group();
  const handleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.025, 0.02),
    new THREE.Vector2(0.035, 0.24),
    new THREE.Vector2(0.041, 0.52),
    new THREE.Vector2(0.031, 0.78),
    new THREE.Vector2(0.019, 0.94),
    new THREE.Vector2(0.0, 0.97),
  ];
  const needleHandle = new THREE.Mesh(new THREE.LatheGeometry(handleProfile, 24), rosewoodMat);
  needleHandle.position.y = 0.35;
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.019, 0.14, 20), brassMat);
  ferrule.position.y = 0.29;
  const steelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0045, 0.32, 14), steelNeedleMat);
  steelShaft.position.y = 0.14;
  needleGroup.add(needleHandle, ferrule, steelShaft);

  // Positioned cleanly on the active vine stitch point (0.35, SILK_Y + 0.03, 0.20)
  needleGroup.position.set(0.35, SILK_Y + 0.035, 0.20);
  needleGroup.rotation.set(0.38, -0.22, -0.52);
  group.add(needleGroup);

  // Flowing Gold Zari Thread curving from the active saree stitch through needle to gold spool
  const sareeThreadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, SILK_Y + 0.014, 0.20),
    new THREE.Vector3(0.54, SILK_Y + 0.26, 0.24),
    new THREE.Vector3(0.95, SILK_Y + 0.34, 0.42),
    new THREE.Vector3(1.42, 0.44, 0.52),
    new THREE.Vector3(1.74, 0.22, 0.56),
    new THREE.Vector3(1.88, 0.18, 0.52),
  ]);
  const sareeThreadMesh = new THREE.Mesh(
    new THREE.TubeGeometry(sareeThreadCurve, 48, 0.0072, 8, false),
    zariGoldMat
  );
  group.add(sareeThreadMesh);

  // =========================================================================
  // PART 10: Miniature Brass Seed-Pearl Dish Grounded Beside the Maggam Frame
  // =========================================================================
  const dishProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.21, 0.035),
    new THREE.Vector2(0.23, 0.075),
    new THREE.Vector2(0.215, 0.082),
    new THREE.Vector2(0.18, 0.035),
    new THREE.Vector2(0.12, 0.016),
    new THREE.Vector2(0.0, 0.016),
  ];
  const pearlDish = new THREE.Mesh(new THREE.LatheGeometry(dishProfile, 32), brassMat);
  pearlDish.position.set(1.12, -0.015, 1.32);
  pearlDish.castShadow = !isSoftwareGl;
  pearlDish.receiveShadow = !isSoftwareGl;
  group.add(pearlDish);

  // Tiny cluster of 18 loose ivory seed pearls nestled inside the brass dish
  const loosePearlGeo = new THREE.SphereGeometry(0.018, 10, 8);
  const dishPearls = new THREE.InstancedMesh(loosePearlGeo, pearlMat, 18);
  for (let i = 0; i < 18; i++) {
    const ring = i < 6 ? 0.045 : 0.095;
    const angle = (i * 2.39996) % (Math.PI * 2);
    const r = i === 0 ? 0 : ring * (0.85 + (i % 3) * 0.12);
    dummy.position.set(
      1.12 + Math.cos(angle) * r,
      0.016 + (i % 2) * 0.008,
      1.32 + Math.sin(angle) * r
    );
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.9 + (i % 3) * 0.1);
    dummy.updateMatrix();
    dishPearls.setMatrixAt(i, dummy.matrix);
  }
  dishPearls.instanceMatrix.needsUpdate = true;
  dishPearls.computeBoundingSphere();
  group.add(dishPearls);

  const updateStyle = (shadeId: SilkShadeId, pattern: MotifPatternId) => {
    const shadeObj = SILK_SHADES.find((s) => s.id === shadeId) || SILK_SHADES[0];

    const nextMain = createSareeAariTextures(shadeId, pattern, maxAnisotropy);
    sareeSilkMat.map = nextMain.colorMap;
    sareeSilkMat.bumpMap = nextMain.bumpMap;
    sareeSilkMat.sheenColor.set(shadeObj.sheenHex);
    sareeSilkMat.needsUpdate = true;
    currentColorTex.dispose();
    currentBumpTex.dispose();
    currentColorTex = nextMain.colorMap;
    currentBumpTex = nextMain.bumpMap;

    const nextDrape = createSareeDrapeTexture(shadeId, maxAnisotropy);
    drapeMat.map = nextDrape;
    drapeMat.sheenColor.set(shadeObj.sheenHex);
    drapeMat.needsUpdate = true;
    currentDrapeTex.dispose();
    currentDrapeTex = nextDrape;

    tasselMat.color.set(shadeObj.hex);
    tasselMat.sheenColor.set(shadeObj.sheenHex);
    tasselMat.needsUpdate = true;
  };

  const disposeTextures = () => {
    currentColorTex.dispose();
    currentBumpTex.dispose();
    currentDrapeTex.dispose();
  };

  return { group, updateStyle, disposeTextures };
}
