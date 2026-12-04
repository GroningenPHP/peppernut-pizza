import * as THREE from 'three';

export const RECIPES = {
  classic: {
    id: 'classic',
    name: 'Classic',
    steps: ['dough', 'sauce', 'cheese', 'peppernut'],
  },
  extraCheese: {
    id: 'extraCheese',
    name: 'Extra Cheese',
    steps: ['dough', 'sauce', 'cheese', 'cheese', 'peppernut'],
  },
  extraPeppernut: {
    id: 'extraPeppernut',
    name: 'Extra Peppernut',
    steps: ['dough', 'sauce', 'cheese', 'peppernut', 'peppernut'],
  },
};

export function pickRecipe(wave) {
  const pool = ['classic'];
  if (wave >= 2) pool.push('extraCheese');
  if (wave >= 3) pool.push('extraPeppernut');
  if (wave >= 5) pool.push('extraPeppernut');
  return RECIPES[pool[Math.floor(Math.random() * pool.length)]];
}

const NAMES = ['Bram', 'Roos', 'Pip', 'Kees', 'Fien', 'Tom', 'Lena', 'Guus', 'Sofie', 'Daan', 'Nova', 'Boris'];
const SPECIES = ['Reindeer', 'Bunny'];
const COATS = {
  Reindeer: [0x8a5a3b, 0xa0714a, 0x6e4a33, 0x96704f],
  Bunny: [0xb9b4ab, 0xd9cfc0, 0x8f7d6e, 0xf0ece4, 0xc4a484],
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.92, metalness: 0 });
}

function sphere(r, color, opts) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 11), mat(color, opts));
  m.castShadow = true;
  return m;
}

function capsule(r, len, color, opts) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, 12), mat(color, opts));
  m.castShadow = true;
  return m;
}

function cyl(rt, rb, h, seg, color, opts) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
  m.castShadow = true;
  return m;
}

function addSantaHat(parent, y, scale = 1) {
  const hat = new THREE.Group();
  const brim = new THREE.Mesh(
    new THREE.TorusGeometry(0.16 * scale, 0.045 * scale, 7, 18),
    mat(0xf7f4ef, { roughness: 0.95 })
  );
  brim.rotation.x = Math.PI / 2;
  hat.add(brim);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 0.34 * scale, 14), mat(0xc8102e));
  cone.position.y = 0.19 * scale;
  cone.rotation.x = -0.3;
  cone.castShadow = true;
  hat.add(cone);
  const pom = sphere(0.055 * scale, 0xf7f4ef, { roughness: 0.95 });
  pom.position.set(0, 0.36 * scale, -0.1 * scale);
  hat.add(pom);
  hat.position.y = y;
  hat.rotation.z = 0.1;
  parent.add(hat);
  return hat;
}

