import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host = document.querySelector("#scene");
const names = ["Pepsi Original", "Diet Pepsi", "Pepsi Zero Sugar"];
const colors = ["#0046be", "#a32840", "#294167"];
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
host.append(renderer.domElement);

// Vertical softboxes give the lacquer and exposed metal distinct highlights.
const studio = document.createElement("canvas");
studio.width = 1024;
studio.height = 512;
const light = studio.getContext("2d");
light.fillStyle = "#171a24";
light.fillRect(0, 0, 1024, 512);
for (const [x, w] of [
  [45, 90],
  [300, 28],
  [535, 45],
  [656, 56],
  [870, 24],
  [935, 50],
]) {
  const gradient = light.createLinearGradient(x, 0, x + w, 0);
  gradient.addColorStop(0, "#262933");
  gradient.addColorStop(0.28, "#ffffff");
  gradient.addColorStop(0.9, "#bfcce0");
  gradient.addColorStop(1, "#303342");
  light.fillStyle = gradient;
  light.fillRect(x, 50, w, 410);
}
light.fillStyle = "#f6f7ff";
light.fillRect(0, 0, 1024, 65);
light.fillRect(0, 414, 1024, 30);
const env = new THREE.CanvasTexture(studio);
env.mapping = THREE.EquirectangularReflectionMapping;
env.colorSpace = THREE.SRGBColorSpace;
scene.environment = env;
scene.environmentIntensity = 1.65;
scene.add(new THREE.HemisphereLight(0xffffff, 0xc0d4ff, 1.15));
for (const [x, y, z, p] of [
  [-4, 5, 7, 2.4],
  [5, 1, 5, 1.15],
  [1, -3, -5, 3],
]) {
  const lamp = new THREE.DirectionalLight(0xffffff, p);
  lamp.position.set(x, y, z);
  scene.add(lamp);
}

function label(i) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = ["#003ee3", "#bcc1cb", "#080912"][i];
  ctx.fillRect(0, 0, 2048, 1280);
  ctx.textAlign = "center";
  // Two print faces, with the front centred on the camera axis.
  for (const x of [512, 1536]) {
    ctx.save();
    ctx.translate(x, 553);
    ctx.scale(1.13, 1);
    for (const [radius, ink] of [
      [249, "#06070a"],
      [230, "white"],
    ]) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [direction, ink] of [
      [1, "#f30027"],
      [-1, "#003bdf"],
    ]) {
      ctx.save();
      ctx.scale(1, direction);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, 0, 230, Math.PI * 1.065, Math.PI * 1.935);
      ctx.bezierCurveTo(120, -91, -120, -91, -225, -47);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#030407";
    ctx.font = "1000 138px Arial";
    ctx.lineWidth = 6;
    ctx.strokeText("PEPSI", 0, 48, 395);
    ctx.fillText("PEPSI", 0, 48, 395);
    ctx.restore();
    ctx.fillStyle = i === 1 ? "#101d43" : "white";
    ctx.font = "900 54px Arial";
    ctx.letterSpacing = "4px";
    ctx.fillText(["ORIGINAL", "DIET", "ZERO SUGAR"][i], x, 893);
    ctx.font = "bold 22px Arial";
    ctx.fillText("PEPSI COLA", x, 1110);
    ctx.letterSpacing = "0px";
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return map;
}

