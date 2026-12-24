import * as THREE from "three";

const SHIFT_COLORS = { Day: 0xffc107, A: 0xef5350, B: 0x66bb6a, C: 0xab47bc };

function nameSign(name, shift) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = "#fffaf0";
  g.beginPath(); g.roundRect(4, 4, 504, 152, 28); g.fill();
  g.lineWidth = 8; g.strokeStyle = "#" + (SHIFT_COLORS[shift] ?? 0x1e88e5).toString(16).padStart(6, "0");
  g.stroke();
  g.fillStyle = "#1b2a3a"; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 70;
  g.font = `bold ${size}px system-ui, sans-serif`;
  while (g.measureText(name).width > 460 && size > 20) g.font = `bold ${--size}px system-ui, sans-serif`;
  g.fillText(name, 256, 66);
  g.font = "bold 34px system-ui, sans-serif"; g.fillStyle = "#607d8b";
  g.fillText(`🎄 Shift ${shift} 🎄`, 256, 123);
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
  const hat = new THREE.Group(); hat.position.set(0, 0.2, -0.02); hat.rotation.set(-0.25, 0, 0.2); head.add(hat);
  const red = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.8 });
  part(new THREE.ConeGeometry(0.2, 0.42, 20), red, 0, 0.2, 0, hat);
  const brim = part(new THREE.TorusGeometry(0.2, 0.06, 10, 24), white, 0, 0, 0, hat); brim.rotation.x = Math.PI / 2;
  part(new THREE.SphereGeometry(0.07, 12, 12), white, 0.02, 0.42, 0, hat);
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
  scene.background = new THREE.Color(0x14305a);
  scene.fog = new THREE.Fog(0x14305a, 14, 34);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  camera.position.set(0, 3.2, 7);
  camera.lookAt(0, 0.3, 0);

  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6a7fa8, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 5); scene.add(sun);

  // deck + pool
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0xf2f7ff }));
  deck.position.y = -0.3; scene.add(deck);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xc62828 });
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


  // ---- Christmas decorations ----
  const twinkle = []; // {mat, base, phase}
  const bulbColors = [0xff3b3b, 0xffd54f, 0x4cd964, 0x4fc3f7];
  let bi = 0;
  function bulb(x, y, z, r = 0.07) {
    const col = bulbColors[bi % 4], mat = new THREE.MeshBasicMaterial({ color: col });
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), mat); m.position.set(x, y, z); scene.add(m);
    twinkle.push({ mat, base: new THREE.Color(col), phase: bi++ * 0.9 });
  }
  for (let x = -5; x <= 5; x += 0.5) { bulb(x, 0.2, 3.15); bulb(x, 0.2, -3.15); }
  for (let z = -2.5; z <= 2.5; z += 0.5) { bulb(5.15, 0.2, z); bulb(-5.15, 0.2, z); }

  function tree(x, z, h) {
    const g = new THREE.Group(); g.position.set(x, -0.1, z); scene.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x6d4c2f }));
    trunk.position.y = 0.25; g.add(trunk);
    const leaf = new THREE.MeshStandardMaterial({ color: 0x1b7a3a, roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.95 - i * 0.22, h * 0.45, 12), leaf);
      c.position.y = 0.6 + i * h * 0.27 + h * 0.2; g.add(c);
      const snow = new THREE.Mesh(new THREE.ConeGeometry(0.5 - i * 0.12, h * 0.16, 12), snowMat);
      snow.position.y = c.position.y + h * 0.17; g.add(snow);
    }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    star.position.y = 0.6 + 2 * h * 0.27 + h * 0.55; g.add(star); g.userData.star = star;
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, k = i / 14, r = 0.85 * (1 - k * 0.85);
      bulb(x + Math.cos(a) * r, 0.6 + k * h * 0.95, z + Math.sin(a) * r, 0.06);
    }
    return g;
  }
  const trees = [tree(-6, -3.4, 3.2), tree(6, -3.4, 3.2), tree(-6.2, 3.6, 2.2), tree(6.2, 3.6, 2.2)];

  const giftCols = [0xe53935, 0x43a047, 0x1e88e5, 0xfbc02d], ribbon = new THREE.MeshStandardMaterial({ color: 0xfff3c4 });
  [[-5.6, 4.2], [-4.9, 4.4], [5.5, 4.3], [4.8, 4.5], [-4.3, -4.0], [4.2, -4.2]].forEach(([x, z], i) => {
    const sz = 0.4 + (i % 3) * 0.12, pos = [x, sz / 2 - 0.1, z];
    const box = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), new THREE.MeshStandardMaterial({ color: giftCols[i % 4] }));
    box.position.set(...pos); box.rotation.y = i; scene.add(box);
    for (const dim of [[sz + 0.02, sz + 0.02, 0.07], [0.07, sz + 0.02, sz + 0.02]]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(...dim), ribbon); r.position.set(...pos); r.rotation.y = i; scene.add(r);
    }
  });

  const SNOW = 700, snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SNOW * 3);
  for (let i = 0; i < SNOW; i++) snowPos.set([(Math.random() - 0.5) * 24, Math.random() * 9, (Math.random() - 0.5) * 16], i * 3);
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false })));

  const items = []; // {cat, sign, born, mode, ox, oz}
  const splashes = [];

  function addCat(name, shift, { x = 0, z = 0, jump = true, scale = 1 } = {}) {
    const cat = buildCat();
    const sign = nameSign(name, shift);
    cat.position.set(x, 0, z + (jump ? 3.5 : 0));
    scene.add(cat); scene.add(sign);
    const it = { cat, sign, born: performance.now() / 1000, jump, ox: x, oz: z, scale, phase: Math.random() * 6 };
    items.push(it);
    return it;
  }

  function place(it, x, z, scale) { it.ox = x; it.oz = z; it.scale = scale; }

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
    cat.scale.setScalar(it.scale); it.sign.scale.setScalar(it.scale);
    it.sign.position.set(cat.position.x, cat.position.y + (1.5 + 0.2 * (1 - crowdNow)) * it.scale, cat.position.z);
    it.sign.quaternion.copy(camera.quaternion);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w * renderer.getPixelRatio() || canvas.height !== h * renderer.getPixelRatio()) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      baseDist = w / h < 1.3 ? Math.min(9.5 * 1.3 / (w / h) ** 0.9, 24) : 9.5;
      camera.updateProjectionMatrix();
      camera.updateProjectionMatrix();
    }
  }

  let baseDist = 9.5, crowd = 0, crowdNow = 0;
  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop((ts) => {
    timer.update(ts);
    const dt = Math.min(timer.getDelta(), 0.1), t = performance.now() / 1000;
    resize();
    crowdNow += (crowd - crowdNow) * Math.min(1, dt * 2); // glide the camera when the layout tier changes
    camera.position.set(0, 6.2 + crowdNow * 3.5, baseDist - crowdNow * 1.2);
    camera.lookAt(0, 0.4 - crowdNow * 0.2, 0);
    const p = waterGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      p[i + 1] = Math.sin(base[i] * 0.8 + t * 1.5) * 0.04 + Math.cos(base[i + 2] * 1.1 + t * 1.2) * 0.04;
    }
    waterGeo.attributes.position.needsUpdate = true; waterGeo.computeVertexNormals();
    items.forEach((it) => poseCat(it, t));
    for (const b of twinkle) b.mat.color.copy(b.base).multiplyScalar(0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + b.phase)));
    trees.forEach((tr, i) => { tr.userData.star.rotation.y = t * 1.5 + i; });
    const sp = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW; i++) {
      sp[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.12); sp[i * 3] += Math.sin(t + i) * dt * 0.15;
      if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] = 9;
    }
    snowGeo.attributes.position.needsUpdate = true;
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i]; s.age += dt;
      const a = s.pts.geometry.attributes.position;
      s.vel.forEach((v, j) => { v.y -= 9 * dt; a.setXYZ(j, a.getX(j) + v.x * dt, Math.max(a.getY(j) + v.y * dt, 0), a.getZ(j) + v.z * dt); });
      a.needsUpdate = true; s.pts.material.opacity = Math.max(0, 1 - s.age / 1.2);
      if (s.age > 1.2) { scene.remove(s.pts); s.pts.geometry.dispose(); s.pts.material.dispose(); splashes.splice(i, 1); }
    }
    renderer.render(scene, camera);
  });

  return { addCat, removeCat, place, setCrowd: (v) => { crowd = v; } };
}
