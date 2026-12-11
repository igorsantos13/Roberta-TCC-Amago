import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Fog, Group, HemisphereLight,
  IcosahedronGeometry, InstancedMesh, LinearFilter, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, RepeatWrapping, Scene, Shape, SRGBColorSpace, TextureLoader,
  WebGLRenderer,
} from "three";
import { stops } from "./stops.js";

const STATION_GAP = 26;
const ART_WIDTH = 12.4;
const CEILING = 10.4;

const PALETTE = {
  cream: 0xe7e1d1, rose: 0xbd607c, blue: 0x3b5e74, sage: 0x697466, ochre: 0xd8b580,
  air: 0xa9ada0, plaster: 0xcabda7, floor: 0xa99a85, earth: 0x414b41,
  graphite: 0x283c3d, paper: 0xe5d4b7, moss: 0x7e8960, ink: 0x233845,
};

// The baked canvas textures use sRGB stops independently of the lit mesh materials.
const TEXTURE_COLORS = {
  shadow: ["rgba(37,49,50,.702)", "rgba(37,49,50,.38)", "rgba(37,49,50,0)"],
  sky: ["rgb(91,120,132)", "rgb(172,183,168)", "rgb(225,202,162)", "rgb(140,153,139)"],
  sunlight: ["rgba(246,221,171,0)", "rgba(246,221,171,.686)", "rgba(239,201,136,.459)", "rgba(233,189,118,0)"],
};

const BAYS = [
  { x: 2.6, trim: "blue", wall: "sage" },
  { x: 3.7, trim: "rose", wall: "plaster" },
  { x: 2.0, trim: "ochre", wall: "sage" },
  { x: 4.5, trim: "sage", wall: "graphite" },
  { x: 2.8, trim: "blue", wall: "plaster" },
  { x: 4.0, trim: "rose", wall: "earth" },
  { x: 2.6, trim: "ochre", wall: "sage" },
];

function makeNoiseTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  const image = context.createImageData(256, 256);
  let seed = 71;

  for (let offset = 0; offset < image.data.length; offset += 4) {
    seed = (Math.imul(1_664_525, seed) + 1_013_904_223) >>> 0;
    const grain = 226 + (seed >>> 26) * .30;
    image.data.set([grain, grain, grain, 255], offset);
  }

  context.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

function makeShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 32);
  gradient.addColorStop(0, TEXTURE_COLORS.shadow[0]);
  gradient.addColorStop(.45, TEXTURE_COLORS.shadow[1]);
  gradient.addColorStop(1, TEXTURE_COLORS.shadow[2]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function makeSkyTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const sky = context.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, TEXTURE_COLORS.sky[0]);
  sky.addColorStop(.50, TEXTURE_COLORS.sky[1]);
  sky.addColorStop(.81, TEXTURE_COLORS.sky[2]);
  sky.addColorStop(1, TEXTURE_COLORS.sky[3]);
  context.fillStyle = sky;
  context.fillRect(0, 0, 2, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function makeFloorLightTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const context = canvas.getContext("2d");
  const light = context.createLinearGradient(0, 0, 256, 0);
  light.addColorStop(0, TEXTURE_COLORS.sunlight[0]);
  light.addColorStop(.22, TEXTURE_COLORS.sunlight[1]);
  light.addColorStop(.68, TEXTURE_COLORS.sunlight[2]);
  light.addColorStop(1, TEXTURE_COLORS.sunlight[3]);

  context.fillStyle = light;
  context.filter = "blur(5px)";
  for (const [start, depth] of [[0, 32], [56, 26], [104, 31], [161, 72]]) {
    context.beginPath();
    context.moveTo(15, start + 123);
    context.lineTo(247, start + 6);
    context.lineTo(247, start + 6 + depth);
    context.lineTo(15, start + 123 + depth);
    context.fill();
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function makeArch(width, spring, rise, thickness, depth) {
  const outer = width / 2;
  const inner = outer - thickness;
  const shape = new Shape();
  shape.moveTo(-outer, 0);
  shape.lineTo(-outer, spring);
  shape.absellipse(0, spring, outer, rise, Math.PI, 0, true);
  shape.lineTo(outer, 0);
  shape.lineTo(inner, 0);
  shape.lineTo(inner, spring);
  shape.absellipse(0, spring, inner, rise - thickness, 0, Math.PI, false);
  shape.lineTo(-inner, 0);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 28 });
}

