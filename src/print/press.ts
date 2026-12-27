import { toRgb, type Ink } from "./inks";

export type Job = {
  image: HTMLImageElement;
  /** Colour under the dots. The canvas itself stays clear between them. */
  paper: Ink;
  plate: Ink;
  /** Distance between dots, in canvas pixels. */
  dot: number;
  /** How far the colour plate sits out of line, in canvas pixels. */
  shift: [number, number];
  /** Extra slip on top of `shift`, for the parts of the picture that may move. */
  loose: [number, number];
  /** Above this share of the picture's height only the grain in solid black moves. 0 lets all of it move. */
  still: number;
  focus: [number, number];
  /** "cover" fills the canvas. "stand" keeps the whole picture, sitting on the bottom edge. */
  fit: "cover" | "stand";
  /** Prints the colour plate only where the picture is red. */
  spot: boolean;
  seed: number;
  /** 1 shows as much as fits. More than 1 leaves room to drift. */
  zoom: number;
  /** How far each ink has rolled across: colour, then black. */
  pass: [number, number];
};

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
  gl_Position = vec4(corner, 0, 1);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform vec2 uSize, uShift, uLoose, uPass;
uniform vec4 uCrop;
uniform vec3 uPaper, uPlate, uInk;
uniform float uDot, uDetail, uSeed, uStill;
uniform bool uSpot, uStand;
out vec4 colour;

float noise(vec2 p, float seed) {
  p = fract(p * vec2(0.1031, 0.1030) + seed * 0.137);
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 91.7);
}

// 0 where the picture keeps still, 1 where it may move.
float freedom(vec2 at) {
  if (uStill <= 0.0) return 1.0;
  float y = (at.y / uSize.y) * uCrop.y + uCrop.w;
  return smoothstep(uStill, uStill + 0.08, y);
}

// True in hair and dark clothes, but not in the shading of a face.
bool solid(vec2 at) {
  vec2 uv = (at / uSize) * uCrop.xy + uCrop.zw;
  return dot(textureLod(uImage, uv, uDetail + 2.0).rgb, vec3(0.3, 0.59, 0.11)) < 0.17;
}

vec4 read(vec2 at) {
  vec2 uv = (at / uSize) * uCrop.xy + uCrop.zw;
  return textureLod(uImage, uv, uDetail);
}

// The outline of a cut-out is followed exactly. Dots alone would leave it ragged.
float outline(vec2 at) {
  if (!uStand) return 1.0;
  vec2 uv = (at / uSize) * uCrop.xy + uCrop.zw;
  if (abs(uv.x - 0.5) > 0.5 || uv.y < 0.0) return 0.0;
  return smoothstep(0.35, 0.65, textureLod(uImage, uv, 0.0).a);
}

float rolled(vec2 at, float front) {
  return clamp((front * 1.3 - at.x / uSize.x) / 0.3, 0.0, 1.0);
}

float plateTone(vec2 at) {
  vec4 c = read(at);
  if (uSpot) return smoothstep(0.12, 0.45, c.r - max(c.g, c.b));
  return smoothstep(0.05, 0.85, 1.0 - c.r) * 0.92;
}

float inkTone(vec2 at) {
  vec4 c = read(at);
  float dark = 1.0 - dot(c.rgb, vec3(0.3, 0.59, 0.11));
  if (uSpot) return smoothstep(0.22, 0.95, dark) * (1.0 - 0.75 * plateTone(at));
  return smoothstep(0.38, 1.0, dark);
}

