"use client";

/* eslint-disable react-hooks/immutability --
   The render loop is imperative by design (react-three-fiber): uniforms, the
   scene environment, shared refs and the DOM axis annotation are written every
   frame without re-rendering React. React Compiler is not enabled here. */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildLattice, LATTICE_GRIDS } from "./geometry";

export type LatticeLayout = "wide" | "stacked";

export type LatticeControls = {
  /** Hero scroll progress: 0 at rest → 1 once the lattice has unfolded */
  progress: RefObject<number>;
  /** Pointer in canvas NDC (-1..1) and whether it is over the hero */
  pointer: RefObject<{ x: number; y: number; active: boolean }>;
  /** Set to true to fire an inference pass on the next frame */
  wave: RefObject<boolean>;
  /** Layer axis under the unfolded diagram (wide layout only). The scene
   *  writes --ay and --c0…--c6 (px) and the element's opacity. */
  annotation: RefObject<HTMLElement | null>;
  /** Seconds to wait before assembling (syncs with the intro curtain) */
  startDelay: number;
  /** "wide": sculpture right of the copy. "stacked": centred above it. */
  layout: LatticeLayout;
  /** Node density — "low" on small screens */
  detail: "high" | "low";
  onReady?: () => void;
};

/** Colours as raw display values: the custom shaders skip colour management. */
const vec = (hex: number) => new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

const ICE = new THREE.Color("#8ad8ff");
const HOT = new THREE.Color("#e9fbff");
const STEEL = new THREE.Color("#69737f");

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Light-emitting layers add colour and write matching coverage into the
 * canvas alpha, so the transparent canvas composites like light over the page.
 */
const glow = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

/** Smoked-glass plates: premultiplied "over". */
const glass = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;

/* ------------------------------------------------------------------ shaders */

// Layer 0 (input) sits at the top: signal flows downward, in reading order.
const pointsVert = /* glsl */ `
  uniform float uSpacing;
  uniform float uMid;
  uniform float uAssemble;
  uniform float uPixelRatio;
  attribute float aLayer;
  attribute float aAct;
  attribute float aSize;
  attribute vec3 aScatter;
  varying float vAct;
  void main() {
    vec3 p = position;
    p.y = (uMid - aLayer) * uSpacing;
    p += aScatter * (1.0 - uAssemble);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float s = aSize * (0.5 + aAct * 2.1) * (0.4 + 0.6 * uAssemble);
    gl_PointSize = s * uPixelRatio * (210.0 / -mv.z);
    vAct = aAct;
  }
`;

const pointsFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying float vAct;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float halo = pow(core, 2.8);
    vec3 col = mix(uColor, uHot, smoothstep(0.35, 0.9, vAct));
    vec3 c = col * halo * (0.06 + vAct * 0.95);
    gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
  }
