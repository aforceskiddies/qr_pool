import * as THREE from "three";

const SHIFT_COLORS = { Day: 0xffc107, A: 0xef5350, B: 0x66bb6a, C: 0xab47bc };

function nameSign(name, shift) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.beginPath(); g.roundRect(4, 4, 504, 152, 28); g.fill();
  g.lineWidth = 8; g.strokeStyle = "#" + (SHIFT_COLORS[shift] ?? 0x1e88e5).toString(16).padStart(6, "0");
  g.stroke();
  g.fillStyle = "#1b2a3a"; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 70;
  g.font = `bold ${size}px system-ui, sans-serif`;
  while (g.measureText(name).width > 460 && size > 20) g.font = `bold ${--size}px system-ui, sans-serif`;
  g.fillText(name, 256, 66);
  g.font = "bold 34px system-ui, sans-serif"; g.fillStyle = "#607d8b";
  g.fillText(`Shift ${shift}`, 256, 123);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  return sign;
}

function buildCat() {
  const cat = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xf5a25d, roughness: 0.9 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const dark = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const pink = new THREE.MeshStandardMaterial({ color: 0xff8fa3 });
  const part = (geo, mat, x, y, z, parent = cat) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
  };
  const body = part(new THREE.SphereGeometry(0.4, 24, 16), fur, 0, 0.4, 0);
  body.scale.set(1, 0.8, 1.35);
  const head = new THREE.Group(); head.position.set(0, 0.8, 0.5); cat.add(head);
  part(new THREE.SphereGeometry(0.3, 24, 16), fur, 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const ear = part(new THREE.ConeGeometry(0.11, 0.22, 4), fur, s * 0.18, 0.28, 0, head);
    ear.rotation.z = -s * 0.25;
    part(new THREE.SphereGeometry(0.045, 8, 8), dark, s * 0.11, 0.05, 0.27, head);
    part(new THREE.SphereGeometry(0.03, 8, 8), white, s * 0.11 + 0.01, 0.07, 0.3, head);
  }
  part(new THREE.SphereGeometry(0.04, 8, 8), pink, 0, -0.04, 0.29, head);
  const legs = [];
  for (const [x, z] of [[-0.18, 0.4], [0.18, 0.4], [-0.2, -0.35], [0.2, -0.35]]) {
    const leg = new THREE.Group(); leg.position.set(x, 0.3, z); cat.add(leg);
    const l = part(new THREE.CapsuleGeometry(0.07, 0.25, 4, 8), fur, 0, -0.15, 0, leg);
    part(new THREE.SphereGeometry(0.075, 8, 8), white, 0, -0.3, 0.02, leg);
    legs.push(leg);
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.45, -0.5); cat.add(tail);
  const t = part(new THREE.CapsuleGeometry(0.05, 0.55, 4, 8), fur, 0, 0.25, 0, tail);
  cat.userData = { head, tail, legs };
  return cat;
}