function createGalleryScene(textures) {
  const scene = new Scene();
  scene.background = makeSkyTexture();
  scene.fog = new Fog(PALETTE.air, 27, 98);
  scene.add(new HemisphereLight(0xfff6e4, 0x718180, 1.6));
  const sun = new DirectionalLight(0xffdfb7, 2.25);
  sun.position.set(-12, 18, 11);
  scene.add(sun);
  const fill = new DirectionalLight(0xd5e5e5, .7);
  fill.position.set(9, 6, -25);
  scene.add(fill);

  const grain = makeNoiseTexture();
  const floorGrain = grain.clone();
  floorGrain.repeat.set(8, 39);
  const shadow = makeShadowTexture();
  const materials = Object.fromEntries(
    Object.entries(PALETTE).map(([name, color]) => [name, new MeshStandardMaterial({
      color, roughness: name === "blue" ? .62 : .87, map: grain,
    })]),
  );
  materials.floor.map = floorGrain;
  const sunlight = new MeshBasicMaterial({
    map: makeFloorLightTexture(), transparent: true, depthWrite: false, opacity: .78,
    polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false,
  });
  materials.light = new MeshBasicMaterial({ color: PALETTE.paper, toneMapped: false });
  materials.shade = new MeshBasicMaterial({map: shadow, transparent: true, depthWrite: false, opacity: .80});
  materials.shadow = new MeshBasicMaterial({
    map: shadow, transparent: true, depthWrite: false, opacity: .72,
    polygonOffset: true, polygonOffsetFactor: -1,
  });

  const deck = new Mesh(new PlaneGeometry(49, 227), materials.floor);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, -.04, -79);
  scene.add(deck);

  const boxGeometry = new BoxGeometry();
  const foliageGeometry = new IcosahedronGeometry(1, 1);
  const trunkGeometry = new CylinderGeometry(.12, .21, 1, 7);
  const batches = new Map();
  const screens = [];
  const queue = (geometry, material, x, y, z, w, h, d, ry = 0, rz = 0) => {
    const key = geometry.uuid + material.uuid;
    if (!batches.has(key)) batches.set(key, { geometry, material, placements: [] });
    batches.get(key).placements.push({ x, y, z, w, h, d, ry, rz });
  };
  const box = (material, x, y, z, w, h, d) => queue(boxGeometry, materials[material], x, y, z, w, h, d);
  const addShadow = (x, z, w, h) => {
    const contact = new Mesh(new PlaneGeometry(w, h), materials.shadow);
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(x, -.025, z);
    scene.add(contact);
  };
  const addTree = (x, z, size, direction) => {
    const height = 4.8 * size;
    queue(trunkGeometry, materials.earth, x, height * .44, z, size, height * .94, size, 0, direction * .09);
    for (let i = 0; i < 15; i++) {
      const angle = i * 2.39996 + z;
      const radius = (i % 3 + 1) * .51 * size;
      const y = height * (.73 + ((i * 5) % 7) * .061);
      const crown = .73 + (i % 3) * .19;
      queue(foliageGeometry, materials[i % 3 ? "moss" : "sage"],
        x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius,
        crown * size, crown * .84 * size, crown * size, angle);
    }
  };

  function modelRoom(index, bay, z) {
    const x = bay.x;
    const forward = z - 5.25;
    // A small modeled interior behind each print continues the material and sensory theme.
    box(bay.wall, 9.9, 3, forward, .22, 6, 9.2);
    box("paper", 6.25, -.013, forward, 8.2, .055, 9.4);
    box("blue", 9.68, 1.08, forward, .23, .14, 8.8);
    box("ochre", 9.73, 4.78, forward, .12, .14, 8.8);

    if (index === 0 || index === 1) {
      box("ochre", 7, .56, z - 4.8, 3.7, 1.12, 1.35);
      box("paper", 7, 1.15, z - 4.8, 3.9, .14, 1.46);
      box("ink", 7.3, 1.46, z - 4.85, .76, .49, .085);
      box("blue", 4.85, 4.55, z - 5.5, 3.2, .54, .11);
      box("paper", 4.3, 4.55, z - 5.427, .61, .055, .03);
      box("paper", 4.85, 4.55, z - 5.427, .175, .19, .03);
      box("rose", 5.55, 4.55, z - 5.427, .2, .19, .03);
    } else if (index === 2 || index === 3) {
      for (const shelfZ of [z - 3.1, z - 6.0, z - 8.2]) {
        box("ochre", 8.65, 1.25, shelfZ, 2.3, 2.50, .42);
        for (const level of [.57, 1.22, 1.87]) {
          box("ink", 8.65, level + .36, shelfZ + .25, 2.12, .64, .08);
          for (let book = 0; book < 8; book++) {
            const paper = ["sage", "rose", "blue", "cream", "ochre"][book % 5];
            box(paper, 7.72 + book * .24, level + .25, shelfZ + .33,
              .15 + book % 3 * .025, .43 + book % 4 * .05, .16);
          }
        }
      }
      if (index === 3) {
        for (const offset of [1, 2.7, 4.4, 6.1, 7.8]) {
          box("sage", x + 1.22, 5.4, z - offset, 7.5, .63, .16);
        }
      }
    } else {
      for (const offset of [2.4, 6.4]) {
        const benchZ = z - offset;
        box(index === 5 ? "blue" : "ochre", 6.6, .60, benchZ, 3.35, .19, .91);
        box(index === 5 ? "blue" : "sage", 6.6, 1.09, benchZ - .38, 3.35, .77, .16);
        for (const leg of [5.18, 8.02]) box("ink", leg, .32, benchZ, .15, .64, .64);
      }
      if (index >= 5) addTree(7.8, z - 8.7, .62, -1);
    }
  }

  function modelBay(index, bay) {
    const z = -index * STATION_GAP;
    const width = ART_WIDTH;
    const height = width * stops[index].height / stops[index].width;
    const bottom = .44;
    const y = bottom + height / 2;
    const x = bay.x;
    const panel = new Group();
    panel.position.set(x, 0, z);
    // Sort compound prints back-to-front while allowing a soft threshold fade.
    panel.renderOrder = BAYS.length - index;
    scene.add(panel);

    // A thick plaster surround carries a shallow relief print, with a clear route to its left.
    const outer = new Mesh(makeArch(width + 1.65, height + .2, 1.45, .62, 1), materials[bay.wall]);
    outer.position.z = -.8;
    panel.add(outer);
    const bead = new Mesh(makeArch(width + .92, height + .18, 1.17, .16, .22), materials[bay.trim]);
    bead.position.z = .24;
    panel.add(bead);
    const backing = new Mesh(new PlaneGeometry(width + .14, height + .14), new MeshBasicMaterial({
      color: PALETTE.paper, transparent: true, depthWrite: false, toneMapped: false,
    }));
    backing.position.set(0, y, -.18);
    backing.renderOrder = 1;
    panel.add(backing);
    for (const side of [-1, 1]) {
      box("graphite", x + side * (width / 2 + .34), .18, z - .33, .82, .36, 1.46);
    }
    addShadow(x, z - .42, width + 4.4, 6);

    const art = new Mesh(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({
        map: textures[index], alphaTest: .025, transparent: true, depthWrite: false, toneMapped: false,
      }),
    );
    art.position.set(0, y, -.16);
    art.renderOrder = 2;
    panel.add(art);
    screens.push({ z, art, backing });
    modelRoom(index, bay, z);

    const rays = new Mesh(new PlaneGeometry(31, 27.6), sunlight);
    rays.rotation.x = -Math.PI / 2;
    rays.position.set(0, -.022, z + 1.6);
    scene.add(rays);

    // The frames are readable as architecture from an angle, even between stations.
    for (const side of [-1, 1]) {
      const jamb = x + side * (width / 2 + .37);
      box(bay.trim, jamb, 2.05, z + .54, .10, 4.10, .10);
      box("ochre", jamb, .36, z + .16, .35, .12, .28);
    }

    const walkwayX = .1 + (index % 2) * .19;
    const seamZ = z - 6.1;
    for (const side of [-1, 1]) {
      box("blue", walkwayX + side * 2.2, -.009, seamZ, .058, .034, 24);
      box("ochre", walkwayX + side * 2.32, -.008, seamZ, .024, .034, 24);
    }
    for (let line = -1; line < 2; line++) {
      box("plaster", walkwayX, -.012, z + line * 4.4, 4.4, .025, .036);
    }

    for (const offset of [-9, 4.5, 16]) {
      for (const side of [-1, 1]) {
        const postX = side * (side === 1 ? 12.5 : 14.25);
        const postZ = z + offset;
        box(index % 2 ? "plaster" : "ink", postX, 4.9, postZ, .70, 9.8, .84);
        box(index === 0 ? "blue" : "cream", postX - side * .38, 4.78, postZ, .14, 9.25, .66);
        box("sage", postX, .33, postZ, .89, .66, 1);
        addShadow(postX, postZ, 4, 4.8);
      }
    }

    for (const side of [-1, 1]) {
      const wallX = side * (side === 1 ? 12.5 : 14.25);
      box("plaster", wallX, CEILING - .45, z + 1.8, 1.25, 1.36, STATION_GAP);
      box("ochre", wallX - side * .67, CEILING - 1.06, z + 1.8, .12, .15, STATION_GAP);
      box(side === 1 ? bay.wall : "earth", wallX + side * .25, .72, z + 1.8, .42, 1.46, STATION_GAP);
    }

    // Slatted canopy leaves long openings to a garden on both sides.
    for (const offset of [-10.4, -8.8, -7.2, 3.6, 5.2, 6.8, 12, 13.6, 15.2]) {
      box("plaster", -.75, CEILING - .18, z + offset, 27, .47, .30);
    }
    for (const offset of [4.5, 15.7]) {
      box("graphite", -.75, CEILING - .8, z + offset, 26.75, .18, .17);
      box("light", -.75, CEILING - .90, z + offset, 25.25, .04, .095);
    }

    if (index === 0 || index === 3) {
      box("ink", -.75, CEILING + .20, z + 12.4, 27, .38, 7.2);
      for (const offset of [11.7, 13.2, 14.7]) {
        box("ochre", -.75, CEILING - .20, z + offset, 25, .05, .06);
      }
    }

    for (const side of [-1, 1]) {
      const garden = side * 17.6;
      box("sage", garden, .21, z + 1.8, 4.75, .42, STATION_GAP - .4);
      addTree(garden + side * .5, z + 10.5, .92, side);
      addTree(garden - side * .2, z - 5.6, .82, -side);
      addTree(garden + side * 2.4, z + 2.9, 1.12, -side);
      addTree(garden + side * 4.1, z + 8.7, .75, side);
      addShadow(garden, z + 3.3, 5.7, 20);
      for (let i = 0; i < 4; i++) {
        const shelf = z - 8 + i * 5.25;
        queue(foliageGeometry, materials[i % 2 ? "moss" : "earth"],
          garden - side * 1.65, .53, shelf, .94, .5, 1.38, i);
      }
    }
  }

  BAYS.forEach((bay, index) => modelBay(index, bay));

  const baseZ = 0;
  const entranceShade = new Mesh(new PlaneGeometry(43, 28), materials.shade);
  entranceShade.rotation.x = -Math.PI / 2;
  entranceShade.position.set(-7.6, -.024, 19.8);
  scene.add(entranceShade);
  // A closer, oversized half-bay reads as an entry vestibule before the first station.
  const vestibule = new Mesh(makeArch(26, 8, 2.2, .95, 1.3), materials.ink);
  vestibule.position.set(-.65, 0, baseZ + 20.8);
  scene.add(vestibule);
  // Deep blue cladding and narrow brass seams give the arrival a distinct visual register.
  box("ink", -8.1, 4.6, 16.0, 1.18, 9.2, 11.8);
  box("blue", -7.49, 3.81, 16.0, .32, 7.6, 11.65);
  box("graphite", -7.48, .29, 16.0, .38, .58, 11.65);
  for (const z of [10.46, 12.8, 15.1, 17.4, 19.7, 21.57]) {
    box("ochre", -7.31, 4.32, z, .046, 7.49, .05);
  }
  box("light", -7.43, 7.63, 16, .18, .07, 11.53);
  box("rose", 11.42, 3.4, baseZ + 21.36, .11, 6.8, .1);
  box("sage", -12.83, 3.4, baseZ + 21.36, .11, 6.8, .1);
  box("ochre", 0, -.005, baseZ + 23.3, 25.5, .044, .11);
  box("blue", -6.55, -.002, baseZ + 18, 4.35, .042, .10);
  box("earth", 18.3, .22, baseZ + 23, 4.4, .45, 15);
  box("earth", -18.3, .22, baseZ + 23, 4.4, .45, 15);
  addTree(17.4, baseZ + 24.3, 1.16, 1);
  addTree(-16.7, baseZ + 26, 1.04, -1);

  const endZ = -(BAYS.length - 1) * STATION_GAP;
  box("sage", -.5, 3.7, endZ - 12.3, 26.5, 7.4, .75);
  box("plaster", -.5, 7.46, endZ - 12.3, 25.8, .16, 1.22);
  box("earth", -7.3, .29, endZ - 4.65, 7.8, .58, 6.4);
  addTree(-8.1, endZ - 5.8, 1.16, 1);
  addTree(-10.4, endZ - 8.1, .76, -1);
  addTree(-4.9, endZ - 8.2, .92, 1);

  const transform = new Object3D();
  for (const { geometry, material, placements } of batches.values()) {
    const mesh = new InstancedMesh(geometry, material, placements.length);
    placements.forEach(({ x, y, z, w, h, d, ry, rz }, index) => {
      transform.position.set(x, y, z);
      transform.rotation.set(0, ry, rz);
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  }

  return { scene, screens };
}

function planCamera(camera, width, height, position) {
  const aspect = width / height;
  const portrait = aspect < 1.08;
  const progress = MathUtils.clamp(position, -.5, BAYS.length - 1);
  const index = Math.min(Math.floor(Math.max(0, progress)), BAYS.length - 2);
  const phase = Math.max(0, progress - index);
  const near = BAYS[index];
  const far = BAYS[index + 1];
  const z = -index * STATION_GAP;

  // The lens adapts to keep the framed landscape art legible in narrow portrait viewports.
  camera.fov = portrait ? 58 + MathUtils.smoothstep(.68 - aspect, 0, .24) * 15 : 48;
  const desiredWidth = portrait ? .83 : .57;
  const distance = Math.max(12.7, ART_WIDTH / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * aspect * desiredWidth));
  const stopDistance = Math.min(distance, 24);
  const crossing = stopDistance / STATION_GAP;
  const passing = MathUtils.smoothstep(phase, .18, crossing) * (1 - MathUtils.smoothstep(phase, crossing, 1));
  const stopX = MathUtils.lerp(near.x - 3.65, far.x - 3.65, MathUtils.smoothstep(phase, 0, 1));
  const cameraX = MathUtils.lerp(stopX, near.x - .35, passing);
  const cameraZ = stopDistance - (progress < 0 ? progress * 15 : progress * STATION_GAP);
  const blend = MathUtils.smoothstep(phase, .10, .93);
  const targetX = MathUtils.lerp(near.x, far.x, blend);
  const targetY = MathUtils.lerp(stops[index].height / stops[index].width, stops[index + 1].height / stops[index + 1].width, blend) * ART_WIDTH * .44 + .30;
  let targetZ = z - blend * STATION_GAP;
  if (progress < 0) targetZ = 0;
  camera.position.set(cameraX, 2.28, cameraZ);
  camera.lookAt(targetX, targetY, Math.min(targetZ, cameraZ - 7.8));

  // Shift the projection rather than turning the visitor away from the picture.
  const shift = portrait ? -.018 : -.156;
  // Lift the art above the caption that occupies the lower third on phones.
  const verticalShift = portrait ? .127 : .024;
  camera.setViewOffset(width, height, width * shift, height * verticalShift, width, height);
}