`;

const linesVert = /* glsl */ `
  uniform float uSpacing;
  uniform float uMid;
  uniform float uAssemble;
  attribute float aLayer;
  attribute float aT;
  attribute float aL0;
  attribute float aSeed;
  attribute vec3 aScatter;
  varying float vT;
  varying float vL0;
  varying float vSeed;
  void main() {
    vec3 p = position;
    p.y = (uMid - aLayer) * uSpacing;
    p += aScatter * (1.0 - uAssemble);
    vT = aT;
    vL0 = aL0;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const linesFrag = /* glsl */ `
  uniform float uTime;
  uniform float uWave;
  uniform float uBase;
  uniform float uAssemble;
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying float vT;
  varying float vL0;
  varying float vSeed;
  void main() {
    // Ambient traffic: a minority of filaments carry a travelling packet.
    float carrier = step(0.74, fract(vSeed * 13.73));
    float speed = 0.18 + fract(vSeed * 7.31) * 0.32;
    float head = fract(uTime * speed + vSeed * 5.0);
    float pulse = carrier * smoothstep(0.14, 0.0, abs(vT - head)) * smoothstep(0.0, 0.1, vT);
    // Inference pass: a front sweeping from the input plate to the output.
    float front = (uTime - uWave) * 3.4;
    float wave = smoothstep(0.55, 0.0, abs((vL0 + vT) - front)) * step(0.0, front) * step(front, 7.5);
    float a = uBase * uAssemble + pulse * 0.5 + wave * 0.85;
    vec3 c = mix(uColor, uHot, clamp(pulse + wave, 0.0, 1.0)) * a;
    gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
  }
`;

const plateVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const plateFrag = /* glsl */ `
  uniform float uOpacity;
  uniform float uCells;
  uniform float uLatent;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 d = min(vUv, 1.0 - vUv);
    float edge = min(d.x, d.y);
    float fw = fwidth(edge);
    float border = 1.0 - smoothstep(0.0, fw * 1.5, edge - 0.002);
    // Corner registration ticks
    float corner = step(max(d.x, d.y), 0.075) * (1.0 - smoothstep(0.0, fw * 2.0, edge - 0.008));
    vec2 g = vUv * uCells;
    vec2 gw = fwidth(g);
    vec2 gl = abs(fract(g) - 0.5) / gw;
    float grid = 1.0 - min(min(gl.x, gl.y), 1.0);
    float light = (border * 0.34 + corner * 0.8 + grid * 0.045 + uLatent * 0.03) * uOpacity;
    vec3 c = uColor * light;
    float shade = (0.14 + uLatent * 0.08) * uOpacity;
    gl_FragColor = vec4(c, max(shade, max(c.r, max(c.g, c.b))));
  }
`;

/* -------------------------------------------------------------------- scene */

export function LatticeScene(props: LatticeControls) {
  const { gl, scene } = useThree();

  // Studio reflections without downloading an HDR.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <directionalLight position={[-4, 3, -2]} intensity={2.2} color="#8ad8ff" />
      <directionalLight position={[3, 5, 4]} intensity={0.6} color="#ffffff" />
      <Lattice {...props} />
    </>
  );
}

