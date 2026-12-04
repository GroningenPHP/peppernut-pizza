import { STEP_META } from './pizza.js';

export class UI {
  constructor() {
    this.el = {
      hud: document.getElementById('hud'),
      score: document.getElementById('hud-score'),
      streak: document.getElementById('hud-streak'),
      lives: document.getElementById('hud-lives'),
      wave: document.getElementById('hud-wave'),
      served: document.getElementById('hud-served'),
      waiting: document.getElementById('hud-waiting'),
      recipePanel: document.getElementById('recipe-panel'),
      recipeHeading: document.getElementById('recipe-heading'),
      recipeSteps: document.getElementById('recipe-steps'),
      toast: document.getElementById('toast'),
      banner: document.getElementById('wave-banner'),
      bubbleLayer: document.getElementById('bubble-layer'),
      popupLayer: document.getElementById('popup-layer'),
      screenTitle: document.getElementById('screen-title'),
      screenGameover: document.getElementById('screen-gameover'),
      finalScore: document.getElementById('final-score'),
      gameoverStats: document.getElementById('gameover-stats'),
      gameoverHigh: document.getElementById('gameover-highscore'),
      titleHigh: document.getElementById('title-highscore'),
      btnStart: document.getElementById('btn-start'),
      btnRestart: document.getElementById('btn-restart'),
    };

    this.bubbles = new Map();
    this.toastTimer = null;
    this.bannerTimer = null;
    this.quipTimers = {};

    this.onStart = null;
    this.onRestart = null;

    this.el.btnStart.addEventListener('click', () => {
      if (this.onStart) this.onStart();
    });
    this.el.btnRestart.addEventListener('click', () => {
      if (this.onRestart) this.onRestart();
    });
  }

  showHUD() {
    this.el.hud.classList.remove('hidden');
    this.el.recipePanel.classList.remove('hidden');
  }

  hideHUD() {
    this.el.hud.classList.add('hidden');
    this.el.recipePanel.classList.add('hidden');
  }

  setScore(n) {
    this.el.score.textContent = String(Math.round(n));
  }

  setStreak(mult) {
    this.el.streak.textContent = '\u00D7' + mult.toFixed(1);
  }

  setLives(n) {
    this.el.lives.textContent = '\u2665'.repeat(Math.max(0, n)) + '\u2661'.repeat(Math.max(0, 3 - n));
  }

  setWave(n) {
    this.el.wave.textContent = String(n);
  }

  setServed(n) {
    this.el.served.textContent = String(n);
  }

  setWaiting(n) {
    this.el.waiting.textContent = String(n);
  }

  showRecipe(order, builtCount) {
    if (!order) {
      this.el.recipeHeading.textContent = 'Take an order';
      this.el.recipeSteps.innerHTML = '<li style="opacity:.7">Click a customer</li>';
      return;
    }
    this.el.recipeHeading.textContent = 'Order: ' + order.name;
    const html = order.steps
      .map((step, i) => {
        const meta = STEP_META[step];
        let cls = '';
        if (i < builtCount) cls = 'done';
        else if (i === builtCount) cls = 'current';
        return `<li class="${cls}"><span class="dot" style="background:${meta.color}"></span>${meta.label}</li>`;
      })
      .join('');
    this.el.recipeSteps.innerHTML = html;
  }

  toast(msg, kind = '') {
    const t = this.el.toast;
    t.textContent = msg;
    t.className = kind;
    t.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      t.classList.add('hidden');
    }, 2600);
  }

  banner(text, ms = 1800) {
    const b = this.el.banner;
    b.textContent = text;
    b.classList.remove('hidden');
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      b.classList.add('hidden');
    }, ms);
  }

  popup(text, x, y, cls = '') {
    const p = document.createElement('div');
    p.className = 'popup ' + cls;
    p.textContent = text;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    this.el.popupLayer.appendChild(p);
    setTimeout(() => p.remove(), 1050);
  }

  makeCustomerBubble(customer) {
    const el = document.createElement('div');
    el.className = 'bubble';
    const icons = customer.order.steps
      .map((s) => `<i style="background:${STEP_META[s].color}"></i>`)
      .join('');
    el.innerHTML = `
      <div class="name-tag">${customer.name}</div>
      <div class="order-icons">${icons}</div>
      <div class="patience"><i></i></div>
    `;
    this.el.bubbleLayer.appendChild(el);
    const bar = el.querySelector('.patience i');
    const iconsEls = Array.from(el.querySelectorAll('.order-icons i'));
    const entry = {
      el,
      customer,
      update: (screen, ratio, progress, active) => {
        if (!screen.visible) {
          el.style.display = 'none';
          return;
        }
        el.style.display = '';
        el.style.left = screen.x + 'px';
        el.style.top = screen.y + 'px';
        el.classList.toggle('active', !!active);
        bar.style.width = Math.round(ratio * 100) + '%';
        bar.classList.toggle('mid', ratio <= 0.55 && ratio > 0.28);
        bar.classList.toggle('low', ratio <= 0.28);
        iconsEls.forEach((ic, i) => {
          ic.classList.toggle('on', active && i < progress);
        });
      },
      remove: () => el.remove(),
    };
    this.bubbles.set('c' + customer.id, entry);
    return entry;
  }

  removeCustomerBubble(id) {
    const key = 'c' + id;
    const b = this.bubbles.get(key);
    if (b) {
      b.remove();
      this.bubbles.delete(key);
    }
  }

  quip(performer, name, text) {
    const key = 'q_' + name.toLowerCase();
    let entry = this.bubbles.get(key);
    if (!entry) {
      const el = document.createElement('div');
      el.className = 'bubble performer';
      el.innerHTML = `<div class="name-tag"></div><div class="quip"></div>`;
      el.querySelector('.name-tag').textContent = name;
      this.el.bubbleLayer.appendChild(el);
      entry = {
        el,
        anchor: null,
        update: (screen) => {
          if (!screen.visible) {
            el.style.display = 'none';
            return;
          }
          el.style.display = '';
          el.style.left = screen.x + 'px';
          el.style.top = screen.y + 'px';
        },
        remove: () => el.remove(),
      };
      this.bubbles.set(key, entry);
    }
    entry.el.querySelector('.quip').textContent = text;
    entry.anchor = performer;
    clearTimeout(this.quipTimers[key]);
    this.quipTimers[key] = setTimeout(() => {
      const e = this.bubbles.get(key);
      if (e) {
        e.remove();
        this.bubbles.delete(key);
      }
    }, 3400);
  }

  clearBubbles() {
    for (const [, b] of this.bubbles) b.remove();
    this.bubbles.clear();
    clearTimeout(this.quipTimers.q_santa);
    clearTimeout(this.quipTimers.q_bunny);
  }

  showTitle(highScore) {
    this.el.screenTitle.classList.remove('hidden');
    this.el.screenGameover.classList.add('hidden');
    this.el.titleHigh.textContent = highScore > 0 ? 'Best so far: ' + highScore : '';
  }

  hideTitle() {
    this.el.screenTitle.classList.add('hidden');
  }

  showGameOver(score, highScore, stats) {
    this.el.finalScore.textContent = String(Math.round(score));
    this.el.gameoverStats.innerHTML = stats;
    this.el.gameoverHigh.textContent =
      score >= highScore && score > 0 ? 'New record!' : 'Best: ' + highScore;
    this.el.screenGameover.classList.remove('hidden');
  }

  hideGameOver() {
    this.el.screenGameover.classList.add('hidden');
  }
}
