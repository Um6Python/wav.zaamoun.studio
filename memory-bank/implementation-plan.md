# VintageClick Implementation Plan

This plan outlines the step-by-step development of the "VintageClick" base game. Each step is small, specific, and includes a verification method.

## Phase 1: Foundation & Audio Core

### Step 1.1: Project Initialization
- Create the basic file structure: `index.html`, `style.css`, and `js/audio-engine.js`.
- In `index.html`, set up a basic responsive layout container.
- Link the CSS and JS files.
- **Test:** Open `index.html` in a browser. Verify the background color is visible and the console logs "Audio Engine Loaded" (add a console log to the JS file).

### Step 1.2: Audio Context Setup
- In `js/audio-engine.js`, create a function `initAudio()` that creates a new `AudioContext`.
- Add a temporary "Start Audio" button to the HTML.
- Bind the button click to `initAudio()` (browsers require user gesture to start audio).
- **Test:** Click the button. Verify in the console that the `AudioContext` state transitions to 'running'.

### Step 1.3: Sample Loading Mechanism
- Add an `<input type="file" accept="audio/*">` element to `index.html`.
- In `js/audio-engine.js`, implement a function to read the selected file as an ArrayBuffer.
- Use `audioContext.decodeAudioData` to convert it to an `AudioBuffer`.
- Store the decoded buffer in a variable `currentSampleBuffer`.
- **Test:** Upload a short `.mp3` or `.wav`. Verify in the console that `currentSampleBuffer` is not null and has a `duration` greater than 0.

### Step 1.4: One-Shot Playback
- Create a `playSample(time)` function in `js/audio-engine.js`.
- It should create an `AudioBufferSourceNode`, set its buffer to `currentSampleBuffer`, connect it to `destination`, and call `start(time)`.
- **Test:** Call `playSample(audioContext.currentTime)` immediately after loading a sample. Verify the sound plays clearly.

## Phase 2: The Pulse (Timing Engine)

### Step 2.1: Lookahead Scheduler Structure
- Implement the "Lookahead" scheduler pattern (from "A Tale of Two Clocks").
- **Variables:** `nextNoteTime`, `scheduleAheadTime` (0.1s), `lookahead` (25ms).
- **Function:** `scheduler()` called by `setInterval` (or `requestAnimationFrame` for visualization sync, but `setInterval` is standard for the lookahead loop).
- **Logic:** `while (nextNoteTime < audioContext.currentTime + scheduleAheadTime) { scheduleNote(nextNoteTime); nextNote() }`.
- **Test:** Add a `console.log` inside `scheduleNote`. Start the scheduler. Verify scheduling logs appear at a steady rate.

### Step 2.2: Metronome Logic (Constant Pulse)
- Implement `nextNote()`: Increment `nextNoteTime` by `60.0 / tempo`.
- Set a default `tempo` of 120 BPM.
- In `scheduleNote(time)`, call `playSample(time)`.
- **Test:** Load a kick drum or click sample. Start the scheduler. Verify a steady, rhythmic metronome beat at 120 BPM.

## Phase 3: Skeuomorphic UI Structure

### Step 3.1: The Chassis
- In `style.css`, implement the "Slate grey textured finish" for the main container (`#device-chassis`).
- Add specific CSS for the `box-shadow` and `border-radius` to create a 3D bevel effect.
- **Test:** Visual inspection. The container should look like a physical piece of hardware on the page.

### Step 3.2: The VFD Display
- Create a `#display-screen` div within the chassis.
- Style it with a glowing orange text color and dark background to mimic a Vacuum Fluorescent Display.
- Display "READY" by default.
- **Test:** Visual inspection. Text should glow.

### Step 3.3: Controls Layout
- Create the HTML structure for:
    - **Big Pad** (Tap Tempo).
    - **Knob 1** (Swing).
    - **Knob 2** (Humanize).
    - **Transport** (Play/Stop).
    - **Load Sample** (Styled button).
- Use CSS Grid or Flexbox to arrange them according to the "Component Map" in the GDD.
- **Test:** All elements are present and aligned correctly within the chassis.

## Phase 4: Interactive Controls

### Step 4.1: Transport Control
- Connect the Play/Stop button to the scheduler.
- **Logic:** Clicking Play starts the `setInterval` and sets `nextNoteTime = audioContext.currentTime`. Clicking Stop clears the interval.
- **UI Feedback:** Add a class `.active` to the button when playing (mocking an LED).
- **Test:** Click Play -> Sound starts. Click Stop -> Sound stops.

### Step 4.2: Tap Tempo (Big Pad)
- Implement `handleTap()`:
    - Record `performance.now()` of the tap.
    - Store the last 4 intervals.
    - Calculate the average interval and convert to BPM.
    - Update the global `tempo` variable.
- **UI:** Update the VFD Display to show the new BPM.
- **Test:** Tap the button rhythmically. Verify the BPM on the display stabilizes around your tapping speed.

### Step 4.3: Sample Loader Integration
- Hide the default file input.
- Creating a styled "Load Sample" button that triggers the hidden input.
- Update the VFD Display to show "LOADED" when a file is successfully processed.
- **Test:** Click the styled button, pick a file. Display updates to "LOADED".

## Phase 5: The Groove Engine (Swing & Humanize)

### Step 5.1: Swing Logic Data
- Add a `swingAmount` variable (0.0 to 1.0, derived from Knob 1).
- In `nextNote()`, track the beat count (1, 2, 3, 4...).
- **Logic:** If it's an off-beat (e.g., the 'and' of the beat), add a delay to the `time` passed to `scheduleNote`.
- **Calculation:** `swingDelay = (swingAmount * (60/tempo)) / 2` (Simplified for 8th note swing check). *Refine per GDD specific swing math if needed.*
- **Test:** Set Swing to max. Listen for a "galloping" or shuffled rhythm.

### Step 5.2: Humanize Logic
- Add a `humanizeAmount` variable (0 to 15ms).
- In `scheduleNote(time)`, calculate a random offset: `offset = (Math.random() - 0.5) * 2 * humanizeAmount`.
- Apply this offset to the `playSample(time + offset)` call.
- **Test:** Crank Humanize to max. The beat should sound sloppy and "drunk".

### Step 5.3: Knob Interaction (Basic)
- For the base game, implement Knobs as "Click and Drag" vertical faders or simple range sliders styled as knobs.
- **Implementation:** Use `<input type="range">` heavily styled with CSS to look like a rotary dial (or use a simple vertical drag handler on a div). *Stick to standard range input for Phase 1 to ensure functionality.*
- Bind the input values to `swingAmount` and `humanizeAmount`.
- **Test:** Adjust knobs while playing. Hear the rhythm change in real-time.

## Phase 6: Final Polish (Base Game)

### Step 6.1: Visual Feedback
- Add a "Peak/Signal" LED that flashes on the UI when a sample is triggered.
- **Implementation:** In `scheduleNote`, schedule a UI update (using `requestAnimationFrame` or `setTimeout` synced to `audioContext.currentTime`) to toggle a CSS class.
- **Test:** The LED flashes in perfect sync with the audio.

### Step 6.2: 3D Button Behavior
- Add `:active` pseudo-classes or JS event listeners to "depress" the buttons (translate Y + box-shadow reduction) when clicked/tapped.
- **Test:** Clicking buttons feels tactile and responsive.
