import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createBird, LOGO_POSE, type Bird } from "@/lib/bird";
import { ribbon } from "@/lib/study-ribbon";
import { RING_AT } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);
const { lerp, smoothstep } = THREE.MathUtils;

export function mount(stage: HTMLDivElement) {
  const root = stage.parentElement!;
  const opening = root.querySelector<HTMLElement>(".opening")!;
  const work = root.querySelector<HTMLElement>("#showcase")!;
  const slot = root.querySelector<HTMLElement>(".sculpture")!;
  const devices = root.querySelector<HTMLElement>(".devices")!;
  const skip = stage.querySelector("button")!;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const loading = document.documentElement.classList;
  if (!gl) { loading.remove("study-loading"); return; }
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, .03);
  scene.environment = environment.texture;
  room.dispose();
  generator.dispose();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 5000);
  camera.position.z = 2400;
  const small = matchMedia("(pointer: coarse)").matches;
  const { mesh, shape } = ribbon(small ? 96 : 176);
  scene.add(mesh);
  const strand = new THREE.Mesh(mesh.geometry, new THREE.MeshStandardMaterial({
    color: "#8895a2", metalness: .96, roughness: .28, side: THREE.DoubleSide,
  }));
  strand.visible = false;
  strand.frustumCulled = false;
  scene.add(strand);
  const light = new THREE.DirectionalLight(0xfff3df, 2.5);
  light.position.set(-2, 4, 3);
  scene.add(light);

  const birdCanvas = document.createElement("canvas");
  const picture = new Image();
  let bird: Bird | null = null;
  const ring = new Image();
  ring.src = "/intro/ring.webp";
  ring.alt = "";
  ring.style.cssText = "position:absolute;object-fit:contain;opacity:0";
  stage.append(canvas);
  let active = true;
  let progress = 0;
  let pointer = 0;
  let yaw = 0;
  let dpr = Math.min(devicePixelRatio, small ? 1.25 : 1.6);
  let slow = 0;
  let hero: DOMRect, target: DOMRect, offset = 0;
  const measure = () => {
    offset = scrollY;
    hero = slot.getBoundingClientRect();
    target = devices.getBoundingClientRect();
    camera.left = -innerWidth / 2;
    camera.right = innerWidth / 2;
    camera.top = innerHeight / 2;
    camera.bottom = -innerHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(innerWidth, innerHeight, false);
    bird?.size();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  measure();
  const trigger = ScrollTrigger.create({
    trigger: opening, start: "top top", endTrigger: work, end: "center center",
    onUpdate: self => { progress = self.progress; },
  });
  progress = trigger.progress;
  const revealDevices = gsap.from(devices.children, {
    yPercent: 26, autoAlpha: 0, stagger: .16, ease: "power2.out",
    scrollTrigger: { trigger: devices, start: "top 98%", end: "center 77%", scrub: true },
  });
  const point = (e: PointerEvent) => { if (e.pointerType === "mouse") pointer = e.clientX / innerWidth - .5; };
  window.addEventListener("pointermove", point);
  window.addEventListener("resize", measure);

  let intro = false;
  let start = 0;
  const finish = () => {
    loading.remove("study-loading");
    intro = false;
    gsap.killTweensOf(stage);
    stage.style.removeProperty("background-color");
    strand.visible = false;
    delete stage.dataset.intro;
    opening.inert = work.inert = false;
    bird?.destroy();
    bird = null;
    birdCanvas.remove();
    ring.remove();
    mesh.geometry.setDrawRange(0, Infinity);
    canvas.style.opacity = "1";
    gsap.killTweensOf([opening, work]);
    gsap.set([opening, work], { clearProps: "opacity" });
  };
  const interrupt = (e: Event) => {
    if ((intro || loading.contains("study-loading")) && (!(e instanceof KeyboardEvent) || e.key === "Escape")) finish();
  };
  skip.addEventListener("click", finish);
  for (const event of ["keydown", "wheel", "touchmove", "scroll"]) window.addEventListener(event, interrupt, { passive: true });

  function draw(time: number, delta: number) {
    if (!active || document.hidden) return;
    if (delta > 24 && delta < 150) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow >= 18 && dpr > .8) {
      dpr = Math.max(.8, dpr * .8);
      renderer.setPixelRatio(dpr);
      slow = 0;
    }
    const t = intro ? (performance.now() - start) / 1000 : 6;
    const unfold = smoothstep(t, 3.15, 5.35);
    const p = smoothstep(progress, 0, 1);
    const logo = Math.min(innerWidth * .68, innerHeight * .5, 440);
    const x = lerp(hero.x + hero.width / 2, target.x + target.width / 2, p);
    const y = lerp(hero.y + hero.height / 2, target.y + target.height / 2, p) + offset - scrollY;
    const stacked = hero.width > innerWidth * .7;
    const radius = lerp(Math.min(hero.width * .37, hero.height * .36), target.width * .33, p);
    if (!intro && stacked) {
      canvas.style.opacity = String(1 - smoothstep(p, .02, .16) + smoothstep(p, .88, 1));
      if (canvas.style.opacity === "0") return;
    } else if (!intro && canvas.style.opacity !== "1") canvas.style.opacity = "1";
    const ringX = (RING_AT.x - 255) * logo / 440;
    const ringY = (215 - RING_AT.y) * logo / 440;
    yaw += (pointer * .24 - yaw) * .06;
    mesh.position.set(lerp(ringX, x - innerWidth / 2 + (stacked ? 0 : p * target.width * .04), unfold), lerp(ringY, innerHeight / 2 - y, unfold), 0);
    mesh.scale.setScalar(lerp(logo * (.32 + .5 * (1 - smoothstep(t, 0, 2))), radius, unfold));
    mesh.rotation.set(.38 + .12 * Math.sin(time * .47) - p * .38,
      -.42 + yaw + .12 * Math.cos(time * .52) + p * .45, .45 - p * .25 + (1 - unfold) * (3 - t) * 1.35);
    shape(.92 + time * .18 + p * 1.8, p);
    if (intro && bird) {
      strand.visible = t < 2.6;
      strand.position.copy(mesh.position);
      strand.scale.copy(mesh.scale).multiplyScalar(.84);
      strand.rotation.set(-.65, .48, 2.6 - mesh.rotation.z);
      const assemble = smoothstep(t, .55, 2.55);
      const reveal = smoothstep(t, 1.85, 2.6) * (1 - smoothstep(t, 3.2, 4.05));
      ring.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:${logo}px;width:auto;opacity:${reveal}`;
      mesh.geometry.setDrawRange(0, Math.ceil(mesh.geometry.index!.count / 3 * smoothstep(t, 0, 1.65)) * 3);
      canvas.style.opacity = String(1 - reveal);
      bird.draw({ ...LOGO_POSE, size: logo, x: innerWidth / 2 - (1 - assemble) * logo * .38,
        y: innerHeight / 2 - logo * 5 / 440, wing: 64 * (1 - assemble) + 58 * unfold,
        yaw: -32 * (1 - assemble) + 42 * unfold, tail: 15 * (1 - assemble),
        lit: 1 - assemble, alpha: smoothstep(t, .65, 1.65) * (1 - smoothstep(t, 3.4, 4.35)) });
      if (t >= 5.35) finish();
    }
    renderer.render(scene, camera);
  }
  draw(gsap.ticker.time, 0);
  stage.dataset.ready = "";
  gsap.ticker.add(draw);
  try {
    if (loading.contains("study-loading")) {
      picture.src = "/intro/bird.webp";
      Promise.all([picture.decode(), ring.decode()]).then(() => {
        if (!active || !loading.contains("study-loading")) return;
        loading.remove("study-loading");
        if (scrollY || document.activeElement !== document.body) return;
        bird = createBird(birdCanvas, picture);
        if (!bird) return;
        sessionStorage.setItem("falcro-study", "seen");
        intro = true;
        start = performance.now();
        stage.dataset.intro = "";
        stage.append(ring, birdCanvas);
        opening.inert = work.inert = true;
        skip.focus({ preventScroll: true });
        gsap.fromTo([opening, work], { opacity: 0 }, { opacity: 1, duration: .95, delay: 4.4 });
        gsap.to(stage, { backgroundColor: "transparent", duration: .95, delay: 4.4 });
      }).catch(finish);
    }
  } catch { /* Storage may be disabled. Leave the hero visible. */ }

  function dispose() {
    if (!active) return;
    active = false;
    finish();
    delete stage.dataset.ready;
    observer.disconnect();
    revealDevices.scrollTrigger?.kill();
    revealDevices.revert();
    trigger.kill();
    gsap.ticker.remove(draw);
    window.removeEventListener("resize", measure);
    window.removeEventListener("pointermove", point);
    skip.removeEventListener("click", finish);
    for (const event of ["keydown", "wheel", "touchmove", "scroll"]) window.removeEventListener(event, interrupt);
    canvas.removeEventListener("webglcontextlost", dispose);
    canvas.remove();
    mesh.geometry.dispose();
    mesh.material.dispose();
    strand.material.dispose();
    environment.dispose();
    renderer.dispose();
  }
  canvas.addEventListener("webglcontextlost", dispose);
  return dispose;
}
