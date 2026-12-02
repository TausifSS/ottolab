import * as THREE from 'three';

const BLADE_COUNT = 32;

const GLACIAL_BG = new THREE.Color('#e8eef5');
const ABYSSAL_BG = new THREE.Color('#060a12');

/**
 * Generates an optical lab studio environment map with cool white overhead panels,
 * electric ultramarine cobalt, and optical jade bounce strips for dichroic reflections.
 */
function createAtelierEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0c1424');

  const addSoftbox = (color, intensity, pos, scale) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Crisp glacial-white overhead key strip
  addSoftbox('#f0f7ff', 5.8, [3.0, 6.5, 3.0], [6.5, 2.8, 1]);
  // Sharp silver rim strip
  addSoftbox('#ffffff', 6.4, [-5.0, 4.0, -2.0], [4.5, 2.2, 1]);
  // Electric ultramarine cobalt accent
  addSoftbox('#2458ff', 5.2, [5.5, -2.5, 3.5], [4.8, 4.5, 1]);
  // Dichroic optical jade lower bounce
  addSoftbox('#19f0c3', 4.2, [-3.0, -5.0, 4.0], [6.0, 2.6, 1]);
  // Deep slate contrast floor
  addSoftbox('#0b1628', 1.4, [0, -6.0, -4.0], [9.0, 4.0, 1]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Creates a sculpted tapered crescent / airfoil fin geometry via ExtrudeGeometry.
 */
function createBladeGeometry() {
  const shape = new THREE.Shape();
  // Tapered aerodynamic crescent profile (distinct from standard rectangular bars)
  shape.moveTo(-0.02, -0.36);
  shape.bezierCurveTo(0.085, -0.18, 0.11, 0.08, 0.035, 0.36);
  shape.quadraticCurveTo(0.0, 0.4, -0.035, 0.34);
  shape.bezierCurveTo(-0.07, 0.08, -0.065, -0.16, -0.02, -0.36);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Custom GLSL Liquid-Mercury & Dichroic Interference Core shader.
 */
function createCoreMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPolarity: { value: 0 }, // 0 = glacial, 1 = abyssal
      uCoreHeat: { value: 0.25 },
      uDayBase: { value: new THREE.Color('#13223b') },
      uDayRim: { value: new THREE.Color('#2054ff') },
      uNightBase: { value: new THREE.Color('#091322') },
      uNightRim: { value: new THREE.Color('#19f0c3') },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uCoreHeat;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vNoise;

      void main() {
        vec3 p = position;
        float wave = sin(p.x * 3.8 + uTime * 1.35) * cos(p.y * 3.3 - uTime * 1.05) * sin(p.z * 3.7 + uTime * 0.9);
        float disp = wave * (0.042 + uCoreHeat * 0.065);
        vec3 displaced = p + normal * disp;

        vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        vNoise = wave;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uPolarity;
      uniform float uCoreHeat;
      uniform vec3 uDayBase;
      uniform vec3 uDayRim;
      uniform vec3 uNightBase;
      uniform vec3 uNightRim;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vNoise;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.1);

        vec3 base = mix(uDayBase, uNightBase, uPolarity);
        vec3 rim = mix(uDayRim, uNightRim, uPolarity);
        vec3 secondaryPrism = mix(vec3(0.0, 0.72, 0.62), vec3(0.23, 0.48, 1.0), uPolarity);

        float vein = smoothstep(-0.15, 0.85, vNoise) * (0.35 + uCoreHeat * 0.85);
        vec3 prismMix = mix(rim, secondaryPrism, clamp(vNoise * 0.5 + 0.5, 0.0, 1.0));
        vec3 color = mix(base, prismMix, clamp(fresnel * 1.18 + vein * 0.48, 0.0, 1.0));
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/**
 * Adaptive floor contact shadow (Glacial) -> dichroic teal/cobalt reflection (Abyssal).
 */
function createAdaptiveFloorMesh() {
  const geo = new THREE.PlaneGeometry(14, 10);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uPolarity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uPolarity;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float radialFade = smoothstep(1.0, 0.25, length(p));
        float ellipse = length(vec2(p.x * 1.15, p.y * 2.5));
        float soft = exp(-ellipse * ellipse * 4.5);

        vec3 glacialShadow = vec3(0.04, 0.09, 0.20);
        vec3 abyssalGlow = vec3(0.10, 0.86, 0.72);
        vec3 col = mix(glacialShadow, abyssalGlow, uPolarity);
        float alpha = soft * mix(0.16, 0.24, uPolarity) * radialFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.position.set(0, -1.78, 0);
  return mesh;
}

const CHAPTER_LAYOUTS = [
  // 0: Ch 01 Hero (right half glacial kinetic turbine)
  { side: 1, posY: 0.04, posZ: 0.0, scale: 0.96, coreScale: 0.58, coreHeat: 0.28, polarity: 0.0 },
  // 1: Ch 02 Why Website? (left half 4-cluster constellation)
  { side: -1, posY: 0.02, posZ: -0.1, scale: 0.86, coreScale: 0.52, coreHeat: 0.45, polarity: 0.0 },
  // 2: Ch 03 Why Us? (right half abyssal precision columns)
  { side: 1, posY: 0.0, posZ: -0.1, scale: 0.88, coreScale: 0.54, coreHeat: 0.65, polarity: 1.0 },
  // 3: Ch 04 About Us (centered open aperture revealing mercury-jade core)
  { side: 0, posY: 0.05, posZ: -0.65, scale: 1.06, coreScale: 0.76, coreHeat: 1.0, polarity: 1.0 },
  // 4: Ch 05 How We Do It (left half interactive 5-formation blueprint)
  { side: -1, posY: 0.02, posZ: -0.1, scale: 0.86, coreScale: 0.5, coreHeat: 0.78, polarity: 1.0 },
  // 5: Ch 06 Contact (left half unified optical crown halo)
  { side: -1, posY: 0.0, posZ: -0.15, scale: 0.88, coreScale: 0.58, coreHeat: 0.85, polarity: 1.0 },
];

export class KineticSculptureScene {
  constructor(container) {
    this.container = container;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scrollProgress = 0;
    this.activeStepIndex = 0;

    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.drag = { active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0, velX: 0, velY: 0 };

    this.clock = new THREE.Clock();
    this.dummy = new THREE.Object3D();
    this.rafId = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = GLACIAL_BG.clone();

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, 0.08, 6.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    this.scene.environment = createAtelierEnvironment(this.renderer);

    // Optical Lab Lighting
    this.keyLight = new THREE.DirectionalLight('#f8fbff', 2.4);
    this.keyLight.position.set(4, 6, 5);
    this.scene.add(this.keyLight);

    this.cobaltRim = new THREE.PointLight('#2557ff', 15, 14);
    this.cobaltRim.position.set(-3, -2, 3);
    this.scene.add(this.cobaltRim);

    this.jadeRim = new THREE.PointLight('#19f0c3', 11, 14);
    this.jadeRim.position.set(3, 3, -3);
    this.scene.add(this.jadeRim);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.sculptureGroup = new THREE.Group();
    this.rootGroup.add(this.sculptureGroup);

    // 1. Centerpiece Liquid-Mercury / Interference Core
    const coreGeo = new THREE.IcosahedronGeometry(0.68, 18);
    this.coreMat = createCoreMaterial();
    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMat);
    this.sculptureGroup.add(this.coreMesh);

    // 2. Precision Titanium Equatorial Ring
    const ringGeo = new THREE.TorusGeometry(1.16, 0.013, 16, 128);
    this.ringMat = new THREE.MeshPhysicalMaterial({
      color: '#b8cde8',
      metalness: 0.95,
      roughness: 0.12,
      iridescence: 0.9,
      iridescenceIOR: 1.45,
      envMapIntensity: 2.0,
    });
    this.equatorRing = new THREE.Mesh(ringGeo, this.ringMat);
    this.equatorRing.rotation.x = Math.PI * 0.42;
    this.sculptureGroup.add(this.equatorRing);

    // 3. 32 Dichroic Titanium Airfoil Blades (InstancedMesh)
    const bladeGeo = createBladeGeometry();
    this.bladeMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0.94,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 1.0,
      iridescenceIOR: 1.52,
      iridescenceThicknessRange: [220, 620],
      envMapIntensity: 2.1,
    });
    this.blades = new THREE.InstancedMesh(bladeGeo, this.bladeMat, BLADE_COUNT);
    this.blades.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const palette = [
      new THREE.Color('#cad6e6'), // Brushed titanium silver
      new THREE.Color('#1f3b73'), // Deep anodized cobalt
      new THREE.Color('#275eff'), // Electric ultramarine
      new THREE.Color('#14b8a6'), // Optical jade
    ];
    for (let i = 0; i < BLADE_COUNT; i++) {
      this.blades.setColorAt(i, palette[i % palette.length]);
    }
    this.blades.instanceColor.needsUpdate = true;
    this.sculptureGroup.add(this.blades);

    // 4. Adaptive Floor Contact Shadow / Reflection
    this.floorMesh = createAdaptiveFloorMesh();
    this.rootGroup.add(this.floorMesh);

    const initHalfW = Math.tan(THREE.MathUtils.degToRad(20)) * 6.2 * this.camera.aspect;
    this.currentLayout = {
      ...CHAPTER_LAYOUTS[0],
      posX: window.innerWidth < 820 ? 0 : CHAPTER_LAYOUTS[0].side * initHalfW * 0.54,
    };

    this.onResize = this.handleResize.bind(this);
    this.onPointerMove = this.handlePointerMove.bind(this);
    this.onPointerDown = this.handlePointerDown.bind(this);
    this.onPointerUp = this.handlePointerUp.bind(this);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.container.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);

    this.animate();
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  setActiveProcessStep(index) {
    this.activeStepIndex = index;
  }

  handlePointerDown(e) {
    if (this.reducedMotion) return;
    this.drag.active = true;
    this.drag.lastX = e.clientX;
    this.drag.lastY = e.clientY;
  }

  handlePointerUp() {
    this.drag.active = false;
  }

  handlePointerMove(e) {
    if (this.reducedMotion) return;
    this.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;

    if (this.drag.active) {
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.drag.velY = dx * 0.0065;
      this.drag.velX = dy * 0.0065;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
    }
  }

  handleResize() {
    if (!this.container) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  computeBladeTransform(i, chapterFloat, t) {
    const u = (i / BLADE_COUNT) * Math.PI * 2;
    const cursorWave = Math.sin(u * 2 + this.mouse.x * 3.0 + t * 1.4) * 0.09;

    const formations = [
      // 0: Hero Kinetic Airfoil Turbine
      () => {
        const r = 1.42 + Math.sin(u * 3 + t * 0.7) * 0.14;
        return {
          x: Math.cos(u) * r,
          y: Math.sin(u * 2 + t * 0.6) * 0.32 + cursorWave,
          z: Math.sin(u) * r,
          rx: Math.sin(u) * 0.55,
          ry: -u + Math.PI * 0.25,
          rz: 0.45 + Math.cos(u * 2) * 0.22,
          sx: 1,
          sy: 1,
          sz: 1,
        };
      },
      // 1: Ch 02 Four Clustered Pillars (tight & sculptural inside left column)
      () => {
        const cluster = Math.floor(i / 8);
        const clusterAngle = (cluster / 4) * Math.PI * 2 + t * 0.2;
        const localIdx = i % 8;
        const localAngle = (localIdx / 8) * Math.PI * 2;
        const cx = Math.cos(clusterAngle) * 1.02;
        const cz = Math.sin(clusterAngle) * 1.02;
        return {
          x: cx + Math.cos(localAngle) * 0.22,
          y: (cluster % 2 === 0 ? 0.26 : -0.26) + Math.sin(localAngle + t) * 0.1,
          z: cz + Math.sin(localAngle) * 0.22,
          rx: 0.24,
          ry: -clusterAngle,
          rz: localAngle * 0.35,
          sx: 0.75,
          sy: 0.74,
          sz: 0.75,
        };
      },
      // 2: Ch 03 Precision Vertical Columns
      () => {
        const r = 1.36;
        return {
          x: Math.cos(u + t * 0.2) * r,
          y: Math.sin(u * 4) * 0.14 + cursorWave * 0.5,
          z: Math.sin(u + t * 0.2) * r,
          rx: 0,
          ry: -(u + t * 0.2),
          rz: i % 2 === 0 ? 0.08 : -0.08,
          sx: 0.95,
          sy: 1.1,
          sz: 1.0,
        };
      },
      // 3: Ch 04 Open Optical Iris Aperture
      () => {
        const r = 1.76 + Math.sin(t * 0.9 + u) * 0.08;
        return {
          x: Math.cos(u) * r,
          y: Math.sin(u) * r * 0.72,
          z: Math.sin(u * 2) * 0.25,
          rx: 0,
          ry: 0,
          rz: u + Math.PI * 0.28,
          sx: 1.05,
          sy: 0.95,
          sz: 1.0,
        };
      },
      // 4: Ch 05 Five Interactive Blueprint Formations
      () => {
        const step = this.activeStepIndex;
        if (step === 0) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / BLADE_COUNT);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i + t * 0.25;
          const r = 1.44;
          return {
            x: r * Math.sin(phi) * Math.cos(theta),
            y: r * Math.cos(phi),
            z: r * Math.sin(phi) * Math.sin(theta),
            rx: phi,
            ry: theta,
            rz: 0,
            sx: 0.88,
            sy: 0.88,
            sz: 0.88,
          };
        }
        if (step === 1) {
          const col = i % 8;
          const row = Math.floor(i / 8);
          return {
            x: (col - 3.5) * 0.4,
            y: Math.sin(col * 0.7 + t * 1.6) * 0.34 + (row - 1.5) * 0.2,
            z: (row - 1.5) * 0.52,
            rx: 0.4,
            ry: 0,
            rz: Math.cos(col + t) * 0.2,
            sx: 0.9,
            sy: 0.85,
            sz: 0.9,
          };
        }
        if (step === 2) {
          const hAngle = u * 2 + t * 0.5;
          const r = 1.16;
          return {
            x: Math.cos(hAngle) * r,
            y: (i / BLADE_COUNT - 0.5) * 2.3,
            z: Math.sin(hAngle) * r,
            rx: 0.5,
            ry: -hAngle,
            rz: 0.65,
            sx: 0.92,
            sy: 0.95,
            sz: 0.92,
          };
        }
        if (step === 3) {
          const r = 1.38;
          return {
            x: Math.cos(u - t * 0.35) * r,
            y: 0,
            z: Math.sin(u - t * 0.35) * r,
            rx: Math.PI * 0.5,
            ry: 0,
            rz: u - t * 0.35,
            sx: 1.0,
            sy: 0.82,
            sz: 1.15,
          };
        }
        const r = 1.44;
        return {
          x: Math.cos(u) * r,
          y: 0.28 + Math.sin(u * 4 + t) * 0.22,
          z: Math.sin(u) * r,
          rx: -0.35,
          ry: -u,
          rz: 0,
          sx: 1.0,
          sy: 1.1,
          sz: 1.0,
        };
      },
      // 5: Ch 06 Contact Optical Crown Halo
      () => {
        const r = 1.46 + Math.sin(u * 2 + t * 0.5) * 0.06;
        return {
          x: Math.cos(u) * r,
          y: Math.sin(u * 3 + t * 0.6) * 0.22 + cursorWave * 0.6,
          z: Math.sin(u) * r,
          rx: 0.32,
          ry: -u,
          rz: 0.28,
          sx: 1.0,
          sy: 1.02,
          sz: 1.0,
        };
      },
    ];

    const idx = Math.min(Math.floor(chapterFloat), formations.length - 2);
    const localT = chapterFloat - idx;
    const easeT = localT * localT * (3 - 2 * localT);

    const a = formations[idx]();
    const b = formations[idx + 1] ? formations[idx + 1]() : a;
    const lerp = (v0, v1) => v0 + (v1 - v0) * easeT;

    return {
      x: lerp(a.x, b.x),
      y: lerp(a.y, b.y),
      z: lerp(a.z, b.z),
      rx: lerp(a.rx, b.rx),
      ry: lerp(a.ry, b.ry),
      rz: lerp(a.rz, b.rz),
      sx: lerp(a.sx, b.sx),
      sy: lerp(a.sy, b.sy),
      sz: lerp(a.sz, b.sz),
    };
  }

  animate() {
    this.rafId = requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.06;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.06;

    if (!this.drag.active) {
      this.drag.velX *= 0.94;
      this.drag.velY *= 0.94;
    }
    this.drag.rotX += this.drag.velX;
    this.drag.rotY += this.drag.velY;

    const maxIdx = CHAPTER_LAYOUTS.length - 1;
    const chapterFloat = this.scrollProgress * maxIdx;
    const idx = Math.min(Math.floor(chapterFloat), maxIdx - 1);
    const localT = chapterFloat - idx;
    const easeT = localT * localT * (3 - 2 * localT);

    const a = CHAPTER_LAYOUTS[idx];
    const b = CHAPTER_LAYOUTS[idx + 1] || a;
    const lerp = (v0, v1) => v0 + (v1 - v0) * easeT;

    const isMobile = window.innerWidth < 820;
    const halfWorldW = Math.tan(THREE.MathUtils.degToRad(20)) * 6.2 * this.camera.aspect;
    const interpolatedSide = lerp(a.side, b.side);
    const safeOffsetX = interpolatedSide * halfWorldW * 0.54;
    const splitFit =
      Math.abs(interpolatedSide) > 0.2 ? Math.min(1.0, (halfWorldW * 0.44) / 1.75) : 1.0;

    const targetLayout = {
      side: interpolatedSide,
      posX: isMobile ? 0 : safeOffsetX,
      posY: isMobile ? 0.55 : lerp(a.posY, b.posY),
      posZ: isMobile ? -1.1 : lerp(a.posZ, b.posZ),
      scale: (isMobile ? 0.68 : splitFit) * lerp(a.scale, b.scale),
      coreScale: lerp(a.coreScale, b.coreScale),
      coreHeat: lerp(a.coreHeat, b.coreHeat),
      polarity: lerp(a.polarity, b.polarity),
    };

    const damp = this.reducedMotion ? 0.25 : 0.08;
    for (const k of Object.keys(this.currentLayout)) {
      if (k in targetLayout) {
        this.currentLayout[k] += (targetLayout[k] - this.currentLayout[k]) * damp;
      }
    }

    const L = this.currentLayout;

    // Smoothly blend WebGL background between Glacial Titanium and Abyssal Slate
    this.scene.background.copy(GLACIAL_BG).lerp(ABYSSAL_BG, L.polarity);

    const floatY = this.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.05;
    this.rootGroup.position.set(
      (L.posX ?? 0) + this.mouse.x * 0.1,
      L.posY + floatY + this.mouse.y * 0.08,
      L.posZ
    );
    this.rootGroup.scale.setScalar(L.scale);

    const autoSpin = this.reducedMotion ? 0 : t * 0.15;
    this.sculptureGroup.rotation.set(
      0.24 - this.mouse.y * 0.18 + this.drag.rotX,
      autoSpin + this.mouse.x * 0.24 + this.drag.rotY,
      0.12
    );

    this.coreMesh.scale.setScalar(L.coreScale);
    this.coreMat.uniforms.uTime.value = t;
    this.coreMat.uniforms.uPolarity.value = L.polarity;
    this.coreMat.uniforms.uCoreHeat.value = L.coreHeat;

    this.equatorRing.rotation.z = -t * 0.22;
    this.equatorRing.rotation.y = Math.sin(t * 0.35) * 0.3;

    for (let i = 0; i < BLADE_COUNT; i++) {
      const tr = this.computeBladeTransform(i, chapterFloat, this.reducedMotion ? 0 : t);
      this.dummy.position.set(tr.x, tr.y, tr.z);
      this.dummy.rotation.set(tr.rx, tr.ry, tr.rz);
      this.dummy.scale.set(tr.sx, tr.sy, tr.sz);
      this.dummy.updateMatrix();
      this.blades.setMatrixAt(i, this.dummy.matrix);
    }
    this.blades.instanceMatrix.needsUpdate = true;

    this.floorMesh.material.uniforms.uPolarity.value = L.polarity;
    this.floorMesh.material.uniforms.uTime.value = t;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.container.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.dispose();
    if (this.renderer.domElement && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
