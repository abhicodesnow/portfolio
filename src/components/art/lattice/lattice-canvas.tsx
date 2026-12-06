"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { getConsoleFunction, setConsoleFunction } from "three";
import { LatticeScene, type LatticeControls } from "./lattice-scene";

// React Three Fiber still constructs a THREE.Clock internally, which three
// r183+ reports as deprecated on every mount. Drop only that notice.
const forward = getConsoleFunction();
setConsoleFunction((type, message, ...params) => {
  if (type === "warn" && message.startsWith("THREE.Clock:")) return;
  if (forward) forward(type, message, ...params);
  else console[type](message, ...params);
});

/**
 * The only WebGL renderer on the page. Loaded lazily (next/dynamic, no SSR)
 * by the hero; pauses its frame loop whenever it is off-screen or the tab is
 * hidden.
 */
export default function LatticeCanvas(props: LatticeControls & { className?: string }) {
  const { className, ...controls } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const high = controls.detail === "high";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <Canvas
        dpr={high ? [1, 1.75] : [1, 1.5]}
        gl={{ antialias: high, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 1.9, 6.55], fov: 30, near: 0.1, far: 60 }}
        frameloop={inView && tabVisible ? "always" : "never"}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0);
          camera.lookAt(0, 0, 0);
        }}
        style={{ position: "absolute", inset: 0 }}
      >
        <LatticeScene {...controls} />
      </Canvas>
    </div>
  );
}
