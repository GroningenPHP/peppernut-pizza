import * as THREE from 'three';

function capsule(r, len, color, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(r, len, 6, 14),
    new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.9, metalness: opts.metalness ?? 0 })
  );
  mesh.castShadow = true;
  return mesh;
}

function sphere(r, color, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(r, 16, 12),
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.9,
      metalness: opts.metalness ?? 0,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 1,
    })
  );
  mesh.castShadow = true;
  return mesh;
}

function box(w, h, d, color, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0 })
  );
  mesh.castShadow = true;
  return mesh;
}

function cyl(rt, rb, h, seg, color, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, seg),
    new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0 })
  );
  mesh.castShadow = true;
  return mesh;
}

const clampYaw = (yaw) => Math.max(-1.15, Math.min(1.15, yaw));

class Performer {
  constructor() {
    this.root = new THREE.Group();
    this.queue = [];
    this.current = null;
    this.carrying = false;
    this.speed = 3.4;
    this.hopAmp = 0.1;
    this.hopFreq = 12;
    this.parts = {};
    this.faceWhileIdle = 0;
  }

  get busy() {
    return this.current !== null || this.queue.length > 0;
  }

  moveTo(x, z, cb, speed) {
    this.queue.push({ type: 'move', x, z, cb, speed: speed || this.speed });
    return this;
  }

  act(name, cb, face) {
    this.queue.push({ type: 'act', name, cb, face });
    return this;
  }

  reaction(name, cb) {
    this.queue.unshift({ type: 'act', name, cb, face: undefined, reaction: true });
    return this;
  }

  clearQueue() {
    this.queue.length = 0;
    this.current = null;
  }

  update(dt, time) {
    if (!this.current) {
      this.current = this.queue.shift() || null;
      if (this.current && this.current.type === 'act') {
        this.current.elapsed = 0;
        this.current.duration = ACTS[this.current.name].duration;
      }
    }

    this.resetPose();

    if (!this.current) {
      this.idlePose(time);
      this.root.rotation.y += (this.faceWhileIdle - this.root.rotation.y) * Math.min(1, dt * 6);
      return;
    }

    const cmd = this.current;
    if (cmd.type === 'move') {
      const dx = cmd.x - this.root.position.x;
      const dz = cmd.z - this.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.07) {
        this.root.position.x = cmd.x;
        this.root.position.z = cmd.z;
        const cb = cmd.cb;
        this.current = null;
        if (cb) cb();
        return;
      }
      const step = Math.min(cmd.speed * dt, dist);
      this.root.position.x += (dx / dist) * step;
      this.root.position.z += (dz / dist) * step;
      const yaw = Math.atan2(dx, dz);
      const target = clampYaw(yaw * 0.65);
      this.root.rotation.y += (target - this.root.rotation.y) * Math.min(1, dt * 8);
      const hop = Math.abs(Math.sin(time * this.hopFreq)) * this.hopAmp;
      this.root.position.y = hop;
      const swing = Math.sin(time * this.hopFreq) * 0.55;
      if (this.parts.armL) this.parts.armL.rotation.x = swing;
      if (this.parts.armR && !this.carrying) this.parts.armR.rotation.x = -swing;
      if (this.parts.bodyG) this.parts.bodyG.rotation.z = Math.sin(time * this.hopFreq) * 0.05;
      return;
    }

