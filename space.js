// MOKE 咖啡客厅 / 产业办公 —— 按主办方平面图 1:1 生成的可交互空间
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* ------------------------------------------------------------------ *
 * 两种空间：尺寸直接取自赛道提供的平面图
 * ------------------------------------------------------------------ */
const SPACES = {
  coffee: {
    name: 'MOKE 咖啡体验店',
    spec: '6.45 × 10.60 m · 68 m² · 层高 3.0 m · 门洞 1.90 m',
    dimText: '6.45 × 10.60 m',
    W: 6.45, D: 10.60, H: 3.0, door: 1.90,
    legend: '<b>MOKE</b> 咖啡体验店平面图：6.45 m × 10.60 m，北侧 1.90 m 门洞，右侧两樘门',
    scenes: [
      { id: 'c1', name: '入口 · 咖啡即前台', p: [0, 1.5, -5.1], desc: '1.90 m 的门洞，是这家店唯一的"正式接口"。进门第一件事不是点单，是被看见。', bullets: ['门洞即收银视线的延长线', '外卖与到店动线在 1.5 m 内分开', '访客登记可以直接发生在吧台'], hint: '把前台做成咖啡吧台，园区就少了一道"请登记"的墙。' },
      { id: 'c2', name: '吧台 · 可被观察的工位', p: [-2.3, 1.5, -2.6], desc: '沿西侧 4.2 m 的吧台，是店员的工作面，也是客人愿意多待 10 分钟的理由。', bullets: ['4.2 m 连续操作台，可容纳 2 人同时出品', '台面高 1.05 m，站着也能聊方案', '背后留 1.1 m 通行，不挡动线'], hint: '咖啡师是世界接口——他们记住的人，比 CRM 多。' },
      { id: 'c3', name: '长桌 · 提案与面试', p: [0.2, 1.2, -0.4], desc: '2.4 × 0.9 m 的共享长桌，插座位在桌下，抬头就是吧台。', bullets: ['可坐 8 人，也能摊开 A1 图纸', '桌下走线，桌面只见屏幕与咖啡', '与吧台保持 2.5 m，声音不打架'], hint: '提案不需要会议室，需要一张能摊开图纸的桌子。' },
      { id: 'c4', name: '沙发角 · 非正式会客', p: [2.2, 1.1, 2.8], desc: '靠东墙的一组低座，是"聊得久一点"的地方，也是等人时的落脚点。', bullets: ['低座 + 边几，适合 2–4 人', '背靠实墙，视线可控', '与长桌形成一高一低两种会客'], hint: '一个人愿意坐下来，才可能成为这个园区的一部分。' },
      { id: 'c5', name: '窗边 · 一个人也能办公', p: [2.3, 1.3, -3.8], desc: '临窗的高脚位，面向街道，是自由职业者与访客的临时工位。', bullets: ['3 个高脚位，不占主通道', '插座与 USB-C 每座一个', '面向街道，不面向店员'], hint: '园区最缺的不是工位，是"不用打招呼也能坐下"的位置。' },
    ],
  },
  office: {
    name: '产业办公空间',
    spec: '9.40 × 19.79 m · 186 m² · 层高 3.4 m · 门洞 1.90 m',
    dimText: '9.40 × 19.79 m',
    W: 9.40, D: 19.79, H: 3.4, door: 1.90,
    legend: '<b>产业办公</b> 平面图：9.40 m × 19.79 m，西侧 12.95 m 走道与新风井，北侧 1.90 m 门洞',
    scenes: [
      { id: 'o1', name: '入口 · 访客的第一屏', p: [0, 1.7, -9.4], desc: '门洞进来 3 m 是品牌墙与时序屏，访客在这里完成"这是谁"的判断。', bullets: ['3 m 缓冲，先看墙再进区', '展示墙可换内容，随团队阶段更新', '右侧直通会议，不必穿过工位'], hint: '访客对你的判断，发生在坐下之前。' },
      { id: 'o2', name: '开放办公 · 四组工位', p: [1.6, 1.2, -2.4], desc: '四组六人位，桌面朝窗，走道 1.6 m，够两个人并排讨论。', bullets: ['24 个工位，可分租给 2 个团队', '每组留 1.6 m 侧向走道', '强弱电从新风井一侧下地'], hint: '能扩能缩的工位，比"装修好看"值钱。' },
      { id: 'o3', name: '玻璃会议 · 看得见在开会', p: [-2.6, 1.4, -6.2], desc: '3 × 4.2 m 的玻璃盒子，隔音但不遮光，团队在做什么一眼可见。', bullets: ['8 人会议，桌面埋线', '玻璃隔断，视觉连通', '紧邻入口，客户不用穿过工位'], hint: '透明的会议，让访客感到"这里在做事"。' },
      { id: 'o4', name: '展示墙 · 产品与战绩', p: [-3.2, 1.6, 2.6], desc: '沿西侧 12.95 m 走道的展示墙，样机、实物、里程碑都在这里。', bullets: ['连续 8 m 展墙，可挂可摆', '走道宽度保证 1.6 m 通行', '可在活动时临时改造成发布区'], hint: '把产品放在能被摸到的地方。' },
      { id: 'o5', name: '休息区 · 日光与沙发', p: [2.4, 1.2, 6.6], desc: '南端采光最好的位置留给休息区：沙发、吧台、一张大桌。', bullets: ['南向自然光，冬季最暖的一段', '可做 20 人的内部活动', '与工位之间留一个转身的距离'], hint: '人愿不愿意留下来，决定园区有没有内容。' },
    ],
  },
};

