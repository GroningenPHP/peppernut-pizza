# waves-and-scoring Specification

## Purpose
Defines how customers arrive in waves, how patience and lives work, how points and streaks are calculated, and how the high score is kept.

## Requirements

### Requirement: Waves
The game SHALL run in numbered waves. Wave `n` SHALL spawn `3 + n` customers, one every `max(5, 11 - 0.8 * (n - 1))` seconds, into at most 4 counter slots.

#### Scenario: Wave cleared
- **WHEN** every customer of the current wave has been served or has left
- **THEN** a "Wave cleared" banner shows, a 50-point bonus is awarded, and the next wave starts after a short break

#### Scenario: Counter full
- **WHEN** all 4 slots are occupied when a customer is due
- **THEN** the spawn is retried shortly after instead of being skipped

### Requirement: Customer patience
Each customer SHALL start with `max(38, 75 - 4 * (n - 1))` seconds of patience in wave `n`. Patience SHALL drain only while the customer is waiting, and a customer whose patience runs out SHALL leave angrily.

#### Scenario: Customer runs out of patience
- **WHEN** a waiting customer's patience reaches zero
- **THEN** the player loses one life and 25 points, the streak resets, and any pizza being built for that customer is discarded

#### Scenario: Delivery stops the clock
- **WHEN** Santa starts delivering to a customer
- **THEN** that customer's patience no longer drains

### Requirement: Scoring and streaks
A correct serve SHALL award `round((100 + 100 * patienceRatio) * multiplier)` points, where the multiplier is `min(1 + 0.1 * streak, 3)` and the streak counts consecutive correct serves.

#### Scenario: Fast serve on a streak
- **WHEN** a customer with full patience is served correctly with a streak of 5
- **THEN** 300 points are awarded (200 × 1.5) and the streak becomes 6

### Requirement: Lives and game over
The player SHALL start with 3 lives. The game SHALL end when lives reach zero.

#### Scenario: Last life lost
- **WHEN** the third customer storms off
- **THEN** a "Closing time!" screen shows the final score, waves survived, pizzas served and best streak, and offers a restart

### Requirement: High score
The game SHALL keep the best score in browser local storage, and SHALL keep working when storage is unavailable.

#### Scenario: New record
- **WHEN** the game ends with a score above the stored high score
- **THEN** the new score is stored and the game over screen says "New record!"

#### Scenario: Storage blocked
- **WHEN** local storage throws (for example in a private window)
- **THEN** the game still starts and plays, and the high score is not persisted
