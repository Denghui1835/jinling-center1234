// 金陵中心 · 数字沙盘 —— 实体沙盘 → 可交互产业空间
// 摄影测量：RealityScan 2.1（222 帧 / 4K 视频抽帧）
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

/* ------------------------------------------------------------------ *
 * 分区设定（示意）
 * u / v 为模型包围盒归一化坐标，范围 -1 ~ 1（u→X，v→Z）
 * ------------------------------------------------------------------ */
const ZONES = [
  {
    id: 'A', name: '滨水总部湾', en: 'RIVERFRONT HQ',
    color: '#7fb2ff', u: -0.42, v: -0.46,
    desc: '沿河一线的大体量办公组团，正对水面与城市绿廊，是金陵中心最"拿得出手"的界面。',
    bullets: ['河景界面 180°，适合接待与品牌展示', '单层面积大，可做总部级开放办公', '与咖啡客厅、门户动线首尾相接'],
    hint: '把"第一印象"放在这里，客户从下车到落座只走 90 秒。',
  },
  {
    id: 'B', name: '产业孵化里', en: 'INCUBATION',
    color: '#8ce0b8', u: 0.30, v: -0.52,
    desc: '中小体量办公群，单元可分可合，适合 10–50 人团队快速落位、按季度扩张。',
    bullets: ['小单元、短周期，先入驻再长大', '紧邻共享会议与路演空间', '与运动公园共享午间动线'],
    hint: 'AI 团队的瓶颈不是工位，是"三个月后还要不要扩"——这里留了扩的余地。',
  },
  {
    id: 'C', name: 'MOKE 咖啡客厅', en: 'MOKE LOUNGE',
    color: '#e8b463', u: 0.02, v: 0.10,
    desc: '首层临街的咖啡体验店，是整个片区的"非正式会客厅"：提案、面试、等人、独处都发生在这里。',
    bullets: ['临主动线，非园区人员也会进来', '可承接小型发布、社群活动', '楼上办公层的天然会客前台'],
    hint: '产业空间的粘性，很多时候是一杯咖啡的停留时间换来的。',
  },
  {
    id: 'D', name: '智造展示厅', en: 'SHOWROOM',
    color: '#c9a6ff', u: -0.46, v: 0.44,
    desc: '大跨度场馆，层高与荷载都留了余量，可做样机展示、硬件测试与对外发布。',
    bullets: ['大空间、可布展、可承重', '与货运与卸货动线直连', '适合"看得见摸得着"的产业叙事'],
    hint: '把产品放在能被摸到的地方，比放进 PPT 有效。',
  },
  {
    id: 'E', name: '运动公园场', en: 'SPORTS PARK',
    color: '#ff9d7a', u: 0.44, v: 0.48,
    desc: '标准场地与开放绿地，是园区里唯一"不产出 KPI"的地方——也正因如此，它是留人的地方。',
    bullets: ['下班后的第二场景', '赛事 / 团建 / 直播都能用', '串联办公与居住的步行环'],
    hint: '产业社区拼到最后，拼的是人愿不愿意留下来。',
  },
  {
    id: 'F', name: '轨道门户', en: 'TRANSIT GATE',
    color: '#4fd1c5', u: -0.06, v: 0.72,
    desc: '主干道与轨道交汇的到达界面，人流、车流、访客登记都在这里完成一次"换乘"。',
    bullets: ['面向城市的第一个 15 秒', '访客、通勤、物流三线分流', '导视与数字屏的最佳位置'],
    hint: '一个人对园区的判断，在进门之前就形成了。',
  },
];

const CHIPS = [
  '20 人 AI 初创，要能见客户',
  '200 人总部，需要独立接待动线',
  '咖啡 + 体验店，希望外人也能进',
  '硬件团队，要能放样机和测试',
];

// 模型水平朝向（度），让沙盘边缘正对镜头
const MODEL_YAW = 0;

/* ------------------------------------------------------------------ *
 * 基础环境
 * ------------------------------------------------------------------ */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 4000);
camera.position.set(84, 68, 100);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.8;
controls.panSpeed = 0.6;
controls.minDistance = 42;
controls.maxDistance = 320;
controls.maxPolarAngle = Math.PI * 0.495;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.32;
controls.target.set(0, 0, 0);

// 默认机位（开场、复位共用）
const HOME_CAM = new THREE.Vector3(84, 68, 100);
const HOME_TGT = new THREE.Vector3(0, 2, 0);