/* ------------------------------------------------------------------ *
 * 渲染环境
 * ------------------------------------------------------------------ */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(6, 11, 15);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6;
controls.maxDistance = 34;
controls.maxPolarAngle = Math.PI * 0.36;   // 始终俯视，读得懂平面
controls.target.set(0, 1.1, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.28;

const hemi = new THREE.HemisphereLight(0xdfeaff, 0x2a2118, 1.05);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff2dc, 2.0);
key.position.set(-9, 16, 10);
scene.add(key);
const fill = new THREE.DirectionalLight(0x9dbeff, 0.5);
fill.position.set(10, 9, -12);
scene.add(fill);

const nightLights = new THREE.Group();
scene.add(nightLights);

const roomRoot = new THREE.Group();
scene.add(roomRoot);

const state = { space: 'coffee', night: false, scenes: [], selected: null, tween: null, W: 0, D: 0, H: 0 };

/* ------------------------------------------------------------------ *
 * 材质
 * ------------------------------------------------------------------ */
function woodTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#cbb79a';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 32) {
    g.fillStyle = i % 64 === 0 ? 'rgba(160,132,100,.35)' : 'rgba(220,202,178,.35)';
    g.fillRect(0, i, 512, 31);
    g.fillStyle = 'rgba(120,96,70,.10)';
    g.fillRect(0, i + 31, 512, 1);
    for (let k = 0; k < 28; k++) {
      g.fillStyle = 'rgba(140,112,84,.10)';
      g.fillRect(Math.random() * 512, i + Math.random() * 31, 30 + Math.random() * 90, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 3);
  return t;
}

const MAT = {
  wall: new THREE.MeshStandardMaterial({ color: 0xe6e0d6, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide }),
  floor: new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.82, metalness: 0.02 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.7 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xc79a5b, roughness: 0.42, metalness: 0.5 }),
  fabric: new THREE.MeshStandardMaterial({ color: 0x8d9aa8, roughness: 0.98 }),
  green: new THREE.MeshStandardMaterial({ color: 0x5d7f5a, roughness: 0.9 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f0eb, roughness: 0.6 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xbcd7e8, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
  screen: new THREE.MeshStandardMaterial({ color: 0x121a22, roughness: 0.3, emissive: 0x16323f, emissiveIntensity: 1.0 }),
};

function box(w, h, d, mat, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  return m;
}
function cyl(r, h, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), mat);
  m.position.set(x, y, z);
  return m;
}

/* ------------------------------------------------------------------ *
 * 建房间
 * ------------------------------------------------------------------ */
function buildRoom(cfg) {
  const { W, D, H, door } = cfg;
  const g = new THREE.Group();
  const halfW = W / 2, halfD = D / 2;

  // 地板
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), MAT.floor);
  floor.rotation.x = -Math.PI / 2;
  g.add(floor);

  // 墙体（北墙留门洞）
  const t = 0.12;
  g.add(box(W, H, t, MAT.wall, 0, H / 2, halfD));
  g.add(box(t, H, D, MAT.wall, -halfW, H / 2, 0));
  g.add(box(t, H, D, MAT.wall, halfW, H / 2, 0));
  // 北墙：门洞两侧各一段
  const seg = (W - door) / 2;
  g.add(box(seg, H, t, MAT.wall, -(door / 2 + seg / 2), H / 2, -halfD));
  g.add(box(seg, H, t, MAT.wall, (door / 2 + seg / 2), H / 2, -halfD));
  // 门套
  g.add(box(0.08, H * 0.92, 0.26, MAT.gold, -door / 2, H * 0.46, -halfD));
  g.add(box(0.08, H * 0.92, 0.26, MAT.gold, door / 2, H * 0.46, -halfD));

  return g;
}

