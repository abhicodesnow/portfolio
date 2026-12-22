/**
 * FIG.00 "Night city" — the page backdrop. One full-screen fragment shader
 * that draws a real 3D city around the camera, so it can be looked at in any
 * direction: city blocks (ray-traced through a grid, endless in x and z), a
 * glossy circuit-board avenue with pulses, traffic and light columns, their
 * reflections, air traffic, a far skyline, stars and a moon. Scrolling flies
 * the camera down the avenue; scroll speed stretches the streaks.
 *
 * GLSL ES 1.00 so it runs on WebGL1 and WebGL2 alike; no derivatives
 * (anti-aliasing widths are derived from the hit distance instead).
 */

export const VERT = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = /* glsl */ `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uCam;      // x = sideways, y = travel (world z)
uniform vec2 uLook;     // pointer parallax, -1..1
uniform vec3 uView;     // dragged view: yaw, pitch (radians), 0..1 while looking around
uniform float uSpeed;   // smoothed travel speed, world units / s
uniform float uQuality; // 1 = full detail, 0 = light

#define BASE vec3(0.106, 0.137, 0.165)
#define ICE  vec3(0.541, 0.847, 1.0)
#define VOLT vec3(0.243, 0.545, 1.0)
#define LIME vec3(0.824, 1.0, 0.298)
#define WARM vec3(1.0, 0.76, 0.47)
#define CORAL vec3(1.0, 0.42, 0.369)

// Overall brightness of the scene. Text tiers are checked against it: keep it at or below ~1.6.
const float EXPOSURE = 1.4;
const float FLOOR_Y = -1.0;
const float COL_X = 3.6;
const float COL_DZ = 8.0;
const float COL_TOP = 3.4;
const float CELL = 10.0;    // city block; the avenue is the two blocks around x = 0
const float CROSS = 60.0;   // a cross street every six blocks
const float PANE_W = 0.0044; // far skyline window pitch
const float PANE_H = 0.0054;

float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }

// Light columns standing in two rows along the corridor, seen along a ray.
// rough > 0 widens and softens them (used for the floor reflection).
vec3 columns(vec3 ro, vec3 rd, float maxT, float rough) {
  vec3 acc = vec3(0.0);
  float l2 = length(rd.xz);
  if (l2 < 1e-4) return acc;
  vec2 dn = rd.xz / l2;
  for (int s = 0; s < 2; s++) {
    float side = s == 0 ? -1.0 : 1.0;
    float sx = side * COL_X;
    float off = s == 0 ? 0.0 : COL_DZ * 0.5;
    float rx = abs(rd.x) > 1e-4 ? rd.x : 1e-4;
    float tx = max((sx - ro.x) / rx, 0.0);
    float k0 = floor((ro.z + rd.z * tx - off) / COL_DZ + 0.5);
    for (int j = -2; j <= 1; j++) {
      float k = k0 + float(j);
      vec2 P = vec2(sx, k * COL_DZ + off);
      vec2 w = P - ro.xz;
      float tc = dot(w, dn);
      if (tc <= 0.0) continue;
      float t = tc / l2;
      if (t > maxT) continue;
      float d = abs(w.x * dn.y - w.y * dn.x);
      float y = ro.y + rd.y * t;
      float body = smoothstep(FLOOR_Y - 0.05, FLOOR_Y + 0.3, y) * (1.0 - smoothstep(COL_TOP - 1.6, COL_TOP, y));
      float id = h11(k * 7.13 + side * 3.1);
      float pk = fract(y * 0.2 - uTime * (0.22 + 0.3 * id) + id * 5.0);
      float packets = smoothstep(0.88, 1.0, pk) * 1.8;
      float core = exp(-d * 70.0 / (1.0 + rough * 7.0));
      float halo = 0.028 / (1.0 + d * d * 26.0 / (1.0 + rough * 5.0));
      float fog = exp(-t * 0.05);
      vec3 c = mix(VOLT, ICE, 0.4 + 0.4 * id);
      acc += c * (core * (0.3 + packets) + halo) * body * fog;
    }
  }
  return acc;
}

// Emissive circuit on the floor. pix = world size of one pixel across the
// traces; pixz = the same along them (stretched at grazing angles).
vec3 circuit(vec2 p, float pix, float pixz) {
  vec3 col = vec3(0.0);

  // Lanes running toward the horizon, broken into runs.
  float laneW = 0.55;
  float li = floor(p.x / laneW);
  float lx = (fract(p.x / laneW) - 0.5) * laneW;
  float lh = h11(li * 3.7 + 1.3);
  float run = floor(p.y / 4.0 + lh * 10.0);
  float present = step(0.42, h21(vec2(li, run)));
  float w = 0.011 + pix;
  float lane = (1.0 - smoothstep(w * 0.35, w, abs(lx))) * present;
  float sp = 0.5 + 1.5 * lh;
  float ph = fract(p.y * 0.07 + uTime * sp * 0.22 + lh * 13.0);
  float streak = 0.05 + 0.3 * clamp(abs(uSpeed) * 0.05, 0.0, 1.0);
  float pulse = smoothstep(1.0 - streak, 1.0, ph) * step(0.35, lh);
  vec3 laneCol = lh > 0.94 ? LIME : mix(VOLT, ICE, lh);
  col += laneCol * lane * (0.07 + 1.7 * pulse) * min(1.0, 0.025 / w);

  // Cross traces and vias on a coarser grid.
  vec2 cid = floor(p / 1.65);
  vec2 cf = fract(p / 1.65) - 0.5;
  float ch = h21(cid + 17.0);
  float wz = 0.011 + pixz;
  float cross = (1.0 - smoothstep(wz * 0.35, wz, abs(cf.y) * 1.65)) * step(0.6, ch) * step(abs(cf.x), 0.48 * ch);
  col += mix(VOLT, ICE, 0.3) * cross * 0.08 * min(1.0, 0.03 / wz);
  float via = 1.0 - smoothstep(0.05, 0.05 + w * 1.5, length(cf * vec2(1.0, pix / pixz)) * 1.65);
  col += ICE * via * step(0.55, ch) * 0.22;

  // Panel seams.
  vec2 e = (0.5 - abs(fract(p / 6.0) - 0.5)) * 6.0;
  float seam = max(1.0 - smoothstep(w * 0.4, w * 1.4, e.x), 1.0 - smoothstep(wz * 0.4, wz * 1.4, e.y));
  col += vec3(0.55, 0.68, 0.9) * seam * 0.035;
  return col;
}

// One row of lit towers, drawn over col. q = position on the horizon plane
// (x across, y up); px = size of one pixel there; far = 1 for the back row.
vec3 towers(vec3 col, vec2 q, float px, float far) {
  float n = mix(94.0, 151.0, far);                   // towers around the full circle
  float dens = n / 6.2831853;
  float seed = far * 37.0;
  float x = q.x * dens + 200.0;
  float cell = mod(floor(x), n);
  float h1 = h11(cell * 1.7 + 4.0 + seed), h2 = h11(cell * 3.1 + 9.0 + seed), h3 = h11(cell * 5.3 + 2.0 + seed);
  float hgt = mix(0.022, 0.03, far) + mix(0.085, 0.1, far) * pow(h1, 2.4);
  float hw = mix(0.3, 0.49, h2) / dens;           // half the tower's width
  float cx = (fract(x) - 0.5) / dens;
  float setback = step(0.62, h1) * step(hgt * 0.72, q.y); // tall ones step in near the top
  hw *= 1.0 - 0.34 * setback;
  float inside = 1.0 - smoothstep(-px, px, abs(cx) - hw);
  float below = 1.0 - smoothstep(-px, px, q.y - hgt);

  // Silhouette: dark at the top, dissolving into the city haze at street level.
  float body = inside * below;
  float haze = exp(-q.y * mix(34.0, 22.0, far));
  float face = 0.85 + 0.3 * step(hw * (h3 - 0.5), cx);  // two faces, one catches more light
  col = mix(col, BASE * mix(0.4, 0.62, far) * face, body * (1.0 - 0.65 * haze) * mix(0.92, 0.7, far));

  // Windows: a whole number of columns per tower; some floors are fully lit.
  float cols = max(2.0, floor(hw * 2.0 / PANE_W));
  vec2 g = vec2((cx + hw) / (hw * 2.0) * cols, q.y / PANE_H);
  vec2 wi = floor(g), wf = fract(g);
  vec2 aa = vec2(px * cols / (hw * 2.0), px / PANE_H);
  vec2 pane = smoothstep(vec2(0.2) - aa * 0.5, vec2(0.2) + aa * 0.5, wf) * (1.0 - smoothstep(vec2(0.78, 0.68) - aa * 0.5, vec2(0.78, 0.68) + aa * 0.5, wf));
  float r = h21(wi + cell * 7.0 + seed), r2 = h21(wi.yx + cell * 3.0 + seed + 5.0);
  float floorLit = step(0.86, h21(vec2(wi.y, cell + seed)));
  float lit = max(step(1.0 - mix(0.34, 0.62, h2), r), floorLit * step(0.15, r));
  float life = 0.35 + 0.65 * smoothstep(-0.75, -0.35, sin(uTime * (0.1 + 0.25 * r2) + r2 * 40.0)); // people come and go
  vec3 wc = mix(mix(VOLT, ICE, 0.45 + 0.55 * r2), WARM, step(0.8, h21(vec2(floor(wi.x * 0.5), wi.y) + cell + 21.0)));
  float top = 1.0 - smoothstep(hgt - 0.006, hgt - 0.003, q.y);
  col += wc * pane.x * pane.y * lit * life * (0.35 + 0.65 * r2) * body * top * smoothstep(0.0, 0.012, q.y) * mix(0.7, 0.38, far);

  // Light spilling from the windows, roof edge, and a lit spine on some towers.
  vec3 edge = mix(VOLT, ICE, 0.5 + 0.5 * h3);
  col += edge * body * mix(0.05, 0.03, far) * smoothstep(hgt, 0.0, q.y);
  col += edge * inside * exp(-abs(q.y - hgt) / (px * 1.1)) * step(0.35, h2) * mix(0.3, 0.16, far);
  col += edge * exp(-abs(cx - hw) / (px * 1.1)) * below * step(0.72, h3) * mix(0.32, 0.16, far) * smoothstep(0.0, hgt, q.y);

  // Mast and slow beacon on the tallest.
  float mast = step(0.74, h1) * step(hgt, q.y) * step(q.y, hgt + 0.017);
  col += edge * exp(-abs(cx) / (px * 0.8)) * mast * 0.12;
  float bd = length(vec2(cx, q.y - hgt - 0.017)) / px;
  float beat = pow(0.5 + 0.5 * sin(uTime * 1.6 + h3 * 20.0), 4.0);
  col += CORAL * step(0.74, h1) * (exp(-bd * bd * 0.35) * 0.75 + exp(-bd * 0.28) * 0.1) * (0.2 + 0.8 * beat) * mix(1.0, 0.6, far);
  return col;
}

// Haze and glow of the night sky in a direction; everything distant fades to it.
vec3 haze(vec3 rd) {
  vec3 sky = mix(BASE * 1.02, BASE * 0.56, smoothstep(-0.05, 0.6, rd.y));
  sky += mix(VOLT, ICE, 0.35) * exp(-abs(rd.y) * 5.0) * 0.022;
  // City glow, the same above and below the horizon so no edge shows.
  return sky + mix(VOLT, ICE, 0.45) * exp(-abs(rd.y) * 15.0) * 0.05;
}

// Beyond the blocks: stars, the moon and the far skyline.
vec3 heavens(vec3 rd, vec3 sky) {
  if (rd.y > 0.03) {
    vec2 q = rd.xz / (1.0 + rd.y) * 46.0;
    vec2 id = floor(q), o = h22(id) - 0.5;
    float r = h21(id + 5.0);
    float px = 46.0 / (1.6 * uRes.y);
    float d = length(fract(q) - 0.5 - o * 0.7) / (px * 0.75);
    sky += mix(ICE, vec3(1.0), r) * exp(-d * d) * step(0.72, r) * (0.55 + 0.45 * sin(uTime * (0.6 + r) + r * 90.0)) * 0.6 * smoothstep(0.05, 0.4, rd.y);

    vec3 md = vec3(0.295, 0.616, -0.731);       // up and a little to the right
    float m = length(rd - md);
    float disc = 1.0 - smoothstep(0.052, 0.055, m);
    float maria = 0.72 + 0.38 * vnoise((rd.xy - md.xy) * 46.0 + 4.0) - 0.2 * vnoise((rd.xy - md.xy) * 110.0);
    sky = mix(sky, vec3(0.8, 0.9, 1.0) * 0.62 * maria, disc);
    sky += ICE * (exp(-m * 9.0) * 0.07 + exp(-m * 32.0) * 0.12) * (1.0 - disc);
  }
  vec2 q = vec2(atan(rd.x, -rd.z), rd.y / max(length(rd.xz), 0.02));
  if (q.y < 0.0 || q.y > 0.17) return sky;
  float px = 1.0 / (1.6 * uRes.y);
  vec3 c = towers(sky, q, px, 1.0);
  return mix(sky, towers(c, q, px, 0.0), 0.7);
}

struct Hit { float t; vec3 n; vec2 id; vec3 c; vec3 b; float top; };

void box(vec3 ro, vec3 rd, vec3 c, vec3 b, vec2 id, float top, inout Hit h) {
  vec3 a = (c - ro) / rd, k = abs(b / rd);
  vec3 t1 = a - k, t2 = a + k;
  float tn = max(max(t1.x, t1.y), t1.z);
  if (tn > min(min(t2.x, t2.y), t2.z) || tn < 0.0 || tn > h.t) return;
  h = Hit(tn, -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz), id, c, b, top);
}

// First building along a ray. Walks the blocks one by one; the avenue, the
// cross streets and a few plazas stay open. h.t comes in as the furthest distance.
bool blocks(vec3 ro, vec3 rd, float steps, inout Hit h) {
  float far = h.t;
  vec2 cell = floor(ro.xz / CELL), st = sign(rd.xz);
  vec2 dt = abs(CELL / rd.xz);
  vec2 tm = ((cell + max(st, 0.0)) * CELL - ro.xz) / rd.xz;
  for (int i = 0; i < 28; i++) {
    if (float(i) > steps) break;
    float a = h21(cell + 11.0), g = h21(cell.yx + 3.0), k = h21(cell + 47.0);
    if (abs(cell.x + 0.5) > 1.0 && mod(cell.y, CROSS / CELL) > 0.5 && g > 0.05) {
      float row = min(abs(cell.x + 0.5) - 1.5, 5.0);       // low along the avenue, taller behind
      float top = 3.6 + 5.0 * a + row * (1.4 + 5.5 * a * a) + 9.0 * step(0.9, a);
      vec2 w = mix(vec2(3.0), vec2(4.5), vec2(g, k));
      vec2 c = (cell + 0.5) * CELL;
      float low = k > 0.42 ? top * mix(0.45, 0.75, g) : top;
      box(ro, rd, vec3(c.x, FLOOR_Y + low * 0.5, c.y), vec3(w.x, low * 0.5, w.y), cell, low, h);
      if (low < top) box(ro, rd, vec3(c.x, FLOOR_Y + top * 0.5, c.y), vec3(w.x * 0.66, top * 0.5, w.y * 0.66), cell, top, h);
      if (h.t < far) return true;
    }
    float t = min(tm.x, tm.y);
    if (t > far || (rd.y > 0.0 && ro.y + rd.y * t > 48.0)) break;
    if (tm.x < tm.y) { tm.x += dt.x; cell.x += st.x; } else { tm.y += dt.y; cell.y += st.y; }
  }
  return false;
}

// Light seen through a pane: the ray goes on into a small box-shaped room, so
// rooms have depth and shift as the view moves. l = point on the pane from the
// room's lower left corner, size = room width and height, d = ray (u, v, inward).
float room(vec2 l, vec2 size, float depth, vec3 d, float r) {
  vec2 k = (max(sign(d.xy), 0.0) * size - l) / d.xy;
  float tz = depth / d.z, t = min(min(k.x, k.y), tz);
  vec3 h = vec3((l + d.xy * t) / size, d.z * t / depth);
  float lamp = exp(-dot(h.xz - vec2(0.5, 0.45), h.xz - vec2(0.5, 0.45)) * 9.0);
  float c;
  if (t == tz) {
    c = 0.5 + 0.22 * h.y;                                                                  // back wall
    float item = floor(h.x * 4.0 + r * 4.0), tall = 0.15 + 0.5 * h11(item + r * 57.0);
    c *= 1.0 - 0.6 * step(h.y, tall) * step(0.4, h11(item * 3.0 + r * 31.0));                // shelves, desks, people
  } else if (t == k.y) c = d.y > 0.0 ? 0.6 + 1.5 * lamp : 0.22 + 0.25 * lamp;               // ceiling light, floor
  else c = 0.42 + 0.15 * h.y;
  return c * (1.0 - 0.3 * h.z);
}

// A building's surface: windows in one of three styles, shops at street
// level, neon edges, lit roof lines and a few screens running code.
vec3 facade(vec3 p, vec3 rd, Hit h, vec3 sky) {
  float s = h21(h.id * 1.3 + h.n.xz * 5.0 + 60.0), s2 = h21(h.id + 21.0), s3 = h21(h.id.yx + 33.0);
  vec3 edge = mix(VOLT, ICE, 0.4 + 0.6 * s2);
  float py = h.t / (1.6 * uRes.y);
  vec3 q = p - h.c;
  if (h.n.y > 0.5) {
    vec2 e = h.b.xz - abs(q.xz);
    return BASE * 0.3 + edge * exp(-min(e.x, e.y) / (0.05 + py)) * 0.35;
  }
  float side = step(0.5, abs(h.n.x));
  float u = mix(q.x, q.z, side), hw = mix(h.b.x, h.b.z, side), v = p.y - FLOOR_Y;
  float graze = max(abs(dot(h.n, rd)), 0.1);
  float pu = py / graze;

  vec3 col = BASE * mix(0.3, 0.42, side) + sky * pow(1.0 - graze, 3.0) * 0.35;

  // Windows. Far away they melt into their average so nothing shimmers.
  vec2 pitch = vec2(0.36, 0.44), lo = vec2(0.17, 0.2), hi = vec2(0.83, 0.8);
  if (s3 > 0.8) { pitch = vec2(0.32, 1.32); lo = vec2(0.28, 0.06); hi = vec2(0.72, 0.94); }        // tall slots
  else if (s3 > 0.52) { pitch = vec2(0.8, 0.44); lo = vec2(0.03, 0.26); hi = vec2(0.97, 0.78); }   // ribbons
  pitch.x = hw * 2.0 / floor(hw * 2.0 / pitch.x);
  vec2 g = vec2(u + hw, v) / pitch, wi = floor(g), wf = fract(g), aa = vec2(pu, py) / pitch;
  float near = 1.0 - smoothstep(0.3, 0.8, max(aa.x, aa.y));
  vec2 pane2 = smoothstep(lo - aa * 0.5, lo + aa * 0.5, wf) * (1.0 - smoothstep(hi - aa * 0.5, hi + aa * 0.5, wf));
  float pane = pane2.x * pane2.y;
  float share = mix(0.16, 0.46, s2);
  vec2 key = wi + s * 91.0;
  float r = h21(key), r2 = h21(key.yx + 5.0), fl = h21(vec2(wi.y, s * 71.0));
  float lit = max(step(1.0 - share, r), step(0.9, fl) * step(0.2, r));
  float life = 0.35 + 0.65 * smoothstep(-0.8, -0.4, sin(uTime * (0.08 + 0.2 * r2) + r2 * 40.0)); // people come and go
  vec3 wc = mix(mix(VOLT, ICE, 0.45 + 0.55 * r2), WARM, step(0.78, h21(vec2(floor(wi.x * 0.5), wi.y) + s * 40.0)));
  vec3 d = vec3(mix(rd.x, rd.z, side), rd.y, graze);
  float inner = mix(0.62, room(wf * pitch, pitch, 0.4, d, r2), near);
  inner *= 1.0 - 0.5 * step(1.0 - 0.5 * step(0.6, r) * r2, wf.y);                                  // half-drawn blinds
  inner *= 1.0 - 0.7 * near * (1.0 - smoothstep(0.012, 0.012 + pu, abs(wf.x - 0.5) * pitch.x));    // window bar
  vec3 em = wc * pane * lit * life * (0.3 + 0.7 * r2) * inner;
  vec3 mean = mix(mix(VOLT, ICE, 0.7), WARM, 0.22) * share * 0.17;
  float usable = step(0.95, v) * step(v, h.top - 0.25);
  col += (mix(mean, em, near) * 0.85 + VOLT * pane * near * 0.016) * usable;
  col *= 1.0 - 0.35 * near * (1.0 - smoothstep(0.015, 0.015 + py, abs(wf.y - 0.02) * pitch.y));     // floor slabs

  // Street level: shop fronts under a lit sign band.
  float bay = (u + hw) / 0.95, bi = floor(bay), bf = fract(bay), b1 = h21(vec2(bi, s * 50.0)), b2 = h21(vec2(bi, s * 30.0));
  float glass = smoothstep(0.07, 0.07 + py, v) * (1.0 - smoothstep(0.6, 0.6 + py, v)) * step(0.05, bf) * step(bf, 0.95);
  float open = step(0.35, b1);
  vec3 shopc = mix(edge, WARM, step(0.45, b2));
  float deep = room(vec2(bf * 0.95, v), vec2(0.95, 0.66), 0.8, d, b2);
  col += shopc * glass * (open * 0.75 * mix(0.62, deep, near) + 0.02);
  float sign_ = step(abs(v - 0.76), 0.045) * step(0.12, bf) * step(bf, 0.3 + 0.55 * b2) * step(0.25, fract(bf * 14.0));
  col += mix(shopc, mix(CORAL, LIME, step(0.5, b1)), step(0.75, b2)) * sign_ * open * 0.6 * near;

  // Roof line, and neon down one edge of some.
  col += edge * exp(-(h.top - v) / (0.035 + py)) * step(0.3, s2) * 0.5;
  col += edge * exp(-(hw - abs(u)) / (0.035 + pu)) * step(0.74, s) * 0.55;

  // Screens running code.
  if (s > 0.42 && s < 0.6 && h.top > 5.0) {
    vec2 z = vec2(u, v - h.top * 0.58) / vec2(min(hw * 0.62, 2.1), 1.5);
    float in_ = step(abs(z.x), 1.0) * step(abs(z.y), 1.0);
    float ln = z.y * 5.0 - floor(uTime * 0.7 + s * 30.0), li = floor(ln);
    float indent = floor(h11(li + s * 9.0) * 3.0) * 0.14, len = 0.35 + 0.6 * h11(li * 1.7 + s * 5.0);
    float zx = z.x * 0.5 + 0.5;
    float bar = step(0.07 + indent, zx) * step(zx, 0.07 + indent + len * 0.7) * step(0.32, fract(ln)) * step(fract(ln), 0.68) * step(0.22, h21(vec2(floor(zx * 13.0), li)));
    vec3 ink = mix(mix(ICE, LIME, step(0.5, s2)), WARM, step(0.8, s2));
    float frame = in_ * (step(0.97, abs(z.x)) + step(0.965, abs(z.y)));
    col = mix(col, BASE * 0.3 + ink * 0.03, in_);
    col += ink * (bar * in_ * (0.35 + 0.65 * h21(vec2(floor(zx * 13.0), li + 3.0))) * 0.6 + frame * 0.3);
  }
  return col;
}

// Lights of cars in one direction of a street. a = along, x = across from the lane.
vec3 lane(float a, float x, float seed, float dir, float pa, float px) {
  float z = a - dir * uTime * (3.2 + 2.0 * h11(seed)) + seed * 17.0;
  float slot = floor(z / 8.0), f = (z - slot * 8.0 - 4.0 - 2.0 * (h11(slot + seed) - 0.5)) * dir;
  if (h21(vec2(slot, seed)) < 0.4) return vec3(0.0);
  float w = 0.045 + px, l = 0.07 + pa;
  float lamps = exp(-pow((abs(x) - 0.17) / w, 2.0));
  vec3 c = CORAL * lamps * exp(-pow((f + 0.45) / l, 2.0)) * 1.1;                            // tail
  c += vec3(0.86, 0.94, 1.0) * lamps * exp(-pow((f - 0.45) / l, 2.0)) * 1.2;                // head
  c += vec3(0.6, 0.8, 1.0) * exp(-x * x * 9.0) * smoothstep(0.45, 0.8, f) * exp(-(f - 0.45) * 1.1) * 0.22;
  c += CORAL * exp(-x * x * 12.0) * smoothstep(-0.45, -0.7, f) * exp((f + 0.45) * 2.2) * 0.12;
  return c * min(1.0, 0.1 / w);
}

vec3 traffic(vec2 p, float pix, float pixz) {
  vec3 c = vec3(0.0);
  float ax = abs(p.x), sx = p.x > 0.0 ? 1.0 : -1.0;
  if (ax > 5.0 && ax < 8.0) {
    float l = floor((ax - 5.0) / 1.5);
    c += lane(p.y, ax - 5.75 - l * 1.5, l * 2.0 + sx + 3.0, -sx, pixz, pix);
  }
  float row = floor(p.y / CROSS), cz = p.y - row * CROSS - 5.0;
  if (abs(cz) < 3.0) {
    float sz = cz > 0.0 ? 1.0 : -1.0, l = floor(abs(cz) / 1.5);
    c += lane(p.x, abs(cz) - 0.75 - l * 1.5, l * 2.0 + sz + 9.0 + mod(row, 7.0) * 5.0, sz, pix, pixz);
  }
  return c;
}

// Air traffic: strings of lights gliding along straight lines over the streets.
vec3 fliers(vec3 ro, vec3 rd, float maxT) {
  vec3 acc = vec3(0.0);
  float px = 1.0 / (1.6 * uRes.y);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    // 0 and 1 follow the avenue, 2 crosses at the next cross street the ray meets.
    vec3 e = i < 2 ? rd.xyz : rd.zyx, o = i < 2 ? ro.xyz : ro.zyx;
    float at = i == 0 ? -7.5 : i == 1 ? 8.5 : (floor((ro.z - 5.0) / CROSS) + max(sign(rd.z), 0.0)) * CROSS + 5.0;
    vec2 w = vec2(at - o.x, 6.2 + fi * 2.1 - o.y);
    float l2 = dot(e.xy, e.xy);
    float t = dot(w, e.xy) / max(l2, 1e-4);
    if (t <= 0.0 || t > min(maxT, 110.0)) continue;
    float d = length(w - e.xy * t);
    float dir = i == 1 ? -1.0 : 1.0;
    float z = o.z + e.z * t - dir * uTime * (4.0 + fi * 1.5);
    float slot = floor(z / 13.0), f = z - slot * 13.0 - 6.5;
    float on = step(0.35, h21(vec2(slot, fi)));
    float r = 0.06 + t * px * 1.2;
    float along = f * sqrt(l2);                     // seen from the side a string is long, end-on it is a dot
    vec3 c = mix(ICE, h11(slot) > 0.6 ? WARM : vec3(1.0), 0.5);
    acc += on * exp(-t * 0.018) * exp(-d * d / (r * r)) * (c * exp(-along * along / (r * r)) + CORAL * exp(-pow(along + dir * 0.55, 2.0) / (r * r)) * (0.5 + 0.5 * sin(uTime * 5.0 + slot)))
      + on * c * 0.03 * exp(-(d * d + along * along) * 1.4) * exp(-t * 0.03);
  }
  return acc;
}

// Floating dust with depth of field: near specks are large soft bokeh.
vec3 dust(vec2 uv) {
  vec3 acc = vec3(0.0);
  float blurS = clamp(abs(uSpeed) * 0.05, 0.0, 3.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float far = fi / 3.0;                       // 0 = near, 1 = far
    float scale = 2.2 + fi * 2.6;
    float par = mix(0.55, 0.12, far);
    vec2 q = (uv + vec2(uView.x, uView.y) * 1.6) * scale + vec2(uCam.x * par, -uCam.y * par * 0.35) + vec2(fi * 7.1, fi * 3.3);
    q.y += uTime * 0.03 * (1.0 - far * 0.6);
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    vec2 o = h22(id + fi * 13.0) - 0.5;
    float present = step(0.62, h21(id + fi * 11.0));
    vec2 dp = f - o * 0.6;
    dp.y /= 1.0 + blurS * mix(0.6, 0.15, far);
    float r = mix(0.11, 0.025, far);
    float soft = mix(0.15, 0.7, far);
    float b = (1.0 - smoothstep(r * soft, r, length(dp))) * present;
    float tw = 0.6 + 0.4 * sin(uTime * 1.3 + h21(id) * 40.0);
    acc += mix(ICE, VOLT, h21(id + 3.0)) * b * tw * mix(0.05, 0.11, far);
  }
  return acc;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(uCam.x + uLook.x * 0.25, 0.35 + uLook.y * 0.1, uCam.y);

  float pitch = clamp(-0.055 + uLook.y * 0.025 + uView.y, -1.54, 1.54);
  float yaw = uLook.x * 0.035 + uView.x;
  vec3 rd = normalize(vec3(uv, -1.6));
  rd = vec3(rd.x, rd.y * cos(pitch) - rd.z * sin(pitch), rd.y * sin(pitch) + rd.z * cos(pitch));
  rd = vec3(rd.x * cos(yaw) - rd.z * sin(yaw), rd.y, rd.x * sin(yaw) + rd.z * cos(yaw));
  rd += vec3(1e-5) * (1.0 - step(1e-5, abs(rd)));    // no axis is ever exactly zero

  vec3 sky = haze(rd);
  float tFloor = rd.y < 0.0 ? (FLOOR_Y - ro.y) / rd.y : 1e9;
  Hit hit = Hit(min(tFloor, 130.0), vec3(0.0), vec2(0.0), vec3(0.0), vec3(1.0), 0.0);
  vec3 col;
  float seen;
  if (blocks(ro, rd, mix(18.0, 27.0, uQuality), hit)) {
    seen = hit.t;
    col = mix(sky, facade(ro + rd * hit.t, rd, hit, sky), exp(-hit.t * 0.017));
  } else if (tFloor < 1e8) {
    seen = tFloor;
    vec3 p = ro + rd * tFloor;
    float pix = tFloor * 1.6 / uRes.y;
    float pixz = pix / max(-rd.y, 0.03);
    float fade = exp(-tFloor * 0.04) * (1.0 - smoothstep(22.0, 60.0, tFloor));
    vec3 em = circuit(p.xz, pix, pixz) * fade * (1.0 - 0.8 * smoothstep(4.4, 5.0, abs(p.x)));
    float tp = tFloor / (1.6 * uRes.y);
    em += traffic(p.xz, tp, tp / max(-rd.y, 0.05)) * exp(-tFloor * 0.018);
    // Glossy floor: reflections of the city and the columns, stronger at grazing angles.
    float fres = pow(1.0 - clamp(-rd.y, 0.0, 1.0), 5.0);
    // Wet patches are glossier; dry ones scatter the reflection.
    float wet = smoothstep(0.35, 0.8, vnoise(p.xz * 0.12 + 3.0));
    vec3 mr = vec3(rd.x, -rd.y, rd.z);
    vec3 refl = haze(mr) * 0.5;
    if (uQuality > 0.5) {
      refl += columns(p, mr, 50.0, mix(1.2, 0.35, wet)) * 1.4 * (0.2 + 0.8 * fres) * mix(0.4, 1.0, wet);
      vec3 rr = mr + vec3(0.0, ((vnoise(p.xz * vec2(5.0, 5.0)) + vnoise(p.xz * vec2(17.0, 17.0))) * 0.5 - 0.5) * 0.07 * fres, 0.0);         // ripples smear the lights
      rr += vec3(1e-5) * (1.0 - step(1e-5, abs(rr)));
      Hit m = Hit(70.0, vec3(0.0), vec2(0.0), vec3(0.0), vec3(1.0), 0.0);
      if (blocks(p, rr, 9.0, m)) refl += facade(p + rr * m.t, rr, m, sky) * exp(-m.t * 0.02) * mix(0.45, 1.1, wet) * (0.12 + 0.88 * fres);
    }
    float brushed = vnoise(vec2(p.x * 0.6, p.z * 18.0)) * 0.5 + vnoise(p.xz * 2.5) * 0.5;
    vec3 floorCol = BASE * (0.42 + 0.12 * brushed) + em + refl * 0.6;
    // Shop light on the pavement along the avenue.
    floorCol += mix(ICE, WARM, vnoise(vec2(p.z * 0.35, sign(p.x) * 4.0))) * exp(-abs(10.0 - abs(p.x)) * 0.9) * 0.05;
    col = mix(floorCol, sky, 1.0 - exp(-tFloor * 0.032));
  } else {
    seen = 130.0;
    col = heavens(rd, sky);
  }

  col += columns(ro, rd, min(seen, 80.0), 0.0);
  col += fliers(ro, rd, seen);
  col += dust(uv) * (0.6 + 0.4 * uQuality);

  // Vignette, gentle tone curve, dither against banding.
  float vig = smoothstep(1.3, 0.2, length(uv * vec2(0.8, 1.0)));
  col *= mix(0.66, 1.0, max(vig, uView.z)) * EXPOSURE * (1.0 + 0.3 * uView.z);
  col = col / (1.0 + col * 0.55);
  col += (h21(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
