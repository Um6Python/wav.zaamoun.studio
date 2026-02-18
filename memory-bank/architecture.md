# Architecture

## System Overview
VintageClick is a browser-based audio utility that mimics retro hardware. It follows a modular architecture using ES6 Modules to keep concerns separated (UI vs. Audio Logic).

## Core Modules

### 1. `Main` (`js/main.js`)
- **Responsibility:** Entry point of the application.
- **Functions:**
    - Initializes the Audio Engine.
    - Sets up Event Listeners for UI controls.
    - Manages the main game loop (if visuals need high-frequency updates separate from audio).

### 2. `AudioEngine` (`js/audio-engine.js`)
- **Responsibility:** Manages the `AudioContext` and actual sound generation.
- **Key Patterns:**
    - **Singleton:** Only one `AudioContext` exists.
    - **Lookahead Scheduler:** A `setInterval` loop runs frequently (e.g., every 25ms) to schedule audio events that occur in the near future (0.1s window). This ensures tight timing regardless of main thread load.
- **State:**
    - `audioContext`: The Web Audio API context.
    - `nextNoteTime`: When the next beat is due.
    - `tempo`: Current BPM.
    - `swing`: Current swing factor (0.0 - 1.0).
    - `humanize`: Current randomization factor (ms).

### 3. `UIController` (`js/ui-controller.js`)
- **Responsibility:** Handles DOM manipulation and visual updates.
- **Functions:**
    - `updateDisplay(text)`: Updates the VFD screen.
    - `toggleTransport(isPlaying)`: Updates Play/Stop button state.
    - `flashLED()`: Visual feedback for the beat.

## Data Flow
1.  **User Input:** User clicks "Play" -> `Main` calls `AudioEngine.start()`.
2.  **Scheduling:** `AudioEngine` internal timer fires -> Calculates `nextNoteTime` based on `tempo` + `swing` + `humanize`.
3.  **Audio Output:** `AudioEngine` schedules an `AudioBufferSourceNode` to play at the calculated time.
4.  **Visual Sync:** `AudioEngine` schedules a callback (or generally uses `requestAnimationFrame` reading the audio state) to trigger `UIController.flashLED()` exactly when the sound plays.

## File Structure
```
/
├── index.html          # Main entry (UI structure)
├── style.css           # Styling (Neumorphic/Skeuomorphic)
└── js/
    ├── main.js         # Orchestrator
    ├── audio-engine.js # Audio logic & Scheduler
    └── ui-controller.js# DOM & Visuals
```

## Database Schema
*None required for the base game. LocalStorage may be used later to save user presets.*
