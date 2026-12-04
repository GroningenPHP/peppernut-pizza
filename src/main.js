import * as THREE from 'three';
import { SceneManager } from './scene.js';
import { buildKitchen } from './kitchen.js';
import { Pizza } from './pizza.js';
import { Bunny, Santa } from './characters.js';
import { CustomerManager } from './customers.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { Tweener } from './tweens.js';

const canvas = document.getElementById('game-canvas');
const sceneMgr = new SceneManager(canvas);
const tweener = new Tweener();
const kitchen = buildKitchen(sceneMgr.scene);

const customerLayer = new THREE.Group();
sceneMgr.scene.add(customerLayer);

const pizza = new Pizza(tweener, sceneMgr.scene);
const bunny = new Bunny();
const santa = new Santa();
bunny.root.position.set(kitchen.spots.bunnyHome.x, 0, kitchen.spots.bunnyHome.z);
santa.root.position.set(kitchen.spots.santaHome.x, 0, kitchen.spots.santaHome.z);
sceneMgr.scene.add(bunny.root);
sceneMgr.scene.add(santa.root);

const ui = new UI();
const customers = new CustomerManager({
  scene: customerLayer,
  spots: kitchen.spots,
  tweener,
  onImpatient: (c) => game.onImpatient(c),
  onExit: (c) => game.onExit(c),
});

const game = new Game({
  scene: sceneMgr.scene,
  spots: kitchen.spots,
  pizza,
  bunny,
  santa,
  customers,
  ui,
  sceneMgr,
  animated: kitchen.animated,
  tweener,
});

sceneMgr.pickRoots = [...kitchen.interactables, customerLayer];
sceneMgr.onPick = (interact) => game.pick(interact);

ui.onStart = () => game.start();
ui.onRestart = () => game.start();
ui.showTitle(game.highScore);

const clock = new THREE.Clock();
let time = 0;

window.__pp = {
  game,
  sceneMgr,
  bunny,
  santa,
  customers,
  pizza,
  project: (x, y, z) => sceneMgr.project(new THREE.Vector3(x, y, z)),
};

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;

  tweener.update(dt);
  sceneMgr.update(dt);
  bunny.update(dt, time);
  santa.update(dt, time);
  customers.update(dt, time);
  pizza.update(dt, time);
  game.update(dt, time);
  sceneMgr.render();
}

loop();