// 灯光
scene.add(new THREE.HemisphereLight(0xbcd4ff, 0x120e0a, 1.05));
const key = new THREE.DirectionalLight(0xffe6c4, 2.35);
key.position.set(-70, 96, 58);
scene.add(key);
const fill = new THREE.DirectionalLight(0x86b4ff, 0.85);
fill.position.set(84, 44, -66);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xfff0d8, 0.5);
rim.position.set(20, 18, -110);
scene.add(rim);

// 模型根节点
const modelRoot = new THREE.Group();
scene.add(modelRoot);

// 光柱容器
const beamRoot = new THREE.Group();
beamRoot.visible = false;
scene.add(beamRoot);

const state = {
  mode: 'explore',
  selected: null,
  model: null,
  box: new THREE.Box3(),
  size: new THREE.Vector3(100, 30, 100),
  center: new THREE.Vector3(),
  ready: false,
  idleTimer: null,
  tween: null,
};

/* ------------------------------------------------------------------ *
 * 加载模型
 * ------------------------------------------------------------------ */
const loaderEl = document.getElementById('loader');
const loaderBar = document.getElementById('loaderBar');
const loaderPct = document.getElementById('loaderPct');
const loaderSub = document.getElementById('loaderSub');

function setProgress(p, text) {
  const v = Math.max(0, Math.min(1, p || 0));
  loaderBar.style.width = (v * 100).toFixed(1) + '%';
  loaderPct.textContent = Math.round(v * 100) + '%';
  if (text) loaderSub.textContent = text;
}

function fetchArrayBuffer(url, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    xhr.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onload = () => (xhr.status < 400 ? resolve(xhr.response) : reject(new Error('HTTP ' + xhr.status)));
    xhr.onerror = () => reject(new Error('network'));
    xhr.send();
  });
}

const CANDIDATES = [
  { url: './assets/jinling.glb', type: 'glb' },
  { url: './assets/dev_model.glb', type: 'glb' },
];

async function loadModel() {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  for (const c of CANDIDATES) {
    try {
      const buf = await fetchArrayBuffer(c.url, (p) => setProgress(p * 0.92, '解码影像几何 · ' + c.type.toUpperCase()));
      let Object3D;
      if (c.type === 'glb') {
        const gltf = await new GLTFLoader().parseAsync(buf, '');
        Object3D = gltf.scene;
        // 关键：贴图各向异性 + mipmap 过滤，斜视角才不会糊成一团
        Object3D.traverse((o) => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((k) => {
              const t = m[k];
              if (t) {
                t.anisotropy = maxAniso;
                t.minFilter = THREE.LinearMipmapLinearFilter;
                t.magFilter = THREE.LinearFilter;
                t.generateMipmaps = true;
                t.needsUpdate = true;
              }
            });
            m.roughness = 0.96;
            m.metalness = 0.0;
            m.envMapIntensity = 0.0;
            m.needsUpdate = true;
          });
        });
      } else {
        const text = new TextDecoder('utf-8').decode(new Uint8Array(buf));
        Object3D = new OBJLoader().parse(text);
        if (c.tex) {
          const tex = await new THREE.TextureLoader().loadAsync(c.tex);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          // OBJ 的 vt 以左下为原点，three 默认 flipY=true 正好对上
          const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0.0 });
          Object3D.traverse((o) => { if (o.isMesh) { o.material = mat; o.geometry.computeVertexNormals(); } });
        }
      }
      return Object3D;
    } catch (err) {
      console.warn('model candidate failed:', c.url, err);
    }
  }
  throw new Error('no model');
}

/* 统一朝向、居中、缩放 */
function normalize(obj) {
  modelRoot.add(obj);
  obj.updateMatrixWorld(true);

  let box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);

  // 最薄的轴视为"上"（沙盘是扁的）
  const axes = ['x', 'y', 'z'];
  let upAxis = axes.reduce((a, b) => (size[a] <= size[b] ? a : b));

  obj.position.set(0, 0, 0);
  const qUp = new THREE.Quaternion();
  if (upAxis === 'z') qUp.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  else if (upAxis === 'x') qUp.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);

  // 水平朝向微调：绕世界 Y 轴，作用在"摆平"之后（可用 ?yaw= 覆盖）
  const yawDeg = parseFloat(new URLSearchParams(location.search).get('yaw') || String(MODEL_YAW));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawDeg * Math.PI / 180);
  obj.quaternion.copy(qYaw).multiply(qUp);
  obj.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(obj);
  box.getSize(size);
  const center = new THREE.Vector3();
  box.getCenter(center);
  obj.position.sub(center);

  obj.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(obj);
  box.getSize(size);
  const scale = 100 / Math.max(size.x, size.y, size.z);
  obj.scale.setScalar(scale);
  obj.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(obj);
  box.getCenter(state.center);
  box.getSize(state.size);
  state.box.copy(box);
  state.model = obj;
  return { upAxis, scale };
}