    cmd.elapsed += dt;
    const k = Math.min(cmd.elapsed / cmd.duration, 1);
    const def = ACTS[cmd.name];
    if (cmd.face !== undefined) {
      this.root.rotation.y += (cmd.face - this.root.rotation.y) * Math.min(1, dt * 10);
    } else {
      this.root.rotation.y += (0 - this.root.rotation.y) * Math.min(1, dt * 8);
    }
    def.pose(this, k, time);
    if (k >= 1) {
      const cb = cmd.cb;
      this.current = null;
      this.resetPose();
      if (cb) cb();
    }
  }

  resetPose() {
    const p = this.parts;
    if (p.armL) p.armL.rotation.set(0, 0, 0);
    if (p.armR) p.armR.rotation.set(0, 0, 0);
    if (p.headG) p.headG.rotation.set(0, 0, 0);
    if (p.bodyG) {
      p.bodyG.rotation.set(0, 0, 0);
      p.bodyG.position.y = 0;
      p.bodyG.scale.set(1, 1, 1);
    }
    if (p.earL) {
      p.earL.rotation.set(0, 0, 0.14);
      p.earR.rotation.set(0, 0, -0.14);
    }
    this.root.position.y = 0;
    if (this.carrying && p.armR) {
      p.armR.rotation.x = -0.95;
      p.armR.rotation.z = -0.18;
    }
  }

  idlePose(time) {
    const p = this.parts;
    if (p.bodyG) {
      p.bodyG.position.y = Math.sin(time * 2.2) * 0.015;
      p.bodyG.scale.y = 1 + Math.sin(time * 2.2) * 0.012;
    }
    if (p.headG) {
      p.headG.rotation.y = Math.sin(time * 0.8 + this.seed) * 0.1;
      p.headG.rotation.x = Math.sin(time * 0.5 + this.seed) * 0.04;
    }
  }
}

const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);
const sinPulse = (k) => Math.sin(k * Math.PI);