function buildReindeer(coat) {
  const g = new THREE.Group();
  const cream = 0xe8d9c0;
  const dark = 0x3a2c22;

  const body = capsule(0.2, 0.34, coat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.52;
  g.add(body);

  const legPos = [
    [-0.12, 0.22], [0.12, 0.22], [-0.12, -0.22], [0.12, -0.22],
  ];
  for (const [lx, lz] of legPos) {
    const leg = cyl(0.045, 0.04, 0.4, 8, coat);
    leg.position.set(lx, 0.2, lz);
    g.add(leg);
    const hoof = cyl(0.048, 0.048, 0.06, 8, dark);
    hoof.position.set(lx, 0.03, lz);
    g.add(hoof);
  }

  const neck = capsule(0.1, 0.18, coat);
  neck.position.set(0, 0.68, 0.26);
  neck.rotation.x = 0.55;
  g.add(neck);

  const headG = new THREE.Group();
  headG.position.set(0, 0.8, 0.4);
  g.add(headG);

  const head = sphere(0.17, coat);
  headG.add(head);

  const muzzle = sphere(0.095, cream);
  muzzle.position.set(0, -0.04, 0.14);
  muzzle.scale.set(1, 0.85, 1.1);
  headG.add(muzzle);

  const nose = sphere(0.045, dark, { roughness: 0.6 });
  nose.position.set(0, -0.02, 0.23);
  headG.add(nose);

  for (const ex of [-0.08, 0.08]) {
    const eye = sphere(0.03, 0x1e1a17, { roughness: 0.4 });
    eye.position.set(ex, 0.05, 0.13);
    headG.add(eye);
    const glint = sphere(0.01, 0xffffff, { roughness: 0.3 });
    glint.position.set(ex + 0.008, 0.062, 0.152);
    headG.add(glint);
  }

  for (const sx of [-1, 1]) {
    const ear = capsule(0.04, 0.07, coat);
    ear.position.set(sx * 0.13, 0.12, -0.02);
    ear.rotation.z = sx * 0.7;
    headG.add(ear);
  }

  const antlerMat = mat(0x6b4a2a, { roughness: 0.95 });
  for (const sx of [-1, 1]) {
    const antler = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.3, 7), antlerMat);
    beam.position.y = 0.15;
    beam.rotation.z = sx * -0.35;
    beam.castShadow = true;
    antler.add(beam);
    for (let i = 0; i < 2; i++) {
      const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 6), antlerMat);
      tine.position.set(sx * (0.04 + i * 0.03), 0.14 + i * 0.09, 0.03);
      tine.rotation.z = sx * -0.9;
      tine.castShadow = true;
      antler.add(tine);
    }
    antler.position.set(sx * 0.08, 0.14, -0.02);
    headG.add(antler);
  }

  const tail = sphere(0.06, cream);
  tail.position.set(0, 0.58, -0.4);
  g.add(tail);

  if (Math.random() < 0.35) addSantaHat(headG, 0.2, 1.05);

  return { group: g, headG };
}

function buildBunny(coat) {
  const g = new THREE.Group();
  const cream = 0xf7f2ea;
  const pink = 0xf4a7b9;
  const dark = 0x1e1a17;

  const body = capsule(0.19, 0.22, coat);
  body.position.y = 0.44;
  g.add(body);

  for (const sx of [-1, 1]) {
    const foot = sphere(0.09, coat);
    foot.scale.set(1, 0.55, 1.5);
    foot.position.set(sx * 0.1, 0.05, 0.04);
    g.add(foot);
    const arm = capsule(0.05, 0.14, coat);
    arm.position.set(sx * 0.21, 0.48, 0.03);
    arm.rotation.z = sx * 0.5;
    g.add(arm);
  }

  const headG = new THREE.Group();
  headG.position.y = 0.8;
  g.add(headG);

  const head = sphere(0.19, coat);
  headG.add(head);

  const muzzle = sphere(0.09, cream);
  muzzle.position.set(0, -0.04, 0.15);
  muzzle.scale.set(1.15, 0.85, 0.9);
  headG.add(muzzle);

  const nose = sphere(0.035, pink, { roughness: 0.6 });
  nose.position.set(0, -0.01, 0.23);
  headG.add(nose);

  for (const ex of [-0.075, 0.075]) {
    const eye = sphere(0.03, dark, { roughness: 0.4 });
    eye.position.set(ex, 0.05, 0.15);
    headG.add(eye);
    const glint = sphere(0.01, 0xffffff, { roughness: 0.3 });
    glint.position.set(ex + 0.008, 0.062, 0.172);
    headG.add(glint);
  }

  for (const sx of [-1, 1]) {
    const ear = capsule(0.045, 0.26, coat);
    ear.position.set(sx * 0.1, 0.3, -0.01);
    ear.rotation.z = sx * 0.18;
    headG.add(ear);
    const inner = capsule(0.02, 0.17, pink);
    inner.position.set(sx * 0.1, 0.3, 0.035);
    inner.rotation.z = sx * 0.18;
    headG.add(inner);
  }

  const cotton = sphere(0.07, cream, { roughness: 0.98 });
  cotton.position.set(0, 0.4, -0.19);
  g.add(cotton);

  if (Math.random() < 0.35) addSantaHat(headG, 0.36, 0.95);

  return { group: g, headG };
}

let nextId = 1;

