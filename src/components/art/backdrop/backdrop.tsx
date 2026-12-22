"use client";

import { useEffect, useRef } from "react";
import { backdrop } from "@/lib/backdrop";
import { FRAG, VERT } from "./shader";

/** World units the camera travels from the top of the page to the bottom. */
const TRAVEL = 120;
/** About what an integrated GPU draws at 60 fps. */
const MAX_PIXELS = 520_000;
/** Radians per CSS pixel dragged: one sweep across a laptop screen turns past half a circle. */
const TURN = 0.0026;
/** How long the dragged view is held after release before it eases back to the front, ms. */
const HOLD = 2200;
/** Pressing on these keeps its normal meaning instead of starting a look around. */
const CONTROLS = 'a, button, input, textarea, select, label, summary, [role="button"], [tabindex]:not([tabindex="-1"])';
/** Slow forward drift so the corridor is never frozen, even at rest. */
const DRIFT = 0.35;

/**
 * FIG.00 "Night city" — a fixed full-screen WebGL backdrop (see shader.ts).
 * Scrolling flies the camera down the avenue, the horizontal rail strafes it
 * sideways (via `backdrop.lateral`), the pointer adds a little parallax.
 * Holding the mouse button and dragging turns the view in any direction, all
 * the way round; meanwhile the page steps back (`is-looking` on <html>, see
 * globals.css). Released, the view eases back to the front, at once on scroll.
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
    const uRes = u("uRes"), uTime = u("uTime"), uCam = u("uCam"), uLook = u("uLook"), uView = u("uView"), uSpeed = u("uSpeed"), uQuality = u("uQuality");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 48rem)");
    // Fraction of CSS pixels rendered; lowered automatically if frames run long.
    let scale = small.matches ? 0.5 : 0.62;
    const quality = small.matches ? 0 : 1;

    const resize = () => {
      // Large windows render at most MAX_PIXELS, whatever the scale.
      const s = Math.min(scale, Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight)));
      const w = Math.max(1, Math.round(window.innerWidth * s));
      const h = Math.max(1, Math.round(window.innerHeight * s));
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
    // Dragged view: t* are the targets the smoothed values follow.
    const view = { yaw: 0, pitch: 0, focus: 0, tYaw: 0, tPitch: 0, down: false, looking: false, x: 0, y: 0, until: 0 };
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
      gl.uniform3f(uView, view.yaw, view.pitch, view.focus);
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
      if (!view.looking && now > view.until) {
        // Home is the nearest full turn, so it never spins the long way back.
        view.tYaw = Math.round(view.tYaw / (2 * Math.PI)) * 2 * Math.PI;
        view.tPitch = 0;
      }
      const follow = 1 - Math.exp(-dt * (view.looking || now <= view.until ? 9 : 2.2));
      view.yaw += (view.tYaw - view.yaw) * follow;
      view.pitch += (view.tPitch - view.pitch) * follow;
      view.focus += ((view.looking ? 1 : 0) - view.focus) * (1 - Math.exp(-dt * 5));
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
    // Mouse events on purpose: touch keeps scrolling the page, and a double
    // click (detail > 1) still selects text.
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0 || e.detail > 1 || e.clientX >= document.documentElement.clientWidth) return;
      if ((e.target as Element).closest(CONTROLS)) return;
      Object.assign(view, { down: true, x: e.clientX, y: e.clientY });
    };
    const onDrag = (e: MouseEvent) => {
      if (!view.down) return;
      if (!(e.buttons & 1)) return onUp(); // released outside the window
      if (!view.looking) {
        if (Math.hypot(e.clientX - view.x, e.clientY - view.y) < 5) return;
        view.looking = true;
        document.documentElement.classList.add("is-looking");
      }
      // The city follows the hand, as if grabbed.
      view.tYaw -= (e.clientX - view.x) * TURN;
      view.tPitch = Math.max(-1.48, Math.min(1.55, view.tPitch + (e.clientY - view.y) * TURN));
      view.x = e.clientX;
      view.y = e.clientY;
      if (reduce.matches) {
        Object.assign(view, { yaw: view.tYaw, pitch: view.tPitch, focus: 1 });
        draw();
      }
    };
    const onUp = () => {
      view.down = false;
      if (!view.looking) return;
      view.looking = false;
      view.until = performance.now() + HOLD;
      document.documentElement.classList.remove("is-looking");
      if (reduce.matches) {
        Object.assign(view, { yaw: 0, pitch: 0, focus: 0, tYaw: 0, tPitch: 0 });
        draw();
      }
    };
    const onScroll = () => (view.until = 0);
    const onSelect = (e: Event) => view.down && e.preventDefault();
    const onResize = () => (reduce.matches ? draw() : resize());
    const onVisibility = () => (document.visibilityState === "visible" ? start() : cancelAnimationFrame(raf));
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setReady(false);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("blur", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("selectstart", onSelect);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", onLost);
    start();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      onUp();
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("blur", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("selectstart", onSelect);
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