/* 底部光晕，让模型"落地" */
function addGroundGlow() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0, 'rgba(120,170,255,0.40)');
  grad.addColorStop(0.45, 'rgba(90,140,230,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const w = Math.max(state.size.x, state.size.z) * 1.9;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w),
    new THREE.MeshBasicMaterial({
      map: tex, transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, opacity: 0.9,
    })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(state.center.x, state.box.min.y - state.size.y * 0.03, state.center.z);
  scene.add(plane);
}

/* ------------------------------------------------------------------ *
 * 光柱 / 光环
 * ------------------------------------------------------------------ */
function beamTexture() {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.28)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function worldOf(zone) {
  const b = state.box;
  const hx = (b.max.x - b.min.x) / 2;
  const hz = (b.max.z - b.min.z) / 2;
  return new THREE.Vector3(
    state.center.x + zone.u * hx * 0.94,
    b.min.y,
    state.center.z + zone.v * hz * 0.94
  );
}

function buildBeams() {
  const tex = beamTexture();
  const top = state.box.max.y + state.size.y * 0.55;
  ZONES.forEach((z) => {
    const p = worldOf(z);
    const h = Math.max(12, top - p.y);
    const geo = new THREE.CylinderGeometry(0.55, 1.5, h, 24, 1, true);
    geo.translate(0, h / 2, 0);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, color: new THREE.Color(z.color), transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(p);
    m.userData.zone = z.id;
    beamRoot.add(m);

    const ringGeo = new THREE.RingGeometry(2.6, 3.6, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(z.color), transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, p.y + 0.4, p.z);
    beamRoot.add(ring);
  });
}

/* ------------------------------------------------------------------ *
 * 热点 DOM
 * ------------------------------------------------------------------ */
const anchorsEl = document.getElementById('anchors');
const anchorEls = new Map();

function buildAnchors() {
  anchorsEl.innerHTML = '';
  ZONES.forEach((z) => {
    const el = document.createElement('div');
    el.className = 'anchor';
    el.dataset.id = z.id;
    el.innerHTML = `<div class="ring" style="border-color:${z.color};box-shadow:0 0 16px ${z.color}88;background:${z.color}33"></div>
                    <div class="lbl">${z.name}</div>`;
    el.addEventListener('click', () => selectZone(z.id, true));
    anchorsEl.appendChild(el);
    anchorEls.set(z.id, el);
  });
}

