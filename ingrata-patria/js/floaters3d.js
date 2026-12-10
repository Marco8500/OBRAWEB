/* Objectes 3D flotants per tota la web: folis, clau, cartes, ploma i llibres */
import * as THREE from './vendor/three.module.min.js';

const PAPER = 0xefe8de, RED = 0xc8332b, GOLD = 0xd9b25a, LILA = 0x7b4b94, INK = 0x121011;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const folioTex = () => canvasTex(256, 330, (g, w, h) => {
  g.fillStyle = '#ece3d3'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(80,60,40,.08)';
  for (let i = 0; i < 400; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  g.fillStyle = 'rgba(30,25,25,.55)';
  for (let y = 46; y < h - 30; y += 13) {
    const len = 150 + Math.random() * 60;
    g.fillRect(28, y, len, 3);
  }
  g.fillStyle = 'rgba(30,25,25,.8)'; g.fillRect(28, 22, 110, 7);
  g.strokeStyle = 'rgba(200,51,43,.75)'; g.lineWidth = 5;
  g.save(); g.translate(180, 250); g.rotate(-0.3);
  g.strokeRect(-46, -20, 92, 40);
  g.fillStyle = 'rgba(200,51,43,.75)'; g.font = 'bold 20px Oswald, Arial Narrow, sans-serif'; g.textAlign = 'center';
  g.fillText('ARXIU', 0, 8); g.restore();
});

const letterTex = () => canvasTex(300, 200, (g, w, h) => {
  g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(40,30,30,.6)';
  [[110, 110, 140], [110, 128, 120], [110, 146, 90]].forEach(([x, y, l]) => g.fillRect(x, y, l, 4));
  g.fillStyle = '#7b4b94'; g.fillRect(236, 18, 44, 52);
  g.strokeStyle = '#efe8de'; g.setLineDash([3, 3]); g.lineWidth = 2; g.strokeRect(240, 22, 36, 44);
  g.setLineDash([]); g.strokeStyle = 'rgba(40,30,30,.5)';
  g.beginPath(); g.arc(232, 52, 22, 0, Math.PI * 2); g.stroke();
});

function makeFolio(tex) {
  const geo = new THREE.PlaneGeometry(0.9, 1.16, 10, 10);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, Math.sin(x * 2.4) * 0.06 + Math.cos(y * 1.6) * 0.03);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 }));
}

function makeKey() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.85, roughness: 0.32 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 12, 32), m);
  bow.position.x = -0.5; g.add(bow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 12), m);
  shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.0; g.add(shaft);
  [[0.3, 0.12], [0.18, 0.08], [0.4, 0.16]].forEach(([x, h]) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.05), m);
    t.position.set(x, -h / 2 - 0.02, 0); g.add(t);
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12), m);
  collar.rotation.z = Math.PI / 2; collar.position.x = -0.26; g.add(collar);
  return g;
}

function makeLetter(tex) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.66, 0.02), [
    new THREE.MeshStandardMaterial({ color: 0xd9ccb3 }), new THREE.MeshStandardMaterial({ color: 0xd9ccb3 }),
    new THREE.MeshStandardMaterial({ color: 0xd9ccb3 }), new THREE.MeshStandardMaterial({ color: 0xd9ccb3 }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 0.9 })
  ]);
  g.add(body);
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0.33); s.lineTo(0.5, 0.33); s.lineTo(0, -0.06); s.lineTo(-0.5, 0.33);
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xcbbd9f, side: THREE.DoubleSide, roughness: 0.9 }));
  flap.position.z = -0.012; flap.rotation.y = Math.PI; g.add(flap);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.03, 20), new THREE.MeshStandardMaterial({ color: RED, roughness: 0.4, metalness: 0.1 }));
  seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.02, -0.03); g.add(seal);
  return g;
}

function makeQuill() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -0.7);
  s.bezierCurveTo(0.22, -0.3, 0.2, 0.4, 0.02, 0.72);
  s.bezierCurveTo(-0.14, 0.4, -0.16, -0.2, 0, -0.7);
  const vane = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), new THREE.MeshStandardMaterial({ color: 0xe9e0f0, side: THREE.DoubleSide, roughness: 0.8, emissive: LILA, emissiveIntensity: 0.12 }));
  g.add(vane);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.7, 8), new THREE.MeshStandardMaterial({ color: 0xc9b98f }));
  shaft.position.y = -0.1; g.add(shaft);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.16, 8), new THREE.MeshStandardMaterial({ color: INK, metalness: 0.6, roughness: 0.3 }));
  nib.position.y = -1.03; nib.rotation.z = Math.PI; g.add(nib);
  g.rotation.z = 0.5;
  return g;
}

