// The bird from the Falcro logo as a 3D figure: the logo's own picture on a fine mesh, its wing bent around the body in
// the shader, and a matching wing on the far side. With every angle at 0 it is exactly the flat bird in the logo, so it
// can leave the logo and land in it without a visible change.
// Sizes are in the logo picture's own pixels (510 × 440), measured from the point (255, 215).

export const MARK_W = 510;
export const MARK_H = 440;
export const MARK_CX = 255;
export const MARK_CY = 215;

export type BirdPose = {
  x: number; // screen px of the logo picture's (255, 215)
  y: number;
  size: number; // screen height of the whole logo picture, in px
  yaw: number; // degrees: 0 faces right, 90 flies away from us, 180 faces left
  climb: number; // degrees, nose up
  roll: number; // degrees, about the body
  tilt: number; // degrees: how far above the bird we are
  wing: number; // degrees the wings have come down from straight up
  bend: number; // degrees of extra curl towards the wing tips, trailing the beat
  tail: number; // degrees
  lit: number; // 0: the logo's own colours. 1: lit as a solid figure
  alpha: number;
};

export const LOGO_POSE: Omit<BirdPose, "x" | "y" | "size"> = { yaw: 0, climb: 0, roll: 0, tilt: 0, wing: 0, bend: 0, tail: 0, lit: 0, alpha: 1 };

export type TrailPoint = { x: number; y: number; w: number; a: number };

const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aIn; // x, y from the centre (y up), distance out along the wing, share of the tail
uniform vec2 uView;
uniform vec2 uAt;
uniform float uScale;
uniform vec4 uTurn; // yaw, climb, roll, tilt
uniform vec3 uFlex; // wing, bend, tail
uniform float uSide; // +1 near wing, -1 far wing
uniform float uShell; // body passes: which side of its thickness
out vec2 vUv;
out float vOut;
out vec3 vN;

const vec2 ROOT = vec2(45.0, -47.0);
const vec2 UP = vec2(-0.35, 0.9368); // straight out of the back, at right angles to the body
const float KNEE = 84.0; // the wing bends over this stretch, then goes on straight
const float SPAN = 270.0;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
  vec2 p = aIn.xy;
  float d = aIn.z;
  vUv = vec2((p.x + ${MARK_CX.toFixed(1)}) / ${MARK_W.toFixed(1)}, (${MARK_CY.toFixed(1)} - p.y) / ${MARK_H.toFixed(1)});
  vOut = d;
  vec3 pos = vec3(p, 0.0);
  vec3 n = vec3(0.0, 0.0, 1.0);

  if (uShell == 0.0 && d > 0.0) {
    float wing = abs(uFlex.x) < 0.002 ? 0.002 : uFlex.x;
    float bend = abs(uFlex.y) < 0.002 ? 0.002 : uFlex.y;
    float k1 = wing / KNEE;
    float s1 = min(d, KNEE);
    float a = k1 * s1;
    float out1 = sin(a) / k1;
    float z1 = (1.0 - cos(a)) / k1;
    if (d > KNEE) {
      float k2 = bend / (SPAN - KNEE);
      float t = d - KNEE;
      a = wing + k2 * t;
      out1 += (sin(a) - sin(wing)) / k2;
      z1 += (cos(wing) - cos(a)) / k2;
    }
    pos = vec3(p - UP * d + UP * out1, z1 * uSide);
    n = vec3(-UP * sin(a) * uSide, cos(a));
  } else if (uShell != 0.0) {
    // a little thickness, so the body is still there when seen from the front or behind
    vec2 q = p - ROOT;
    float along = dot(q, vec2(0.9368, 0.35));
    float across = dot(q, UP) + 4.0;
    float round_ = sqrt(max(0.0, 1.0 - (across * across) / 2300.0));
    float ends = smoothstep(-70.0, 10.0, along) * (1.0 - smoothstep(60.0, 205.0, along));
    float full = round_ * ends * min(1.0, uFlex.x * 1.6);
    pos.z = uShell * 21.0 * full;
    n = normalize(vec3(UP * across * 0.02 * full, uShell));
  }
  if (aIn.w > 0.0) {
    vec2 hinge = vec2(12.0, -58.0);
    pos.xy = hinge + rot(uFlex.z * aIn.w) * (pos.xy - hinge);
  }

  mat2 roll = rot(uTurn.z), climb = rot(uTurn.y), yaw = rot(-uTurn.x), tilt = rot(uTurn.w);
  pos.yz = roll * pos.yz;   n.yz = roll * n.yz;
  pos.xy = climb * pos.xy;  n.xy = climb * n.xy;
  pos.xz = yaw * pos.xz;    n.xz = yaw * n.xz;
  pos.yz = tilt * pos.yz;   n.yz = tilt * n.yz;
  vN = n;
  float persp = 1.0 / max(0.35, 1.0 - pos.z / 1250.0);
  vec2 px = uAt + vec2(pos.x, -pos.y) * uScale * persp;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in float vOut;
