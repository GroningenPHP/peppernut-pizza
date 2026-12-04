# order-flow Specification

## Purpose
Defines the core restaurant loop: taking a customer's order, having the Easter Bunny assemble the pizza at the stations in recipe order, baking it in the oven, and having Santa deliver it to the customer.

## Requirements

### Requirement: Taking an order
The game SHALL let the player select a waiting customer to make that customer's order the active order, and SHALL place a fresh pizza on the prep counter when no pizza is in progress.

#### Scenario: Select a waiting customer
- **WHEN** the player clicks a waiting customer while no pizza is baking, ready or being served
- **THEN** that customer becomes the active customer, is highlighted with a ring, and the recipe panel lists the order's steps

#### Scenario: Switching to a customer with a compatible recipe
- **WHEN** a pizza is partly built and the player clicks another customer whose recipe starts with the steps already built
- **THEN** that customer becomes the active customer and the built steps are kept

#### Scenario: Switching to an incompatible customer
- **WHEN** a pizza is partly built and the player clicks a customer whose recipe does not start with the built steps
- **THEN** the switch is refused with a hint to finish or toss the current pizza

### Requirement: Building the pizza in recipe order
The game SHALL only accept station clicks that match the next step of the active order, and the Bunny SHALL walk to each accepted station and perform its action in sequence.

#### Scenario: Correct station
- **WHEN** the player clicks the station matching the next recipe step
- **THEN** the step is queued, the Bunny walks to the station, performs the action, and the layer appears on the pizza

#### Scenario: Wrong station
- **WHEN** the player clicks a station that is not the next recipe step
- **THEN** 10 points are deducted and a hint names the expected next step

#### Scenario: No active order
- **WHEN** the player clicks an ingredient station without an active customer
- **THEN** nothing is added and the player is told to click a customer first

### Requirement: Baking
The game SHALL bake a completed pizza when the player clicks the oven, and SHALL move it to the serving peel when baking finishes.

#### Scenario: Bake a finished pizza
- **WHEN** all recipe steps are on the pizza, the Bunny is idle, and the player clicks the oven
- **THEN** the Bunny carries the pizza into the oven, it bakes for 2.6 seconds with a glowing oven, then lands on the peel as ready

#### Scenario: Oven clicked too early
- **WHEN** the player clicks the oven before all recipe steps are on the pizza
- **THEN** baking does not start and the player is told to keep adding toppings

### Requirement: Serving
The game SHALL let the player serve a ready pizza by clicking a waiting customer, and Santa SHALL deliver it. Only one delivery SHALL be in progress at a time.

#### Scenario: Serve the matching order
- **WHEN** the pizza is ready and the player clicks a waiting customer whose order matches it
- **THEN** that customer stops losing patience, Santa fetches the pizza and delivers it, the customer celebrates and leaves, and points are awarded

#### Scenario: Serve the wrong order
- **WHEN** the pizza is ready and the player clicks a customer whose order does not match
- **THEN** 50 points are deducted, the streak resets, and the pizza stays on the peel

#### Scenario: Clicking another customer during delivery
- **WHEN** Santa is already delivering a pizza and the player clicks another customer
- **THEN** the click is ignored with a hint, and the first delivery completes normally

### Requirement: Trash
The game SHALL let the player discard a pizza that is not baking or being delivered.

#### Scenario: Toss a pizza
- **WHEN** a pizza is being built or is ready, the Bunny is idle, and the player clicks the trash bin
- **THEN** the Bunny dumps the pizza and the active order's progress restarts from the first step