function makeBook(color) {
  const g = new THREE.Group();
  const cover = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xe9dfcc, roughness: 1 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.0, 0.2), [pages, cover, pages, pages, cover, cover]);
  g.add(b);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.01, 0.205), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.7, roughness: 0.35 }));
  band.position.x = -0.33; g.add(band);
  return g;
}

export function initFloaters(canvas, { mobile, reduced, lowPower }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 10);
  scene.add(new THREE.HemisphereLight(PAPER, INK, 1.6));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
  key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(RED, 14, 20, 1.4);
  rim.position.set(-5, -3, 4); scene.add(rim);

  const fTex = folioTex(), lTex = letterTex();
  const factories = [
    () => makeFolio(fTex), () => makeKey(), () => makeLetter(lTex), () => makeQuill(),
    () => makeBook(RED), () => makeFolio(fTex), () => makeLetter(lTex), () => makeBook(LILA),
    () => makeFolio(fTex), () => makeBook(0x2a2224), () => makeKey(), () => makeQuill(),
    () => makeLetter(lTex), () => makeFolio(fTex)
  ];
  const count = mobile ? 6 : lowPower ? 9 : factories.length;
  const items = [];
  for (let i = 0; i < count; i++) {
    const obj = factories[i]();
    const left = i % 2 === 0;
    const it = {
      obj,
      side: left ? -1 : 1,
      fx: left ? 0.03 + Math.random() * 0.1 : 0.87 + Math.random() * 0.1,
      z: -3 + Math.random() * 4.5,
      speed: 0.55 + Math.random() * 0.55,
      scale: (mobile ? 0.65 : 0.9) + Math.random() * 0.45,
      rx: Math.random() * 6, ry: Math.random() * 6, rz: (Math.random() - 0.5) * 0.6,
      sx: (Math.random() * 0.25 + 0.1) * (Math.random() > 0.5 ? 1 : -1),
      sy: (Math.random() * 0.3 + 0.12) * (Math.random() > 0.5 ? 1 : -1),
      phase: Math.random() * Math.PI * 2,
      frac: (i + 0.5 + (Math.random() - 0.5) * 0.6) / count,
      docY: 0
    };
    obj.scale.setScalar(it.scale);
    scene.add(obj);
    items.push(it);
  }

  let W = 1, H = 1, docH = 1;
  const layout = () => {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    docH = document.documentElement.scrollHeight;
    const startY = H * 1.05, endY = Math.max(startY + 10, docH - H * 0.4);
    items.forEach((it) => { it.docY = startY + it.frac * (endY - startY); });
    // En pantalles estretes, els objectes s'acosten a les vores
    const narrow = W < 900;
    items.forEach((it) => { it.fxUse = narrow ? (it.side < 0 ? -0.02 + (it.fx - 0.03) * 0.6 : 0.96 + (it.fx - 0.87) * 0.6) : it.fx; });
  };

  let lastScroll = window.scrollY, vel = 0;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const render = (t) => {
    const sy = window.scrollY;
    const dv = sy - lastScroll; lastScroll = sy;
    vel += (dv - vel) * 0.15;
    items.forEach((it) => {
      const screenY = H * 0.5 + (it.docY - sy - H * 0.5) * it.speed;
      const vis = screenY > -H * 0.4 && screenY < H * 1.4;
      it.obj.visible = vis;
      if (!vis) return;
      const d = camera.position.z - it.z;
      const vh = 2 * tanHalf * d, vw = vh * camera.aspect;
      const bob = reduced ? 0 : Math.sin(t * 0.8 + it.phase) * 0.12;
      it.obj.position.set((it.fxUse - 0.5) * vw, (0.5 - screenY / H) * vh + bob, it.z);
      if (!reduced) {
        it.rx += it.sx * 0.012 + vel * 0.0025 * it.side;
        it.ry += it.sy * 0.012 + vel * 0.0035;
      } else {
        it.rx = it.phase; it.ry = it.phase * 0.7;
      }
      it.obj.rotation.set(it.rx, it.ry, it.rz + (reduced ? 0 : Math.sin(t * 0.5 + it.phase) * 0.15));
    });
    renderer.render(scene, camera);
  };

  layout();
  new ResizeObserver(() => layout()).observe(document.body);
  window.addEventListener('resize', layout);

  if (reduced) {
    render(0);
    let tick = false;
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { render(0); tick = false; }); } }, { passive: true });
  } else {
    const t0 = performance.now();
    const loop = (now) => { render((now - t0) / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  canvas.classList.add('is-ready');
}