function furnishCoffee(g, cfg) {
  const { W, D, H } = cfg;
  const halfW = W / 2, halfD = D / 2;

  // 吧台（西侧，4.2m 连续操作台）
  g.add(box(0.7, 1.05, 4.2, MAT.gold, -halfW + 0.75, 0.525, -2.4));
  g.add(box(0.5, 0.06, 4.2, MAT.dark, -halfW + 0.75, 1.08, -2.4));
  // 背吧 + 层板
  g.add(box(0.35, 2.4, 3.4, MAT.dark, -halfW + 0.3, 1.2, -2.4));
  for (let i = 0; i < 3; i++) g.add(box(0.32, 0.05, 3.0, MAT.gold, -halfW + 0.34, 1.35 + i * 0.42, -2.4));

  // 共享长桌
  g.add(box(0.9, 0.06, 2.4, MAT.white, 0.2, 0.74, -0.4));
  [[-0.35, -1.5], [0.75, -1.5], [-0.35, 0.7], [0.75, 0.7]].forEach(([x, z]) => {
    g.add(cyl(0.05, 0.72, MAT.dark, x + 0.2, 0.36, z + 0.7));
  });
  // 长桌两侧椅子
  for (let i = 0; i < 3; i++) {
    g.add(box(0.42, 0.45, 0.42, MAT.fabric, -0.55, 0.22, -1.4 + i * 1.05));
    g.add(box(0.42, 0.45, 0.42, MAT.fabric, 0.95, 0.22, -1.4 + i * 1.05));
  }

  // 小圆桌 + 椅
  [[-1.6, 2.4], [0.9, 3.6]].forEach(([x, z]) => {
    g.add(cyl(0.42, 0.05, MAT.white, x, 0.73, z));
    g.add(cyl(0.05, 0.72, MAT.dark, x, 0.36, z));
    g.add(box(0.4, 0.42, 0.4, MAT.fabric, x - 0.65, 0.21, z));
    g.add(box(0.4, 0.42, 0.4, MAT.fabric, x + 0.65, 0.21, z));
  });

  // 沙发角（东侧）
  g.add(box(0.85, 0.42, 2.1, MAT.fabric, halfW - 0.6, 0.32, 2.8));
  g.add(box(0.85, 0.5, 2.1, MAT.fabric, halfW - 0.28, 0.72, 2.8));
  g.add(box(0.9, 0.4, 0.6, MAT.fabric, halfW - 1.5, 0.3, 1.9));
  g.add(box(0.9, 0.4, 0.6, MAT.fabric, halfW - 1.5, 0.3, 3.7));
  g.add(cyl(0.32, 0.02, MAT.dark, halfW - 1.55, 0.44, 2.8));
  g.add(cyl(0.05, 0.42, MAT.dark, halfW - 1.55, 0.21, 2.8));

  // 窗边高脚位
  for (let i = 0; i < 3; i++) {
    g.add(cyl(0.26, 0.04, MAT.white, halfW - 0.55, 1.02, -4.4 + i * 1.1));
    g.add(cyl(0.04, 1.0, MAT.dark, halfW - 0.55, 0.5, -4.4 + i * 1.1));
  }

  // 植物
  [[-halfW + 0.6, -halfD + 0.8], [halfW - 0.7, -0.6]].forEach(([x, z]) => {
    g.add(cyl(0.22, 0.34, MAT.dark, x, 0.17, z));
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), MAT.green);
    leaf.position.set(x, 0.78, z);
    leaf.scale.set(1, 1.25, 1);
    g.add(leaf);
  });

  // 吊灯
  for (let i = 0; i < 3; i++) {
    const l = cyl(0.17, 0.16, MAT.gold, -1.1 + i * 1.4, H - 0.55, -0.4);
    g.add(l);
    const lamp = new THREE.PointLight(0xffd9a8, 6, 8, 2);
    lamp.userData.base = 6;
    lamp.position.set(-1.1 + i * 1.4, H - 0.75, -0.4);
    nightLights.add(lamp);
  }

  // 立面屏幕（品牌）
  g.add(box(1.6, 0.9, 0.06, MAT.screen, -1.4, 2.15, -halfD + 0.09));
  // 白色墙面挂画
  g.add(box(1.2, 0.8, 0.05, MAT.white, 1.9, 1.95, -halfD + 0.08));
}

