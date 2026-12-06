/**
 * FIG.01 — "Latent Lattice": a deterministic autoencoder-shaped structure.
 * Seven square node-plates narrow into a latent bottleneck and widen again,
 * each plate twisted relative to the last. Shared by the WebGL hero and the
 * orthographic blueprint drawing in the closing section.
 */

import { seeded } from "@/lib/utils";

export type LatticeLayer = {
  index: number;
  grid: number;
  /** Half-extent of the plate */
  size: number;
  /** Rotation around the vertical axis (radians) */
  twist: number;
  name: string;
};

export type LatticeNode = {
  layer: number;
  /** World-space x/z after the layer twist (y comes from layer spacing) */
  x: number;
  z: number;
  /** Plate-local coordinates before twist */
  lx: number;
  lz: number;
};

export type LatticeData = {
  layers: LatticeLayer[];
  nodes: LatticeNode[];
  edges: [number, number][];
  /** Index of the latent (bottleneck) layer */
  latent: number;
};

export const LAYER_NAMES = ["Input", "Encode", "Encode", "Latent", "Decode", "Decode", "Output"];

/** Nodes per plate side. "low" is used on small screens. */
export const LATTICE_GRIDS = {
  high: [9, 7, 6, 4, 6, 7, 9],
  low: [7, 6, 5, 3, 5, 6, 7],
} as const;

export function buildLattice({
  grids = [...LATTICE_GRIDS.high],
  twistStep = 0.21,
  fanOut = 2,
  seed = 1729,
}: { grids?: readonly number[]; twistStep?: number; fanOut?: number; seed?: number } = {}): LatticeData {
  const rand = seeded(seed);
  const count = grids.length;
  const mid = (count - 1) / 2;
  const latent = Math.round(mid);

  const layers: LatticeLayer[] = grids.map((grid, index) => {
    const t = Math.abs(index - mid) / mid; // 0 at the bottleneck, 1 at the ends
    return {
      index,
      grid,
      size: 0.38 + 0.62 * Math.pow(t, 0.9),
      twist: (index - mid) * twistStep,
      name: LAYER_NAMES[index] ?? `Layer ${index}`,
    };
  });

  const nodes: LatticeNode[] = [];
  const layerNodes: number[][] = [];
  for (const layer of layers) {
    const ids: number[] = [];
    const { grid, size, twist } = layer;
    const c = Math.cos(twist);
    const s = Math.sin(twist);
    for (let gx = 0; gx < grid; gx++) {
      for (let gz = 0; gz < grid; gz++) {
        const lx = grid === 1 ? 0 : -size + (2 * size * gx) / (grid - 1);
        const lz = grid === 1 ? 0 : -size + (2 * size * gz) / (grid - 1);
        ids.push(nodes.length);
        // Same convention as Object3D.rotation.y, so plates, cubes and nodes agree.
        nodes.push({ layer: layer.index, lx, lz, x: lx * c + lz * s, z: -lx * s + lz * c });
      }
    }
    layerNodes.push(ids);
  }

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  const add = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push([a, b]);
  };
  const dist2 = (a: LatticeNode, b: LatticeNode) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;

  for (let l = 0; l < count - 1; l++) {
    const from = layerNodes[l];
    const to = layerNodes[l + 1];
    const incoming = new Set<number>();
    for (const a of from) {
      const sorted = [...to].sort((p, q) => dist2(nodes[a], nodes[p]) - dist2(nodes[a], nodes[q]));
      // Mostly nearest neighbours, occasionally a longer "skip" filament.
      const k = fanOut + (rand() < 0.18 ? 1 : 0);
      for (let i = 0; i < k && i < sorted.length; i++) {
        const pick = i === k - 1 && rand() < 0.25 ? sorted[Math.min(sorted.length - 1, i + 2 + Math.floor(rand() * 3))] : sorted[i];
        add(a, pick);
        incoming.add(pick);
      }
    }
    for (const b of to) {
      if (incoming.has(b)) continue;
      const nearest = [...from].sort((p, q) => dist2(nodes[b], nodes[p]) - dist2(nodes[b], nodes[q]))[0];
      add(nearest, b);
    }
  }

  // Dense "attention" inside the latent plate.
  const core = layerNodes[latent];
  for (let i = 0; i < core.length; i++) {
    for (let j = i + 1; j < core.length; j++) {
      if (rand() < 0.55) add(core[i], core[j]);
    }
  }

  return { layers, nodes, edges, latent };
}
