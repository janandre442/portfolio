/* scene3d.js: the 3D background (three.js, loaded lazily).
   One fixed scene behind the whole page:
   - the CPU chip sits in the hero (drag it to spin), then you scroll "into" it
   - behind it, a circuit board that shifts with the mouse and lights up near the cursor
   Falls back to the static chip drawing on low-end phones, with reduced motion, or without WebGL. */

const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cores = navigator.hardwareConcurrency || 4;
const mem = navigator.deviceMemory || 4;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const smallScreen = matchMedia('(max-width: 600px)').matches;
const lowEnd = saveData || mem <= 2 || cores <= 2 || (smallScreen && (cores <= 4 || mem <= 3));
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const giveUp = err => { if (err) console.warn('3D background off, showing the static chip.', err); stage.classList.add('static'); canvas.remove(); };

if (reduce || lowEnd || !hasGL) giveUp();
else {
  const idle = cb => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 200));
  const go = () => idle(() => boot().catch(giveUp));            // load three.js only after the page itself is ready
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}

async function boot() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75));   // capped pixel ratio
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const FOV = 32, CAM0 = 10, FZ = -7;                              // camera start distance, circuit board depth
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x404050, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff7a4d, 1.1); rim.position.set(-5, -2, -4); scene.add(rim);

  /* ---------------- the chip ---------------- */
  const rig = new THREE.Group(), chip = new THREE.Group(); rig.add(chip); scene.add(rig);
  const M = o => new THREE.MeshStandardMaterial(o);
  const mSub = M({ color: 0x1c2230, roughness: .55, metalness: .25 });
  const mMetal = M({ color: 0xd8dbe1, roughness: .26, metalness: 1 });
  const mGold = M({ color: 0xd9a441, roughness: .3, metalness: 1 });
  const mAccent = M({ color: 0xe2552b, emissive: 0xe2552b, emissiveIntensity: .7, roughness: .4 });
  const rounded = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, r, d) => { const g = new THREE.ExtrudeGeometry(rounded(w, w, r), { depth: d, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 6 }); g.center(); g.rotateX(-Math.PI / 2); return g; };

  chip.add(new THREE.Mesh(slab(3.2, .18, .2), mSub));
  const lid = new THREE.Mesh(slab(2.0, .14, .14), mMetal); lid.position.y = .23; chip.add(lid);
  try { await document.fonts.load('800 200px Sora'); } catch (e) {}
  const lc = document.createElement('canvas'); lc.width = lc.height = 512; const cx = lc.getContext('2d');
  cx.fillStyle = 'rgba(40,44,52,.88)'; cx.textAlign = 'center';
  cx.font = '800 190px Sora, system-ui, sans-serif'; cx.fillText('JA', 256, 290);
  cx.font = '600 40px Inter, system-ui, sans-serif'; cx.fillText('CSS · NC II', 256, 360);
  cx.font = '500 30px Inter, system-ui, sans-serif'; cx.fillStyle = 'rgba(40,44,52,.55)'; cx.fillText('WEB + IT · PH', 256, 410);
  const tex = new THREE.CanvasTexture(lc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const mLabel = M({ map: tex, transparent: true, roughness: .5, metalness: .2 });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), mLabel); label.rotation.x = -Math.PI / 2; label.position.y = .336; chip.add(label);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const N = 14, span = 2.6, step = span / (N - 1);
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, .02, .22), mGold, N * 4);
  const trs = new THREE.InstancedMesh(new THREE.BoxGeometry(.022, .012, .3), mGold, N * 4);
  let k = 0;
  for (let s = 0; s < 4; s++) { q.setFromAxisAngle(up, s * Math.PI / 2);
    for (let i = 0; i < N; i++) { const o = -span / 2 + i * step;
      m4.compose(new THREE.Vector3(o, .13, 1.42).applyQuaternion(q), q, one); pads.setMatrixAt(k, m4);
      m4.compose(new THREE.Vector3(o * .72, .128, 1.18).applyQuaternion(q), q, one); trs.setMatrixAt(k, m4); k++; } }
  chip.add(pads, trs);
  const pinPos = [], GP = 13, gap = 2.6 / (GP - 1);
  for (let i = 0; i < GP; i++) for (let j = 0; j < GP; j++) { if (Math.abs(i - 6) < 3 && Math.abs(j - 6) < 3) continue; pinPos.push([-1.3 + i * gap, -1.3 + j * gap]); }
  const pins = new THREE.InstancedMesh(new THREE.CylinderGeometry(.035, .035, .2, 8), mGold, pinPos.length);
  pinPos.forEach(([x, z], i) => { m4.makeTranslation(x, -.24, z); pins.setMatrixAt(i, m4); }); chip.add(pins);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(.14, .03, .14), mAccent); mark.position.set(-1.38, .13, -1.38); chip.add(mark);

  const ring = new THREE.Group(); ring.rotation.set(1.15, 0, .25); rig.add(ring);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe2552b, transparent: true, opacity: .35 });
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(2.75, .008, 6, 128), ringMat));
  const orbit = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 12), mAccent); ring.add(m); return m; });

  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.1; rig.add(shadow);
  const chipMats = [mSub, mMetal, mGold, mAccent, mLabel];
  let chipAlpha = 1;
  const setChipAlpha = a => { if (Math.abs(a - chipAlpha) < .002) return; chipAlpha = a;
    chipMats.forEach(m => { const t = a < .999 || m === mLabel; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = a; }); };

  /* ---------------- the circuit board ---------------- */
  const G = .32, TW = 26, TH = 16;                                  // grid step, tile width/height (tiles repeat vertically)
  let seed = 20240528; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, RI = (a, b) => a + Math.floor(R() * (b - a + 1));
  const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const linePos = [], padPts = [], paths = [];
  const addSeg = (a, b) => linePos.push(a[0], a[1], 0, b[0], b[1], 0);
  const trace = (x, y, dir, steps) => {                             // PCB-style trace: straight runs with 45° jogs
    const pts = [[x, y]]; let px = x, py = y, left = steps;
    while (left > 0) {
      const run = Math.min(left, RI(2, 6)); px += D8[dir][0] * G * run; py += D8[dir][1] * G * run; pts.push([px, py]); left -= run;
      if (Math.abs(px) > TW / 2 || Math.abs(py) > TH / 2 || left <= 0) break;
      dir = (dir + (R() < .5 ? 1 : 7)) % 8; const run2 = RI(1, 2); px += D8[dir][0] * G * run2; py += D8[dir][1] * G * run2; pts.push([px, py]); left -= run2;
      dir = (dir + (R() < .5 ? 1 : 7)) % 8;
    }
    for (let i = 1; i < pts.length; i++) addSeg(pts[i - 1], pts[i]);
    padPts.push(pts[pts.length - 1]); paths.push(pts);
  };
  for (let i = 0; i < 12; i++) {                                    // little IC chips with traces coming off their pins
    const w = G * RI(3, 7), h = G * RI(2, 4), x = Math.round((R() - .5) * (TW - 4) / G) * G, y = Math.round((R() - .5) * (TH - 3) / G) * G;
    const c = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
    for (let j = 0; j < 4; j++) addSeg(c[j], c[(j + 1) % 4]);
    const n = Math.round(w / G) - 1;
    for (let j = 1; j <= n; j++) { const px = x - w / 2 + j * G; trace(px, y + h / 2, 2, RI(5, 18)); trace(px, y - h / 2, 6, RI(5, 18)); }
  }
  for (let i = 0; i < 70; i++) { const x = Math.round((R() - .5) * TW / G) * G, y = Math.round((R() - .5) * TH / G) * G; padPts.push([x, y]); trace(x, y, RI(0, 3) * 2, RI(5, 22)); }

  const fieldU = { uBase: { value: new THREE.Color() }, uHot: { value: new THREE.Color() }, uMouse: { value: new THREE.Vector2() }, uRad: { value: 1.7 }, uOp: { value: 0 }, uLo: { value: .35 } };
  const fieldMat = new THREE.ShaderMaterial({
    uniforms: fieldU, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW;
      void main(){ vec4 p = vec4(position,1.0);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p;
      #endif
      vec4 w = modelMatrix * p; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uBase, uHot; uniform vec2 uMouse; uniform float uRad, uOp, uLo; varying vec3 vW;
      void main(){ float k = 1.0 - smoothstep(0.0, uRad, distance(vW.xy, uMouse));
        gl_FragColor = vec4(mix(uBase, uHot, k), uOp * (uLo + (1.0 - uLo) * k));
        #include <colorspace_fragment>
      }`
  });
  const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  const padGeo = new THREE.CircleGeometry(.06, 10);

  // data packets running along the traces
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const dx = dot.getContext('2d');
  const dg = dx.createRadialGradient(32, 32, 0, 32, 32, 32); dg.addColorStop(0, 'rgba(255,255,255,1)'); dg.addColorStop(.35, 'rgba(255,255,255,.9)'); dg.addColorStop(1, 'rgba(255,255,255,0)');
  dx.fillStyle = dg; dx.fillRect(0, 0, 64, 64);
  const pktMat = new THREE.PointsMaterial({ size: .16, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, color: 0xe2552b });
  const longPaths = paths.map(p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, total: L[L.length - 1] }; }).filter(o => o.total > 1.6);
  const NP = 46, pkt = [], pktArr = new Float32Array(NP * 3);
  const pick = () => ({ path: longPaths[Math.floor(R() * longPaths.length)], t: 0, v: .7 + R() * .9 });
  for (let i = 0; i < NP; i++) { const o = pick(); o.t = R() * o.path.total; pkt.push(o); }
  const pktGeo = new THREE.BufferGeometry(); pktGeo.setAttribute('position', new THREE.BufferAttribute(pktArr, 3));
  const stepPackets = dt => { for (let i = 0; i < NP; i++) { let o = pkt[i]; o.t += dt * o.v;
      if (o.t >= o.path.total) { o = pkt[i] = pick(); }
      const { p, L } = o.path; let j = 1; while (j < L.length - 1 && L[j] < o.t) j++;
      const f = (o.t - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]);
      pktArr[i * 3] = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f; pktArr[i * 3 + 1] = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f; pktArr[i * 3 + 2] = .01; }
    pktGeo.attributes.position.needsUpdate = true; };

  const field = new THREE.Group(); field.position.z = FZ; scene.add(field);
  const tiles = [0, 1, 2].map(() => {                               // three copies stacked so the board never runs out
    const g = new THREE.Group();
    const ls = new THREE.LineSegments(lineGeo, fieldMat);
    const pm = new THREE.InstancedMesh(padGeo, fieldMat, padPts.length);
    padPts.forEach((p, i) => { m4.makeTranslation(p[0], p[1], 0); pm.setMatrixAt(i, m4); });
    const pts = new THREE.Points(pktGeo, pktMat);
    [ls, pm, pts].forEach(o => { o.frustumCulled = false; g.add(o); });
    field.add(g); return g;
  });

  /* ---------------- theme ---------------- */
  let fieldPeak = 1;
  const applyTheme = () => { const dark = document.documentElement.dataset.theme === 'dark';
    mSub.color.set(dark ? 0x2a3242 : 0x1c2230); shadowMat.opacity = dark ? .9 : .6; key.intensity = dark ? 1.1 : 1.3;
    renderer.toneMappingExposure = dark ? 1.15 : 1.05;
    fieldU.uBase.value.set(dark ? 0x3a4152 : 0xb3aa9d); fieldU.uHot.value.set(dark ? 0xff6a3d : 0xe2552b); fieldU.uLo.value = dark ? .42 : .38;
    fieldPeak = dark ? 1 : .85;
    pktMat.color.set(dark ? 0xff7a4d : 0xe2552b); pktMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; pktMat.needsUpdate = true; };
  addEventListener('themechange', applyTheme); applyTheme();

  /* ---------------- interaction ---------------- */
  let rx = 0, ry = 0, vx = 0, vy = 0, dragging = false, lx = 0, ly = 0, lastTouch = -9999;
  let mx = 0, my = 0, tmx = 0, tmy = 0, hasMouse = false;
  const touched = () => { lastTouch = performance.now(); stage.classList.add('touched'); };
  stage.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; vx = vy = 0; stage.setPointerCapture(e.pointerId); stage.classList.add('dragging'); touched(); });
  stage.addEventListener('pointermove', e => { if (!dragging) return;
    const ddx = e.clientX - lx, ddy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    vy = ddx * .009; vx = e.pointerType === 'touch' ? 0 : ddy * .007; ry += vy; rx = clamp(rx + vx, -1.2, 1.2); touched(); });
  const endDrag = () => { dragging = false; stage.classList.remove('dragging'); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; hasMouse = true; tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  stage.addEventListener('keydown', e => { const m = { ArrowLeft: [0, -.08], ArrowRight: [0, .08], ArrowUp: [-.06, 0], ArrowDown: [.06, 0] }[e.key];
    if (m) { e.preventDefault(); vx += m[0]; vy += m[1]; touched(); } });

  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  // screen point -> world point on a flat plane at depth z
  const v3 = new THREE.Vector3(), dir = new THREE.Vector3();
  const toPlane = (nx, ny, z, out) => { v3.set(nx, ny, .5).unproject(camera); dir.copy(v3).sub(camera.position).normalize();
    return out.copy(camera.position).addScaledVector(dir, (z - camera.position.z) / dir.z); };

  /* ---------------- render loop ---------------- */
  const hero = document.getElementById('top'), dive = document.getElementById('dive');
  const anchor = new THREE.Vector3(), mid = new THREE.Vector3(), hot = new THREE.Vector3();
  const clock = new THREE.Clock(); let raf = 0, running = false, acc = 0;
  const frame = () => {
    if (!running) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    // dive timing in pixels, so it waits for the hero text on any screen size
    const H = hero.offsetHeight, V = innerHeight, sy = scrollY;
    const A = Math.max(0, H - V * .75), B = H + V * .05, diveLen = H + V * .5;
    const d = clamp(sy / Math.max(1, diveLen), 0, 1);
    if (d >= 1) { acc += dt; if (acc < 1 / 30) return; acc = 0; }    // after the dive, 30 fps is plenty

    if (!dragging) { ry += vy; rx = clamp(rx + vx, -1.2, 1.2); vy *= .94; vx *= .9;
      if (performance.now() - lastTouch > 1800) { ry += dt * .28; rx *= .98; } }
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;

    const p1 = ease(seg(sy, A, B)), p2 = seg(sy, B, diveLen);
    const camZ = CAM0 - 3.5 * p1 - 2.5 * ease(p2);
    const boardY = -Math.max(0, sy - diveLen) * (2 * TAN * (camZ - FZ) / innerHeight) * .35;   // board drifts at 35% of page speed
    camera.position.set(mx * .5, boardY - my * .35, camZ);
    camera.rotation.set(-my * .03, -mx * .05, 0);
    camera.updateMatrixWorld();

    // chip: sits on the hero stage, then moves to the centre, faces you and flies past the camera
    const r = stage.getBoundingClientRect();
    toPlane(((r.left + r.width / 2 + mx * 14) / innerWidth) * 2 - 1, -(((r.top + r.height / 2 + my * 10) / innerHeight) * 2 - 1), 0, anchor);
    toPlane(0, 0, 0, mid);
    const fit = .86 * Math.min(r.width, r.height) / (innerHeight / (2 * TAN * CAM0)) / 5.8;
    rig.scale.setScalar(fit);
    rig.position.set(lerp(anchor.x, mid.x, p1), lerp(anchor.y, mid.y, p1) + Math.sin(t * 1.1) * .08 * (1 - p1), lerp(0, camZ + 2, Math.pow(p2, 2.2)));
    rig.visible = rig.position.z < camZ - .6;
    const faceY = Math.round((-.55 + ry) / (Math.PI * 2)) * Math.PI * 2;
    chip.rotation.set(lerp(.62 + rx + my * .18, Math.PI / 2, p1), lerp(-.55 + ry + mx * .3, faceY, p1), 0);
    const a = 1 - seg(p2, .4, .8);
    setChipAlpha(a); ringMat.opacity = .35 * a; shadow.visible = p1 < .98; shadowMat.opacity = (document.documentElement.dataset.theme === 'dark' ? .9 : .6) * (1 - p1);
    orbit.forEach((m, i) => { const ang = t * .7 + i * (Math.PI * 2 / 3); m.position.set(Math.cos(ang) * 2.75, Math.sin(ang) * 2.75, 0); });

    // circuit board: faint behind the hero, full strength once you're "inside" the chip
    fieldU.uOp.value = lerp(.55, 1, seg(d, .5, 1)) * fieldPeak;
    pktMat.opacity = lerp(.35, .95, seg(d, .5, 1));
    if (hasMouse) toPlane(mx, -my, FZ, hot);
    else hot.set(camera.position.x + Math.sin(t * .4) * 3, camera.position.y + Math.sin(t * .27) * 1.8, FZ);   // phones: the glow wanders by itself
    fieldU.uMouse.value.set(hot.x, hot.y);
    const n = Math.round(camera.position.y / TH);
    tiles.forEach((g, i) => { g.position.y = (n + i - 1) * TH; });
    stepPackets(dt);

    renderer.render(scene, camera);
  };
  const start = () => { if (running || document.hidden) return; running = true; clock.getDelta(); frame(); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  start();
  canvas.classList.add('on');
  stage.classList.add('ready');
}
