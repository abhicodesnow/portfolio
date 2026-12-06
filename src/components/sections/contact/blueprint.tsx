import * as motion from "motion/react-client";
import { buildLattice } from "@/components/art/lattice/geometry";

/**
 * FIG. 08 — the hero's lattice again, as an engineering drawing: an exploded
 * axonometric of the seven plates, every node and edge from the same
 * deterministic geometry. Computed at build time; animated only by drawing
 * in once and a slow pulse travelling input → output.
 */

const data = buildLattice();

const W = 560;
const H = 700;
const S = 128; // world units → px
const K = 0.34; // depth squash
const GAP = 76;
const TOP = 92;
const CX = 352;
const PHI = Math.PI / 4;
const cosP = Math.cos(PHI);
const sinP = Math.sin(PHI);

const f = (n: number) => n.toFixed(1);

function project(x: number, z: number, layer: number): [number, number] {
  const u = x * cosP - z * sinP;
  const v = x * sinP + z * cosP;
  return [CX + u * S, TOP + layer * GAP + v * S * K];
}

const pts = data.nodes.map((n) => project(n.x, n.z, n.layer));

const edgePath = data.edges
  .map(([a, b]) => {
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    return `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
  })
  .join("");

const plates = data.layers.map((layer) => {
  const c = Math.cos(layer.twist);
  const s = Math.sin(layer.twist);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([lx, lz]) => {
    const x = lx * layer.size * c + lz * layer.size * s;
    const z = -lx * layer.size * s + lz * layer.size * c;
    return project(x, z, layer.index);
  });
  const left = corners.reduce((m, p) => (p[0] < m[0] ? p : m), corners[0]);
  return {
    ...layer,
    outline: corners.map(([x, y]) => `${f(x)},${f(y)}`).join(" "),
    left,
    nodes: data.nodes.flatMap((n, i) => (n.layer === layer.index ? [pts[i]] : [])),
  };
});

const LABEL_X = 18;

export function Blueprint() {
  return (
    <figure className="relative">
      <div className="relative overflow-hidden rounded-lg border border-line bg-[radial-gradient(60%_50%_at_60%_45%,rgba(62,139,255,0.10),transparent_70%),var(--color-graphite-1)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby="dwg-title">
          <title id="dwg-title">Exploded drawing of the seven-plate lattice from the hero: input, encoders, a latent bottleneck, decoders and output.</title>
          <defs>
            <pattern id="dwg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="rgba(214,228,255,0.05)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#dwg-grid)" />

          {/* Frame + registration marks */}
          <rect x="10" y="10" width={W - 20} height={H - 20} fill="none" stroke="rgba(214,228,255,0.14)" />
          {[
            [10, 10],
            [W - 10, 10],
            [10, H - 10],
            [W - 10, H - 10],
          ].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x - 6} ${y}h12M${x} ${y - 6}v12`} stroke="rgba(214,228,255,0.4)" />
          ))}
          <text x="26" y="38" className="font-mono text-[10px] uppercase tracking-[0.1em]" fill="var(--color-fg-subtle)">
            Dwg. 08 — Latent lattice · exploded axonometric
          </text>

          {/* Edges */}
          <motion.path
            d={edgePath}
            fill="none"
            stroke="var(--color-ice)"
            strokeOpacity={0.16}
            strokeWidth={0.6}
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          />

          {/* Plates, labels, nodes */}
          {plates.map((p, i) => {
            const latent = p.index === data.latent;
            const [lx] = p.left;
            const labelY = TOP + p.index * GAP;
            return (
              <motion.g
                key={p.index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.12 }}
              >
                <polygon points={p.outline} fill={latent ? "rgba(210,255,76,0.05)" : "rgba(138,216,255,0.035)"} stroke={latent ? "rgba(210,255,76,0.55)" : "rgba(138,216,255,0.42)"} strokeWidth={0.9} />
                {/* Leader + label */}
                <path d={`M${LABEL_X + 112} ${f(labelY)}H${f(lx - 8)}`} stroke="rgba(214,228,255,0.22)" strokeDasharray="2 3" />
                <circle cx={f(lx - 8)} cy={f(labelY)} r="1.6" fill="rgba(214,228,255,0.5)" />
                <text x={LABEL_X + 8} y={labelY - 2} className="font-mono text-[10px] uppercase tracking-[0.08em]" fill={latent ? "var(--color-lime)" : "var(--color-fg)"}>
                  L{p.index} {p.name}
                </text>
                <text x={LABEL_X + 8} y={labelY + 11} className="font-mono text-[9px] uppercase tracking-[0.08em]" fill="var(--color-fg-subtle)">
                  {p.grid} × {p.grid} · {(p.twist * (180 / Math.PI)).toFixed(0)}°
                </text>
                <g className="dwg-pulse" style={{ animationDelay: `${i * 0.32}s` }}>
                  {p.nodes.map(([x, y], k) => (
                    <circle key={k} cx={f(x)} cy={f(y)} r={latent ? 2.3 : 1.55} fill={latent ? "var(--color-lime)" : "var(--color-ice)"} />
                  ))}
                </g>
              </motion.g>
            );
          })}

          {/* Flow arrow */}
          <path d={`M${W - 34} ${TOP}V${TOP + 6 * GAP}`} stroke="rgba(214,228,255,0.25)" />
          <path d={`M${W - 38} ${TOP + 6 * GAP - 7}L${W - 34} ${TOP + 6 * GAP}L${W - 30} ${TOP + 6 * GAP - 7}`} fill="none" stroke="rgba(214,228,255,0.5)" />
          <text
            x={W - 42}
            y={TOP + 3 * GAP}
            transform={`rotate(-90 ${W - 42} ${TOP + 3 * GAP})`}
            textAnchor="middle"
            className="font-mono text-[9px] uppercase tracking-[0.12em]"
            fill="var(--color-fg-subtle)"
          >
            Flow · input → output
          </text>

          {/* Title block */}
          <g className="font-mono uppercase" fill="var(--color-fg-subtle)">
            <rect x={W - 230} y={H - 82} width="210" height="62" fill="var(--color-carbon)" fillOpacity={0.6} stroke="rgba(214,228,255,0.14)" />
            <path d={`M${W - 230} ${H - 61}h210M${W - 230} ${H - 40}h210M${W - 130} ${H - 40}v20`} stroke="rgba(214,228,255,0.1)" />
            <text x={W - 222} y={H - 68} className="text-[9px] tracking-[0.1em]" fill="var(--color-fg)">
              Fig. 08 · Latent lattice
            </text>
            <text x={W - 222} y={H - 47} className="text-[9px] tracking-[0.1em]">
              {data.layers.length} plates · {data.nodes.length} nodes · {data.edges.length} edges
            </text>
            <text x={W - 222} y={H - 26} className="text-[9px] tracking-[0.1em]">
              Drawn by AKJ
            </text>
            <text x={W - 122} y={H - 26} className="text-[9px] tracking-[0.1em]">
              Seed 1729
            </text>
          </g>
        </svg>
      </div>
    </figure>
  );
}