function lathe(points) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    128,
  );
}
const shell = lathe([
  [0.625, -1.47],
  [0.64, -1.44],
  [0.728, -1.365],
  [0.747, -1.33],
  [0.75, -1.29],
  [0.75, 1.23],
  [0.746, 1.27],
  [0.73, 1.31],
  [0.646, 1.415],
  [0.638, 1.46],
]);
// LatheGeometry defaults to equal space per profile point. Use physical height instead.
const { uv, position } = shell.attributes;
for (let n = 0; n < uv.count; n++) uv.setY(n, (position.getY(n) + 1.47) / 2.93);
const metal = new THREE.MeshStandardMaterial({
  color: 0xe2e6ef,
  metalness: 0.93,
  roughness: 0.21,
});
const base = lathe([
  [0, -1.405],
  [0.4, -1.41],
  [0.49, -1.445],
  [0.54, -1.51],
  [0.56, -1.526],
  [0.596, -1.526],
  [0.614, -1.516],
  [0.64, -1.445],
]);
const lid = lathe([
  [0.635, 1.448],
  [0.66, 1.46],
  [0.663, 1.507],
  [0.653, 1.524],
  [0.625, 1.524],
  [0.61, 1.51],
  [0.606, 1.465],
  [0.56, 1.44],
  [0.53, 1.459],
  [0, 1.459],
]);
const tab = new THREE.TorusGeometry(0.098, 0.033, 12, 48);
const bead = new THREE.SphereGeometry(1, 8, 6);
const water = new THREE.MeshStandardMaterial({
  metalness: 0.74,
  roughness: 0.12,
  transparent: true,
  opacity: 0.46,
});
function condensation() {
  const drops = new THREE.InstancedMesh(bead, water, 630);
  const point = new THREE.Object3D();
  for (let n = 0; n < drops.count; n++) {
    const a = Math.random() * 2 * Math.PI;
    const r = 0.003 + Math.random() ** 4 * 0.016;
    point.position.set(
      0.749 * Math.sin(a),
      Math.random() * 2.46 - 1.24,
      0.749 * Math.cos(a),
    );
    point.rotation.y = a;
    point.scale.set(r, r * 1.16, r * 0.68);
    point.updateMatrix();
    drops.setMatrixAt(n, point.matrix);
  }
  return drops;
}
const cans = names.map((_, i) => {
  const can = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({
    map: label(i),
    metalness: 0.26,
    roughness: 0.255,
  });
  const body = new THREE.Mesh(shell, paint);
  body.rotation.y = -Math.PI / 2;
  const pull = new THREE.Mesh(tab, metal);
  pull.rotation.x = Math.PI / 2;
  pull.scale.y = 1.65;
  pull.position.set(0, 1.494, 0.12);
  can.add(
    body,
    new THREE.Mesh(base, metal),
    new THREE.Mesh(lid, metal),
    pull,
    condensation(),
  );
  scene.add(can);
  return can;
});
let active = 0,
  start = null,
  lastWheel = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function select(i) {
  active = (i + 3) % 3;
  document.querySelector("#flavour").textContent = names[active];
  document
    .querySelector(".experience")
    .style.setProperty("--glow", colors[active]);
  document
    .querySelectorAll("[data-slide]")
    .forEach((b, j) => b.setAttribute("aria-pressed", String(j === active)));
}
document
  .querySelectorAll("[data-slide]")
  .forEach((b) =>
    b.addEventListener("click", () => select(Number(b.dataset.slide))),
  );
document.querySelector("#prev").onclick = () => select(active - 1);
document.querySelector("#next").onclick = () => select(active + 1);
host.addEventListener("pointerdown", (e) => {
  start = e.clientX;
  host.setPointerCapture(e.pointerId);
});
host.addEventListener("pointerup", (e) => {
  if (start !== null && Math.abs(e.clientX - start) > 35)
    select(active + (e.clientX < start ? 1 : -1));
  start = null;
});
host.addEventListener("pointercancel", () => (start = null));
host.addEventListener(
  "wheel",
  (e) => {
    if (
      Math.abs(e.deltaY) + Math.abs(e.deltaX) > 20 &&
      performance.now() - lastWheel > 550
    ) {
      lastWheel = performance.now();
      select(active + (e.deltaY + e.deltaX > 0 ? 1 : -1));
    }
  },
  { passive: true },
);
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") select(active + 1);
  if (e.key === "ArrowLeft") select(active - 1);
});

function resize() {
  const w = host.clientWidth,
    h = host.clientHeight;
  if (!w || !h) return;
  renderer.setPixelRatio(
    Math.min(2.5, Math.max(1.35, devicePixelRatio), Math.sqrt(4e6 / (w * h))),
  );
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = Math.max(6.6, 4.55 / camera.aspect);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();
select(0);
let last;
function draw(t) {
  const blend =
    reduced || last === undefined ? 1 : 1 - Math.exp(-(t - last) / 105);
  last = t;
  const time = reduced ? 0 : t * 0.001;
  const compact = camera.aspect < 1.15;
  const span = Math.min(
    4.3,
    camera.aspect * camera.position.z * (compact ? 0.292 : 0.19),
  );
  cans.forEach((can, i) => {
    const side = ((i - active + 4) % 3) - 1;
    const scale = side ? (compact ? 0.7 : 0.84) : 1;
    can.position.x += (span * side - can.position.x) * blend;
    can.position.z += ((side ? -1.65 : 0) - can.position.z) * blend;
    can.position.y = reduced ? 0 : 0.045 * Math.sin(time * 1.42 + i);
    can.rotation.z += ((side ? -0.105 * side : 0.16) - can.rotation.z) * blend;
    can.rotation.x = -0.105;
    can.rotation.y = side ? -side * 0.29 : 0.115 * Math.sin(time * 0.7);
    can.scale.setScalar(can.scale.x + (scale - can.scale.x) * blend);
  });
  renderer.render(scene, camera);
}
draw(0);
if (reduced) {
  new ResizeObserver(() => draw(0)).observe(host);
  new MutationObserver(() => draw(0)).observe(
    document.querySelector("#flavour"),
    { childList: true },
  );
} else {
  renderer.setAnimationLoop(draw);
}
document.querySelector("#fallback").hidden = true;
