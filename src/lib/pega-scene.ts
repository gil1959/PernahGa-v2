import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type PegaSceneController = { setPaused: (paused: boolean) => void; dispose: () => void };

export function createPegaScene(host: HTMLElement): PegaSceneController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 2.3, 11.8);
  camera.lookAt(0, 0.1, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 3.2);
  sun.position.set(-3, 7, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -5;
  sun.shadow.camera.right = 5;
  sun.shadow.camera.top = 5;
  sun.shadow.camera.bottom = -5;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdceeff, 1.4);
  fill.position.set(5, 2, -3);
  scene.add(fill);

  const materials = {
    mint: new THREE.MeshStandardMaterial({ color: "#55db9c", roughness: 0.48 }),
    yellow: new THREE.MeshStandardMaterial({ color: "#ffd731", roughness: 0.5 }),
    lavender: new THREE.MeshStandardMaterial({ color: "#e9ccff", roughness: 0.55 }),
    white: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }),
    blue: new THREE.MeshStandardMaterial({ color: "#4da2ff", roughness: 0.5 }),
    black: new THREE.MeshStandardMaterial({ color: "#151b21", roughness: 0.65 }),
    outline: new THREE.MeshBasicMaterial({ color: "#000000", side: THREE.BackSide }),
  };
  const geometries = new Set<THREE.BufferGeometry>();
  function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0, outlined = false) {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    if (outlined) {
      const outline = new THREE.Mesh(geometry, materials.outline);
      outline.scale.setScalar(1.025);
      object.add(outline);
    }
    return object;
  }
  function box(w: number, h: number, d: number, radius = 0.15) {
    return new RoundedBoxGeometry(w, h, d, 3, radius);
  }
  function sphere(r: number) { return new THREE.SphereGeometry(r, 24, 16); }

  const world = new THREE.Group();
  scene.add(world);
  const robot = new THREE.Group();
  world.add(robot);
  robot.rotation.y = -0.2;
  mesh(box(2.2, 1.65, 1.25, 0.35), materials.mint, robot, 0, 0.75, 0, true);
  mesh(box(1.78, 1.12, 0.17, 0.27), materials.black, robot, 0, 0.76, 0.65, true);
  const eyes = new THREE.Group();
  robot.add(eyes);
  [-0.44, 0.44].forEach(x => {
    mesh(box(0.18, 0.32, 0.07, 0.085), materials.white, eyes, x, 0.87, 0.76);
  });
  const smile = mesh(new THREE.TorusGeometry(0.23, 0.035, 8, 24, Math.PI), materials.mint, robot, 0, 0.69, 0.77);
  smile.rotation.z = Math.PI;
  [-1.2, 1.2].forEach(x => {
    mesh(box(0.28, 0.58, 0.65, 0.13), materials.yellow, robot, x, 0.75, 0, true);
  });
  mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.36, 12), materials.black, robot, 0, 1.72, 0);
  mesh(sphere(0.17), materials.yellow, robot, 0, 1.96, 0, true);
  mesh(box(1.4, 1.05, 0.95, 0.28), materials.mint, robot, 0, -0.67, 0, true);
  mesh(box(0.65, 0.42, 0.07, 0.1), materials.white, robot, 0, -0.59, 0.5, true);
  mesh(sphere(0.065), materials.black, robot, -0.14, -0.59, 0.56);
  mesh(sphere(0.065), materials.black, robot, 0.14, -0.59, 0.56);
  [-0.43, 0.43].forEach(x => {
    mesh(box(0.5, 0.28, 0.7, 0.13), materials.yellow, robot, x, -1.32, 0.16, true);
  });
  const leftArm = mesh(box(0.3, 0.7, 0.4, 0.14), materials.mint, robot, -0.92, -0.55, 0, true);
  leftArm.rotation.z = -0.28;
  const rightArm = mesh(box(0.3, 0.7, 0.4, 0.14), materials.mint, robot, 0.96, -0.26, 0, true);
  rightArm.rotation.z = -0.85;

  const chat = new THREE.Group();
  chat.position.set(-1.95, 1.12, 0.1);
  chat.rotation.set(0.08, 0.3, -0.17);
  world.add(chat);
  mesh(box(1.12, 0.8, 0.25, 0.2), materials.yellow, chat, 0, 0, 0, true);
  const tail = mesh(box(0.25, 0.28, 0.2, 0.04), materials.yellow, chat, -0.25, -0.35, 0);
  tail.rotation.z = 0.4;
  [-0.27, 0, 0.27].forEach(x => mesh(sphere(0.065), materials.black, chat, x, 0.02, 0.15));

  const calendar = new THREE.Group();
  calendar.position.set(1.95, 0.55, 0);
  calendar.rotation.set(0.08, -0.35, 0.14);
  world.add(calendar);
  mesh(box(1.04, 1.15, 0.25, 0.16), materials.lavender, calendar, 0, 0, 0, true);
  mesh(box(0.8, 0.65, 0.08, 0.08), materials.white, calendar, 0, -0.12, 0.16);
  [-0.27, 0.27].forEach(x => mesh(box(0.09, 0.24, 0.12, 0.04), materials.black, calendar, x, 0.53, 0.08));
  for (let i = 0; i < 6; i++) {
    mesh(box(0.14, 0.14, 0.06, 0.03), i === 4 ? materials.mint : materials.lavender, calendar, (i % 3 - 1) * 0.23, i < 3 ? 0.03 : -0.24, 0.22);
  }

  const orbit = mesh(new THREE.TorusGeometry(2.45, 0.025, 8, 80), materials.black, scene, 0, -1.63, 0);
  orbit.rotation.x = Math.PI / 2;
  const platform = mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.24, 64), materials.lavender, scene, 0, -1.8, 0, true);
  platform.receiveShadow = true;
  const satellites = [
    mesh(sphere(0.14), materials.blue, world, -2.1, -0.8, 0.5, true),
    mesh(new THREE.OctahedronGeometry(0.23), materials.yellow, world, 1.9, 1.85, -0.3, true),
    mesh(sphere(0.1), materials.lavender, world, -1.5, 2.1, -0.3, true),
  ];

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new THREE.Vector2();
  let paused = false;
  let visible = false;
  let lost = false;
  let elapsed = 0;
  let previous = 0;

  function render() { if (!lost) renderer.render(scene, camera); }
  function animate(time: number) {
    const delta = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
    previous = time;
    elapsed += delta;
    robot.position.y = Math.sin(elapsed * 1.6) * 0.09;
    robot.rotation.y += (-0.2 + pointer.x * 0.35 - robot.rotation.y) * 0.06;
    robot.rotation.x += (pointer.y * 0.12 - robot.rotation.x) * 0.06;
    rightArm.rotation.z = -0.85 + Math.sin(elapsed * 2.4) * 0.12;
    eyes.scale.y = Math.sin(elapsed * 0.8) > 0.995 ? 0.12 : 1;
    chat.position.y = 1.12 + Math.sin(elapsed * 1.3 + 1) * 0.13;
    calendar.position.y = 0.55 + Math.sin(elapsed * 1.3 + 3) * 0.15;
    satellites[1].rotation.y = elapsed * 0.5;
    render();
  }
  function syncMotion() {
    previous = 0;
    renderer.setAnimationLoop(!paused && !motion.matches && visible && !document.hidden && !lost ? animate : null);
    render();
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the orbiting objects inside narrow mobile viewports.
    camera.position.z = camera.aspect < 1 ? 11.8 / camera.aspect : 11.8;
    camera.updateProjectionMatrix();
    render();
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || paused || motion.matches) return;
    const bounds = host.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
  }
  function leave() { pointer.set(0, 0); }
  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    syncMotion();
    host.classList.add("pega-context-lost");
  }
  function contextRestored() {
    lost = false;
    host.classList.remove("pega-context-lost");
    syncMotion();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); });
  visibilityObserver.observe(host);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  renderer.domElement.addEventListener("webglcontextrestored", contextRestored);
  motion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  resize();

  return {
    setPaused(value) { paused = value; syncMotion(); },
    dispose() {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", contextRestored);
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
      geometries.forEach(geometry => geometry.dispose());
      Object.values(materials).forEach(material => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      host.classList.remove("pega-context-lost");
    },
  };
}