export class Customer {
  constructor(opts) {
    this.id = nextId++;
    this.scene = opts.scene;
    this.spots = opts.spots;
    this.order = opts.order;
    this.patienceMax = opts.patienceMax;
    this.patience = opts.patienceMax;
    this.slotIndex = opts.slotIndex;
    this.slot = opts.spots.slots[opts.slotIndex];
    this.state = 'entering';
    this.speed = 2.5;
    this.target = null;
    this.onArrive = opts.onArrive || null;
    this.onImpatient = opts.onImpatient || null;
    this.onExit = opts.onExit || null;
    this.seed = Math.random() * 10;
    this.celebrateT = 0;
    this.dead = false;
    this.name = NAMES[Math.floor(Math.random() * NAMES.length)];
    this.species = SPECIES[Math.floor(Math.random() * SPECIES.length)];
    const coats = COATS[this.species];
    this.coat = coats[Math.floor(Math.random() * coats.length)];

    this.root = new THREE.Group();
    const built = this.species === 'Reindeer' ? buildReindeer(this.coat) : buildBunny(this.coat);
    this.model = built.group;
    this.headG = built.headG;
    this.root.add(this.model);

    this.anchor = new THREE.Object3D();
    this.anchor.position.set(0, this.species === 'Reindeer' ? 1.35 : 1.45, 0);
    this.root.add(this.anchor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.035, 8, 30),
      new THREE.MeshStandardMaterial({
        color: 0xf2b705,
        emissive: 0xf2b705,
        emissiveIntensity: 0.7,
        roughness: 0.5,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    ring.visible = false;
    this.ring = ring;
    this.root.add(ring);

    this.root.position.set(opts.spots.door.x, 0, opts.spots.door.z);
    this.root.rotation.y = Math.atan2(this.slot.x - opts.spots.door.x, this.slot.z - opts.spots.door.z);
    opts.scene.add(this.root);

    this.target = { x: this.slot.x, z: this.slot.z, cb: null };
  }

  get patienceRatio() {
    return Math.max(0, this.patience / this.patienceMax);
  }

  get headWorld() {
    this.anchor.getWorldPosition(_tmpV);
    return _tmpV;
  }

  setActive(on) {
    this.ring.visible = on;
  }

  sendTo(x, z, cb, speed) {
    this.target = { x, z, cb: cb || null };
    if (speed) this.speed = speed;
  }

  claim() {
    if (this.state !== 'waiting') return false;
    this.state = 'claimed';
    this.patience = this.patienceMax;
    return true;
  }

  serve() {
    if (this.state !== 'waiting' && this.state !== 'claimed') return false;
    this.state = 'celebrating';
    this.celebrateT = 0;
    this.patience = this.patienceMax;
    return true;
  }

  stormOff() {
    if (this.state !== 'waiting') return false;
    this.state = 'leavingAngry';
    this.sendTo(this.spots.door.x, this.spots.door.z, () => {
      this.dead = true;
    }, 3.6);
    return true;
  }

  update(dt, time) {
    if (this.dead) return;

    if (this.state === 'waiting' || this.state === 'claimed') {
      if (this.state === 'waiting') this.patience -= dt;
      const ratio = this.patienceRatio;
      const sway = Math.sin(time * 1.4 + this.seed);
      this.root.rotation.y = Math.PI + sway * 0.1;
      this.headG.rotation.y = Math.sin(time * 0.7 + this.seed) * 0.28;
      this.headG.rotation.x = Math.sin(time * 1.1 + this.seed) * 0.06;
      this.model.position.y = Math.abs(Math.sin(time * 2 + this.seed)) * 0.015;
      if (this.patience <= 0) {
        this.patience = 0;
        this.state = 'leavingAngry';
        this.root.rotation.y = 0;
        if (this.onImpatient) this.onImpatient(this);
        this.sendTo(this.spots.door.x, this.spots.door.z, () => {
          this.dead = true;
        }, 3.6);
      }
      return;
    }

    if (this.state === 'celebrating') {
      this.celebrateT += dt;
      const t = this.celebrateT;
      this.model.position.y = Math.abs(Math.sin(t * 9)) * 0.3;
      this.model.rotation.y = t * 7;
      this.headG.rotation.x = -0.3;
      if (t >= 0.85) {
        this.model.position.y = 0;
        this.model.rotation.y = 0;
        this.state = 'leavingHappy';
        this.sendTo(this.spots.door.x, this.spots.door.z, () => {
          this.dead = true;
        }, 2.2);
      }
      return;
    }

    const tgt = this.target;
    if (!tgt) return;
    const dx = tgt.x - this.root.position.x;
    const dz = tgt.z - this.root.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.06) {
      this.root.position.x = tgt.x;
      this.root.position.z = tgt.z;
      const cb = tgt.cb;
      this.target = null;
      if (this.state === 'entering') {
        this.state = 'waiting';
        this.root.rotation.y = Math.PI;
        this.headG.rotation.set(0, 0, 0);
        if (this.onArrive) this.onArrive(this);
      }
      if (cb) cb();
      return;
    }

    const step = Math.min(this.speed * dt, dist);
    this.root.position.x += (dx / dist) * step;
    this.root.position.z += (dz / dist) * step;

    const yaw = Math.atan2(dx, dz);
    let targetYaw = yaw;
    if (this.state === 'leavingAngry') targetYaw = yaw;
    const cur = this.root.rotation.y;
    let diff = targetYaw - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.root.rotation.y = cur + diff * Math.min(1, dt * 9);

    const freq = this.state === 'leavingAngry' ? 16 : 11;
    const amp = this.state === 'leavingAngry' ? 0.09 : 0.07;
    this.model.position.y = Math.abs(Math.sin(time * freq + this.seed)) * amp;
    this.model.rotation.z = Math.sin(time * freq + this.seed) * 0.05;

    if (this.state === 'leavingAngry') {
      this.headG.rotation.y = Math.sin(time * 22) * 0.35;
      this.headG.rotation.x = 0.15;
    }
  }

  dispose() {
    this.scene.remove(this.root);
    this.root.traverse((c) => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) {
        if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
        else c.material.dispose();
      }
    });
  }
}