function furnishOffice(g, cfg) {
  const { W, D, H } = cfg;
  const halfW = W / 2, halfD = D / 2;

  // 入口品牌墙
  g.add(box(1.8, 1.0, 0.07, MAT.screen, 0, 2.1, -halfD + 0.1));
  g.add(box(2.6, 0.08, 0.5, MAT.gold, 0, 0.04, -halfD + 0.45));

  // 会议玻璃盒（3 x 4.2，靠西）
  const mx = -halfW + 2.0, mz = -halfD + 5.4, mw = 3.0, md = 4.2;
  g.add(box(mw, 0.1, md, MAT.white, mx, 0.05, mz));
  g.add(box(0.05, H * 0.86, md, MAT.glass, mx - mw / 2, H * 0.43, mz));
  g.add(box(mw, H * 0.86, 0.05, MAT.glass, mx, H * 0.43, mz + md / 2));
  g.add(box(0.05, H * 0.86, md, MAT.glass, mx + mw / 2, H * 0.43, mz));
  g.add(box(mw, H * 0.86, 0.05, MAT.glass, mx, H * 0.43, mz - md / 2));
  g.add(box(1.9, 0.06, 1.0, MAT.white, mx, 0.74, mz));
  for (let i = 0; i < 4; i++) {
    g.add(box(0.42, 0.44, 0.42, MAT.fabric, mx - 0.7 + i * 0.47, 0.22, mz - 0.8));
    g.add(box(0.42, 0.44, 0.42, MAT.fabric, mx - 0.7 + i * 0.47, 0.22, mz + 0.8));
  }

  // 四组开放式工位（东侧）
  const clusters = [[2.0, -6.0], [2.0, -1.2], [2.0, 3.4], [2.0, 7.6]];
  clusters.forEach(([cx, cz], ci) => {
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const x = cx + (c - 1) * 1.5, z = cz + (r - 0.5) * 1.9;
        g.add(box(1.3, 0.06, 0.75, MAT.white, x, 0.74, z));
        g.add(box(0.05, 0.7, 0.05, MAT.dark, x - 0.55, 0.36, z - 0.28));
        g.add(box(0.05, 0.7, 0.05, MAT.dark, x + 0.55, 0.36, z + 0.28));
        g.add(box(0.55, 0.36, 0.5, MAT.screen, x, 0.95, z + (r === 0 ? -0.18 : 0.18)));
        g.add(box(0.42, 0.44, 0.42, MAT.fabric, x, 0.22, z + (r === 0 ? 0.75 : -0.75)));
      }
    }
    if (ci === 3) {
      g.add(cyl(0.24, 0.36, MAT.dark, cx + 2.2, 0.18, cz + 1.0));
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), MAT.green);
      leaf.position.set(cx + 2.2, 0.85, cz + 1.0);
      leaf.scale.set(1, 1.2, 1);
      g.add(leaf);
    }
  });

  // 展示墙（西侧走道）
  g.add(box(0.1, 2.2, 8.0, MAT.dark, -halfW + 0.1, 1.3, 2.6));
  for (let i = 0; i < 4; i++) {
    g.add(box(0.06, 0.9, 1.5, i % 2 ? MAT.screen : MAT.white, -halfW + 0.18, 1.55, -0.6 + i * 2.0));
  }

  // 南端休息区
  const lz = halfD - 3.2;
  g.add(box(2.6, 0.06, 1.0, MAT.white, 0, 0.74, lz));
  g.add(box(0.9, 0.42, 2.4, MAT.fabric, -2.6, 0.32, lz + 1.4));
  g.add(box(0.9, 0.5, 2.4, MAT.fabric, -2.9, 0.72, lz + 1.4));
  g.add(cyl(0.30, 0.02, MAT.dark, 1.9, 0.44, lz + 1.6));
  g.add(cyl(0.05, 0.42, MAT.dark, 1.9, 0.21, lz + 1.6));
  g.add(box(1.4, 1.0, 0.5, MAT.gold, 3.2, 0.5, lz + 2.2));

  // 顶部筒灯
  for (let i = 0; i < 5; i++) {
    const lamp = new THREE.PointLight(0xffe7c4, 5, 12, 2);
    lamp.userData.base = 5;
    lamp.position.set((i % 2 ? 1 : -1) * 2.0, H - 0.5, -halfD + 2.5 + i * 3.6);
    nightLights.add(lamp);
  }
}