const tmpV = new THREE.Vector3();
function updateAnchors() {
  const w = window.innerWidth, h = window.innerHeight;
  ZONES.forEach((z) => {
    const el = anchorEls.get(z.id);
    if (!el) return;
    const p = worldOf(z);
    p.y = state.box.max.y + state.size.y * 0.04;
    tmpV.copy(p).project(camera);
    const behind = tmpV.z > 1;
    const x = (tmpV.x * 0.5 + 0.5) * w;
    const y = (-tmpV.y * 0.5 + 0.5) * h;
    if (behind || x < -80 || x > w + 80 || y < -60 || y > h + 60) {
      el.style.display = 'none';
    } else {
      el.style.display = 'flex';
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  });
}

/* ------------------------------------------------------------------ *
 * 相机飞行
 * ------------------------------------------------------------------ */
function flyTo(targetPos, camPos, dur = 1500, onDone) {
  controls.autoRotate = false;
  state.tween = {
    t0: performance.now(), dur,
    fromT: controls.target.clone(), toT: targetPos.clone(),
    fromC: camera.position.clone(), toC: camPos.clone(),
    onDone,
  };
}

function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function stepTween(now) {
  const tw = state.tween;
  if (!tw) return;
  const k = Math.min(1, (now - tw.t0) / tw.dur);
  const e = easeInOut(k);
  controls.target.lerpVectors(tw.fromT, tw.toT, e);
  camera.position.lerpVectors(tw.fromC, tw.toC, e);
  if (k >= 1) { state.tween = null; if (tw.onDone) tw.onDone(); }
}

/* 环绕某点的相机位姿（保持 ~32° 俯角，避免贴着沙盘看） */
function orbitPose(zone, elevDeg = 32, dist = 92) {
  const p = worldOf(zone);
  const dir = new THREE.Vector3(p.x - state.center.x, 0, p.z - state.center.z);
  if (dir.lengthSq() < 1) dir.set(0.7, 0, 0.7);
  dir.normalize();
  const elev = elevDeg * Math.PI / 180;
  const horiz = Math.cos(elev) * dist;
  const cam = new THREE.Vector3(
    p.x + dir.x * horiz,
    p.y + Math.sin(elev) * dist,
    p.z + dir.z * horiz
  );
  const tgt = new THREE.Vector3(p.x, p.y + state.size.y * 0.6, p.z);
  return { cam, tgt };
}

/* ------------------------------------------------------------------ *
 * 信息卡
 * ------------------------------------------------------------------ */
const card = document.getElementById('card');
const cardKicker = document.getElementById('cardKicker');
const cardTitle = document.getElementById('cardTitle');
const cardDesc = document.getElementById('cardDesc');
const cardList = document.getElementById('cardList');
const cardAi = document.getElementById('cardAi');
document.getElementById('cardClose').addEventListener('click', () => closeCard());

function closeCard() {
  card.classList.remove('on');
  card.setAttribute('aria-hidden', 'true');
  state.selected = null;
  anchorEls.forEach((el) => el.classList.remove('pulse'));
}

function showCard(zone, kicker = '产业分区', aiText = null) {
  cardKicker.textContent = kicker;
  cardTitle.textContent = zone.name;
  cardDesc.textContent = zone.desc;
  cardList.innerHTML = zone.bullets.map((b) => `<li>${b}</li>`).join('');
  cardAi.innerHTML = aiText || `<b>AI 场景</b> · ${zone.hint}`;
  card.classList.add('on');
  card.setAttribute('aria-hidden', 'false');
}

function selectZone(id, fly = false, kicker = '产业分区', aiText = null) {
  const zone = ZONES.find((z) => z.id === id);
  if (!zone) return;
  state.selected = id;
  showCard(zone, kicker, aiText);
  anchorEls.forEach((el, k) => {
    el.classList.toggle('dim', k !== id);
    el.classList.toggle('pulse', k === id);
  });
  if (fly) {
    const { cam, tgt } = orbitPose(zone);
    flyTo(tgt, cam, 1500);
  }
  highlightBeam(id);
}

function highlightBeam(id) {
  beamRoot.children.forEach((m) => {
    const isZone = m.userData.zone === id;
    if (m.material) m.material.opacity = isZone ? 0.95 : (beamRoot.visible ? 0.32 : 0.5);
  });
}

/* ------------------------------------------------------------------ *
 * 分区清单
 * ------------------------------------------------------------------ */
const zoneList = document.getElementById('zoneList');
ZONES.forEach((z) => {
  const li = document.createElement('li');
  li.innerHTML = `<i style="background:${z.color};color:${z.color}"></i>${z.name}<em>${z.id}</em>`;
  li.addEventListener('click', () => selectZone(z.id, true));
  zoneList.appendChild(li);
});

/* ------------------------------------------------------------------ *
 * 模式切换
 * ------------------------------------------------------------------ */
const matcher = document.getElementById('matcher');
const tourCaption = document.getElementById('tourCaption');

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.pill[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  matcher.classList.toggle('on', mode === 'match');
  matcher.setAttribute('aria-hidden', mode === 'match' ? 'false' : 'true');
  beamRoot.visible = (mode === 'layer');
  if (mode === 'layer') { toast('分区光柱已开启：颜色即产业类型'); highlightBeam(state.selected); }
  if (mode === 'tour') startTour();
  else stopTour();
  if (mode !== 'match') document.getElementById('matchOut').classList.remove('on');
  if (mode === 'explore') { controls.autoRotate = true; }
}

document.querySelectorAll('.pill[data-mode]').forEach((b) => {
  b.addEventListener('click', () => setMode(b.dataset.mode));
});
document.getElementById('resetBtn').addEventListener('click', () => {
  controls.autoRotate = true;
  flyTo(HOME_TGT.clone(), HOME_CAM.clone(), 1200);
  closeCard();
});

/* ------------------------------------------------------------------ *
 * 企业匹配（规则引擎）
 * ------------------------------------------------------------------ */
const RULES = [
  { z: 'A', kw: ['总部', '品牌', '接待', '客户', '临河', '滨水', '河景', '形象', '大平层', '上市', '200', '300', '高管'] },
  { z: 'B', kw: ['初创', '孵化', '小团队', '20', '30', '50', '灵活', '扩张', '研发', '算法', '程序员', '便宜', '性价比'] },
  { z: 'C', kw: ['咖啡', '社交', '会客', '见客户', '面试', '提案', '店里', '外人', '体验', '展示厅口', '茶'] },
  { z: 'D', kw: ['硬件', '样机', '测试', '发布', '展陈', '展示', '智造', '机器人', '产线', '装配', '大空间', '层高'] },
  { z: 'E', kw: ['运动', '健身', '球场', '跑步', '员工关怀', '团建', '年轻', '氛围', '活动'] },
  { z: 'F', kw: ['地铁', '轨道', '通勤', '交通', '门户', '访客', '门面', '停车', '到达'] },
];
const SCALE_KW = [
  { n: /(\d{2,4})\s*(人|位)/, apply: (m, s) => { const v = parseInt(m[1], 10); if (v <= 30) s.B += 3, s.C += 1; else if (v >= 150) s.A += 3, s.D += 1; else s.B += 1, s.A += 1; } },
];

function runMatch(text) {
  const q = (text || '').trim();
  if (!q) return null;
  const score = { A: 1, B: 1, C: 1, D: 0.6, E: 0.6, F: 0.8 };
  const hit = [];
  RULES.forEach((r) => r.kw.forEach((k) => {
    if (q.includes(k)) { score[r.z] += 2.4; hit.push(k); }
  }));
  SCALE_KW.forEach((r) => { const m = q.match(r.n); if (m) r.apply(m, score); });
  if (/咖啡|茶|会客/.test(q)) score.C += 1.2;
  if (/客户|接待|面谈/.test(q)) score.A += 1.1;

  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const [topId, topScore] = ranked[0];
  const [secondId, secondScore] = ranked[1];
  const top = ZONES.find((z) => z.id === topId);
  const second = ZONES.find((z) => z.id === secondId);
  const total = Object.values(score).reduce((a, b) => a + b, 0);
  const pct = Math.round((topScore / total) * 100);
  const conf = Math.min(94, Math.max(56, pct + 34));

  const kwText = hit.length ? Array.from(new Set(hit)).slice(0, 4).join('、') : '团队规模与场景偏好';
  const lines = [];
  lines.push(`你给的信息是「<span class="mk">${q.length > 26 ? q.slice(0, 26) + '…' : q}</span>」。`);
  lines.push(`系统读到 <span class="mk">${kwText}</span> 这几个信号，把六个分区按"落位成本 + 客户第一印象 + 扩张余量"打了分：`);
  lines.push(`→ 首选 <span class="mk">${top.name}</span>，次选 ${second.name}。${top.hint}`);
  lines.push(`建议的第一次到访路径：轨道门户 → MOKE 咖啡客厅 → ${top.name}。这条路走完，${top.id === 'A' ? '对方已经看完你最想给他看的东西' : '对方还没坐下就已经理解你在做什么'}。`);

  return { zone: top, second, conf, html: lines.join('<br>') };
}

const matchOut = document.getElementById('matchOut');
const matchInput = document.getElementById('matchInput');

function doMatch(text) {
  const r = runMatch(text);
  if (!r) { toast('先说一句你的团队是什么样'); return; }
  matchOut.innerHTML = `${r.html}
    <div class="bar"><span>匹配度 <b>${r.conf}%</b></span><span class="track"><i></i></span><span>${r.zone.en}</span></div>`;
  matchOut.classList.add('on');
  requestAnimationFrame(() => {
    const bar = matchOut.querySelector('.track i');
    if (bar) bar.style.width = r.conf + '%';
  });
  selectZone(r.zone.id, true, 'AI 区位匹配', `<b>为什么是这里</b> · ${r.zone.hint}<br><br>次选：${r.second.name}——如果团队三个月内扩到两倍，把它作为备选单元。`);
}

document.getElementById('matchGo').addEventListener('click', () => doMatch(matchInput.value));
matchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doMatch(matchInput.value); });

