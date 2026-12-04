import * as THREE from 'three';

const COLORS = {
  tomato: 0xc8102e,
  basil: 0x009246,
  mozzarella: 0xf5f1e8,
  ink: 0x2b2118,
  wood: 0xb07c42,
  woodDark: 0x8a5a2f,
  steel: 0xb9bec4,
  gold: 0xf2b705,
};

function canvasTexture(draw, w = 512, h = 512, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function checkerTexture(a, b, cells = 8) {
  return canvasTexture((ctx, w, h) => {
    const s = w / cells;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? a : b;
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  });
}

function tileTexture(bg, grout, cells = 10) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, w, h);
    const s = w / cells;
    const pad = s * 0.07;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        ctx.fillStyle = bg;
        ctx.fillRect(x * s + pad, y * s + pad, s - pad * 2, s - pad * 2);
      }
    }
  });
}

function tricoloreVTexture() {
  return canvasTexture((ctx, w, h) => {
    const band = w / 6;
    const cols = ['#009246', '#ffffff', '#c8102e'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.fillRect(i * band, 0, band + 1, h);
    }
  }, 384, 64);
}

function tricoloreHTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#009246';
    ctx.fillRect(0, 0, w, h / 3 + 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h / 3, w, h / 3 + 1);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, (2 * h) / 3, w, h / 3 + 1);
  }, 64, 48, 14, 1);
}

function valanceTexture() {
  return canvasTexture((ctx, w, h) => {
    const band = w / 12;
    const cols = ['#009246', '#ffffff', '#c8102e'];
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.fillRect(i * band, 0, band + 1, h * 0.72);
    }
    ctx.globalCompositeOperation = 'destination-out';
    const scallop = w / 6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(i * scallop + scallop / 2, h * 0.72, scallop / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 768, 96);
}

function menuTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#173a2a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5f1e8';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    const bandH = 26;
    const cols = ['#009246', '#ffffff', '#c8102e'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect(24, 24 + i * bandH, w - 48, bandH);
    }
    ctx.fillStyle = '#f5f1e8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('Peppernut Pizza', w / 2, 175);
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillStyle = '#f2b705';
    ctx.fillText('— La Pizzeria Festiva —', w / 2, 222);
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#f5f1e8';
    ctx.textAlign = 'left';
    const items = [
      ['Classic', '3,50'],
      ['Extra Cheese', '4,00'],
      ['Extra Peppernut', '4,00'],
    ];
    items.forEach(([name, price], i) => {
      const y = 300 + i * 58;
      ctx.fillText(name, 70, y);
      ctx.textAlign = 'right';
      ctx.fillText(price + '  \u20AC', w - 70, y);
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(245,241,232,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(70, y + 16);
      ctx.lineTo(w - 70, y + 16);
      ctx.stroke();
    });
    ctx.fillStyle = '#c8102e';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HO HO HO · HOP HOP HOP', w / 2, h - 46);
  }, 640, 420);
}

function woodTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#b07c42';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(90,55,20,0.16)' : 'rgba(255,220,170,0.14)';
      ctx.lineWidth = 2 + (i % 3);
      const y = (i / 40) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) {
        ctx.lineTo(x, y + Math.sin((x + i * 40) * 0.02) * 5);
      }
      ctx.stroke();
    }
  }, 512, 512, 3, 1);
}

function matTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5f1e8';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#f5f1e8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('BENVENUTI', w / 2, h / 2 + 14);
  }, 512, 256);
}

function mat(geo, color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.85,
    metalness: opts.metalness ?? 0.05,
    ...opts.extra,
  });
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  return mesh;
}

function box(w, h, d, color, opts) {
  return mat(new THREE.BoxGeometry(w, h, d), color, opts);
}

function cyl(rt, rb, h, seg, color, opts) {
  return mat(new THREE.CylinderGeometry(rt, rb, h, seg), color, opts);
}

function registerInteract(group, type, id) {
  group.userData.interact = { type, id };
  return group;
}

