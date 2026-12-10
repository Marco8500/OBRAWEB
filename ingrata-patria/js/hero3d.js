/* Portada 3D: cel·la amb finestra enreixada, lluna, raig de llum i pols */
import * as THREE from './vendor/three.module.min.js';

function noiseTexture(size, base, spread, seed = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (rnd() - 0.5) * spread;
    img.data[i] = v + 4; img.data[i + 1] = v; img.data[i + 2] = v + 1; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // taques i esquerdes
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(40,70,80,${0.012 + rnd() * 0.022})`;
    ctx.beginPath();
    ctx.arc(rnd() * size, rnd() * size, 8 + rnd() * 40, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,70,80,.1)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    let x = rnd() * size, y = rnd() * size;
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) { x += (rnd() - 0.5) * 30; y += rnd() * 22; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function moonTexture() {
  const s = 256, c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s * 0.42, s * 0.4, s * 0.05, s / 2, s / 2, s / 2);
  g.addColorStop(0, '#fbf6ea'); g.addColorStop(0.7, '#e6dccb'); g.addColorStop(1, '#bfb19c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) {
    const r = 3 + rnd() * 22;
    ctx.fillStyle = `rgba(120,105,95,${0.08 + rnd() * 0.18})`;
    ctx.beginPath(); ctx.arc(rnd() * s, rnd() * s, r, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture(inner = 'rgba(239,232,222,1)', outer = 'rgba(239,232,222,0)') {
  const s = 128, c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner); g.addColorStop(0.25, 'rgba(220,214,235,.35)'); g.addColorStop(1, outer);
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

export function initHero(canvas, { mobile, reduced, lowPower }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
  renderer.setClearColor(0xc8e0e2, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const shadows = !mobile && !lowPower;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xc8e0e2, 9, 22);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  camera.position.set(0, 0.4, 7);

  /* --- Parets amb forat per a la finestra --- */
  const wallTex = noiseTexture(256, 215, 22, 3);
  wallTex.repeat.set(4, 4);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe4f1f2, map: wallTex, roughness: 0.95, metalness: 0 });
  const WX = 1.15, WB = -0.1, WT = 2.55, D = 0.6; // forat: x ±WX, y de WB a WT
  const wall = new THREE.Group();
  const box = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, D), wallMat);
    m.position.set(x, y, 0); m.castShadow = true; m.receiveShadow = true; wall.add(m);
  };
  box(12 - WX, 14, -(WX + (12 - WX) / 2), 4);
  box(12 - WX, 14, WX + (12 - WX) / 2, 4);
  box(WX * 2, 11 - WT, 0, WT + (11 - WT) / 2);
  box(WX * 2, WB + 3, 0, (WB - 3) / 2);
  scene.add(wall);
  // Ampit
  const sill = new THREE.Mesh(new THREE.BoxGeometry(WX * 2 + 0.3, 0.12, D + 0.3), new THREE.MeshStandardMaterial({ color: 0xb7cfd3, roughness: 0.9 }));
  sill.position.set(0, WB - 0.04, 0.12); sill.receiveShadow = true; sill.castShadow = true;
  scene.add(sill);

  /* --- Reixes --- */
  const barMat = new THREE.MeshStandardMaterial({ color: 0x1b1718, roughness: 0.45, metalness: 0.75 });
  const bars = new THREE.Group();
  const nV = 5;
  for (let i = 0; i < nV; i++) {
    const x = -WX + ((i + 1) * (WX * 2)) / (nV + 1);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, WT - WB, 12), barMat);
    b.position.set(x, (WT + WB) / 2, 0.05); b.castShadow = true; bars.add(b);
  }
  [0.75, 1.75].forEach((y) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(WX * 2, 0.07, 0.07), barMat);
    h.position.set(0, y, 0.05); h.castShadow = true; bars.add(h);
  });
  scene.add(bars);

  /* --- Cel exterior, estrelles i lluna --- */
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 24),
    new THREE.ShaderMaterial({
      depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv;
        void main(){
          vec3 top=vec3(.07,.05,.13); vec3 mid=vec3(.20,.12,.27); vec3 low=vec3(.32,.13,.14);
          float y=vUv.y;
          vec3 c=mix(low,mid,smoothstep(.15,.5,y)); c=mix(c,top,smoothstep(.5,.95,y));
          gl_FragColor=vec4(c,1.);
        }`
    })
  );
  sky.position.set(0, 3, -10);
  scene.add(sky);

  const starsN = mobile ? 120 : 360;
  const sp = new Float32Array(starsN * 3);
  for (let i = 0; i < starsN; i++) { sp[i * 3] = (Math.random() - 0.5) * 30; sp[i * 3 + 1] = Math.random() * 14 - 2; sp[i * 3 + 2] = -9.5; }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xefe8de, size: 0.05, transparent: true, opacity: 0.8, fog: false }));
  scene.add(stars);

  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.75, 48, 48), new THREE.MeshBasicMaterial({ map: moonTexture(), fog: false }));
  moon.position.set(0.9, 2.9, -9);
  scene.add(moon);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.85 }));
  glow.scale.set(6, 6, 1); glow.position.copy(moon.position).add(new THREE.Vector3(0, 0, 0.1));
  scene.add(glow);

  /* --- Terra --- */
  const floorTex = noiseTexture(256, 200, 22, 11);
  floorTex.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ color: 0xc9dfe2, map: floorTex, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.2, 6); floor.receiveShadow = true;
  scene.add(floor);

  /* --- Llums --- */
  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  scene.add(new THREE.HemisphereLight(0xe8f6f7, 0x9fbfc5, 1.2));
  const moonLight = new THREE.SpotLight(0xc9cdf2, 70, 30, 0.42, 0.55, 1.2);
  moonLight.position.set(1.4, 4.6, -5.5);
  moonLight.target.position.set(-0.9, -2.2, 4.2);
  moonLight.castShadow = shadows;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.bias = -0.0006;
  moonLight.shadow.camera.near = 1; moonLight.shadow.camera.far = 25;
  scene.add(moonLight, moonLight.target);
  const redRim = new THREE.PointLight(0xdab65f, 9, 12, 1.6);
  redRim.position.set(-4, -1.6, 4);
  scene.add(redRim);
  const lilac = new THREE.PointLight(0x7b4b94, 6, 10, 1.6);
  lilac.position.set(4.5, 2.5, 3);
  scene.add(lilac);

  /* --- Raig de llum volumètric (piràmide truncada) --- */
  const L = moonLight.position.clone();
  const proj = (x, y) => {
    const p = new THREE.Vector3(x, y, 0);
    const dir = p.clone().sub(L).normalize();
    const t = (-2.19 - L.y) / dir.y;
    return L.clone().add(dir.multiplyScalar(t));
  };
  const cw = [[-WX, WB], [WX, WB], [WX, WT], [-WX, WT]].map(([x, y]) => new THREE.Vector3(x, y, 0.1));
  const cf = cw.map((v) => proj(v.x, v.y));
  const pos = [], tv = [];
  for (let i = 0; i < 4; i++) {
    const a = cw[i], b = cw[(i + 1) % 4], c = cf[(i + 1) % 4], d = cf[i];
    [a, b, c, a, c, d].forEach((v) => pos.push(v.x, v.y, v.z));
    tv.push(0, 0, 1, 0, 1, 1);
  }
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  beamGeo.setAttribute('t', new THREE.Float32BufferAttribute(tv, 1));
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'attribute float t; varying float vT; varying vec3 vP; void main(){ vT=t; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uTime; varying float vT; varying vec3 vP;
      void main(){
        float flick = .9 + .1*sin(uTime*1.3 + vP.x*2.);
        float a = (1.-vT) * .085 * flick + .015;
        gl_FragColor = vec4(vec3(.82,.80,.95)*a, a);
      }`
  });
  scene.add(new THREE.Mesh(beamGeo, beamMat));

  /* --- Partícules de pols --- */
  const N = reduced ? 220 : mobile ? 300 : lowPower ? 700 : 1500;
  const pp = new Float32Array(N * 3), ph = new Float32Array(N), sz = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const k = Math.random();
    const a = cw[Math.floor(Math.random() * 4)];
    // repartides dins i al voltant del raig
    const mid = new THREE.Vector3().lerpVectors(new THREE.Vector3((Math.random() - 0.5) * 2.2, WB + Math.random() * (WT - WB), 0.1), proj((Math.random() - 0.5) * 2 * WX, WB + Math.random() * (WT - WB)), k);
    pp[i * 3] = mid.x + (Math.random() - 0.5) * 1.6;
    pp[i * 3 + 1] = mid.y + (Math.random() - 0.5) * 1.2;
    pp[i * 3 + 2] = mid.z + (Math.random() - 0.5) * 1.6 + a.z * 0;
    ph[i] = Math.random() * 100; sz[i] = 0.4 + Math.random() * 1.2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `uniform float uTime; uniform float uPR; attribute float aPhase; attribute float aSize; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uTime*.18 + aPhase)*.35;
        p.y += mod(uTime*.05 + aPhase*.1, 2.4) - 1.2;
        p.z += cos(uTime*.14 + aPhase*1.3)*.3;
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = aSize * uPR * (26. / -mv.z);
        vA = .35 + .65*abs(sin(uTime*.6 + aPhase));
      }`,
    fragmentShader: `varying float vA;
      void main(){
        float d = length(gl_PointCoord-.5);
        float a = smoothstep(.5,.0,d) * vA * .75;
        gl_FragColor = vec4(vec3(.96,.93,.88)*a, a);
      }`
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* --- Interacció i bucle --- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduced) {
    window.addEventListener('pointermove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // En pantalles verticals allunyem la càmera perquè la finestra càpia
    camera.position.z = camera.aspect < 1 ? 7 + (1 - camera.aspect) * 5 : 7;
    camera.updateProjectionMatrix();
    render(0);
  };

  const look = new THREE.Vector3(0, 0.35, 0);
  const baseZ = () => (camera.aspect < 1 ? 7 + (1 - camera.aspect) * 5 : 7);
  const render = (t) => {
    const scrollP = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    camera.position.x = mouse.x * 0.8;
    camera.position.y = 0.4 - mouse.y * 0.45 + scrollP * 0.6;
    camera.position.z = baseZ() - scrollP * 3.2;
    camera.lookAt(look);
    beamMat.uniforms.uTime.value = t;
    dustMat.uniforms.uTime.value = t;
    glow.material.opacity = 0.78 + Math.sin(t * 0.7) * 0.07;
    renderer.render(scene, camera);
  };

  let running = false, raf = 0;
  const t0 = performance.now();
  const loop = (now) => {
    if (!running) return;
    render((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  if (reduced) {
    render(4);
    window.addEventListener('resize', () => render(4));
  } else {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  }
  canvas.classList.add('is-ready');
}