const chipsEl = document.getElementById('chips');
CHIPS.forEach((c) => {
  const b = document.createElement('button');
  b.className = 'chip';
  b.textContent = c;
  b.addEventListener('click', () => { matchInput.value = c; doMatch(c); });
  chipsEl.appendChild(b);
});

/* ------------------------------------------------------------------ *
 * 动线漫游
 * ------------------------------------------------------------------ */
const TOUR = [
  { cam: [128, 96, 132], tgt: [0, 0, 0], text: '金陵中心 · 一座把"产业"摊开给你看的沙盘', step: '01 / 05', dur: 5200 },
  { cam: [58, 34, 96], tgt: [-6, 6, 18], text: '从轨道门户进来，第一眼是城市的尺度', step: '02 / 05', dur: 5200 },
  { cam: [16, 26, 62], tgt: [0, 8, 6], text: '咖啡客厅是这里的非正式会客厅：提案、面试、等人', step: '03 / 05', dur: 5200 },
  { cam: [-58, 30, 46], tgt: [-20, 10, 2], text: '滨水一线留给总部——它决定别人怎么记住你', step: '04 / 05', dur: 5200 },
  { cam: [8, 78, 96], tgt: [0, 4, 0], text: '而所有动线，最终都回到这张沙盘上', step: '05 / 05', dur: 5600 },
];