export function createPoolScene(canvas, { auto = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bdcff);
  scene.fog = new THREE.Fog(0x9bdcff, 12, 30);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  camera.position.set(0, 3.2, 7);
  camera.lookAt(0, 0.3, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aacc, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 5); scene.add(sun);

  // deck + pool
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0xe8d8b0 }));
  deck.position.y = -0.3; scene.add(deck);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  for (const [w, d, x, z] of [[10.6, 0.3, 0, 3.15], [10.6, 0.3, 0, -3.15], [0.3, 6.6, 5.15, 0], [0.3, 6.6, -5.15, 0]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), rimMat); r.position.set(x, -0.02, z); scene.add(r);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshStandardMaterial({ color: 0x4fc3f7 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.1; scene.add(floor);
  const waterGeo = new THREE.PlaneGeometry(10, 6, 60, 36); waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({
    color: 0x1fb6ff, transparent: true, opacity: 0.85, roughness: 0.15, metalness: 0.1, flatShading: false }));
  water.position.y = 0.0; scene.add(water);
  const base = waterGeo.attributes.position.array.slice();

  const items = []; // {cat, sign, born, mode, ox, oz}
  const splashes = [];

  function addCat(name, shift, { x = 0, z = 0, jump = true } = {}) {
    const cat = buildCat();
    const sign = nameSign(name, shift);
    cat.position.set(x, 0, z + (jump ? 3.5 : 0));
    scene.add(cat); scene.add(sign);
    const it = { cat, sign, born: performance.now() / 1000, jump, ox: x, oz: z, phase: Math.random() * 6 };
    items.push(it);
    return it;
  }

  function removeCat(it) {
    scene.remove(it.cat, it.sign);
    it.sign.material.map.dispose(); it.sign.material.dispose(); it.sign.geometry.dispose();
    items.splice(items.indexOf(it), 1);
  }

  function splash(x, z) {
    const geo = new THREE.BufferGeometry();
    const n = 40, pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, s = 0.5 + Math.random() * 1.5;
      pos.set([x, 0.1, z], i * 3);
      vel.push(new THREE.Vector3(Math.cos(a) * s, 2 + Math.random() * 2.5, Math.sin(a) * s));
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true }));
    scene.add(pts); splashes.push({ pts, vel, age: 0 });
  }

  const JUMP = 1.6; // seconds of leap before landing
  function poseCat(it, t) {
    const { cat, ox, oz } = it;
    const { head, tail, legs } = cat.userData;
    const age = t - it.born;
    if (it.jump && age < JUMP) {
      const u = age / JUMP;                     // 0..1 leap progress
      cat.position.set(ox, Math.sin(u * Math.PI) * 2.2 + (1 - u) * 0.4 - 0.1 * u, oz + 3.5 * (1 - u));
      cat.rotation.x = -0.6 + u * 1.2;          // nose up then dive
      cat.rotation.z = 0;
      legs.forEach((l, i) => (l.rotation.x = (i < 2 ? -1 : 1) * Math.sin(u * Math.PI) * 0.9));
      tail.rotation.x = -0.5 + u;
      it.splashed = false;
    } else {
      if (it.jump && !it.splashed) { it.splashed = true; splash(ox, oz); }
      const s = age - (it.jump ? JUMP : 0);
      const k = it.jump ? Math.min(s / 0.5, 1) : 1; // ease into floating
      const w = t + it.phase;
      cat.position.set(ox + Math.sin(w * 0.5) * 0.15 * k, -0.15 + Math.sin(w * 1.3) * 0.06 * k, oz + Math.cos(w * 0.4) * 0.1 * k);
      cat.rotation.set(THREE.MathUtils.lerp(cat.rotation.x, Math.sin(w * 0.9) * 0.04, 0.1), Math.sin(w * 0.3) * 0.2, Math.sin(w * 1.1) * 0.05);
      legs.forEach((l, i) => (l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, Math.sin(w * 1.5 + i) * 0.15, 0.1)));
      tail.rotation.x = Math.sin(w * 2) * 0.3; tail.rotation.z = Math.sin(w * 1.4) * 0.3;
      head.rotation.set(0.1 + Math.sin(w * 0.7) * 0.05, 0, Math.sin(w * 0.5) * 0.08); // relaxed head tilt
    }
    it.sign.position.set(cat.position.x, cat.position.y + 1.7, cat.position.z);
    it.sign.quaternion.copy(camera.quaternion);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w * renderer.getPixelRatio() || canvas.height !== h * renderer.getPixelRatio()) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.set(0, 4.2, w / h < 1 ? 13 : 9.5);
      camera.lookAt(0, 0.9, 0);
      camera.updateProjectionMatrix();
    }
  }

  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop((ts) => {
    timer.update(ts);
    const dt = Math.min(timer.getDelta(), 0.1), t = performance.now() / 1000;
    resize();
    const p = waterGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      p[i + 1] = Math.sin(base[i] * 0.8 + t * 1.5) * 0.04 + Math.cos(base[i + 2] * 1.1 + t * 1.2) * 0.04;
    }
    waterGeo.attributes.position.needsUpdate = true; waterGeo.computeVertexNormals();
    items.forEach((it) => poseCat(it, t));
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i]; s.age += dt;
      const a = s.pts.geometry.attributes.position;
      s.vel.forEach((v, j) => { v.y -= 9 * dt; a.setXYZ(j, a.getX(j) + v.x * dt, Math.max(a.getY(j) + v.y * dt, 0), a.getZ(j) + v.z * dt); });
      a.needsUpdate = true; s.pts.material.opacity = Math.max(0, 1 - s.age / 1.2);
      if (s.age > 1.2) { scene.remove(s.pts); s.pts.geometry.dispose(); s.pts.material.dispose(); splashes.splice(i, 1); }
    }
    renderer.render(scene, camera);
  });

  return { addCat, removeCat };
}