const _tmpV = new THREE.Vector3();

export class CustomerManager {
  constructor(opts) {
    this.scene = opts.scene;
    this.spots = opts.spots;
    this.tweener = opts.tweener;
    this.onArrive = opts.onArrive || null;
    this.onImpatient = opts.onImpatient || null;
    this.onExit = opts.onExit || null;
    this.customers = [];
    this.activeId = null;
  }

  get waiting() {
    return this.customers.filter((c) => c.state === 'waiting');
  }

  get active() {
    return this.customers.find((c) => c.id === this.activeId && c.state === 'waiting') || null;
  }

  freeSlot() {
    const used = new Set(this.customers.filter((c) => !c.dead).map((c) => c.slotIndex));
    for (let i = 0; i < this.spots.slots.length; i++) {
      if (!used.has(i)) return i;
    }
    return -1;
  }

  spawn(order, patienceMax) {
    const slotIndex = this.freeSlot();
    if (slotIndex < 0) return null;
    const customer = new Customer({
      scene: this.scene,
      spots: this.spots,
      order,
      patienceMax,
      slotIndex,
      onArrive: (c) => {
        if (this.onArrive) this.onArrive(c);
      },
      onImpatient: (c) => {
        if (this.activeId === c.id) {
          this.activeId = null;
          c.setActive(false);
        }
        if (this.onImpatient) this.onImpatient(c);
      },
      onExit: (c) => {
        if (this.onExit) this.onExit(c);
      },
    });
    this.customers.push(customer);
    return customer;
  }

  setActive(customer) {
    for (const c of this.customers) {
      const on = c === customer;
      c.setActive(on);
    }
    this.activeId = customer ? customer.id : null;
  }

  update(dt, time) {
    for (const c of this.customers) c.update(dt, time);
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.dead) {
        if (this.onExit) this.onExit(c);
        c.dispose();
        this.customers.splice(i, 1);
      }
    }
  }
}