let tourIdx = -1;
let tourTimer = null;

function startTour() {
  stopTour();
  tourCaption.classList.add('on');
  tourIdx = -1;
  nextTour();
}

function nextTour() {
  tourIdx++;
  if (tourIdx >= TOUR.length) { stopTour(); setMode('explore'); return; }
  const s = TOUR[tourIdx];
  document.getElementById('tourStep').textContent = s.step;
  document.getElementById('tourText').textContent = s.text;
  const bar = document.getElementById('tourBar');
  bar.style.transition = 'none';
  bar.style.width = '0%';
  requestAnimationFrame(() => {
    bar.style.transition = `width ${s.dur}ms linear`;
    bar.style.width = '100%';
  });
  flyTo(new THREE.Vector3(...s.tgt), new THREE.Vector3(...s.cam), Math.min(3200, s.dur));
  tourTimer = setTimeout(nextTour, s.dur);
}

function stopTour() {
  if (tourTimer) clearTimeout(tourTimer);
  tourTimer = null;
  tourCaption.classList.remove('on');
}

/* ------------------------------------------------------------------ *
 * 其他交互
 * ------------------------------------------------------------------ */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

canvas.addEventListener('pointerdown', () => {
  controls.autoRotate = false;
  clearTimeout(state.idleTimer);
});
canvas.addEventListener('pointerup', () => {
  clearTimeout(state.idleTimer);
  state.idleTimer = setTimeout(() => {
    if (state.mode === 'explore' && !state.tween) controls.autoRotate = true;
  }, 9000);
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const map = { '1': 'explore', '2': 'match', '3': 'tour', '4': 'layer' };
  if (map[e.key]) setMode(map[e.key]);
  if (e.key === 'r' || e.key === 'R') document.getElementById('resetBtn').click();
  if (e.key === 'Escape') { closeCard(); if (state.mode === 'tour') setMode('explore'); }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ------------------------------------------------------------------ *
 * 主循环
 * ------------------------------------------------------------------ */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  stepTween(now);
  controls.update();
  if (state.ready) updateAnchors();
  if (beamRoot.visible) {
    const t = clock.getElapsedTime();
    beamRoot.children.forEach((m, i) => {
      if (m.geometry.type === 'CylinderGeometry') {
        m.rotation.y = t * 0.15 + i;
        if (m.material) m.material.opacity = (state.selected && m.userData.zone === state.selected) ? 0.9 : 0.34 + 0.1 * Math.sin(t * 1.6 + i);
      }
    });
  }
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ *
 * 启动
 * ------------------------------------------------------------------ */
(async function boot() {
  animate();
  buildAnchors();
  try {
    setProgress(0.02, '连接沙盘影像 · 222 帧 / 4K');
    const obj = await loadModel();
    setProgress(0.95, '重建空间网格…');
    normalize(obj);
    buildBeams();
    addGroundGlow();
    state.ready = true;
    window.__ready = true;
    setProgress(1, '就绪');
    // 入场镜头
    camera.position.set(168, 128, 176);
    controls.target.set(0, 0, 0);
    flyTo(HOME_TGT.clone(), HOME_CAM.clone(), 2400);
    setTimeout(() => {
      loaderEl.classList.add('off');
      if (!location.search.includes('nocam')) toast('拖动旋转 · 滚轮缩放 · 点击分区看设定');
    }, 420);
  } catch (err) {
    console.error(err);
    loaderSub.textContent = '模型缺失：请先运行 RealityScan 重建，或把 jinling.glb 放到 assets/';
    loaderPct.textContent = '—';
  }
})();

if (location.search.includes('debug')) {
  window.__dbg = { scene, camera, controls, state, ZONES, worldOf, renderer };
}
