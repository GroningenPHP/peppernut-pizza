import * as THREE from 'three';
import { easeOutBack } from './tweens.js';

export const STEP_META = {
  dough: { label: 'Dough', color: '#e8c48a' },
  sauce: { label: 'Sauce', color: '#c8102e' },
  cheese: { label: 'Cheese', color: '#f2d06b' },
  peppernut: { label: 'Peppernut', color: '#6b4423' },
};

const RAW_CRUST = 0xe8c48a;
const BAKED_CRUST = 0xc9873f;
const RAW_CHEESE = 0xf2d06b;
const BAKED_CHEESE = 0xe8b34a;

export class Pizza {
  constructor(tweener, scene) {
    this.tweener = tweener;
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.steps = [];
    this.state = 'empty';
    this.layers = [];
    this.crustMat = null;
    this.cheeseMats = [];
    this.steam = [];
    this.buildSteam();
  }

  buildSteam() {
    const steamMat = () =>
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 8, 6), steamMat());
      puff.position.set(Math.cos(i * 2.1) * 0.15, 0.2, Math.sin(i * 2.1) * 0.15);
      puff.userData.phase = i / 6;
      puff.visible = false;
      this.group.add(puff);
      this.steam.push(puff);
    }
  }

  reset() {
    for (const layer of this.layers) {
      this.group.remove(layer);
      layer.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
    }
    this.layers = [];
    this.steps = [];
    this.state = 'empty';
    this.group.visible = false;
    this.crustMat = null;
    this.cheeseMats = [];
  }

  spawnAt(x, y, z) {
    this.reset();
    this.scene.add(this.group);
    this.group.position.set(x, y, z);
    this.group.scale.setScalar(1);
    this.group.visible = true;
    this.state = 'building';
  }

  addStep(id, onDone) {
    if (this.state !== 'building') return;
    const layer = this.makeLayer(id, this.steps.length);
    this.group.add(layer);
    this.layers.push(layer);
    this.steps.push(id);
    layer.scale.setScalar(0.001);
    this.tweener.add({
      duration: 0.32,
      ease: easeOutBack,
      onUpdate: (k) => layer.scale.setScalar(Math.max(0.001, k)),
      onComplete: onDone,
    });
    if (this.steps.length >= 1 && !this.group.visible) this.group.visible = true;
  }

  makeLayer(id, index) {
    const g = new THREE.Group();
    if (id === 'dough') {
      const crust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.43, 0.07, 28),
        new THREE.MeshStandardMaterial({ color: RAW_CRUST, roughness: 0.9 })
      );
      crust.castShadow = true;
      crust.position.y = 0.035;
      this.crustMat = crust.material;
      g.add(crust);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.4, 0.05, 10, 32),
        new THREE.MeshStandardMaterial({ color: RAW_CRUST, roughness: 0.9 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.06;
      rim.castShadow = true;
      this.crustRimMat = rim.material;
      g.add(rim);
    } else if (id === 'sauce') {
      const sauce = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.33, 0.028, 26),
        new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.65 })
      );
      sauce.position.y = 0.078;
      sauce.castShadow = true;
      g.add(sauce);
    } else if (id === 'cheese') {
      const cheese = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.31, 0.03, 26),
        new THREE.MeshStandardMaterial({ color: RAW_CHEESE, roughness: 0.85 })
      );
      cheese.position.y = 0.105 + this.cheeseMats.length * 0.028;
      cheese.castShadow = true;
      this.cheeseMats.push(cheese.material);
      g.add(cheese);
      for (let i = 0; i < 7; i++) {
        const shred = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.014, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xf7e08a, roughness: 0.9 })
        );
        const a = i * 1.7 + index;
        shred.position.set(Math.cos(a) * 0.16, cheese.position.y + 0.02, Math.sin(a) * 0.16);
        shred.rotation.y = a;
        g.add(shred);
      }
    } else if (id === 'peppernut') {
      const count = this.steps.filter((s) => s === 'peppernut').length >= 1 ? 9 : 12;
      const batch = 10 + count;
      for (let i = 0; i < batch; i++) {
        const nut = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.048, 0),
          new THREE.MeshStandardMaterial({ color: i % 3 ? 0x6b4423 : 0x5a3a1e, roughness: 0.95 })
        );
        const a = i * 2.399;
        const r = 0.06 + Math.sqrt((i + 1) / batch) * 0.24;
        nut.position.set(Math.cos(a) * r, 0.145 + (i % 3) * 0.012, Math.sin(a) * r);
        nut.rotation.set(i * 1.3, i * 2.1, i);
        nut.castShadow = true;
        g.add(nut);
      }
    }
    return g;
  }

  startBake() {
    this.state = 'baking';
  }

  finishBake() {
    this.state = 'ready';
    const from = new THREE.Color(RAW_CRUST);
    const to = new THREE.Color(BAKED_CRUST);
    const cFrom = new THREE.Color(RAW_CHEESE);
    const cTo = new THREE.Color(BAKED_CHEESE);
    this.tweener.add({
      duration: 0.5,
      onUpdate: (k) => {
        if (this.crustMat) this.crustMat.color.copy(from).lerp(to, k);
        if (this.crustRimMat) this.crustRimMat.color.copy(from).lerp(to, k);
        for (const m of this.cheeseMats) m.color.copy(cFrom).lerp(cTo, k);
      },
    });
  }

  moveTo(x, y, z, duration, onComplete, arc = true) {
    const from = this.group.position.clone();
    const to = new THREE.Vector3(x, y, z);
    this.tweener.add({
      duration,
      ease: (k) => (arc ? k * k * (3 - 2 * k) : k),
      onUpdate: (k) => {
        this.group.position.lerpVectors(from, to, k);
        if (arc) this.group.position.y = from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 0.55;
      },
      onComplete,
    });
  }

  update(dt, time) {
    const hot = this.state === 'baking' || this.state === 'ready' || this.state === 'serving';
    for (const puff of this.steam) {
      if (!hot) {
        puff.visible = false;
        continue;
      }
      puff.visible = true;
      const k = (time * 0.45 + puff.userData.phase) % 1;
      puff.position.y = 0.16 + k * 0.55;
      puff.material.opacity = Math.sin(k * Math.PI) * (this.state === 'baking' ? 0.5 : 0.32);
      const s = 0.7 + k * 1.3;
      puff.scale.setScalar(s);
      puff.position.x = Math.cos(puff.userData.phase * 12 + time) * 0.14;
      puff.position.z = Math.sin(puff.userData.phase * 9 + time * 0.8) * 0.14;
    }
  }
}