function rebuild(spaceKey) {
  // 清理
  while (roomRoot.children.length) {
    const c = roomRoot.children.pop();
    c.traverse?.((o) => { if (o.geometry) o.geometry.dispose(); });
  }
  while (nightLights.children.length) nightLights.children.pop();

  const cfg = SPACES[spaceKey];
  state.space = spaceKey;
  state.W = cfg.W; state.D = cfg.D; state.H = cfg.H;

  const g = buildRoom(cfg);
  if (spaceKey === 'coffee') furnishCoffee(g, cfg); else furnishOffice(g, cfg);
  roomRoot.add(g);

  state.scenes = cfg.scenes;
  document.getElementById('specName').textContent = cfg.name;
  document.getElementById('specSize').textContent = cfg.spec;
  document.getElementById('legend').innerHTML = cfg.legend;
  document.getElementById('planImg').src = spaceKey === 'coffee' ? './assets/plan_coffee.jpg' : './assets/plan_office.jpg';
  document.getElementById('brandTitle').innerHTML = spaceKey === 'coffee'
    ? 'MOKE<span>·</span>咖啡客厅'
    : '产业<span>·</span>办公空间';
  document.getElementById('brandMeta').textContent = '按主办方平面图 1:1 生成　' + cfg.dimText + '　门洞 1.90 m';

  buildAnchors(cfg.scenes);
  buildLegendList(cfg.scenes);
  applyNight();
  // 摄像机适应空间尺寸
  const span = Math.max(cfg.W, cfg.D);
  controls.target.set(0, 1.1, 0);
  controls.maxDistance = span * 2.4;
  controls.minDistance = span * 0.35;
  resetView();
}

/* ------------------------------------------------------------------ *
 * 夜间光效
 * ------------------------------------------------------------------ */
function applyNight() {
  const on = state.night;
  hemi.intensity = on ? 0.18 : 0.85;
  key.intensity = on ? 0.35 : 2.0;
  fill.intensity = on ? 0.15 : 0.5;
  renderer.toneMappingExposure = on ? 1.25 : 1.05;
  nightLights.visible = true;
  nightLights.children.forEach((l) => {
    const base = l.userData.base || 6;
    l.intensity = on ? base * (on ? 2.4 : 1) : 0;
  });
  document.getElementById('nightBtn').classList.toggle('active', on);
}

/* ------------------------------------------------------------------ *
 * 热点
 * ------------------------------------------------------------------ */
const anchorsEl = document.getElementById('anchors');
const anchorEls = new Map();

function buildAnchors(list) {
  anchorsEl.innerHTML = '';
  anchorEls.clear();
  list.forEach((s) => {
    const el = document.createElement('div');
    el.className = 'anchor';
    el.innerHTML = `<div class="ring"></div><div class="lbl">${s.name.split(' · ')[0]}</div>`;
    el.addEventListener('click', () => selectScene(s.id, true));
    anchorsEl.appendChild(el);
    anchorEls.set(s.id, el);
  });
}

const tmpV = new THREE.Vector3();
function updateAnchors() {
  const w = innerWidth, h = innerHeight;
  state.scenes.forEach((s) => {
    const el = anchorEls.get(s.id);
    if (!el) return;
    tmpV.set(s.p[0], s.p[1], s.p[2]).project(camera);
    const x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
    if (tmpV.z > 1 || x < -60 || x > w + 60 || y < -40 || y > h + 40) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  });
}

/* ------------------------------------------------------------------ *
 * 场景列表 / 卡片
 * ------------------------------------------------------------------ */
