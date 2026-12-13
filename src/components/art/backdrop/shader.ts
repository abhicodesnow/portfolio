/**
 * FIG.00 "Data corridor" — the page backdrop. One full-screen fragment shader:
 * a glossy circuit-board floor whose traces carry pulses toward the viewer,
 * rows of volumetric light columns (reflected in the floor), a distant
 * skyline of server towers, horizon haze and depth-of-field dust. Scrolling
 * flies the camera down the corridor; scroll speed stretches the streaks.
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
uniform float uSpeed;   // smoothed travel speed, world units / s
uniform float uQuality; // 1 = full detail, 0 = light

#define BASE vec3(0.106, 0.137, 0.165)
#define ICE  vec3(0.541, 0.847, 1.0)
#define VOLT vec3(0.243, 0.545, 1.0)
#define LIME vec3(0.824, 1.0, 0.298)

// Overall brightness of the scene. Text tiers are checked against it: keep it at or below ~1.6.
const float EXPOSURE = 1.4;
const float FLOOR_Y = -1.0;
const float COL_X = 3.6;
const float COL_DZ = 8.0;
const float COL_TOP = 3.4;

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

// Distant skyline of server towers with lit windows, on the horizon.
vec3 skyline(vec3 rd, vec3 sky) {
  float a = rd.x / max(-rd.z, 0.05) + uCam.x * 0.004;
  float cell = floor(a * 26.0);
  float hgt = 0.012 + 0.06 * pow(h11(cell * 1.7 + 4.0), 2.2);
  if (rd.y > hgt || rd.y < -0.02) return sky;
  vec3 tower = mix(sky, BASE * 0.9, 0.5);         // silhouettes, a touch darker than the haze
  vec2 win = vec2(fract(a * 26.0 * 6.0), fract(rd.y * 260.0));
  float lit = step(0.72, h21(floor(vec2(a * 26.0 * 6.0, rd.y * 260.0))));
  float blink = 0.6 + 0.4 * sin(uTime * (0.5 + h11(cell)) + cell);
  float dotm = step(0.35, win.x) * step(win.x, 0.75) * step(0.3, win.y) * step(win.y, 0.7);
  return tower + mix(ICE, VOLT, h11(cell)) * lit * dotm * blink * 0.07;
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
    vec2 q = uv * scale + vec2(uCam.x * par, -uCam.y * par * 0.35) + vec2(fi * 7.1, fi * 3.3);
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

  float pitch = -0.055 + uLook.y * 0.025;
  float yaw = uLook.x * 0.035;
  vec3 rd = normalize(vec3(uv, -1.6));
  rd = vec3(rd.x, rd.y * cos(pitch) - rd.z * sin(pitch), rd.y * sin(pitch) + rd.z * cos(pitch));
  rd = vec3(rd.x * cos(yaw) + rd.z * sin(yaw), rd.y, -rd.x * sin(yaw) + rd.z * cos(yaw));

  // Sky: graphite fading darker upward, with a cold haze on the horizon.
  vec3 sky = mix(BASE * 1.02, BASE * 0.56, smoothstep(-0.05, 0.6, rd.y));
  sky += mix(VOLT, ICE, 0.35) * exp(-abs(rd.y) * 5.0) * 0.022;
  vec3 col = skyline(rd, sky);

  float tFloor = rd.y < -1e-4 ? (FLOOR_Y - ro.y) / rd.y : 1e9;
  if (tFloor < 1e8) {
    vec3 p = ro + rd * tFloor;
    float pix = tFloor * 1.6 / uRes.y;
    float pixz = pix / max(-rd.y, 0.03);
    float fade = exp(-tFloor * 0.04) * (1.0 - smoothstep(22.0, 60.0, tFloor));
    vec3 em = circuit(p.xz, pix, pixz) * fade;
    // Glossy floor: reflections of the columns, stronger at grazing angles.
    float fres = pow(1.0 - clamp(-rd.y, 0.0, 1.0), 5.0);
    // Wet patches are glossier; dry ones scatter the reflection.
    float wet = smoothstep(0.35, 0.8, vnoise(p.xz * 0.12 + 3.0));
    vec3 mr = vec3(rd.x, -rd.y, rd.z);
    vec3 refl = skyline(mr, sky) * (0.25 + 0.75 * fres) * mix(0.35, 0.8, wet);
    if (uQuality > 0.5) refl += columns(p, mr, 50.0, mix(1.2, 0.35, wet)) * (0.2 + 0.8 * fres) * mix(0.4, 1.0, wet);
    float brushed = vnoise(vec2(p.x * 0.6, p.z * 18.0)) * 0.5 + vnoise(p.xz * 2.5) * 0.5;
    vec3 floorCol = BASE * (0.42 + 0.12 * brushed) + em + refl * 0.6;
    float fogF = 1.0 - exp(-tFloor * 0.055);
    col = mix(floorCol, sky, fogF);
  }

  col += columns(ro, rd, min(tFloor, 80.0), 0.0);
  col += dust(uv) * (0.6 + 0.4 * uQuality);

  // Vignette, gentle tone curve, dither against banding.
  float vig = smoothstep(1.3, 0.2, length(uv * vec2(0.8, 1.0)));
  col *= mix(0.66, 1.0, vig) * EXPOSURE;
  col = col / (1.0 + col * 0.55);
  col += (h21(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
