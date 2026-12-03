/**
 * Edge-Aware & Directional ASCII Glyph Matrix Renderer (Sobel Gradient + Structural Symbol Mapping)
 *
 * Key visual insight from refer.mp4:
 * Instead of mapping flat luminance to a single dense character (which causes a solid white blob),
 * the reference uses:
 *  1) Sobel 2D edge detection (gx, gy) on the 3D normal/depth/luminance buffer to carve crisp
 *     negative-space dark valleys between overlapping petals and render structural edge glyphs:
 *     '-' / '=' for horizontal petal rims, '|' / ':' for vertical folds, '+' / '*' for bright rim peaks.
 *  2) Sparse interior fill ('.', ':', '·') so each petal remains translucent and layered.
 */
import * as THREE from 'three'

export default class AsciiBloomingFlower {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Grid resolution matched to reference glyph density
    this.gridCols = 118;
    this.gridRows = 136;
    this.pixelBuffer = new Uint8Array(this.gridCols * this.gridRows * 4);
    this.lumaGrid = new Float32Array(this.gridCols * this.gridRows);
    this.edgeMaskGrid = new Float32Array(this.gridCols * this.gridRows);

    // Ripple pulses triggered on click/tap
    this.ripples = [];

    this.initThreeScene();
  }

  initThreeScene() {
    this.renderTarget = new THREE.WebGLRenderTarget(this.gridCols, this.gridRows, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat
    });

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.gridCols, this.gridRows);
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();

    // Camera elevated at ~45 degrees above the horizontal blooming plane with full top headroom
    const aspect = this.gridCols / this.gridRows;
    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 50);
    this.camera.position.set(-0.35, 4.55, 4.75);
    this.camera.lookAt(0.0, -0.20, 0.0);

    // High-contrast directional lighting to accentuate petal curvature & inter-petal shadow valleys
    const ambient = new THREE.AmbientLight(0x23221c, 0.55);
    this.scene.add(ambient);

    this.keyLight = new THREE.DirectionalLight(0xfff7dc, 1.65);
    this.keyLight.position.set(-3.6, 3.8, 2.8);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xfffdf0, 1.5);
    this.rimLight.position.set(2.8, 4.4, -1.6);
    this.scene.add(this.rimLight);

    const underLight = new THREE.DirectionalLight(0xbab296, 0.48);
    underLight.position.set(0.4, -2.2, 3.2);
    this.scene.add(underLight);

    this.flowerGroup = new THREE.Group();
    this.flowerGroup.position.set(0.05, 0.32, 0.0);
    this.flowerGroup.rotation.z = -0.15;
    this.scene.add(this.flowerGroup);

    this.buildStemAndCalyx();
    this.build45DegPetals();
  }

  buildStemAndCalyx() {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.16, 0.0),
      new THREE.Vector3(-0.08, -0.82, 0.35),
      new THREE.Vector3(-0.18, -1.58, 0.72),
      new THREE.Vector3(-0.26, -2.42, 1.12),
      new THREE.Vector3(-0.30, -3.45, 1.55)
    ]);

    const stemGeo = new THREE.TubeGeometry(stemCurve, 38, 0.06, 12, false);
    // Encode ID=0.15 in Red channel, shading in Green/Blue so Sobel detects stem edges cleanly
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0xd8d2bc,
      roughness: 0.52,
      metalness: 0.05
    });
    this.stemMesh = new THREE.Mesh(stemGeo, stemMat);
    this.flowerGroup.add(this.stemMesh);

    const bulbGeo = new THREE.SphereGeometry(0.16, 16, 14);
    bulbGeo.scale(1.15, 0.85, 1.15);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xc8c2aa,
      roughness: 0.65
    });
    const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.set(0.0, -0.14, 0.0);
    this.flowerGroup.add(bulbMesh);

    const sepalGeo = this.createBotanicalPetalGeometry(0.32, 0.68, 0.14, 0.45);
    const sepalMat = new THREE.MeshStandardMaterial({
      color: 0xb6b092,
      roughness: 0.68,
      side: THREE.DoubleSide
    });

    this.sepals = [];
    const sepalCount = 5;
    for (let i = 0; i < sepalCount; i++) {
      const sepal = new THREE.Mesh(sepalGeo, sepalMat);
      const pivot = new THREE.Group();
      const angle = (i / sepalCount) * Math.PI * 2 + 0.25;
      pivot.position.set(Math.cos(angle) * 0.12, -0.14, Math.sin(angle) * 0.12);
      pivot.rotation.y = -angle + Math.PI * 0.5;
      sepal.rotation.x = 1.65;
      pivot.add(sepal);
      this.flowerGroup.add(pivot);
      this.sepals.push(sepal);
    }
  }

  /**
   * Sculpted organic petal mesh + vertex color rim-brightening & base-darkening
   * so overlapping petals always have a crisp dark shadow gap behind every bright petal rim!
   */
  createBotanicalPetalGeometry(width, height, cupDepth, lobeSharpness = 1.0) {
    const segW = 16;
    const segH = 20;
    const geo = new THREE.PlaneGeometry(width, height, segW, segH);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      const u = x / (width * 0.5);
      const v = Math.min(1, Math.max(0, (y + height * 0.5) / height));

      const widthEnvelope =
        Math.pow(Math.sin(Math.pow(v, 0.65) * Math.PI * 0.88), 0.78) *
        (1.0 - 0.1 * Math.pow(u, 4));

      const rimWave =
        Math.sin(u * Math.PI * 2.0 + lobeSharpness) * 0.055 * Math.pow(v, 1.6);

      const newX = x * (0.22 + 0.92 * widthEnvelope);
      const newY = v * height + rimWave * height;

      const bowl = (1.0 - u * u) * Math.sin(v * Math.PI) * cupDepth;
      const reflexCurl =
        Math.pow(Math.max(0, v - 0.62) / 0.38, 2.0) * (-cupDepth * 0.68);
      const veinRipple = Math.cos(u * Math.PI * 3.0) * 0.018 * Math.sin(v * Math.PI);

      pos.setXYZ(i, newX, newY, bowl + reflexCurl + veinRipple);

      // Botanical gradient: darker in the deep cup throat (v -> 0), luminous along outer rim (v -> 1 & |u| -> 1)
      const edgeProximity = Math.max(Math.pow(v, 1.45), Math.pow(Math.abs(u), 2.2) * 0.85);
      const shade = 0.28 + 0.72 * edgeProximity;
      colors[i * 3] = shade;
      colors[i * 3 + 1] = shade;
      colors[i * 3 + 2] = shade;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }

  build45DegPetals() {
    this.petals = [];

    const whorls = [
      {
        count: 5,
        radius: 0.10,
        w: 0.66,
        h: 0.96,
        cup: 0.25,
        closedTilt: 0.16,
        openTilt: 0.56,
        yOff: 0.04,
        delay: 0.28,
        shade: 0xffffff
      },
      {
        count: 6,
        radius: 0.16,
        w: 0.90,
        h: 1.12,
        cup: 0.28,
        closedTilt: 0.26,
        openTilt: 0.84,
        yOff: 0.01,
        delay: 0.20,
        shade: 0xf7f3e4
      },
      {
        count: 7,
        radius: 0.21,
        w: 1.14,
        h: 1.22,
        cup: 0.31,
        closedTilt: 0.36,
        openTilt: 1.08,
        yOff: -0.02,
        delay: 0.12,
        shade: 0xefe9d4
      },
      {
        count: 7,
        radius: 0.25,
        w: 1.28,
        h: 1.20,
        cup: 0.28,
        closedTilt: 0.46,
        openTilt: 1.32,
        yOff: -0.06,
        delay: 0.05,
        shade: 0xe7dfc4
      },
      {
        count: 6,
        radius: 0.27,
        w: 1.32,
        h: 1.10,
        cup: 0.24,
        closedTilt: 0.58,
        openTilt: 1.56,
        yOff: -0.10,
        delay: 0.0,
        shade: 0xdfd5b6
      }
    ];

    whorls.forEach((layer, wIdx) => {
      for (let i = 0; i < layer.count; i++) {
        const geo = this.createBotanicalPetalGeometry(
          layer.w,
          layer.h,
          layer.cup,
          wIdx * 0.9 + i * 1.3
        );

        // Give each petal a subtle unique tonal ID in the Red channel so Sobel edge detection
        // always finds a crisp boundary even where two overlapping petals have similar brightness!
        const petalIdBoost = 0.86 + ((wIdx * 5 + i * 3) % 7) * 0.022;
        const baseColor = new THREE.Color(layer.shade);
        baseColor.r = Math.min(1, baseColor.r * petalIdBoost);

        const mat = new THREE.MeshStandardMaterial({
          color: baseColor,
          vertexColors: true,
          roughness: 0.56,
          metalness: 0.02,
          side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geo, mat);
        const pivot = new THREE.Group();

        const azimuth = (i / layer.count) * Math.PI * 2 + wIdx * 0.62;
        pivot.position.set(
          Math.cos(azimuth) * layer.radius,
          layer.yOff,
          Math.sin(azimuth) * layer.radius
        );
        pivot.rotation.y = -azimuth + Math.PI * 0.5;

        const asymmetry = Math.sin(wIdx * 11 + i * 5) * 0.07;
        mesh.rotation.z = asymmetry;
        mesh.scale.setScalar(0.94 + Math.cos(i * 2.7 + wIdx) * 0.07);

        pivot.add(mesh);
        this.flowerGroup.add(pivot);

        this.petals.push({
          pivot,
          mesh,
          closedTilt: layer.closedTilt + asymmetry * 0.4,
          openTilt: layer.openTilt + asymmetry * 0.7,
          delay: layer.delay,
          phase: wIdx * 1.2 + i * 0.85,
          azimuth
        });
      }
    });

    // Subtle stamen cluster inside the cup
    this.stamenGroup = new THREE.Group();
    this.stamenGroup.position.set(0, 0.12, 0);
    const stamenMat = new THREE.MeshStandardMaterial({
      color: 0xc2b894,
      roughness: 0.75
    });
    const antherGeo = new THREE.SphereGeometry(0.032, 8, 8);
    for (let s = 0; s < 14; s++) {
      const a = (s / 14) * Math.PI * 2;
      const r = 0.05 + (s % 3) * 0.035;
      const dot = new THREE.Mesh(antherGeo, stamenMat);
      dot.position.set(Math.cos(a) * r, (s % 2) * 0.04, Math.sin(a) * r);
      this.stamenGroup.add(dot);
    }
    this.flowerGroup.add(this.stamenGroup);
  }

  addRipple(normX, normY) {
    this.ripples.push({
      x: normX,
      y: normY,
      startTime: performance.now() * 0.001
    });
    if (this.ripples.length > 4) this.ripples.shift();
  }

  resize(w, h) {
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
  }

  update3DFlower(timeSec, bloomProgress, pointer) {
    this.keyLight.intensity = 1.35 + bloomProgress * 0.5;

    this.flowerGroup.rotation.y =
      Math.sin(timeSec * 0.48) * 0.09 + pointer.x * 0.22;
    this.flowerGroup.rotation.x =
      Math.cos(timeSec * 0.42) * 0.03 + pointer.y * 0.12;
    this.flowerGroup.rotation.z =
      -0.15 + Math.sin(timeSec * 0.36) * 0.035 - pointer.x * 0.07;

    this.flowerGroup.position.y = 0.30 + bloomProgress * 0.06;

    this.petals.forEach((p) => {
      const localProgress = Math.max(
        0,
        Math.min(1, (bloomProgress - p.delay * 0.42) / (1 - p.delay * 0.42))
      );

      const eased =
        localProgress < 0.5
          ? 4 * localProgress * localProgress * localProgress
          : 1 - Math.pow(-2 * localProgress + 2, 3) / 2;

      const gentleBreath =
        Math.sin(timeSec * 1.35 + p.phase) * 0.02 * bloomProgress;

      p.mesh.rotation.x =
        p.closedTilt + (p.openTilt - p.closedTilt) * eased + gentleBreath;
    });

    this.stamenGroup.scale.setScalar(0.55 + bloomProgress * 0.55);

    this.sepals.forEach((sep, idx) => {
      sep.rotation.x = 1.62 + bloomProgress * 0.28 + Math.sin(timeSec + idx) * 0.02;
    });

    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.readRenderTargetPixels(
      this.renderTarget,
      0,
      0,
      this.gridCols,
      this.gridRows,
      this.pixelBuffer
    );
    this.renderer.setRenderTarget(null);

    // Precompute normalized luminance + petal-boundary signal buffer for Sobel edge detection
    const total = this.gridCols * this.gridRows;
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      const a = this.pixelBuffer[idx + 3] / 255;
      if (a < 0.08) {
        this.lumaGrid[i] = 0;
        this.edgeMaskGrid[i] = 0;
      } else {
        const r = this.pixelBuffer[idx] / 255;
        const g = this.pixelBuffer[idx + 1] / 255;
        const b = this.pixelBuffer[idx + 2] / 255;
        // True luminance for interior density
        this.lumaGrid[i] = (0.299 * r + 0.587 * g + 0.114 * b) * a;
        // Edge signal amplifies petal ID shifts (r - b) + luminance jumps
        this.edgeMaskGrid[i] = (0.45 * r + 0.55 * g + Math.abs(r - b) * 1.8) * a;
      }
    }
  }

  /**
   * Selects directional structural ASCII glyph based on Sobel edge gradient (gx, gy) & interior luminance,
   * matching the exact visual grammar of refer.mp4:
   *  - Outer & overlapping petal rims: '-', '=', '+', '*', '#'
   *  - Vertical stem & vertical fold lines: '|', ':'
   *  - Diagonal petal contours: '/', ''
   *  - Dark crease valleys between petals: ' ' or sparse '.' (creating crisp negative-space separation!)
   *  - Translucent petal interior: '.', ':', '-'
   */
  pickStructuralGlyph(lum, gx, gy, edgeMag, bloomProgress) {
    // 1. Strong edge / petal rim contour
    if (edgeMag > 0.16) {
      const angle = Math.abs(Math.atan2(gy, gx)); // 0 = horizontal gradient (vertical edge), PI/2 = vertical gradient (horizontal edge)
      const isPeak = edgeMag > 0.34 || lum > 0.68;

      if (angle > 1.12) {
        // Horizontal petal rim (top/bottom edge of ruffled petal)
        return isPeak ? (lum > 0.72 ? '+' : '=') : '-';
      } else if (angle < 0.45) {
        // Vertical edge (stem sides or vertical petal fold)
        return isPeak ? '+' : ':';
      } else {
        // Diagonal contour
        const diag = gx * gy > 0 ? '/' : '\\';
        return edgeMag > 0.38 ? '*' : diag;
      }
    }

    // 2. Interior petal body: keep mid-tones airy & varied so petals never merge into a white blob!
    // Slightly compress interior brightness as bloomProgress increases so open petals stay lacy and distinct
    const interiorVal = lum * (0.86 - bloomProgress * 0.10);

    if (interiorVal < 0.16) {
      // Deep inter-petal crease shadow -> leave empty negative space so overlapping petals separate cleanly!
      return '';
    }
    if (interiorVal < 0.30) return '.';
    if (interiorVal < 0.44) return ':';
    if (interiorVal < 0.58) return '-';
    if (interiorVal < 0.72) return '=';
    if (interiorVal < 0.85) return '+';
    return '*';
  }

  render(timeSec, bloomProgress, pointer, isDark = true) {
    this.update3DFlower(timeSec, bloomProgress, pointer);

    const {
      ctx,
      width: w,
      height: h,
      dpr,
      gridCols,
      gridRows,
      pixelBuffer,
      lumaGrid,
      edgeMaskGrid
    } = this;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Tall botanical stage shifted slightly downward while keeping stem cleanly within hero bounds
    const stageH = h * 0.87;
    const stageW = stageH * (gridCols / gridRows);
    const cellW = stageW / gridCols;
    const cellH = stageH / gridRows;
    const originX = (w - stageW) * 0.5 + pointer.x * 16;
    const originY = h * 0.13 + pointer.y * 12;

    const fontSize = Math.max(6.0, cellH * 1.14);
    ctx.font = `600 ${fontSize.toFixed(2)}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle aura without washing out interior glyph contrast
    ctx.shadowColor = isDark
      ? `rgba(255, 248, 214, ${0.32 + bloomProgress * 0.22})`
      : `rgba(115, 143, 84, ${0.16 + bloomProgress * 0.12})`;
    ctx.shadowBlur = Math.max(4, cellW * 1.35);

    const pointerActive = pointer.active;
    const pxWorld = pointer.screenX;
    const pyWorld = pointer.screenY;
    const interactRadius = Math.min(w, h) * 0.16;

    this.ripples = this.ripples.filter((r) => timeSec - r.startTime < 1.6);

    for (let row = 1; row < gridRows - 1; row++) {
      const srcRow = gridRows - 1 - row;
      const baseY = originY + (row + 0.5) * cellH;

      for (let col = 1; col < gridCols - 1; col++) {
        const sIdx = srcRow * gridCols + col;
        const alpha = pixelBuffer[sIdx * 4 + 3];
        if (alpha < 24) continue;

        // 3x3 Sobel operator on edgeMaskGrid to detect petal rims, overlaps & fold creases
        const tl = edgeMaskGrid[(srcRow + 1) * gridCols + (col - 1)];
        const tc = edgeMaskGrid[(srcRow + 1) * gridCols + col];
        const tr = edgeMaskGrid[(srcRow + 1) * gridCols + (col + 1)];
        const ml = edgeMaskGrid[srcRow * gridCols + (col - 1)];
        const mr = edgeMaskGrid[srcRow * gridCols + (col + 1)];
        const bl = edgeMaskGrid[(srcRow - 1) * gridCols + (col - 1)];
        const bc = edgeMaskGrid[(srcRow - 1) * gridCols + col];
        const br = edgeMaskGrid[(srcRow - 1) * gridCols + (col + 1)];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = tl + 2 * tc + tr - bl - 2 * bc - br;
        const edgeMag = Math.hypot(gx, gy) * 0.38;

        let lum = lumaGrid[sIdx];

        let drawX = originX + (col + 0.5) * cellW;
        let drawY = baseY;
        let highlightBoost = 0;

        // Magnetic pointer wave disturbance
        if (pointerActive) {
          const dx = drawX - pxWorld;
          const dy = drawY - pyWorld;
          const dist = Math.hypot(dx, dy);
          if (dist < interactRadius && dist > 0.001) {
            const falloff = 1 - dist / interactRadius;
            const wave = Math.sin(dist * 0.08 - timeSec * 7) * falloff * 4.5;
            drawX += (dx / dist) * wave;
            drawY += (dy / dist) * wave;
            highlightBoost += falloff * 0.28;
          }
        }

        // Click harmonic pulse wave
        for (let k = 0; k < this.ripples.length; k++) {
          const rp = this.ripples[k];
          const age = timeSec - rp.startTime;
          const rpX = rp.x * w;
          const rpY = rp.y * h;
          const dist = Math.hypot(drawX - rpX, drawY - rpY);
          const ringRadius = age * Math.min(w, h) * 0.65;
          const ringDelta = Math.abs(dist - ringRadius);
          if (ringDelta < 34) {
            const pulse = (1 - ringDelta / 34) * (1 - age / 1.6);
            highlightBoost += pulse * 0.35;
            drawY -= pulse * 3.2;
          }
        }

        const effectiveLum = Math.min(1, lum + highlightBoost);
        const glyph = this.pickStructuralGlyph(
          effectiveLum,
          gx,
          gy,
          edgeMag + highlightBoost * 0.5,
          bloomProgress
        );

        if (!glyph) continue;

        // Multi-zone botanical color grading (geometry & motion untouched):
        // - Upper-left rim catches warm sunlit champagne-gold (#fff6cf)
        // - Lower stem & calyx blend into soft sage-celadon (#dce6cf)
        // - Petal interior carries a delicate pearl-ivory & blush-cream undertone
        const isContour = edgeMag > 0.16;
        const sunSide = Math.max(0, 1 - col / (gridCols * 0.68)) * (0.45 + bloomProgress * 0.55);
        const stemZone = Math.max(0, (row - gridRows * 0.56) / (gridRows * 0.44));

        let fillR, fillG, fillB, fillA;
        if (isDark) {
          fillR = Math.round(247 + sunSide * 8 - stemZone * 16);
          fillG = Math.round(243 + sunSide * 5 - stemZone * 6);
          fillB = Math.round(225 - sunSide * 28 - stemZone * 14);
          fillA = isContour
            ? Math.min(1, 0.80 + edgeMag * 0.38)
            : Math.min(0.88, 0.42 + effectiveLum * 0.52);
        } else {
          // Daylight botanical ink palette: deep olive-forest & sunlit moss-bronze
          fillR = Math.round(62 + sunSide * 46 - stemZone * 18);
          fillG = Math.round(86 + sunSide * 26 - stemZone * 6);
          fillB = Math.round(44 - sunSide * 12 - stemZone * 8);
          fillA = isContour
            ? Math.min(0.95, 0.72 + edgeMag * 0.32)
            : Math.min(0.82, 0.36 + effectiveLum * 0.48);
        }

        ctx.fillStyle = `rgba(${fillR}, ${fillG}, ${fillB}, ${fillA.toFixed(3)})`;
        ctx.fillText(glyph, drawX, drawY);
      }
    }

    ctx.restore();
  }
}
