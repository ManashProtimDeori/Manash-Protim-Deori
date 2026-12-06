export type TrailCamera = {
  from: number;
  to: number;
  blend: number;
  forward: number;
  x: number;
  y: number;
};

type Photograph = { image: HTMLImageElement; focus: number; profile: number };

const vertexSource = `#version 300 es
layout(location=0) in vec2 a_point;
uniform vec2 u_cover;
uniform vec2 u_eye;
uniform float u_forward;
uniform float u_focus;
uniform float u_profile;
out vec2 v_uv;

void main() {
  v_uv = a_point;
  vec2 screen = a_point * 2.0 - 1.0;
  vec2 centered = screen * u_cover;
  centered.x -= (u_focus - 0.5) * 2.0 * (u_cover.x - 1.0);
  centered *= 1.06;

  // Near trail grades and banks occupy the lower part of the photograph.
  // The camera travels through their projection while the distant ridges drift less.
  float ground = pow(smoothstep(0.00, 0.72, a_point.y), 1.5);
  float sky = smoothstep(0.53, 0.94, a_point.y);
  float bank = smoothstep(0.0, 0.54, abs(a_point.x - u_focus));
  float depth = 2.7 + 6.9 * ground + (6.0 + u_profile) * sky
    - (1.1 + 0.3 * u_profile) * bank * (1.0 - sky) * ground;

  float distance = depth - u_forward;
  gl_Position = vec4(centered * depth - u_eye, distance - 0.32, distance);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_photo;
uniform float u_alpha;
out vec4 color;

void main() {
  color = vec4(texture(u_photo, v_uv).rgb, u_alpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Trail shader allocation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || 'Trail shader failed to compile');
  }
  return shader;
}

function buildProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) throw new Error('Trail program allocation failed');
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  try {
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    try {
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Trail program failed to link');
      }
      return program;
    } finally {
      gl.deleteShader(fragment);
    }
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    gl.deleteShader(vertex);
  }
}

function trailGrid() {
  const columns = 64;
  const rows = 40;
  const points = new Float32Array((columns + 1) * (rows + 1) * 2);
  const indices = new Uint16Array(columns * rows * 6);
  for (let row = 0; row <= rows; row += 1) {
    for (let column = 0; column <= columns; column += 1) {
      const index = row * (columns + 1) + column;
      points.set([column / columns, row / rows], index * 2);
      if (row < rows && column < columns) {
        const next = index + columns + 1;
        indices.set([index, index + 1, next, index + 1, next + 1, next], (row * columns + column) * 6);
      }
    }
  }
  return { points, indices };
}

export function createTrailWorld(canvas: HTMLCanvasElement, photographs: Photograph[], invalidate: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!context) return null;
  const gl: WebGL2RenderingContext = context;
  const program = buildProgram(gl);
  const vertices = gl.createBuffer();
  const elements = gl.createBuffer();
  if (!vertices || !elements) {
    gl.deleteBuffer(vertices);
    gl.deleteBuffer(elements);
    gl.deleteProgram(program);
    return null;
  }

  const { points, indices } = trailGrid();
  const uniforms = {
    cover: gl.getUniformLocation(program, 'u_cover'),
    eye: gl.getUniformLocation(program, 'u_eye'),
    forward: gl.getUniformLocation(program, 'u_forward'),
    focus: gl.getUniformLocation(program, 'u_focus'),
    profile: gl.getUniformLocation(program, 'u_profile'),
    alpha: gl.getUniformLocation(program, 'u_alpha'),
    photo: gl.getUniformLocation(program, 'u_photo'),
  };
  const textures = new Map<number, WebGLTexture>();
  let disposed = false;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(uniforms.photo, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const uploads = photographs.map(({ image }, index) => {
    function upload() {
      if (disposed || gl.isContextLost()) return;
      const texture = textures.get(index) ?? gl.createTexture();
      if (!texture) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D);
        textures.set(index, texture);
        invalidate();
      } catch {
        gl.deleteTexture(texture);
        textures.delete(index);
      }
    }
    image.addEventListener('load', upload);
    if (image.complete && image.naturalWidth) upload();
    return () => image.removeEventListener('load', upload);
  });

  function draw(index: number, alpha: number, forward: number, x: number, y: number, aspect: number) {
    const texture = textures.get(index);
    if (!texture || alpha <= 0) return;
    const { image, focus, profile } = photographs[index];
    const imageAspect = image.naturalWidth / image.naturalHeight;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2f(uniforms.cover, Math.max(1, imageAspect / aspect), Math.max(1, aspect / imageAspect));
    gl.uniform2f(uniforms.eye, x, y);
    gl.uniform1f(uniforms.focus, focus);
    gl.uniform1f(uniforms.profile, profile);
    gl.uniform1f(uniforms.alpha, alpha);
    gl.uniform1f(uniforms.forward, forward);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  }

  return {
    render(camera: TrailCamera) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height || gl.isContextLost() || !textures.has(camera.from)
        || (camera.blend > 0 && !textures.has(camera.to))) {
        return false;
      }
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * pixelRatio);
      const pixelHeight = Math.round(height * pixelRatio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      gl.viewport(0, 0, pixelWidth, pixelHeight);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      draw(camera.from, 1, camera.forward, camera.x, camera.y, width / height);
      if (camera.to !== camera.from) draw(camera.to, camera.blend, 0, camera.x, camera.y, width / height);
      return true;
    },
    dispose() {
      disposed = true;
      uploads.forEach(remove => remove());
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(elements);
      gl.deleteProgram(program);
    },
  };
}
