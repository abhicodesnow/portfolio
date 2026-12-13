"use client";

import { useEffect, useRef } from "react";
import { backdrop } from "@/lib/backdrop";
import { FRAG, VERT } from "./shader";

/** World units the camera travels from the top of the page to the bottom. */
const TRAVEL = 120;
/** Slow forward drift so the corridor is never frozen, even at rest. */
const DRIFT = 0.35;

/**
 * FIG.00 "Data corridor" — a fixed full-screen WebGL backdrop (see shader.ts).
 * Scrolling flies the camera down the corridor, the horizontal rail strafes
 * it sideways (via `backdrop.lateral`), the pointer adds a little parallax.
 *
 * Rendered below CSS resolution (it is soft by nature) and scaled down
 * further if frames run long. Pauses when the tab is hidden. Under reduced
 * motion it draws one still frame; without WebGL or with Save-Data the CSS
 * gradient underneath stands in.
 */
export function Backdrop() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // A fresh canvas per mount: a context released by a previous mount (React
    // re-runs effects in development) can never be revived on the same element.
    const canvas = document.createElement("canvas");
    const setReady = (on: boolean) => canvas.classList.toggle("is-ready", on);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData) return;
    const gl = (canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" }) ??
      canvas.getContext("webgl", { antialias: false, alpha: false, depth: false })) as WebGLRenderingContext | null;
    if (!gl) return;
    host.appendChild(canvas);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    } catch (err) {
      console.warn("Backdrop disabled:", err);
      canvas.remove();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uCam = u("uCam"), uLook = u("uLook"), uSpeed = u("uSpeed"), uQuality = u("uQuality");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 48rem)");
    // Fraction of CSS pixels rendered; lowered automatically if frames run long.
    let scale = small.matches ? 0.5 : 0.62;
    const quality = small.matches ? 0 : 1;

    const resize = () => {
      const w = Math.max(1, Math.round(window.innerWidth * scale));
      const h = Math.max(1, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const scrollProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    };

    // Smoothed camera state.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let travel = -scrollProgress() * TRAVEL;
    let lateral = backdrop.lateral;
    let speed = 0;
    let time = 0;
    let last = performance.now();
    let raf = 0;
    let slowFrames = 0;
    let frames = 0;

    const draw = () => {
      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uCam, lateral, travel - time * DRIFT);
      gl.uniform2f(uLook, pointer.x, pointer.y);
      gl.uniform1f(uSpeed, speed);
      gl.uniform1f(uQuality, quality);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (++frames === 2 || reduce.matches) setReady(true);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      time += dt;
      const k = 1 - Math.exp(-dt * 5);
      const target = -scrollProgress() * TRAVEL;
      const prev = travel;
      travel += (target - travel) * k;
      lateral += (backdrop.lateral - lateral) * (1 - Math.exp(-dt * 3));
      speed += ((travel - prev) / Math.max(dt, 1e-3) - speed) * (1 - Math.exp(-dt * 6));
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 2.5));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 2.5));
      draw();
      // Adaptive resolution: step down while frames stay slower than ~40fps.
      if (dt > 1 / 40) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 45 && scale > 0.36) {
        scale = Math.max(0.36, scale - 0.08);
        slowFrames = 0;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) {
        draw(); // one still frame
        return;
      }
      if (document.visibilityState !== "visible") return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onResize = () => (reduce.matches ? draw() : resize());
    const onVisibility = () => (document.visibilityState === "visible" ? start() : cancelAnimationFrame(raf));
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setReady(false);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", onLost);
    start();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="backdrop" />
  );
}
