# Tech Stack

## Core Technologies
- **Language:** JavaScript (ES6+)
- **Markup:** HTML5
- **Styling:** CSS3 (Vanilla, custom properties for theming)
- **Runtime:** Browser (Client-side only)

## Audio Engine
- **API:** Web Audio API (`AudioContext`)
- **Timing:** `performance.now()` for high-precision time measurement.
- **Scheduling:** "Lookahead" pattern using `setInterval` and `AudioContext.currentTime`.

## Development Tools
- **Package Manager:** npm (optional, mostly for serving/linting if needed later).
- **Local Server:** `http-server` or similar simple static server for development.
- **Version Control:** Git.

## Constraints
- No external frameworks (React, Vue, etc.) for the base game.
- No heavy build steps (bundlers) required for MVP.
- Must work in modern browsers (Chrome, Firefox, Safari, Edge).
