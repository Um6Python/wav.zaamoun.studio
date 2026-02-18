# Audio Transposer Web App

A modern, browser-based audio tool that allows you to upload audio files, transpose them (pitch shift) in real-time, and export the processed audio as a WAV file. Built with **Tone.js** and **Vanilla JavaScript**.

## Features

- **Drag & Drop Upload**: Supports common audio formats (MP3, WAV, etc.).
- **Real-time Pitch Shifting**: Shift pitch from -12 to +12 semitones using Tone.js.
- **Audio Visualization**: Live waveform visualization using HTML5 Canvas.
- **WAV Export**: Process and download the transposed audio file entirely in the browser (offline rendering).
- **Glassmorphism UI**: A premium, dark-themed aesthetic.

## Setup & Usage

### Running Locally

Since this app uses modern browser features (Web Audio API) and modules, it is best run on a local server, although it may work directly via file protocol in some browsers.

1.  **Clone or Download** this folder.
2.  **Open via Local Server** (Recommended):
    -   If you have Python installed: `python3 -m http.server`
    -   Or with Node.js: `npx serve .`
    -   Open `http://localhost:8000` (or the port shown).
3.  **Direct Open**: You can also try double-clicking `index.html`.

### How to Use

1.  **Upload**: Drag an audio file onto the drop zone or click to select one.
2.  **Play**: Click the Play button to hear the audio.
3.  **Transpose**: Move the "Semitone Shift" slider to change the pitch.
    -   Positive values (e.g., +2) make it higher.
    -   Negative values (e.g., -2) make it lower.
4.  **Reset**: Click "Reset Pitch" to return to original pitch.
5.  **Export**: Click "Export Audio" to render the pitch-shifted version and download it as a `.wav` file.

## Technical Details

-   **Frontend**: HTML5, CSS3 (CSS Variables, Flexbox/Grid).
-   **Audio Engine**: [Tone.js](https://tonejs.github.io/) (v14.8.49) via CDN.
-   **Processing**:
    -   `Tone.Player` for playback.
    -   `Tone.PitchShift` for real-time and offline pitch shifting.
    -   `Tone.Offline` for faster-than-realtime rendering of the export file.

## Requirements

-   A modern web browser (Chrome, Edge, Firefox, Safari).
-   Internet connection (to load Tone.js from CDN).

## License

MIT License.
