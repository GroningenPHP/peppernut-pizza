# Peppernut Pizza 🍕

A small 3D browser game: Santa serves, the Easter Bunny cooks, and hungry reindeer and bunnies want peppernut pizza.

**Play it:** https://groningenphp.github.io/peppernut-pizza/

This repo is a **practice project for spec-driven development with AI**. You don't need to understand all of the code. The point is to practise one habit: **write down what you want before you ask an AI to build it.**

---

## 1. Play the game first

Spend five minutes playing. You can't describe changes to a game you don't know.

1. **Click a customer** to take their order. Their speech bubble shows the toppings and a patience bar.
2. **Click the stations in order** (dough → sauce → cheese → peppernut). The Bunny hops over and cooks.
3. **Click the oven** to bake the pizza.
4. **Click the customer again** and Santa delivers it. Faster serves earn more points.

If a customer runs out of patience, you lose a life. You have three lives.

## 2. Run it on your own computer

You need [Git](https://git-scm.com/), [Node.js](https://nodejs.org/) and Python 3 (most computers already have Python).

```sh
git clone https://github.com/GroningenPHP/peppernut-pizza.git
cd peppernut-pizza
npm start
```

Open http://localhost:8080 in your browser. Press `Ctrl+C` in the terminal to stop the server.

> **Why not just double-click `index.html`?** Browsers block the kind of JavaScript files this game uses (ES modules) when you open them straight from disk. A small local web server fixes that.

There's no build step and nothing to install: you edit a file, save it, and refresh the browser.

---

## 3. What is spec-driven development?

When you ask an AI "make the game harder", it has to guess what you mean. Harder how? For whom? How will you know it worked? Usually it guesses *something*, writes a lot of code, and you can't easily tell whether the result is right.

Spec-driven development turns that around:

1. **Spec**: first you write down *what* should happen, in plain language with concrete examples.
2. **Build**: then the AI (or you) writes code to match the spec.
3. **Check**: you test the result against the examples in the spec.

The spec is the thing you and the AI agree on. If the code does something the spec doesn't say, one of them is wrong, and you get to decide which.

### What a spec looks like

This project uses [OpenSpec](https://github.com/Fission-AI/OpenSpec). The specs live in `openspec/specs/`. Here is a real piece of `openspec/specs/order-flow/spec.md`:

```markdown
### Requirement: Building the pizza in recipe order
The game SHALL only accept station clicks that match the next step of the
active order, and the Bunny SHALL walk to each accepted station and perform
its action in sequence.

#### Scenario: Wrong station
- **WHEN** the player clicks a station that is not the next recipe step
- **THEN** 10 points are deducted and a hint names the expected next step
```

- A **Requirement** is a rule the game must follow. `SHALL` means "must".
- A **Scenario** is a concrete example written as **WHEN** (something happens) → **THEN** (this is the result). Scenarios are the part you can actually test by playing.

**Exercise:** open the three spec files below, pick one scenario, and check in the game that it really works that way.

| Spec | What it covers |
| --- | --- |
| [`openspec/specs/order-flow/spec.md`](openspec/specs/order-flow/spec.md) | Taking orders, cooking, baking, serving, trash |
| [`openspec/specs/waves-and-scoring/spec.md`](openspec/specs/waves-and-scoring/spec.md) | Waves, patience, points, lives, high score |
| [`openspec/specs/deployment/spec.md`](openspec/specs/deployment/spec.md) | How the game is published to the web |

---

## 4. Make your own change, the spec-driven way

OpenSpec ships ready-made commands (called *skills*) for AI coding assistants. They're already installed in this repo under `.claude/skills/`. The flow has three steps:

```
  propose  ──▶  apply  ──▶  archive
 (write the     (build it)   (update the main
  plan + spec)                specs, file it away)
```

### Step 1: Propose

Tell the AI what you want, in one sentence:

```
/openspec-propose add a pepperoni topping that some customers order
```

The AI does **not** write code yet. It creates a folder in `openspec/changes/` containing:

- `proposal.md`: why you want this and what changes
- `specs/…/spec.md`: the new or changed requirements and scenarios (a "delta")
- `design.md`: how it will be built (for bigger changes)
- `tasks.md`: a checklist of small steps

**👉 This is the most important moment. Read what it wrote.** Is it what you meant? Are the scenarios right? Is anything missing, like "what happens if the customer leaves while the pepperoni is on"? Edit the files yourself, or ask the AI to change them. Fixing a misunderstanding here costs a minute. Fixing it after the code exists costs much more.

### Step 2: Apply

```
/openspec-apply-change
```

The AI works through `tasks.md` and ticks off each task as it goes. When it's done, **play the game and check every scenario** in your change. If something doesn't match, tell the AI which scenario fails.

### Step 3: Archive

```
/openspec-archive-change
```

This merges your change into the main specs in `openspec/specs/` and moves the change folder to `openspec/changes/archive/`. The main specs now describe the game as it really is, ready for the next person.

### Check your specs

To check that the spec files are written correctly:

```sh
npx @fission-ai/openspec validate --specs
```

---

## 5. Ideas to try

Start small. A good first change touches one thing you can see.

**Easy**
- Santa and the Bunny say random one-liners. Add your own (spec: when are they shown, and how often?).
- Make wrong-station mistakes cost 5 points instead of 10. Which scenario has to change?
- Add a pause button.

**Medium**
- A new topping (pepperoni, pineapple 🍍?) with its own station and recipes.
- Golden customers who pay double but have less patience.
- A sound effect when a pizza is served.

**Harder**
- Two pizzas at once: one in the oven while the Bunny builds the next.
- A daily challenge with a fixed sequence of customers, so everyone gets the same game.
- Keyboard controls (`1`–`4` for stations, `O` for the oven).

For each idea, first try to write **one WHEN/THEN scenario** yourself on paper. If you can't, you don't know yet what you want, and neither will the AI.

---

## 6. Tips for working with AI

- **Small steps.** One change per proposal. "Add pepperoni" is fine. "Add pepperoni, sounds and multiplayer" is three proposals.
- **Read before you accept.** You're responsible for what goes into the code, not the AI.
- **Be concrete.** "Customers should be more patient" is vague. "In wave 1 a customer waits at least 60 seconds" is something you can test.
- **When it breaks, describe what you saw.** "When I click the oven twice, the pizza disappears" helps far more than "it's broken".
- **Use the browser console.** Press `F12` and open the *Console* tab. Red errors there are great to paste back to the AI.
- **Commit often.** `git add -A && git commit -m "..."` after each working step, so you can always go back.

---

## How the code is organised

You don't need this to get started, but it helps when you (or the AI) look for something.

| File | What it does |
| --- | --- |
| `index.html` | The page: score display, start and game-over screens |
| `styles.css` | Looks of the text overlay (bubbles, score, buttons) |
| `src/main.js` | Starts everything and runs the game loop (about 60 times per second) |
| `src/game.js` | **The rules**: orders, baking, serving, waves, scoring. Most changes start here. |
| `src/customers.js` | The animal customers, their patience, and the **recipes** |
| `src/pizza.js` | The pizza and its toppings |
| `src/characters.js` | Santa and the Bunny and their animations |
| `src/kitchen.js` | The 3D restaurant and where each station stands |
| `src/scene.js` | Camera, lights, and detecting what you click |
| `src/ui.js` | Updates the text overlay |
| `src/tweens.js` | Small helper for smooth animations |

The 3D graphics use [three.js](https://threejs.org/), loaded from the internet, so there's nothing to install.

## Publishing

Every push to `main` automatically publishes the game to GitHub Pages using [`.github/workflows/pages.yml`](.github/workflows/pages.yml). Want your own copy online? Fork the repo, go to **Settings → Pages**, set **Source** to **GitHub Actions**, and push a commit.
