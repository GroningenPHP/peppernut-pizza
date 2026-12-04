import * as THREE from 'three';
import { pickRecipe } from './customers.js';
import { STEP_META } from './pizza.js';

const BAKE_TIME = 2.6;

const STATION_ACTION = {
  dough: 'knead',
  sauce: 'pour',
  cheese: 'sprinkle',
  peppernut: 'rain',
};

const SANTA_QUIPS = [
  'Ho ho ho! That\u2019s a spicy meatball!',
  'Santa\u2019s slice is nice!',
  'Order up \u2014 delivery in a sack!',
  'Buon appetito, my friends!',
  'More peppernuts? Coming right up!',
];

const BUNNY_QUIPS = [
  'Somebunny\u2019s hungry!',
  'Hop to it, chef!',
  'Eggs-tra peppernuts, anyone?',
  'Whisk me away\u2026',
  'Carrots? This is a pizzeria!',
];

const HIGH_SCORE_KEY = 'peppernut-pizza-highscore';

export class Game {
  constructor(deps) {
    this.scene = deps.scene;
    this.spots = deps.spots;
    this.pizza = deps.pizza;
    this.bunny = deps.bunny;
    this.santa = deps.santa;
    this.customers = deps.customers;
    this.ui = deps.ui;
    this.sceneMgr = deps.sceneMgr;
    this.animated = deps.animated;
    this.tweener = deps.tweener;

    this.state = 'title';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.served = 0;
    this.wave = 0;
    this.activeCustomer = null;
    this.pendingSteps = [];
    this.plannedCount = 0;
    this.waveCount = 0;
    this.spawnedThisWave = 0;
    this.resolvedThisWave = 0;
    this.spawnInterval = 3;
    this.patienceMax = 25;
    this.spawnTimer = 0;
    this.breakTimer = 0;
    this.overTimer = 0;
    this.gameOverShown = false;
    this.bakeTimer = 0;
    this.quipTimer = 10;
    this.hintTimer = 0;
    this.lastRecipeSig = '';
    this.bubbleByCustomer = new Map();
    this.bestStreak = 0;

    this.highScore = 0;
    try {
      this.highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch (e) {
      // storage unavailable (private mode / blocked); high score just won't persist
    }
    this._v = new THREE.Vector3();
  }

  multiplier() {
    return Math.min(1 + this.streak * 0.1, 3);
  }

  start() {
    for (const c of [...this.customers.customers]) c.dispose();
    this.customers.customers.length = 0;
    this.customers.setActive(null);
    this.ui.clearBubbles();
    this.bubbleByCustomer.clear();

    this.pizza.reset();
    this.bunny.clearQueue();
    this.bunny.carrying = false;
    this.bunny.root.position.set(this.spots.bunnyHome.x, 0, this.spots.bunnyHome.z);
    this.bunny.root.rotation.y = 0;
    this.santa.clearQueue();
    this.santa.carrying = false;
    this.santa.root.position.set(this.spots.santaHome.x, 0, this.spots.santaHome.z);
    this.santa.root.rotation.y = 0;

    this.pendingSteps = [];
    this.plannedCount = 0;
    this.activeCustomer = null;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.served = 0;
    this.wave = 1;
    this.gameOverShown = false;
    this.bakeTimer = 0;
    this.quipTimer = 8;
    this.hintTimer = 1.2;
    this.lastRecipeSig = '';

    this.sceneMgr.setOvenGlow(0);
    if (this.animated.ovenGlass) this.animated.ovenGlass.material.emissiveIntensity = 0;

    this.setupWave();
    this.state = 'playing';
    this.ui.hideTitle();
    this.ui.hideGameOver();
    this.ui.showHUD();
    this.ui.showRecipe(null, 0);
    this.refreshHUD();
    this.ui.banner('Wave 1', 1600);
  }

  setupWave() {
    // One pizza takes roughly 15s from order to plate, so patience and
    // spawn pacing are tuned around that throughput.
    this.waveCount = 3 + this.wave;
    this.spawnInterval = Math.max(5, 11 - 0.8 * (this.wave - 1));
    this.patienceMax = Math.max(38, 75 - 4 * (this.wave - 1));
    this.spawnedThisWave = 0;
    this.resolvedThisWave = 0;
    this.spawnTimer = 1.0;
  }

  refreshHUD() {
    this.ui.setScore(this.score);
    this.ui.setStreak(this.multiplier());
    this.ui.setLives(this.lives);
    this.ui.setWave(this.wave);
    this.ui.setServed(this.served);
    this.ui.setWaiting(this.customers.waiting.length);
  }

  toastAt(text, worldPos, cls = '') {
    const s = this.sceneMgr.project(worldPos);
    if (s.visible) this.ui.popup(text, s.x, s.y, cls);
  }

  penalty(amount, msg) {
    this.score = Math.max(0, this.score - amount);
    if (msg) this.ui.toast(msg, 'warn');
    this.refreshHUD();
  }

  spawnCustomer() {
    const recipe = pickRecipe(this.wave);
    const customer = this.customers.spawn(recipe, this.patienceMax);
    if (!customer) return false;
    customer.root.userData.interact = { type: 'customer', ref: customer };
    const bubble = this.ui.makeCustomerBubble(customer);
    this.bubbleByCustomer.set(customer.id, bubble);
    this.spawnedThisWave++;
    return true;
  }

  resolveCustomer(customer, kind) {
    this.resolvedThisWave++;
    const bubble = this.bubbleByCustomer.get(customer.id);
    if (bubble) {
      bubble.remove();
      this.ui.bubbles.delete('c' + customer.id);
      this.bubbleByCustomer.delete(customer.id);
    }
    if (this.activeCustomer === customer) {
      this.activeCustomer = null;
      this.customers.setActive(null);
    }
    if (kind === 'served') this.served++;
  }

  onImpatient(customer) {
    if (this.state !== 'playing') {
      this.resolveCustomer(customer, 'angry');
      return;
    }
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.score = Math.max(0, this.score - 25);
    this.resolveCustomer(customer, 'angry');
    if (this.pizza.state === 'building') {
      this.pendingSteps = [];
      this.plannedCount = 0;
      this.pizza.reset();
      this.ui.showRecipe(null, 0);
    }
    this.ui.toast(customer.name + ' stormed off! \u20141 \u2665', 'warn');
    customer.anchor.getWorldPosition(this._v);
    this.toastAt('\u201325', this._v, 'bad');
    this.bunny.reaction('sad');
    this.santa.reaction('sad');
    this.refreshHUD();
    if (this.lives <= 0) this.triggerGameOver();
  }

  onExit(customer) {
    const bubble = this.bubbleByCustomer.get(customer.id);
    if (bubble) {
      bubble.remove();
      this.ui.bubbles.delete('c' + customer.id);
      this.bubbleByCustomer.delete(customer.id);
    }
  }

  onStation(id) {
    if (this.state !== 'playing') return;
    if (id === 'oven') return this.onOven();
    if (id === 'trash') return this.onTrash();
    this.tryAddStep(id);
  }

  tryAddStep(id) {
    const pizza = this.pizza;
    if (pizza.state === 'baking') {
      this.ui.toast('The pizza is baking!');
      return;
    }
    if (pizza.state === 'ready' || pizza.state === 'serving') {
      this.ui.toast('Serve the pizza first!');
      return;
    }
    if (!this.activeCustomer) {
      this.ui.toast('Click a customer to take their order');
      return;
    }
    if (this.pendingSteps.length >= 4) return;

    const recipe = this.activeCustomer.order;
    const expectedIndex = this.plannedCount;
    if (expectedIndex >= recipe.steps.length) {
      this.ui.toast('Ready for the oven!', 'good');
      return;
    }
    if (id !== recipe.steps[expectedIndex]) {
      this.penalty(10, 'Not yet \u2014 next: ' + STEP_META[recipe.steps[expectedIndex]].label);
      this.bunny.reaction('surprised');
      this.bunny.root.getWorldPosition(this._v);
      this._v.y += 1.6;
      this.toastAt('\u201310', this._v, 'bad');
      return;
    }
    this.plannedCount++;
    this.pendingSteps.push(id);
    this.processNextStep();
  }

  processNextStep() {
    if (this.bunny.busy || !this.pendingSteps.length || this.pizza.state !== 'building') return;
    const id = this.pendingSteps.shift();
    const station = this.spots.stations[id];
    this.bunny.moveTo(station.stand.x, station.stand.z, () => {
      this.bunny.act(STATION_ACTION[id], () => {
        if (this.pizza.state !== 'building') {
          this.processNextStep();
          return;
        }
        this.pizza.addStep(id, () => {
          const recipe = this.activeCustomer ? this.activeCustomer.order : null;
          if (recipe && this.pizza.steps.length >= recipe.steps.length) {
            this.ui.toast('Ready for the oven!', 'good');
          }
          this.processNextStep();
        });
      });
    });
  }

  onOven() {
    const pizza = this.pizza;
    if (pizza.state === 'baking') {
      this.ui.toast('It\u2019s baking\u2026');
      return;
    }
    if (pizza.state === 'ready' || pizza.state === 'serving') {
      this.ui.toast('Pizza is ready \u2014 click the customer!');
      return;
    }
    if (pizza.state !== 'building') {
      this.ui.toast('Build a pizza first!');
      return;
    }
    if (!this.activeCustomer) {
      this.ui.toast('Take an order first!');
      return;
    }
    if (pizza.steps.length !== this.activeCustomer.order.steps.length) {
      this.ui.toast('Not done yet \u2014 keep adding toppings');
      return;
    }
    if (this.bunny.busy || this.pendingSteps.length) {
      this.ui.toast('The Bunny is still cooking!');
      return;
    }

    const prepStand = this.spots.prep.stand;
    const ovenStand = this.spots.stations.oven.stand;
    const ovenIn = this.spots.ovenIn;

    this.bunny.moveTo(prepStand.x, prepStand.z, () => {
      if (this.pizza.state !== 'building') return;
      this.bunny.act('fetch', () => {
        if (this.pizza.state !== 'building') return;
        this.bunny.carryAnchor.add(pizza.group);
        pizza.group.position.set(0, 0, 0);
        pizza.group.rotation.set(0, 0, 0);
        this.bunny.moveTo(ovenStand.x, ovenStand.z, () => {
          if (this.pizza.state !== 'building') return;
          this.bunny.act('slide', () => {
            if (this.pizza.state !== 'building') return;
            this.scene.attach(pizza.group);
            pizza.moveTo(ovenIn.x, ovenIn.y, ovenIn.z, 0.4, () => {
              pizza.startBake();
              this.bakeTimer = BAKE_TIME;
              this.ui.toast('Baking\u2026', 'good');
            });
          });
        });
      });
    });
  }

  onTrash() {
    const pizza = this.pizza;
    if (pizza.state === 'empty') {
      this.ui.toast('Nothing to throw away');
      return;
    }
    if (pizza.state === 'baking') {
      this.ui.toast('It\u2019s baking \u2014 hands off!');
      return;
    }
    if (pizza.state === 'serving') {
      this.ui.toast('Santa is already delivering it!');
      return;
    }
    if (this.bunny.busy || this.pendingSteps.length) {
      this.ui.toast('The Bunny is busy!');
      return;
    }
    const stand = this.spots.stations.trash.stand;
    this.bunny.moveTo(stand.x, stand.z, () => {
      this.bunny.act('dump', () => {
        this.pizza.reset();
        this.pendingSteps = [];
        this.plannedCount = 0;
        this.ui.showRecipe(this.activeCustomer ? this.activeCustomer.order : null, 0);
        this.ui.toast('Tossed!');
      });
    });
  }

  onCustomer(customer) {
    if (this.state !== 'playing' || customer.state !== 'waiting') return;

    if (this.pizza.state === 'ready') {
      this.tryServe(customer);
      return;
    }
    if (this.pizza.state === 'baking') {
      this.ui.toast('Pizza is baking \u2014 one moment!');
      return;
    }
    if (this.pizza.state === 'serving') {
      this.ui.toast('Santa is on the way \u2014 one moment!');
      return;
    }

    if (this.activeCustomer === customer) return;

    if (this.bunny.busy || this.pendingSteps.length) {
      this.ui.toast('The Bunny is mid-order!');
      return;
    }

    if (this.pizza.state === 'building' && this.pizza.steps.length > 0) {
      const built = this.pizza.steps;
      const recipe = customer.order.steps;
      const isPrefix =
        built.length <= recipe.length && built.every((s, i) => s === recipe[i]);
      if (!isPrefix) {
        this.ui.toast('Finish this pizza first (or toss it)');
        return;
      }
    }

    this.activeCustomer = customer;
    this.customers.setActive(customer);
    if (this.pizza.state === 'empty') {
      const prep = this.spots.prep;
      this.pizza.spawnAt(prep.x, prep.y, prep.z);
      this.plannedCount = 0;
    }
    this.lastRecipeSig = '';
    this.ui.showRecipe(customer.order, this.pizza.steps.length);
    this.ui.toast(customer.name + ' orders: ' + customer.order.name, 'good');
  }

  tryServe(customer) {
    const pizza = this.pizza;
    if (pizza.state !== 'ready') return;
    const steps = pizza.steps;
    const want = customer.order.steps;
    const match = steps.length === want.length && steps.every((s, i) => s === want[i]);

    if (!match) {
      this.penalty(50, 'Wrong order! That\u2019s not ' + customer.name + '\u2019s pizza');
      this.streak = 0;
      customer.anchor.getWorldPosition(this._v);
      this.toastAt('\u201350', this._v, 'bad');
      this.bunny.reaction('sad');
      this.refreshHUD();
      return;
    }

    const ratio = customer.patienceRatio;
    const mult = this.multiplier();
    const gain = Math.round((100 + 100 * ratio) * mult);
    const slot = customer.slot;
    customer.claim();
    pizza.state = 'serving';

    this.santa.clearQueue();
    this.santa.carrying = false;

    this.santa.moveTo(this.spots.peel.stand.x, this.spots.peel.stand.z, () => {
      if (this.pizza.state !== 'serving') return;
      this.santa.act('fetch', () => {
        if (this.pizza.state !== 'serving') {
          this.santa.carrying = false;
          return;
        }
        this.santa.handAnchor.add(pizza.group);
        pizza.group.position.set(0, 0, 0);
        pizza.group.rotation.set(0, 0, 0);
        this.santa.carrying = true;
        this.santa.moveTo(slot.x, slot.z, () => {
          this.santa.act('give', () => {
            this.santa.carrying = false;
            this.finishServe(customer, gain, mult);
          }, 0);
        }, 3.2);
      }, Math.PI);
    });
  }

  finishServe(customer, gain, mult) {
    const wasActive = this.activeCustomer === customer;
    this.score += gain;
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.pizza.reset();
    this.plannedCount = 0;

    if (wasActive) {
      this.activeCustomer = null;
      this.customers.setActive(null);
      this.lastRecipeSig = '';
      this.ui.showRecipe(null, 0);
    }

    this.resolveCustomer(customer, 'served');
    customer.serve();

    customer.anchor.getWorldPosition(this._v);
    this.toastAt('+' + gain + (mult > 1 ? '  \u00D7' + mult.toFixed(1) : ''), this._v, 'big');
    this.santa.bubbleAnchor.getWorldPosition(this._v);
    this.toastAt('HA HA!', this._v, 'haha');

    this.santa.reaction('laugh');
    this.bunny.reaction('laugh');
    this.refreshHUD();
  }

  pick(interact) {
    if (this.state !== 'playing') return;
    if (interact.type === 'station') this.onStation(interact.id);
    else if (interact.type === 'customer' && interact.ref) this.onCustomer(interact.ref);
  }

  triggerGameOver() {
    if (this.state === 'over') return;
    this.state = 'over';
    this.overTimer = 1.15;
    this.pendingSteps = [];
    this.ui.banner('Closing time!', 1400);
    this.bunny.reaction('sad');
    this.santa.reaction('sad');
  }

  finishGameOver() {
    this.gameOverShown = true;
    if (this.score > this.highScore) {
      this.highScore = Math.round(this.score);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
      } catch (e) {
        // ignore
      }
    }
    const stats =
      'Waves survived: <b>' +
      Math.max(0, this.wave - 1) +
      '</b><br>Pizzas served: <b>' +
      this.served +
      '</b><br>Best streak: <b>' +
      this.bestStreak +
      '</b>';
    this.ui.showGameOver(this.score, this.highScore, stats);
    this.ui.hideHUD();
  }

