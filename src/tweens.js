export const linear = (k) => k;

export const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);

export const easeInCubic = (k) => k * k * k;

export const easeInOutCubic = (k) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

export const easeOutBack = (k) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

export const easeOutElastic = (k) => {
  if (k === 0 || k === 1) return k;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * c4) + 1;
};

export class Tweener {
  constructor() {
    this.items = [];
  }

  add(opts) {
    const item = {
      t: -(opts.delay || 0),
      duration: Math.max(opts.duration || 0.001, 0.001),
      ease: opts.ease || easeInOutCubic,
      onUpdate: opts.onUpdate || null,
      onComplete: opts.onComplete || null,
      tag: opts.tag || null,
    };
    this.items.push(item);
    return item;
  }

  to(target, props, duration, opts = {}) {
    const start = {};
    for (const key in props) start[key] = target[key];
    return this.add({
      duration,
      delay: opts.delay,
      ease: opts.ease,
      tag: opts.tag,
      onUpdate: (k) => {
        for (const key in props) {
          target[key] = start[key] + (props[key] - start[key]) * k;
        }
      },
      onComplete: opts.onComplete,
    });
  }

  byTag(tag) {
    return this.items.some((i) => i.tag === tag);
  }

  cancelTag(tag) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (this.items[i].tag === tag) this.items.splice(i, 1);
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.t += dt;
      if (item.t < 0) continue;
      const k = Math.min(item.t / item.duration, 1);
      if (item.onUpdate) item.onUpdate(item.ease(k));
      if (k >= 1) {
        if (item.onComplete) item.onComplete();
        this.items.splice(i, 1);
      }
    }
  }
}