function Lattice({ progress, pointer, wave, annotation, startDelay, layout, detail, onReady }: LatticeControls) {
  const wide = layout === "wide";
  const data = useMemo(() => buildLattice({ grids: LATTICE_GRIDS[detail] }), [detail]);
  const { nodes, edges, layers, latent } = data;
  const mid = (layers.length - 1) / 2;
  const layerY = (index: number, spacing: number) => (mid - index) * spacing;

  const root = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const cubes = useRef<THREE.InstancedMesh>(null);
  const plateRefs = useRef<(THREE.Group | null)[]>([]);
  const { camera, size, viewport } = useThree();

  /* Per-node static data */
  const nodeData = useMemo(() => {
    const scatter = new Float32Array(nodes.length * 3);
    const seeds = new Float32Array(nodes.length);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < nodes.length; i++) {
      const r = 1.8 + rnd() * 2.6;
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      scatter[i * 3] = r * Math.sin(ph) * Math.cos(th);
      scatter[i * 3 + 1] = r * Math.cos(ph) * 0.8;
      scatter[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      seeds[i] = rnd();
    }
    return { scatter, seeds };
  }, [nodes]);

  /* Glow points */
  const points = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(nodes.length * 3);
    const layer = new Float32Array(nodes.length);
    const act = new Float32Array(nodes.length);
    const sizeAttr = new Float32Array(nodes.length);
    nodes.forEach((n, i) => {
      pos[i * 3] = n.x;
      pos[i * 3 + 2] = n.z;
      layer[i] = n.layer;
      sizeAttr[i] = n.layer === latent ? 1.5 : 1;
    });
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aLayer", new THREE.BufferAttribute(layer, 1));
    geo.setAttribute("aAct", new THREE.BufferAttribute(act, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizeAttr, 1));
    geo.setAttribute("aScatter", new THREE.BufferAttribute(nodeData.scatter, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const mat = new THREE.ShaderMaterial({
      ...glow,
      vertexShader: pointsVert,
      fragmentShader: pointsFrag,
      uniforms: {
        uSpacing: { value: 0.3 },
        uMid: { value: mid },
        uAssemble: { value: 0 },
        uPixelRatio: { value: 1 },
        uColor: { value: vec(0x8ad8ff) },
        uHot: { value: vec(0xe9fbff) },
      },
    });
    return { geo, mat };
  }, [nodes, latent, mid, nodeData]);

  /* Filaments */
  const lines = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const n = edges.length * 2;
    const pos = new Float32Array(n * 3);
    const layer = new Float32Array(n);
    const t = new Float32Array(n);
    const l0 = new Float32Array(n);
    const seed = new Float32Array(n);
    const scatter = new Float32Array(n * 3);
    let s = 99;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    edges.forEach(([a, b], i) => {
      const na = nodes[a];
      const nb = nodes[b];
      const [lo, hi] = na.layer <= nb.layer ? [na, nb] : [nb, na];
      const [ilo, ihi] = na.layer <= nb.layer ? [a, b] : [b, a];
      const sd = rnd();
      [lo, hi].forEach((node, k) => {
        const v = i * 2 + k;
        pos[v * 3] = node.x;
        pos[v * 3 + 2] = node.z;
        layer[v] = node.layer;
        t[v] = k;
        l0[v] = lo.layer;
        seed[v] = sd;
        const src = k === 0 ? ilo : ihi;
        scatter[v * 3] = nodeData.scatter[src * 3];
        scatter[v * 3 + 1] = nodeData.scatter[src * 3 + 1];
        scatter[v * 3 + 2] = nodeData.scatter[src * 3 + 2];
      });
    });
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aLayer", new THREE.BufferAttribute(layer, 1));
    geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
    geo.setAttribute("aL0", new THREE.BufferAttribute(l0, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    geo.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const mat = new THREE.ShaderMaterial({
      ...glow,
      vertexShader: linesVert,
      fragmentShader: linesFrag,
      uniforms: {
        uSpacing: { value: 0.3 },
        uMid: { value: mid },
        uAssemble: { value: 0 },
        uTime: { value: 0 },
        uWave: { value: -100 },
        uBase: { value: 0.085 },
        uColor: { value: vec(0x4f86d6) },
        uHot: { value: vec(0xd8f4ff) },
      },
    });
    return { geo, mat };
  }, [edges, nodes, mid, nodeData]);

  /* Plates */
  const plates = useMemo(
    () =>
      layers.map((layer) => {
        const cell = layer.grid > 1 ? (2 * layer.size) / (layer.grid - 1) : 0.4;
        const half = layer.size + cell * 0.5;
        const geo = new THREE.PlaneGeometry(half * 2, half * 2);
        geo.rotateX(-Math.PI / 2);
        const isLatent = layer.index === latent;
        const mat = new THREE.ShaderMaterial({
          ...glass,
          side: THREE.DoubleSide,
          vertexShader: plateVert,
          fragmentShader: plateFrag,
          uniforms: {
            uOpacity: { value: 0 },
            uCells: { value: layer.grid },
            uLatent: { value: isLatent ? 1 : 0 },
            uColor: { value: isLatent ? vec(0xbfeaff) : vec(0x7fb6e8) },
          },
        });
        return { geo, mat, half };
      }),
    [layers, latent],
  );

  /* Metallic node cubes */
  const cubeGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cubeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.92, roughness: 0.3, envMapIntensity: 1.15 }),
    [],
  );

  useEffect(() => {
    return () => {
      points.geo.dispose();
      points.mat.dispose();
      lines.geo.dispose();
      lines.mat.dispose();
      plates.forEach((p) => {
        p.geo.dispose();
        p.mat.dispose();
      });
      cubeGeo.dispose();
      cubeMat.dispose();
    };
  }, [points, lines, plates, cubeGeo, cubeMat]);

  /* Frame loop state */
  const state = useRef({
    started: -1,
    assemble: 0,
    spacing: 0.3,
    rotY: 0,
    tiltX: 0,
    tiltY: 0,
    waveAt: -100,
    nextAutoWave: 0,
    ready: false,
    act: new Float32Array(nodes.length),
    perfFrames: 0,
    perfTime: 0,
    downgraded: false,
  });

  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      p: new THREE.Vector3(),
      s: new THREE.Vector3(),
      v: new THREE.Vector3(),
      e: new THREE.Euler(),
      c: new THREE.Color(),
    }),
    [],
  );

  useFrame((frame, delta) => {
    const st = state.current;
    const t = frame.clock.elapsedTime;
    const dt = Math.min(delta, 1 / 20);
    if (st.started < 0) st.started = t + startDelay;

    // Assembly (scattered → structure), synced to the intro.
    const ta = (t - st.started) / 2.4;
    st.assemble = ta <= 0 ? 0 : easeOutExpo(Math.min(1, ta));

    // Exploded view, driven by scroll.
    const p = easeInOutCubic(Math.min(1, Math.max(0, (progress.current ?? 0) * 1.25)));
    st.spacing = THREE.MathUtils.damp(st.spacing, THREE.MathUtils.lerp(0.3, wide ? 1.22 : 0.44, p), 9, dt);

    // Pointer tilt
    const ptr = pointer.current ?? { x: 0, y: 0, active: false };
    st.tiltY = THREE.MathUtils.damp(st.tiltY, ptr.active ? ptr.x * 0.32 : 0, 2.6, dt);
    st.tiltX = THREE.MathUtils.damp(st.tiltX, ptr.active ? -ptr.y * 0.1 : 0, 2.6, dt);
    st.rotY += dt * 0.07;

    // Inference passes: on click, after assembly, then periodically.
    if (wave.current) {
      wave.current = false;
      st.waveAt = t;
      st.nextAutoWave = t + 11;
    }
    if (st.assemble > 0.97 && st.nextAutoWave === 0) {
      st.waveAt = t;
      st.nextAutoWave = t + 9;
    } else if (st.nextAutoWave > 0 && t > st.nextAutoWave) {
      st.waveAt = t;
      st.nextAutoWave = t + 9 + Math.random() * 4;
    }

    // Placement. Wide: a vertical sculpture right of the copy that, on scroll,
    // unfolds into a horizontal input → latent → output diagram above the
    // name. Stacked: centred in the stage, loosening as the hero scrolls away.
    const vw = viewport.width;
    const vh = viewport.height;
    const lerp = THREE.MathUtils.lerp;
    if (root.current) {
      const grow = 0.92 + 0.08 * st.assemble;
      if (wide) {
        const rest = Math.min(vh / 4.4, (0.23 * vw) / 1.55);
        const unfolded = Math.min((0.28 * vh) / 2.7, (0.6 * vw) / 7.4);
        // Shrink early so the diagonal mid-transition stays inside the frame.
        const shrink = 1 - Math.pow(1 - p, 2.2);
        root.current.position.set(lerp(0.2, 0, p) * vw, lerp(0.02, 0.2, p) * vh, 0);
        root.current.scale.setScalar(lerp(rest, unfolded, shrink) * grow);
        root.current.rotation.set(lerp(0.14, 0.02, p) + st.tiltX, p * (0.8 + st.tiltY * 0.4), lerp(-0.05, Math.PI / 2, p));
      } else {
        root.current.position.set(0, -vh * 0.03, 0);
        root.current.scale.setScalar(Math.min((0.41 * vw) / 1.55, (0.74 * vh) / 2.45) * grow);
        root.current.rotation.set(0.14 + st.tiltX + p * 0.16, 0, -0.05);
      }
    }
    if (spin.current) spin.current.rotation.y = st.rotY + st.tiltY * (1 - p);

    // Uniforms
    const pu = points.mat.uniforms;
    pu.uSpacing.value = st.spacing;
    pu.uAssemble.value = st.assemble;
    pu.uPixelRatio.value = frame.gl.getPixelRatio();
    const lu = lines.mat.uniforms;
    lu.uSpacing.value = st.spacing;
    lu.uAssemble.value = st.assemble;
    lu.uTime.value = t;
    lu.uWave.value = st.waveAt;
    plates.forEach((pl, i) => {
      const g = plateRefs.current[i];
      if (g) g.position.y = layerY(i, st.spacing);
      const latentBoost = i === latent ? 0.3 : 0;
      pl.mat.uniforms.uOpacity.value = Math.max(0, st.assemble * 1.15 - 0.15) * (0.8 + p * 0.45 + latentBoost);
    });

    // Activation per node: pointer proximity + inference pass + ambient sparkle.
    spin.current?.updateMatrixWorld();
    const mw = spin.current?.matrixWorld;
    const aspect = size.width / Math.max(1, size.height);
    const front = (t - st.waveAt) * 3.4;
    const actAttr = points.geo.getAttribute("aAct") as THREE.BufferAttribute;
    const act = st.act;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let target = 0;
      if (ptr.active && mw) {
        tmp.v.set(n.x, layerY(n.layer, st.spacing), n.z).applyMatrix4(mw).project(camera);
        const dx = (tmp.v.x - ptr.x) * aspect;
        const dy = tmp.v.y - ptr.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        target = Math.max(target, 1 - Math.min(1, d / (wide ? 0.2 : 0.3)));
      }
      if (front >= 0 && front < 8) {
        const dl = n.layer - front;
        target = Math.max(target, Math.exp(-(dl * dl) / 0.22) * (n.layer === latent ? 1 : 0.85));
      }
      const sparkle = Math.sin(t * 1.7 + nodeData.seeds[i] * 60) > 0.985 ? 0.55 : 0;
      target = Math.max(target, sparkle) * st.assemble;
      // Rise quickly, decay slowly.
      const k = target > act[i] ? 14 : 2.2;
      act[i] = THREE.MathUtils.damp(act[i], target, k, dt);
    }
    (actAttr.array as Float32Array).set(act);
    actAttr.needsUpdate = true;

    // Cube transforms + colours
    const mesh = cubes.current;
    if (mesh) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const layer = layers[n.layer];
        const inv = 1 - st.assemble;
        tmp.p.set(
          n.x + nodeData.scatter[i * 3] * inv,
          layerY(n.layer, st.spacing) + nodeData.scatter[i * 3 + 1] * inv,
          n.z + nodeData.scatter[i * 3 + 2] * inv,
        );
        tmp.e.set(inv * nodeData.seeds[i] * 6, layer.twist + inv * nodeData.seeds[i] * 4, 0);
        tmp.q.setFromEuler(tmp.e);
        const base = n.layer === latent ? 0.066 : 0.041;
        tmp.s.setScalar(base * (1 + act[i] * 0.5) * (0.3 + 0.7 * st.assemble));
        tmp.m.compose(tmp.p, tmp.q, tmp.s);
        mesh.setMatrixAt(i, tmp.m);
        tmp.c.copy(STEEL).lerp(n.layer === latent ? ICE : HOT, Math.min(1, act[i] * 1.1 + (n.layer === latent ? 0.25 : 0)));
        mesh.setColorAt(i, tmp.c);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Layer axis under the unfolded diagram: tick per plate centre, baseline
    // just below the lowest plate corner.
    const axis = annotation.current;
    if (wide && mw && axis) {
      const alpha = THREE.MathUtils.smoothstep(p, 0.62, 0.95) * st.assemble;
      axis.style.opacity = alpha.toFixed(3);
      if (alpha > 0) {
        let lowest = -Infinity;
        for (let li = 0; li < layers.length; li++) {
          const h = plates[li].half;
          const c = Math.cos(layers[li].twist);
          const s = Math.sin(layers[li].twist);
          for (let k = 0; k < 4; k++) {
            const sx = k === 0 || k === 3 ? h : -h;
            const sz = k < 2 ? h : -h;
            tmp.v.set(sx * c + sz * s, layerY(li, st.spacing), -sx * s + sz * c).applyMatrix4(mw).project(camera);
            lowest = Math.max(lowest, (-tmp.v.y * 0.5 + 0.5) * size.height);
          }
          tmp.v.set(0, layerY(li, st.spacing), 0).applyMatrix4(mw).project(camera);
          axis.style.setProperty(`--c${li}`, `${((tmp.v.x * 0.5 + 0.5) * size.width).toFixed(1)}px`);
        }
        axis.style.setProperty("--ay", `${(lowest + 22).toFixed(1)}px`);
      }
    }

    // Keep weak GPUs smooth: drop to 1× pixel ratio if frames run long.
    if (!st.downgraded && st.assemble >= 1 && delta < 0.25) {
      st.perfFrames += 1;
      st.perfTime += delta;
      if (st.perfFrames >= 90) {
        if (st.perfTime / st.perfFrames > 1 / 40 && frame.viewport.dpr > 1) {
          frame.setDpr(1);
          st.downgraded = true;
        }
        st.perfFrames = 0;
        st.perfTime = 0;
      }
    }

    if (!st.ready && t > 0.2) {
      st.ready = true;
      onReady?.();
    }
  });

  return (
    <group ref={root}>
      <group ref={spin}>
        {plates.map((pl, i) => (
          <group
            key={i}
            ref={(el) => {
              plateRefs.current[i] = el;
            }}
            rotation={[0, layers[i].twist, 0]}
          >
            <mesh geometry={pl.geo} material={pl.mat} renderOrder={1} />
          </group>
        ))}
        <lineSegments geometry={lines.geo} material={lines.mat} renderOrder={2} />
        <instancedMesh ref={cubes} args={[cubeGeo, cubeMat, nodes.length]} frustumCulled={false} />
        <points geometry={points.geo} material={points.mat} renderOrder={3} />
      </group>
    </group>
  );
}