function buildLegendList(list) {
  const ul = document.getElementById('zoneList');
  ul.innerHTML = '';
  list.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<i style="background:var(--gold);color:var(--gold)"></i>${s.name}<em>0${i + 1}</em>`;
    li.addEventListener('click', () => selectScene(s.id, true));
    ul.appendChild(li);
  });
}

const card = document.getElementById('card');
function closeCard() {
  card.classList.remove('on');
  state.selected = null;
  anchorEls.forEach((el) => el.classList.remove('pulse'));
  anchorEls.forEach((el) => el.classList.remove('dim'));
}

function selectScene(id, fly) {
  const s = state.scenes.find((x) => x.id === id);
  if (!s) return;
  state.selected = id;
  document.getElementById('cardKicker').textContent = '空间场景';
  document.getElementById('cardTitle').textContent = s.name;
  document.getElementById('cardDesc').textContent = s.desc;
  document.getElementById('cardList').innerHTML = s.bullets.map((b) => `<li>${b}</li>`).join('');
  document.getElementById('cardAi').innerHTML = `<b>AI 场景</b> · ${s.hint}`;
  card.classList.add('on');
  anchorEls.forEach((el, k) => { el.classList.toggle('pulse', k === id); el.classList.toggle('dim', k !== id); });
  if (fly) {
    const span = Math.max(state.W, state.D);
    const tgt = new THREE.Vector3(s.p[0], s.p[1] * 0.75, s.p[2]);
    const dir = new THREE.Vector3(s.p[0], 0, s.p[2]).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0.6, 0, 0.8);
    const camPos = new THREE.Vector3(
      s.p[0] + dir.x * span * 0.34,
      span * 0.52,
      s.p[2] + dir.z * span * 0.34
    );
    flyTo(tgt, camPos, 1400);
  }
}

document.getElementById('cardClose').addEventListener('click', closeCard);

/* ------------------------------------------------------------------ *
 * 相机
 * ------------------------------------------------------------------ */
function flyTo(targetPos, camPos, dur = 1400) {
  controls.autoRotate = false;
  state.tween = { t0: performance.now(), dur, fromT: controls.target.clone(), toT: targetPos.clone(), fromC: camera.position.clone(), toC: camPos.clone() };
}
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function stepTween(now) {
  const tw = state.tween;
  if (!tw) return;
  const k = Math.min(1, (now - tw.t0) / tw.dur);
  const e = ease(k);
  controls.target.lerpVectors(tw.fromT, tw.toT, e);
  camera.position.lerpVectors(tw.fromC, tw.toC, e);
  if (k >= 1) state.tween = null;
}

function resetView() {
  const span = Math.max(state.W, state.D);
  controls.autoRotate = true;
  flyTo(new THREE.Vector3(0, 1.0, 0), new THREE.Vector3(span * 0.72, span * 1.02, span * 1.26), 1100);
  closeCard();
}

/* ------------------------------------------------------------------ *
 * UI
 * ------------------------------------------------------------------ */
document.querySelectorAll('.pill[data-space]').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.pill[data-space]').forEach((x) => x.classList.toggle('active', x === b));
    rebuild(b.dataset.space);
  });
});
document.getElementById('nightBtn').addEventListener('click', () => { state.night = !state.night; applyNight(); });
document.getElementById('resetBtn').addEventListener('click', resetView);

canvas.addEventListener('pointerdown', () => { controls.autoRotate = false; });
canvas.addEventListener('pointerup', () => {
  clearTimeout(window.__idle);
  window.__idle = setTimeout(() => { if (!state.tween) controls.autoRotate = true; }, 9000);
});

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'n' || e.key === 'N') { state.night = !state.night; applyNight(); }
  if (e.key === 'r' || e.key === 'R') resetView();
  if (e.key === 'Escape') closeCard();
});

/* ------------------------------------------------------------------ *
 * 主循环
 * ------------------------------------------------------------------ */
function animate() {
  requestAnimationFrame(animate);
  stepTween(performance.now());
  controls.update();
  updateAnchors();
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ *
 * 启动
 * ------------------------------------------------------------------ */
(async function boot() {
  animate();
  document.getElementById('loaderBar').style.width = '60%';
  document.getElementById('loaderPct').textContent = '60%';
  await new Promise((r) => setTimeout(r, 120));
  rebuild('coffee');
  document.getElementById('loaderBar').style.width = '100%';
  document.getElementById('loaderPct').textContent = '100%';
  window.__ready = true;
  setTimeout(() => {
    document.getElementById('loader').classList.add('off');
    toast('拖动俯视 · 点击场景点看设定 · N 切换夜间');
  }, 380);
})();
