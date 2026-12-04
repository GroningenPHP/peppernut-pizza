# Peppernut Pizza 🍕

A small 3D restaurant game for the browser. Santa serves, the Easter Bunny cooks, and a crowd of hungry reindeer and bunnies want peppernut pizza.

**Play it:** https://groningenphp.github.io/peppernut-pizza/

## How to play

1. **Click a customer** to take their order. Their speech bubble shows the toppings and a patience bar.
2. **Click the stations in order** (dough → sauce → cheese → peppernut). The Bunny hops over and adds each layer.
3. When every topping is on, **click the oven** to bake the pizza.
4. **Click the customer again** and Santa delivers it. The faster you serve, the more points you get.

- A wrong station costs 10 points, and serving the wrong pizza costs 50.
- If a customer runs out of patience they storm off and you lose a life. You have three lives.
- Correct serves in a row build a streak multiplier, up to ×3.
- Each wave brings more customers with less patience. Clearing a wave earns a 50-point bonus.
- Made a mistake? Click the **trash bin** to start the pizza over.

## Running locally

The game is plain HTML, CSS and ES modules with no build step. three.js is loaded from a CDN, so all you need is a static file server:

```sh
npm start          # runs: python3 -m http.server 8080
```

Then open http://localhost:8080. Opening `index.html` directly from disk won't work, because browsers block ES modules on `file://` URLs.

## Project layout

| Path | What it does |
| --- | --- |
| `index.html` | Page shell, HUD and title/game-over screens, and the three.js import map |
| `styles.css` | HUD, speech bubbles, toasts and screens |
| `src/main.js` | Wires everything together and runs the render loop |
| `src/game.js` | Game state machine: orders, baking, serving, waves, scoring |
| `src/scene.js` | Renderer, camera, lights and pointer picking |
| `src/kitchen.js` | The restaurant model, stations and named positions ("spots") |
| `src/characters.js` | Santa and the Bunny, plus their action animations |
| `src/customers.js` | Customer models, patience, movement, and recipes |
| `src/pizza.js` | The pizza being built, its layers and baking |
| `src/ui.js` | DOM overlay: HUD, recipe panel, bubbles and popups |
| `src/tweens.js` | A tiny tweening helper |

## Deployment

Every push to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which publishes `index.html`, `styles.css` and `src/` to GitHub Pages.

## Specs (OpenSpec)

Behaviour is documented with [OpenSpec](https://github.com/Fission-AI/OpenSpec) in `openspec/`:

- `openspec/specs/` holds the current specs: `order-flow`, `waves-and-scoring` and `deployment`.
- `openspec/changes/` holds proposed changes, each with a proposal, tasks and spec deltas.

To propose a change with an AI assistant, use the OpenSpec skills installed in `.claude/skills/` (for example `/openspec-propose "add a pepperoni topping"`). To check the specs, run:

```sh
npx @fission-ai/openspec validate --specs
```