const ACTS = {
  knead: {
    duration: 0.62,
    pose: (p, k) => {
      const push = Math.sin(k * Math.PI * 4);
      p.parts.armL.rotation.x = -1.0 + push * 0.3;
      p.parts.armR.rotation.x = -1.0 - push * 0.3;
      p.parts.armL.rotation.z = 0.35;
      p.parts.armR.rotation.z = -0.35;
      p.parts.bodyG.rotation.x = 0.16 + push * 0.05;
      p.parts.headG.rotation.x = 0.18;
    },
  },
  pour: {
    duration: 0.55,
    pose: (p, k) => {
      const tilt = sinPulse(k);
      p.parts.armR.rotation.x = -1.9 * tilt;
      p.parts.armR.rotation.z = -0.5 * tilt;
      p.parts.armL.rotation.x = -0.4 * tilt;
      p.parts.bodyG.rotation.z = 0.14 * tilt;
      p.parts.headG.rotation.x = 0.1 * tilt;
    },
  },
  sprinkle: {
    duration: 0.5,
    pose: (p, k) => {
      const wig = Math.sin(k * Math.PI * 5);
      p.parts.armL.rotation.x = -2.0 + wig * 0.2;
      p.parts.armR.rotation.x = -2.0 - wig * 0.2;
      p.parts.armL.rotation.z = 0.55 + wig * 0.15;
      p.parts.armR.rotation.z = -0.55 + wig * 0.15;
      p.parts.headG.rotation.x = -0.12;
    },
  },
  rain: {
    duration: 0.55,
    pose: (p, k) => {
      const shake = Math.sin(k * Math.PI * 8);
      p.parts.armL.rotation.x = -2.25 + shake * 0.18;
      p.parts.armR.rotation.x = -2.25 - shake * 0.18;
      p.parts.armL.rotation.z = 0.4;
      p.parts.armR.rotation.z = -0.4;
      if (p.earL) {
        p.earL.rotation.x = shake * 0.25 - 0.1;
        p.earR.rotation.x = -shake * 0.25 - 0.1;
      }
      p.parts.bodyG.rotation.y = shake * 0.08;
    },
  },
  slide: {
    duration: 0.55,
    pose: (p, k) => {
      const push = sinPulse(k);
      p.parts.armL.rotation.x = -1.35 - push * 0.45;
      p.parts.armR.rotation.x = -1.35 - push * 0.45;
      p.parts.armL.rotation.z = 0.25;
      p.parts.armR.rotation.z = -0.25;
      p.parts.bodyG.rotation.x = 0.28 * push;
      p.parts.headG.rotation.x = 0.2 * push;
    },
  },
  dump: {
    duration: 0.5,
    pose: (p, k) => {
      const swing = sinPulse(k);
      p.parts.armL.rotation.x = -1.5 * swing;
      p.parts.armR.rotation.x = -1.5 * swing;
      p.parts.bodyG.rotation.x = 0.3 * swing;
      p.parts.headG.rotation.x = 0.25 * swing;
    },
  },
  fetch: {
    duration: 0.55,
    pose: (p, k) => {
      const reach = easeOutCubic(Math.min(k * 1.35, 1));
      const back = k > 0.72 ? (k - 0.72) / 0.28 : 0;
      const extend = reach * (1 - back * 0.55);
      p.parts.armR.rotation.x = -1.5 * extend;
      p.parts.armR.rotation.z = -0.2;
      p.parts.bodyG.rotation.x = 0.2 * extend;
      p.parts.headG.rotation.x = 0.12 * extend;
    },
  },
  give: {
    duration: 0.7,
    pose: (p, k) => {
      const extend = easeOutCubic(Math.min(k * 1.5, 1));
      const wave = Math.sin(k * Math.PI * 4) * (k > 0.55 ? 1 : 0);
      p.parts.armR.rotation.x = -1.45 * extend;
      p.parts.armR.rotation.z = -0.22;
      p.parts.armL.rotation.x = -1.15 * extend - wave * 0.35;
      p.parts.armL.rotation.z = 0.5 * extend + wave * 0.25;
      p.parts.headG.rotation.x = -0.1 * extend;
      p.parts.headG.rotation.z = wave * 0.1;
    },
  },
  laugh: {
    duration: 1.05,
    pose: (p, k) => {
      const pulse = Math.sin(k * Math.PI * 5);
      const burst = sinPulse(k);
      p.parts.headG.rotation.x = -0.5 * burst;
      p.parts.bodyG.scale.set(1 + pulse * 0.06, 1 - pulse * 0.05, 1 + pulse * 0.06);
      p.parts.bodyG.position.y = burst * 0.06;
      p.parts.armL.rotation.x = -1.5 * burst;
      p.parts.armR.rotation.x = -1.5 * burst;
      p.parts.armL.rotation.z = 0.7 * burst;
      p.parts.armR.rotation.z = -0.7 * burst;
      if (p.earL) {
        p.earL.rotation.x = pulse * 0.35 - 0.15;
        p.earR.rotation.x = -pulse * 0.35 - 0.15;
      }
    },
  },
  sad: {
    duration: 0.95,
    pose: (p, k) => {
      const sink = easeOutCubic(k);
      p.parts.headG.rotation.x = 0.55 * sink;
      p.parts.bodyG.position.y = -0.07 * sink;
      p.parts.bodyG.scale.y = 1 - 0.1 * sink;
      p.parts.armL.rotation.x = 0.25 * sink;
      p.parts.armR.rotation.x = 0.25 * sink;
      p.parts.armL.rotation.z = 0.3 * sink;
      p.parts.armR.rotation.z = -0.3 * sink;
      if (p.earL) {
        p.earL.rotation.x = 1.15 * sink;
        p.earR.rotation.x = 1.15 * sink;
        p.earL.rotation.z = 0.3 * sink;
        p.earR.rotation.z = -0.3 * sink;
      }
    },
  },
  surprised: {
    duration: 0.5,
    pose: (p, k) => {
      const jump = sinPulse(k);
      p.parts.bodyG.position.y = jump * 0.32;
      p.parts.armL.rotation.x = -2.4 * jump;
      p.parts.armR.rotation.x = -2.4 * jump;
      p.parts.armL.rotation.z = 0.6 * jump;
      p.parts.armR.rotation.z = -0.6 * jump;
      p.parts.headG.rotation.x = -0.3 * jump;
      if (p.earL) {
        p.earL.rotation.x = -0.45 * jump;
        p.earR.rotation.x = -0.45 * jump;
      }
    },
  },
};