in vec3 vN;
uniform sampler2D uPic;
uniform float uLit;
uniform float uAlpha;
uniform float uShade;
uniform vec2 uBand; // which distances along the wing this pass draws
out vec4 color;
void main() {
  if (vOut < uBand.x || vOut > uBand.y) discard;
  vec4 c = texture(uPic, vUv); // already multiplied by alpha
  if (c.a < 0.004) discard;
  vec3 n = normalize(vN);
  if (n.z < 0.0) n = -n;
  float lamp = max(0.0, dot(n, normalize(vec3(-0.38, 0.72, 0.58))));
  float glint = pow(max(0.0, dot(n, normalize(vec3(-0.2, 0.42, 0.885)))), 26.0);
  vec3 solid = c.rgb * (0.74 + 0.5 * lamp) * uShade + c.a * vec3(1.0, 0.82, 0.5) * glint * 0.2;
  color = vec4(mix(c.rgb, solid, uLit), c.a) * uAlpha;
}`;

const TRAIL_VERT = `#version 300 es
layout(location = 0) in vec3 aIn;
uniform vec2 uView;
out float vA;
void main() {
  vA = aIn.z;
  gl_Position = vec4(aIn.x / uView.x * 2.0 - 1.0, 1.0 - aIn.y / uView.y * 2.0, 0.0, 1.0);
}`;
const TRAIL_FRAG = `#version 300 es
precision mediump float;
in float vA;
out vec4 color;
void main() { color = vec4(0.87, 0.64, 0.31, 1.0) * vA; }`;

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

// Where each point of the picture belongs: out along the wing, or back along the tail. The edges between them run through
// the logo's own gaps, where the picture is empty.
function parts(px: number, py: number) {
  const x = px - MARK_CX;
  const y = MARK_CY - py;
  const isTail = py > 250 && px < 272;
  const qx = x - 45;
  const qy = y + 47;
  const along = qx * 0.9368 + qy * 0.35;
  const out = qx * -0.35 + qy * 0.9368;
  const isHead = along > 71 + (out - 3) * 0.1;
  return { x, y, out: isTail || isHead ? 0 : Math.max(0, out), tail: isTail ? Math.min(1, Math.max(0, (262 - px) / 150)) : 0 };
}

const RAD = Math.PI / 180;

export function createBird(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const bird = program(gl, VERT, FRAG);
  const trail = program(gl, TRAIL_VERT, TRAIL_FRAG);
  if (!bird || !trail) return null;

  // Balanced mesh density (~4x fewer vertices than 85x74) for crisp 60-120fps WebGL2 flight
  const COLS = 44;
  const ROWS = 38;
  const verts = new Float32Array((COLS + 1) * (ROWS + 1) * 4);
  const index = new Uint16Array(COLS * ROWS * 6);
  for (let r = 0, v = 0; r <= ROWS; r++)
    for (let c = 0; c <= COLS; c++) {
      const q = parts((c / COLS) * MARK_W, (r / ROWS) * MARK_H);
      verts.set([q.x, q.y, q.out, q.tail], v);
      v += 4;
    }
  for (let r = 0, i = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c;
      const b = a + COLS + 1;
      index.set([a, b, a + 1, a + 1, b, b + 1], i);
      i += 6;
    }
  const mesh = gl.createVertexArray();
  gl.bindVertexArray(mesh);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  const strip = gl.createVertexArray();
  const stripData = gl.createBuffer();
  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, stripData);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);

  const u = (name: string) => gl.getUniformLocation(bird, name);
  const at = { view: u("uView"), at: u("uAt"), scale: u("uScale"), turn: u("uTurn"), flex: u("uFlex"), side: u("uSide"), shell: u("uShell"), lit: u("uLit"), alpha: u("uAlpha"), shade: u("uShade"), band: u("uBand") };
  const trailView = gl.getUniformLocation(trail, "uView");
  let w = 1;
  let h = 1;

  const MAX_TRAIL = 128;
  const trailBuf = new Float32Array(MAX_TRAIL * 6);

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size();

  const drawTrail = (points: TrailPoint[]) => {
    const n = Math.min(points.length, MAX_TRAIL);
    if (n < 3) return;
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const a = points[i > 0 ? i - 1 : 0];
      const b = points[i < n - 1 ? i + 1 : n - 1];
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = (-(b.y - a.y) / l) * p.w;
      const ny = ((b.x - a.x) / l) * p.w;
      const off = i * 6;
      trailBuf[off] = p.x + nx;
      trailBuf[off + 1] = p.y + ny;
      trailBuf[off + 2] = p.a;
      trailBuf[off + 3] = p.x - nx;
      trailBuf[off + 4] = p.y - ny;
      trailBuf[off + 5] = p.a;
    }
    gl.useProgram(trail);
    gl.uniform2f(trailView, w, h);
    gl.bindVertexArray(strip);
    gl.bindBuffer(gl.ARRAY_BUFFER, stripData);
    gl.bufferData(gl.ARRAY_BUFFER, trailBuf.subarray(0, n * 6), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
  };

  const draw = (p: BirdPose, points: TrailPoint[] = []) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (p.alpha <= 0.002) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    drawTrail(points);

    gl.useProgram(bird);
    gl.bindVertexArray(mesh);
    gl.uniform2f(at.view, w, h);
    gl.uniform2f(at.at, p.x, p.y);
    gl.uniform1f(at.scale, p.size / MARK_H);
    gl.uniform4f(at.turn, p.yaw * RAD, p.climb * RAD, p.roll * RAD, p.tilt * RAD);
    gl.uniform3f(at.flex, p.wing * RAD, p.bend * RAD, p.tail * RAD);
    gl.uniform1f(at.lit, p.lit);
    gl.uniform1f(at.alpha, p.alpha);

    const pass = (side: number, shell: number, from: number, to: number, shade: number) => {
      gl.uniform1f(at.side, side);
      gl.uniform1f(at.shell, shell);
      gl.uniform2f(at.band, from, to);
      gl.uniform1f(at.shade, shade);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    };
    // No depth buffer (it would spoil the soft edges), so the parts go in from the back: which wing is further away
    // depends on which of the bird's sides faces us.
    const facing = Math.cos(p.yaw * RAD) * Math.cos(p.roll * RAD + p.tilt * RAD) >= 0 ? 1 : -1;
    if (p.wing > 0.5) {
      pass(-facing, 0, 0.001, 999, 0.74);
      pass(0, -facing, -1, 22, 0.8);
    }
    pass(0, facing, -1, p.wing > 0.5 ? 22 : 0.5, 1);
    pass(facing, 0, 0.001, 999, 1);
  };

  return { draw, size, destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
}
export type Bird = NonNullable<ReturnType<typeof createBird>>;