float dots(vec2 p, float angle, bool ink) {
  mat2 turn = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 cell = turn * p / uDot;
  vec2 middle = (floor(cell) + 0.5) * uDot * turn;
  float tone = ink ? inkTone(middle) : plateTone(middle);
  tone *= rolled(middle, ink ? uPass.y : uPass.x);
  float radius = sqrt(tone) * 0.76;
  float edge = 0.9 / uDot;
  return tone < 0.01 ? 0.0 : smoothstep(radius + edge, radius - edge, length(fract(cell) - 0.5));
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  float loose = freedom(at);
  float plate = dots(at + uShift + uLoose * loose, 1.309, false);
  float ink = dots(at, 0.785, true);
  // Dry patches, as if the ink did not take everywhere.
  float speck = noise(floor(at / max(1.0, uDot * 0.22)), loose > 0.0 || solid(at) ? uSeed : 1.0);
  plate *= speck < 0.07 ? 0.55 : 1.0;
  ink *= speck > 0.955 ? 0.45 : 1.0;
  float inside = outline(at);
  // A cut-out is solid, so nothing behind it shows between the dots.
  float cover = uStand ? 1.0 : max(plate, ink);
  vec3 under = mix(uPaper, uPaper * uPlate * 1.12, plate);
  vec3 result = mix(under, uInk, ink);
  // Leaves gaps clear so the paper texture behind shows through.
  colour = vec4(result - uPaper * (1.0 - cover), cover) * inside;
}`;

type Press = {
  gl: WebGL2RenderingContext;
  at: (name: string) => WebGLUniformLocation | null;
  textures: Map<string, WebGLTexture>;
};

let press: Press | null | undefined;

function build(): Press | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  canvas.addEventListener("webglcontextlost", () => (press = undefined), { once: true });

  const locations = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    at: (name) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      return locations.get(name) ?? null;
    },
    textures: new Map(),
  };
}

const KEPT_TEXTURES = 16;

function load({ gl, textures }: Press, image: HTMLImageElement) {
  const known = textures.get(image.currentSrc);
  if (known) return gl.bindTexture(gl.TEXTURE_2D, known);

  if (textures.size >= KEPT_TEXTURES) {
    const [oldest, texture] = textures.entries().next().value!;
    gl.deleteTexture(texture);
    textures.delete(oldest);
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  textures.set(image.currentSrc, texture);
}

/** Prints a picture as two layers of dots. Returns false if the browser can't, so the photo stays. */
export function print(target: HTMLCanvasElement, job: Job) {
  const { width, height } = target;
  const context = target.getContext("2d");
  if (press === undefined) press = build();
  if (!press || !context || width === 0 || height === 0) return false;

  const { gl, at } = press;
  const sheet = gl.canvas as HTMLCanvasElement;
  if (sheet.width < width) sheet.width = width;
  if (sheet.height < height) sheet.height = height;
  gl.viewport(0, 0, width, height);
  load(press, job.image);

  const { naturalWidth, naturalHeight } = job.image;
  const across = width / naturalWidth;
  const down = height / naturalHeight;
  const scale = job.zoom * (job.fit === "cover" ? Math.max(across, down) : Math.min(across, down));
  const seen = [width / (naturalWidth * scale), height / (naturalHeight * scale)];
  const focus = job.fit === "cover" ? job.focus : [0.5, 1];

  gl.uniform2f(at("uSize"), width, height);
  gl.uniform4f(at("uCrop"), seen[0], seen[1], (1 - seen[0]) * focus[0], (1 - seen[1]) * focus[1]);
  gl.uniform2f(at("uShift"), ...job.shift);
  gl.uniform2f(at("uLoose"), ...job.loose);
  gl.uniform1f(at("uStill"), job.still);
  gl.uniform2f(at("uPass"), ...job.pass);
  gl.uniform3f(at("uPaper"), ...toRgb(job.paper));
  gl.uniform3f(at("uPlate"), ...toRgb(job.plate));
  gl.uniform3f(at("uInk"), ...toRgb("ink"));
  gl.uniform1f(at("uDot"), job.dot);
  gl.uniform1f(at("uDetail"), Math.max(0, Math.log2(job.dot / scale) - 0.6));
  gl.uniform1f(at("uSeed"), job.seed);
  gl.uniform1i(at("uSpot"), job.spot ? 1 : 0);
  gl.uniform1i(at("uStand"), job.fit === "stand" ? 1 : 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  context.clearRect(0, 0, width, height);
  context.drawImage(sheet, 0, sheet.height - height, width, height, 0, 0, width, height);
  return true;
}