export async function createGalleryWorld(container, { onContextLost } = {}) {
  const renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement;
  canvas.dataset.galleryCanvas = "";
  canvas.setAttribute("aria-hidden", "true");
  const loader = new TextureLoader();
  const results = await Promise.allSettled(stops.map(stop => loader.loadAsync("/ambientes/" + stop.image + ".webp")));
  const textures = results.filter(result => result.status === "fulfilled").map(result => result.value);
  if (textures.length !== stops.length) {
    textures.forEach(texture => texture.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("Falha ao carregar as imagens do percurso.");
  }
  textures.forEach(texture => {
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = LinearFilter;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  });

  const { scene, screens } = createGalleryScene(textures);
  const camera = new PerspectiveCamera(48, 1, .08, 145);
  let width = 1;
  let height = 1;
  let position = -.5;
  let disposed = false;
  let contextLost = false;

  const loseContext = () => {
    contextLost = true;
    onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", loseContext);
  container.append(canvas);

  function draw(nextPosition) {
    position = nextPosition;
    if (disposed || contextLost) return;
    planCamera(camera, width, height, position);
    for (const { z, art, backing } of screens) {
      const distance = camera.position.z - z;
      // Once the print fills the view, it recedes at the threshold and the modeled bay continues beyond it.
      const opacity = MathUtils.smoothstep(distance, 1.0, 5.55);
      art.visible = backing.visible = opacity > .02;
      art.material.opacity = backing.material.opacity = opacity;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    if (disposed) return;
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    const limit = width < 800 ? 1.45 : 1.75;
    // This world redraws only on scroll/resize, with a bounded pixel count on projection screens.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, limit, Math.sqrt(3_200_000 / (width * height))));
    renderer.setSize(width, height, false);
    draw(position);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("webglcontextlost", loseContext);
    const buffers = new Set();
    const materials = new Set();
    const maps = new Set([...textures, scene.background]);

    scene.traverse(object => {
      if (object.isInstancedMesh) object.dispose();
      if (object.geometry) buffers.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    materials.forEach(material => {
      if (material.map) maps.add(material.map);
      material.dispose();
    });
    maps.forEach(texture => texture.dispose());
    buffers.forEach(geometry => geometry.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  resize();
  window.addEventListener("resize", resize);
  return { draw, resize, dispose };
}