export function buildKitchen(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const interactables = [];
  const animated = { ovenGlass: null, ovenLightTarget: 0 };

  // ---------- floor ----------
  const kitchenFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 2.9),
    new THREE.MeshStandardMaterial({ map: tileTexture('#b6d7c5', '#f2f2ee', 12), roughness: 0.9 })
  );
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0, -1.05);
  kitchenFloor.receiveShadow = true;
  root.add(kitchenFloor);

  const diningFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 6.6),
    new THREE.MeshStandardMaterial({ map: checkerTexture('#c8102e', '#f7f3ea', 10), roughness: 0.9 })
  );
  diningFloor.rotation.x = -Math.PI / 2;
  diningFloor.position.set(0, 0, 3.7);
  diningFloor.receiveShadow = true;
  root.add(diningFloor);

  // ---------- walls ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.mozzarella, roughness: 0.95 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18.4, 3.8, 0.25), wallMat);
  backWall.position.set(0, 1.9, -2.62);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 9.7), wallMat);
  leftWall.position.set(-9.1, 1.9, 2.25);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 9.7), wallMat);
  rightWall.position.set(9.1, 1.9, 2.25);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  const baseGeo = new THREE.BoxGeometry(18.4, 0.26, 0.08);
  const baseMat = new THREE.MeshStandardMaterial({ map: tricoloreHTexture(), roughness: 0.85 });
  const baseBack = new THREE.Mesh(baseGeo, baseMat);
  baseBack.position.set(0, 0.13, -2.46);
  root.add(baseBack);

  const baseSideGeo = new THREE.BoxGeometry(0.08, 0.26, 9.7);
  const baseLeft = new THREE.Mesh(baseSideGeo, baseMat.clone());
  baseLeft.position.set(-8.94, 0.13, 2.25);
  root.add(baseLeft);
  const baseRight = new THREE.Mesh(baseSideGeo, baseMat.clone());
  baseRight.position.set(8.94, 0.13, 2.25);
  root.add(baseRight);

  // ---------- doorway ----------
  const doorGroup = new THREE.Group();
  const opening = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 1 })
  );
  opening.rotation.y = Math.PI / 2;
  opening.position.set(-8.97, 1.1, 5.0);
  doorGroup.add(opening);
  const frameMat = new THREE.MeshStandardMaterial({ color: COLORS.ink, roughness: 0.8 });
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.14), frameMat);
  f1.position.set(-8.94, 1.15, 4.2);
  doorGroup.add(f1);
  const f2 = f1.clone();
  f2.position.z = 5.8;
  doorGroup.add(f2);
  const f3 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.74), frameMat);
  f3.position.set(-8.94, 2.3, 5.0);
  doorGroup.add(f3);
  const matMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.8),
    new THREE.MeshStandardMaterial({ map: matTexture(), roughness: 0.95 })
  );
  matMesh.rotation.x = -Math.PI / 2;
  matMesh.position.set(-8.3, 0.012, 5.0);
  matMesh.receiveShadow = true;
  doorGroup.add(matMesh);
  root.add(doorGroup);

  // ---------- window ----------
  const windowGroup = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xbfe3f0, roughness: 0.25, metalness: 0.1, emissive: 0x9fd4ea, emissiveIntensity: 0.35 })
  );
  glass.position.set(6.8, 2.3, -2.47);
  windowGroup.add(glass);
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.44, 1.74, 0.1), frameMat);
  wFrame.position.set(6.8, 2.3, -2.5);
  windowGroup.add(wFrame);
  const wCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.12), frameMat);
  wCrossV.position.set(6.8, 2.3, -2.45);
  windowGroup.add(wCrossV);
  const wCrossH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.12), frameMat);
  wCrossH.position.set(6.8, 2.3, -2.45);
  windowGroup.add(wCrossH);
  const shutterMat = new THREE.MeshStandardMaterial({ color: COLORS.basil, roughness: 0.85 });
  const sh1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.08), shutterMat);
  sh1.position.set(5.4, 2.3, -2.46);
  windowGroup.add(sh1);
  const sh2 = sh1.clone();
  sh2.position.x = 8.2;
  windowGroup.add(sh2);
  root.add(windowGroup);

  // ---------- menu board + shelf ----------
  const menu = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 2.05),
    new THREE.MeshStandardMaterial({ map: menuTexture(), roughness: 0.9 })
  );
  menu.position.set(-3.4, 2.5, -2.46);
  root.add(menu);
  const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.25, 0.1), frameMat);
  menuFrame.position.set(-3.4, 2.5, -2.51);
  menuFrame.castShadow = true;
  root.add(menuFrame);

  const shelf = box(2.2, 0.08, 0.6, COLORS.woodDark);
  shelf.position.set(-7.4, 2.0, -2.15);
  root.add(shelf);
  for (let i = 0; i < 3; i++) {
    const pbox = box(0.62, 0.16, 0.62, i % 2 ? COLORS.mozzarella : COLORS.tomato);
    pbox.position.set(-8.05 + i * 0.7, 2.12 + (i === 1 ? 0.17 : 0), -2.15);
    if (i === 1) pbox.position.y = 2.12;
    root.add(pbox);
  }
  const boxTop = box(0.62, 0.16, 0.62, COLORS.mozzarella);
  boxTop.position.set(-7.4, 2.28, -2.15);
  root.add(boxTop);

  // ---------- counter ----------
  const counter = new THREE.Group();
  const counterBase = box(12, 0.97, 1.15, COLORS.tomato, { roughness: 0.7 });
  counterBase.position.set(0, 0.485, 1.0);
  counter.add(counterBase);
  const kick = box(12.06, 0.14, 1.19, COLORS.basil, { roughness: 0.75 });
  kick.position.set(0, 0.07, 1.0);
  counter.add(kick);
  const counterTop = box(12.4, 0.08, 1.34, 0xf7f3ea, { roughness: 0.45, metalness: 0.05 });
  counterTop.position.set(0, 1.01, 1.0);
  counter.add(counterTop);
  const trim = box(12.4, 0.05, 0.06, COLORS.gold, { roughness: 0.4, metalness: 0.5 });
  trim.position.set(0, 0.96, 1.66);
  counter.add(trim);
  root.add(counter);

  // ---------- awning ----------
  const awning = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xd8c07a, roughness: 0.35, metalness: 0.7 });
  for (const px of [-6.4, 6.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 12), poleMat);
    pole.position.set(px, 1.5, 1.0);
    pole.castShadow = true;
    awning.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), poleMat);
    knob.position.set(px, 3.05, 1.0);
    awning.add(knob);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 12.9, 10), poleMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 2.95, 1.0);
  bar.castShadow = true;
  awning.add(bar);
  const valance = new THREE.Mesh(
    new THREE.PlaneGeometry(12.4, 0.55),
    new THREE.MeshStandardMaterial({
      map: valanceTexture(),
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.9,
    })
  );
  valance.position.set(0, 2.66, 1.0);
  awning.add(valance);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 0.26, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: COLORS.basil, side: THREE.DoubleSide, roughness: 0.6 })
  );
  lampShade.rotation.x = Math.PI;
  lampShade.position.set(0, 2.6, 1.0);
  awning.add(lampShade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe3a0, emissiveIntensity: 1.6 })
  );
  bulb.position.set(0, 2.5, 1.0);
  awning.add(bulb);
  root.add(awning);

  // ---------- sconces ----------
  for (const sx of [-5.6, 5.6]) {
    const sconce = new THREE.Group();
    const armM = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), poleMat);
    armM.rotation.x = Math.PI / 2;
    armM.position.set(sx, 2.5, -2.3);
    sconce.add(armM);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.18, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfff2d8, side: THREE.DoubleSide, emissive: 0xffe0a0, emissiveIntensity: 0.5 })
    );
    shade.rotation.x = Math.PI;
    shade.position.set(sx, 2.44, -2.05);
    sconce.add(shade);
    root.add(sconce);
  }

  // ---------- stations ----------
  const STATION_Z = 1.0;
  const TOP_Y = 1.05;

  function stationBase(id, x) {
    const g = new THREE.Group();
    g.position.set(x, TOP_Y, STATION_Z);
    root.add(g);
    registerInteract(g, 'station', id);
    interactables.push(g);
    return g;
  }

  const doughG = stationBase('dough', -5.0);
  const doughBowl = cyl(0.3, 0.36, 0.16, 20, COLORS.wood, { roughness: 0.8 });
  doughBowl.position.y = 0.08;
  doughG.add(doughBowl);
  const doughBall = mat(new THREE.SphereGeometry(0.24, 18, 14), 0xf2e3c4, { roughness: 0.95 });
  doughBall.scale.y = 0.72;
  doughBall.position.y = 0.2;
  doughG.add(doughBall);
  const flour = cyl(0.4, 0.4, 0.01, 20, 0xffffff, { roughness: 1, castShadow: false });
  flour.position.y = 0.005;
  doughG.add(flour);

  const sauceG = stationBase('sauce', -3.6);
  const pot = cyl(0.28, 0.24, 0.24, 18, COLORS.steel, { roughness: 0.35, metalness: 0.75 });
  pot.position.y = 0.12;
  sauceG.add(pot);
  const sauceTop = cyl(0.25, 0.25, 0.04, 18, COLORS.tomato, { roughness: 0.6 });
  sauceTop.position.y = 0.24;
  sauceG.add(sauceTop);
  const ladleHandle = cyl(0.02, 0.02, 0.4, 8, 0x8f959c, { metalness: 0.8, roughness: 0.3 });
  ladleHandle.rotation.z = 0.5;
  ladleHandle.position.set(0.24, 0.34, 0.1);
  sauceG.add(ladleHandle);
  const ladleCup = mat(new THREE.SphereGeometry(0.07, 10, 8), 0x8f959c, { metalness: 0.8, roughness: 0.3 });
  ladleCup.position.set(0.32, 0.5, 0.13);
  sauceG.add(ladleCup);

  const cheeseG = stationBase('cheese', -2.2);
  const cheeseBowl = cyl(0.28, 0.22, 0.15, 18, 0xe8e2d4, { roughness: 0.6 });
  cheeseBowl.position.y = 0.075;
  cheeseG.add(cheeseBowl);
  const cheeseMound = mat(new THREE.SphereGeometry(0.22, 16, 12), 0xf2d06b, { roughness: 0.9 });
  cheeseMound.scale.y = 0.6;
  cheeseMound.position.y = 0.17;
  cheeseG.add(cheeseMound);
  const wedge = box(0.2, 0.12, 0.14, 0xf0c040, { roughness: 0.85 });
  wedge.position.set(0.36, 0.06, 0.18);
  wedge.rotation.y = 0.5;
  cheeseG.add(wedge);

  const pepG = stationBase('peppernut', -0.8);
  const jarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.44, 18),
    new THREE.MeshStandardMaterial({ color: 0xd7e8ee, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45 })
  );
  jarGlass.position.y = 0.22;
  jarGlass.castShadow = true;
  pepG.add(jarGlass);
  for (let i = 0; i < 22; i++) {
    const nut = mat(new THREE.DodecahedronGeometry(0.045, 0), 0x6b4423, { roughness: 0.95 });
    const a = (i / 22) * Math.PI * 2 * 3;
    const r = 0.05 + (i % 5) * 0.03;
    nut.position.set(Math.cos(a) * r, 0.06 + (i % 6) * 0.055, Math.sin(a) * r);
    nut.rotation.set(i, i * 2, i * 3);
    pepG.add(nut);
  }
  const jarLid = cyl(0.24, 0.24, 0.06, 18, COLORS.tomato, { roughness: 0.55 });
  jarLid.position.y = 0.47;
  pepG.add(jarLid);

  const prepG = new THREE.Group();
  prepG.position.set(0.6, TOP_Y, STATION_Z);
  const board = cyl(0.55, 0.55, 0.04, 28, COLORS.wood, { roughness: 0.85 });
  board.position.y = 0.02;
  board.receiveShadow = true;
  prepG.add(board);
  const boardRing = mat(new THREE.TorusGeometry(0.55, 0.02, 8, 40), COLORS.woodDark, { roughness: 0.85 });
  boardRing.rotation.x = Math.PI / 2;
  boardRing.position.y = 0.04;
  prepG.add(boardRing);
  const pin = cyl(0.05, 0.05, 0.55, 12, 0xe0c088, { roughness: 0.8 });
  pin.rotation.z = Math.PI / 2;
  pin.position.set(0.05, 0.05, 0.72);
  prepG.add(pin);
  root.add(prepG);

  const peelG = new THREE.Group();
  peelG.position.set(2.2, TOP_Y, STATION_Z);
  const paddle = cyl(0.48, 0.48, 0.03, 26, 0xe8cf9a, { roughness: 0.8 });
  paddle.position.y = 0.015;
  peelG.add(paddle);
  const handle = box(0.1, 0.04, 0.5, 0xe8cf9a, { roughness: 0.8 });
  handle.position.set(0, 0.02, -0.62);
  peelG.add(handle);
  root.add(peelG);

  const ovenG = stationBase('oven', 4.0);
  const ovenBody = box(1.35, 1.1, 1.0, 0x453f3a, { roughness: 0.6, metalness: 0.3 });
  ovenBody.position.y = 0.55;
  ovenG.add(ovenBody);
  const ovenFrame = box(1.38, 1.12, 0.08, COLORS.tomato, { roughness: 0.55 });
  ovenFrame.position.set(0, 0.55, 0.5);
  ovenG.add(ovenFrame);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x2a2320,
    emissive: 0xffa54a,
    emissiveIntensity: 0,
    roughness: 0.3,
    metalness: 0.2,
  });
  const ovenGlass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.66, 0.06), glassMat);
  ovenGlass.position.set(0, 0.5, 0.55);
  ovenG.add(ovenGlass);
  animated.ovenGlass = ovenGlass;
  const ovenHandleBar = cyl(0.035, 0.035, 1.05, 10, 0xd8d2c6, { metalness: 0.7, roughness: 0.35 });
  ovenHandleBar.rotation.z = Math.PI / 2;
  ovenHandleBar.position.set(0, 0.92, 0.58);
  ovenG.add(ovenHandleBar);
  const chimney = cyl(0.1, 0.12, 0.4, 12, 0x453f3a, { roughness: 0.6, metalness: 0.3 });
  chimney.position.set(0.4, 1.3, -0.15);
  ovenG.add(chimney);
  const ovenSign = box(0.7, 0.16, 0.05, COLORS.gold, { roughness: 0.4, metalness: 0.5 });
  ovenSign.position.set(0, 1.02, 0.53);
  ovenG.add(ovenSign);

  const trashG = new THREE.Group();
  trashG.position.set(6.7, 0, 0.7);
  registerInteract(trashG, 'station', 'trash');
  interactables.push(trashG);
  const binBody = cyl(0.3, 0.24, 0.6, 16, 0x2f5d43, { roughness: 0.75 });
  binBody.position.y = 0.3;
  trashG.add(binBody);
  const binLid = cyl(0.33, 0.33, 0.05, 16, 0x24462f, { roughness: 0.7 });
  binLid.position.set(0.05, 0.64, -0.08);
  binLid.rotation.z = 0.35;
  trashG.add(binLid);
  const trashBox = box(0.3, 0.1, 0.38, COLORS.mozzarella, { roughness: 0.9 });
  trashBox.position.set(-0.05, 0.66, 0.05);
  trashBox.rotation.set(0.3, 0.4, 0.25);
  trashG.add(trashBox);
  root.add(trashG);

  // ---------- dining furniture ----------
  function makeTable(x, z) {
    const g = new THREE.Group();
    const top = cyl(0.7, 0.7, 0.07, 24, 0xf7f3ea, { roughness: 0.8 });
    top.position.y = 0.78;
    g.add(top);
    const cloth = cyl(0.74, 0.74, 0.05, 24, 0xffffff, { roughness: 0.95 });
    cloth.material.map = checkerTexture('#c8102e', '#f7f3ea', 4);
    cloth.material.needsUpdate = true;
    cloth.position.y = 0.83;
    g.add(cloth);
    const leg = cyl(0.07, 0.09, 0.78, 10, COLORS.woodDark, { roughness: 0.85 });
    leg.position.y = 0.39;
    g.add(leg);
    const base = cyl(0.3, 0.34, 0.06, 14, COLORS.woodDark, { roughness: 0.85 });
    base.position.y = 0.03;
    g.add(base);
    g.position.set(x, 0, z);
    g.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
    return g;
  }

  function makeChair(x, z, rotY) {
    const g = new THREE.Group();
    const seat = box(0.44, 0.06, 0.44, COLORS.wood, { roughness: 0.85 });
    seat.position.y = 0.46;
    g.add(seat);
    const back = box(0.44, 0.5, 0.06, COLORS.wood, { roughness: 0.85 });
    back.position.set(0, 0.73, -0.19);
    g.add(back);
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
      const leg = box(0.05, 0.46, 0.05, COLORS.woodDark, { roughness: 0.85 });
      leg.position.set(lx, 0.23, lz);
      g.add(leg);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
    return g;
  }

  root.add(makeTable(-7.2, 5.6));
  root.add(makeChair(-7.2, 4.7, 0));
  root.add(makeChair(-7.2, 6.5, Math.PI));
  root.add(makeTable(7.3, 5.2));
  root.add(makeChair(6.4, 5.2, Math.PI / 2));
  root.add(makeChair(8.2, 5.2, -Math.PI / 2));

  const plant = new THREE.Group();
  const plantPot = cyl(0.28, 0.22, 0.4, 14, 0xc85a3a, { roughness: 0.85 });
  plantPot.position.y = 0.2;
  plant.add(plantPot);
  const bush = mat(new THREE.SphereGeometry(0.42, 14, 12), 0x2f7a4a, { roughness: 0.95 });
  bush.position.y = 0.75;
  bush.scale.y = 1.2;
  plant.add(bush);
  const bush2 = mat(new THREE.SphereGeometry(0.28, 12, 10), 0x3d8f58, { roughness: 0.95 });
  bush2.position.set(0.2, 1.0, 0.1);
  plant.add(bush2);
  plant.position.set(8.3, 0, 6.3);
  plant.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
  root.add(plant);

  const plant2 = plant.clone();
  plant2.position.set(-8.3, 0, -1.6);
  plant2.scale.setScalar(0.85);
  root.add(plant2);

  const spots = {
    stations: {
      dough: { x: -5.0, stand: { x: -5.0, z: -0.05 } },
      sauce: { x: -3.6, stand: { x: -3.6, z: -0.05 } },
      cheese: { x: -2.2, stand: { x: -2.2, z: -0.05 } },
      peppernut: { x: -0.8, stand: { x: -0.8, z: -0.05 } },
      oven: { x: 4.0, stand: { x: 4.0, z: -0.05 } },
      trash: { x: 6.7, stand: { x: 5.9, z: 0.45 } },
    },
    prep: { x: 0.6, y: 1.09, z: 1.0, stand: { x: 0.6, z: -0.05 } },
    peel: { x: 2.2, y: 1.07, z: 1.0, stand: { x: 2.2, z: 2.15 } },
    ovenIn: { x: 4.0, y: 1.14, z: 1.0 },
    slots: [
      { x: -3.6, z: 3.2 },
      { x: -1.2, z: 3.2 },
      { x: 1.2, z: 3.2 },
      { x: 3.6, z: 3.2 },
    ],
    door: { x: -8.2, z: 5.0 },
    bunnyHome: { x: -1.0, z: -1.1 },
    santaHome: { x: 5.4, z: 2.6 },
  };

  root.traverse((c) => {
    if (c.isMesh && c.parent === root) {
      c.castShadow = c.castShadow ?? true;
      c.receiveShadow = c.receiveShadow ?? true;
    }
  });

  return { root, interactables, spots, animated };
}