export class Bunny extends Performer {
  constructor() {
    super();
    this.seed = 1.7;
    this.hopAmp = 0.12;
    this.hopFreq = 13;
    const white = 0xf7f4ef;
    const pink = 0xf4a7b9;

    const bodyG = new THREE.Group();
    this.root.add(bodyG);
    this.parts.bodyG = bodyG;

    const body = capsule(0.24, 0.28, white);
    body.position.y = 0.5;
    bodyG.add(body);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 0.4, 18, 1, true, -1.0, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x009246, roughness: 0.85, side: THREE.DoubleSide })
    );
    apron.position.y = 0.44;
    apron.castShadow = true;
    bodyG.add(apron);

    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.045, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.85 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.76;
    bodyG.add(scarf);

    for (const sx of [-0.13, 0.13]) {
      const foot = sphere(0.1, white);
      foot.scale.set(1, 0.6, 1.4);
      foot.position.set(sx, 0.06, 0.05);
      bodyG.add(foot);
    }

    const armL = new THREE.Group();
    armL.position.set(-0.27, 0.68, 0);
    const armLm = capsule(0.06, 0.2, white);
    armLm.position.y = -0.14;
    armL.add(armLm);
    const pawL = sphere(0.07, pink);
    pawL.position.y = -0.3;
    armL.add(pawL);
    bodyG.add(armL);
    this.parts.armL = armL;

    const armR = new THREE.Group();
    armR.position.set(0.27, 0.68, 0);
    const armRm = capsule(0.06, 0.2, white);
    armRm.position.y = -0.14;
    armR.add(armRm);
    const pawR = sphere(0.07, pink);
    pawR.position.y = -0.3;
    armR.add(pawR);
    bodyG.add(armR);
    this.parts.armR = armR;

    const headG = new THREE.Group();
    headG.position.y = 0.92;
    bodyG.add(headG);
    this.parts.headG = headG;

    const head = sphere(0.23, white);
    head.position.y = 0.1;
    headG.add(head);

    const muzzle = sphere(0.1, 0xfaf6ef);
    muzzle.position.set(0, 0.04, 0.19);
    muzzle.scale.set(1.2, 0.9, 0.9);
    headG.add(muzzle);

    const nose = sphere(0.045, pink, { roughness: 0.6 });
    nose.position.set(0, 0.07, 0.27);
    headG.add(nose);

    for (const ex of [-0.09, 0.09]) {
      const eye = sphere(0.035, 0x1e1a17, { roughness: 0.4 });
      eye.position.set(ex, 0.14, 0.19);
      headG.add(eye);
      const glint = sphere(0.012, 0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 });
      glint.position.set(ex + 0.012, 0.155, 0.215);
      headG.add(glint);
    }

    const earL = new THREE.Group();
    earL.position.set(-0.15, 0.24, 0);
    const earLm = capsule(0.055, 0.3, white);
    earLm.position.y = 0.2;
    earL.add(earLm);
    const innerL = capsule(0.028, 0.2, pink);
    innerL.position.set(0, 0.2, 0.045);
    earL.add(innerL);
    earL.rotation.z = 0.14;
    headG.add(earL);
    this.parts.earL = earL;

    const earR = new THREE.Group();
    earR.position.set(0.15, 0.24, 0);
    const earRm = capsule(0.055, 0.3, white);
    earRm.position.y = 0.2;
    earR.add(earRm);
    const innerR = capsule(0.028, 0.2, pink);
    innerR.position.set(0, 0.2, 0.045);
    earR.add(innerR);
    earR.rotation.z = -0.14;
    headG.add(earR);
    this.parts.earR = earR;

    const toqueBase = cyl(0.14, 0.14, 0.14, 14, 0xffffff, { roughness: 0.8 });
    toqueBase.position.set(0, 0.3, -0.02);
    headG.add(toqueBase);
    const toquePuff = sphere(0.15, 0xffffff, { roughness: 0.85 });
    toquePuff.position.set(0, 0.42, -0.02);
    toquePuff.scale.set(1.1, 0.8, 1.1);
    headG.add(toquePuff);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 1.75, 0);
    this.root.add(anchor);
    this.bubbleAnchor = anchor;

    const carry = new THREE.Object3D();
    carry.position.set(0, 0.78, 0.44);
    bodyG.add(carry);
    this.carryAnchor = carry;

    this.root.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = false;
      }
    });
  }
}

