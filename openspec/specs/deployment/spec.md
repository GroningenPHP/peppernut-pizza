# deployment Specification

## Purpose
Defines how the game is built and published: a static, build-free site served from GitHub Pages.

## Requirements

### Requirement: Static, build-free site
The game SHALL run as plain static files (HTML, CSS and ES modules) with no build step, loading three.js from a pinned CDN version through an import map.

#### Scenario: Local play
- **WHEN** a developer runs `npm start` in the repository root
- **THEN** the game is served at http://localhost:8080 and is playable without installing dependencies

### Requirement: GitHub Pages publishing
Every push to `main` SHALL publish the site to GitHub Pages through the repository's Pages workflow.

#### Scenario: Push to main
- **WHEN** a commit is pushed to `main`
- **THEN** the Pages workflow uploads the site files and the game is live at the repository's Pages URL
