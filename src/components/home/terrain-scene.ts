import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  GridHelper,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

const layerCount = 19;
const layerHeight = 0.092;
const rotationStep = Math.PI / 6;

function contour(level: number) {
  const radius = 2.52 * (1 - level * 0.82);
  return Array.from({ length: 96 }, (_, index) => {
    const angle = index * 2 * Math.PI / 96;
    const edge = 1 + 0.14 * Math.sin(3 * angle + level * 3)
      + 0.10 * Math.cos(5 * angle + 1.1) + 0.045 * Math.sin(8 * angle - level * 5);
    return new Vector2(
      Math.cos(angle) * radius * edge + level * 0.52 - 0.28,
      Math.sin(angle) * radius * edge * 0.79 - level * 0.46,
    );
  });
}

function makeTerrain() {
  const land = new Group();
  const edgeMaterial = new LineBasicMaterial({ color: '#8ee8c7', transparent: true, opacity: 0.56 });
  const summitEdge = new LineBasicMaterial({ color: '#e5f8bf', transparent: true, opacity: 0.76 });
  const low = new Color('#164f42');
  const high = new Color('#8cbb84');

  for (let index = 0; index < layerCount; index += 1) {
    const level = index / layerCount;
    const points = contour(level);
    const geometry = new ExtrudeGeometry(new Shape(points), { depth: layerHeight, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const slab = new Mesh(geometry, new MeshStandardMaterial({
      color: low.clone().lerp(high, Math.pow(level, 1.24)),
      roughness: 0.8,
    }));
    slab.position.y = index * layerHeight;
    land.add(slab);

    const elevation = (index + 1) * layerHeight + 0.003;
    land.add(new LineLoop(
      new BufferGeometry().setFromPoints(points.map(point => new Vector3(point.x, elevation, -point.y))),
      index % 5 === 0 ? summitEdge : edgeMaterial,
    ));
  }
  return land;
}

function addBase(model: Group) {
  const base = new Mesh(
    new BoxGeometry(6.3, 0.18, 5.35),
    new MeshStandardMaterial({ color: '#143633', roughness: 0.8 }),
  );
  base.position.y = -0.11;
  model.add(base);

  const grid = new GridHelper(6.3, 16, '#5ba694', '#3d766b');
  grid.scale.z = 5.35 / 6.3;
  grid.position.y = -0.015;
  model.add(grid);

  const corners = [[-3.15, -2.675], [-3.15, 2.675], [3.15, 2.675], [3.15, -2.675]];
  model.add(new LineLoop(
    new BufferGeometry().setFromPoints(corners.map(([x, z]) => new Vector3(x, -0.011, z))),
    new LineBasicMaterial({ color: '#60bba4' }),
  ));
}

function addSignals(model: Group) {
  const anchors = [
    { foot: new Vector3(-1.98, 0.2, 0.37), height: 1.23, color: '#f2b67d' },
    { foot: new Vector3(0.25, layerCount * layerHeight, 0.38), height: 0.7, color: '#ecfac7' },
    { foot: new Vector3(1.52, 0.46, -0.84), height: 1.26, color: '#88e6df' },
  ];
  const points = anchors.map(({ foot, height, color }) => {
    const top = foot.clone().add(new Vector3(0, height, 0));
    model.add(new Line(
      new BufferGeometry().setFromPoints([foot, top]),
      new LineBasicMaterial({ color, transparent: true, opacity: 0.8 }),
    ));

    const material = new MeshBasicMaterial({ color });
    const marker = new Mesh(new SphereGeometry(0.072, 16, 12), material);
    marker.position.copy(top);
    model.add(marker);

    const ring = new Mesh(new TorusGeometry(0.20, 0.01, 6, 32), material);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(top);
    model.add(ring);
    return top;
  });

  const route = new CatmullRomCurve3([
    points[0], new Vector3(-0.95, 2.35, 0.44), points[1],
    new Vector3(0.9, 2.45, -0.36), points[2],
  ]);
  model.add(new Line(
    new BufferGeometry().setFromPoints(route.getPoints(70)),
    new LineBasicMaterial({ color: '#b1dca4', transparent: true, opacity: 0.7 }),
  ));
}

export function createTerrainScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  const model = makeTerrain();
  addBase(model);
  addSignals(model);
  scene.add(model, new AmbientLight('#c3edeb', 1.65));

  const key = new DirectionalLight('#f5f3d8', 2.25);
  key.position.set(-4, 8, 5);
  const rim = new DirectionalLight('#77d9ca', 0.9);
  rim.position.set(6, 3, -7);
  scene.add(key, rim);

  let frame = 0;
  let visible = true;
  let width = 0;
  let height = 0;
  let targetAngle = 0;
  let angle = 0;
  const pointer = new Vector2();
  const viewpoint = new Vector2();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function draw() {
    frame = 0;
    if (!visible || document.hidden || !width || !height) return;

    const easing = motion.matches ? 1 : 0.16;
    angle += (targetAngle - angle) * easing;
    viewpoint.lerp(pointer, easing);
    model.rotation.y = angle;
    camera.position.set(6.6 + viewpoint.x * 1.4, 6.8 + viewpoint.y, 8.7);
    camera.lookAt(0, 0.62, 0);
    renderer.render(scene, camera);

    if (Math.abs(targetAngle - angle) > 0.001 || viewpoint.distanceToSquared(pointer) > 0.000001) {
      requestDraw();
    }
  }

  function requestDraw() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(3.9, 4.7 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    requestDraw();
  }

  function syncMotion() {
    pointer.set(0, 0);
    requestDraw();
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestDraw();
  });
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  document.addEventListener('visibilitychange', requestDraw);
  motion.addEventListener('change', syncMotion);
  resize();
  cancelAnimationFrame(frame);
  draw();

  return {
    point(x: number, y: number) {
      if (motion.matches) return;
      pointer.set(x, y);
      requestDraw();
    },
    rotate(direction: -1 | 1) {
      targetAngle += direction * rotationStep;
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', requestDraw);
      motion.removeEventListener('change', syncMotion);
      scene.traverse(object => {
        if (!(object instanceof Mesh || object instanceof Line)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      });
      renderer.dispose();
    },
  };
}