export class Santa extends Performer {
  constructor() {
    super();
    this.seed = 4.2;
    this.hopAmp = 0.05;
    this.hopFreq = 11;
    const red = 0xc8102e;
    const white = 0xf7f4ef;
    const skin = 0xf0c8a0;

    const bodyG = new THREE.Group();
    this.root.add(bodyG);
    this.parts.bodyG = bodyG;

    for (const sx of [-0.14, 0.14]) {
      const boot = box(0.16, 0.1, 0.26, 0x241a12, { roughness: 0.7 });
      boot.position.set(sx, 0.05, 0.04);
      bodyG.add(boot);
      const leg = cyl(0.09, 0.09, 0.26, 10, red);
      leg.position.set(sx, 0.22, 0);
      bodyG.add(leg);
    }

    const belly = sphere(0.36, red, { roughness: 0.88 });
    belly.position.y = 0.62;
    belly.scale.set(1, 0.92, 0.95);
    bodyG.add(belly);

    const coatTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({ color: white, roughness: 0.95 })
    );
    coatTrim.rotation.x = Math.PI / 2;
    coatTrim.position.y = 0.34;
    coatTrim.castShadow = true;
    bodyG.add(coatTrim);

    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.05, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.7 })
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.6;
    belt.castShadow = true;
    bodyG.add(belt);
    const buckle = box(0.14, 0.12, 0.05, 0xf2b705, { roughness: 0.35, metalness: 0.7 });
    buckle.position.set(0, 0.6, 0.35);
    bodyG.add(buckle);

    for (const by of [0.46, 0.74]) {
      const button = sphere(0.04, white, { roughness: 0.9 });
      button.position.set(0, by, 0.34);
      bodyG.add(button);
    }

    const armL = new THREE.Group();
    armL.position.set(-0.35, 0.78, 0);
    const armLm = capsule(0.075, 0.22, red);
    armLm.position.y = -0.15;
    armL.add(armLm);
    const cuffL = sphere(0.085, white, { roughness: 0.95 });
    cuffL.position.y = -0.3;
    armL.add(cuffL);
    const handL = sphere(0.07, skin);
    handL.position.y = -0.37;
    armL.add(handL);
    bodyG.add(armL);
    this.parts.armL = armL;

    const armR = new THREE.Group();
    armR.position.set(0.35, 0.78, 0);
    const armRm = capsule(0.075, 0.22, red);
    armRm.position.y = -0.15;
    armR.add(armRm);
    const cuffR = sphere(0.085, white, { roughness: 0.95 });
    cuffR.position.y = -0.3;
    armR.add(cuffR);
    const handR = sphere(0.07, skin);
    handR.position.y = -0.37;
    armR.add(handR);
    bodyG.add(armR);
    this.parts.armR = armR;

    const handAnchor = new THREE.Object3D();
    handAnchor.position.set(0, -0.4, 0.05);
    armR.add(handAnchor);
    this.handAnchor = handAnchor;

    const headG = new THREE.Group();
    headG.position.y = 1.0;
    bodyG.add(headG);
    this.parts.headG = headG;

    const head = sphere(0.22, skin, { roughness: 0.85 });
    head.position.y = 0.1;
    headG.add(head);

    const beard = sphere(0.24, white, { roughness: 0.95 });
    beard.position.set(0, -0.02, 0.05);
    beard.scale.set(1, 1.15, 0.85);
    headG.add(beard);

    for (const mx of [-0.055, 0.055]) {
      const must = sphere(0.07, white, { roughness: 0.95 });
      must.position.set(mx, 0.05, 0.2);
      must.scale.set(1.1, 0.7, 0.7);
      headG.add(must);
    }

    const nose = sphere(0.05, 0xe89a86, { roughness: 0.7 });
    nose.position.set(0, 0.09, 0.23);
    headG.add(nose);

    for (const ex of [-0.08, 0.08]) {
      const eye = sphere(0.032, 0x1e1a17, { roughness: 0.4 });
      eye.position.set(ex, 0.15, 0.18);
      headG.add(eye);
      const glint = sphere(0.011, 0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 });
      glint.position.set(ex + 0.01, 0.165, 0.205);
      headG.add(glint);
    }

    const brim = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.055, 8, 22),
      new THREE.MeshStandardMaterial({ color: white, roughness: 0.95 })
    );
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.24;
    brim.castShadow = true;
    headG.add(brim);

    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.19, 0.4, 16),
      new THREE.MeshStandardMaterial({ color: red, roughness: 0.88 })
    );
    hat.position.set(0, 0.44, -0.05);
    hat.rotation.x = -0.35;
    hat.castShadow = true;
    headG.add(hat);

    const pompom = sphere(0.07, white, { roughness: 0.95 });
    pompom.position.set(0, 0.62, -0.14);
    headG.add(pompom);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 1.9, 0);
    this.root.add(anchor);
    this.bubbleAnchor = anchor;

    this.root.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = false;
      }
    });
  }
}