  quip() {
    const useSanta = Math.random() < 0.5;
    if (useSanta) {
      const text = SANTA_QUIPS[Math.floor(Math.random() * SANTA_QUIPS.length)];
      this.ui.quip(this.santa.bubbleAnchor, 'Santa', text);
    } else {
      const text = BUNNY_QUIPS[Math.floor(Math.random() * BUNNY_QUIPS.length)];
      this.ui.quip(this.bunny.bubbleAnchor, 'Bunny', text);
    }
    this.quipTimer = 13 + Math.random() * 9;
  }

  update(dt, time) {
    if (this.state === 'playing') {
      this.updatePlaying(dt, time);
    } else if (this.state === 'break') {
      this.breakTimer -= dt;
      if (this.breakTimer <= 0) {
        this.wave++;
        this.setupWave();
        this.state = 'playing';
        this.ui.banner('Wave ' + this.wave, 1500);
      }
    } else if (this.state === 'over') {
      this.overTimer -= dt;
      if (this.overTimer <= 0 && !this.gameOverShown) this.finishGameOver();
    }

    if (this.state !== 'title') this.refreshHUD();
    this.updateBubbles();
  }

  updatePlaying(dt, time) {
    if (this.pizza.state === 'baking') {
      this.bakeTimer -= dt;
      const flicker = 0.75 + Math.sin(time * 17) * 0.12 + Math.sin(time * 7) * 0.1;
      this.sceneMgr.setOvenGlow(1);
      if (this.animated.ovenGlass) this.animated.ovenGlass.material.emissiveIntensity = flicker;
      if (this.bakeTimer <= 0) {
        this.pizza.finishBake();
        const peel = this.spots.peel;
        this.pizza.moveTo(peel.x, peel.y, peel.z, 0.5, () => {
          this.ui.toast('Ready! Click the customer to serve', 'good');
        });
        this.sceneMgr.setOvenGlow(0);
        if (this.animated.ovenGlass) this.animated.ovenGlass.material.emissiveIntensity = 0.12;
      }
    }

    if (this.spawnedThisWave < this.waveCount) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const spawned = this.spawnCustomer();
        this.spawnTimer = spawned ? this.spawnInterval : 0.35;
      }
    }

    if (
      this.spawnedThisWave >= this.waveCount &&
      this.resolvedThisWave >= this.waveCount
    ) {
      this.state = 'break';
      this.breakTimer = 2.7;
      this.ui.banner('Wave ' + this.wave + ' cleared!', 2200);
      this.score += 50;
      this.ui.toast('+50 wave bonus!', 'good');
      this.refreshHUD();
      return;
    }

    this.quipTimer -= dt;
    if (this.quipTimer <= 0) this.quip();

    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0 && !this.activeCustomer && this.pizza.state === 'empty') {
        this.ui.toast('Click a customer to take an order');
      }
    }

    if (this.activeCustomer) {
      const sig = this.activeCustomer.id + ':' + this.pizza.steps.length;
      if (sig !== this.lastRecipeSig) {
        this.lastRecipeSig = sig;
        this.ui.showRecipe(this.activeCustomer.order, this.pizza.steps.length);
      }
    }
  }

  updateBubbles() {
    const project = (v) => this.sceneMgr.project(v);
    for (const [, entry] of this.ui.bubbles) {
      if (entry.customer) {
        const c = entry.customer;
        if (c.dead) continue;
        c.anchor.getWorldPosition(this._v);
        const active = this.activeCustomer === c;
        const progress = active ? this.pizza.steps.length : 0;
        entry.update(
          project(this._v),
          c.patienceRatio,
          progress,
          active && this.pizza.state === 'building'
        );
      } else if (entry.anchor) {
        entry.anchor.getWorldPosition(this._v);
        entry.update(project(this._v));
      }
    }
  }
}
