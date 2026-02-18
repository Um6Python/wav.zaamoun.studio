// DOM Elements
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileNameDisplay = document.getElementById('file-name');
const removeFileBtn = document.getElementById('remove-file');
const controlsPanel = document.getElementById('controls-panel');
const playBtn = document.getElementById('play-btn');
const iconPlay = document.querySelector('.icon-play');
const iconPause = document.querySelector('.icon-pause');
const currentTimeDisplay = document.getElementById('current-time');
const totalTimeDisplay = document.getElementById('total-time');
const pitchSlider = document.getElementById('pitch-slider');
const pitchValueDisplay = document.getElementById('pitch-value');
const grainSizeSlider = document.getElementById('grain-size-slider');
const grainSizeValueDisplay = document.getElementById('grain-size-value');
const resetBtn = document.getElementById('reset-btn');
const exportBtn = document.getElementById('export-btn');
const exportStatus = document.getElementById('export-status');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

// State
let grainPlayer = null;
let waveform = null;
let audioBuffer = null;
let isPlaying = false;
let animationId = null;

// Initialize Tone.js
let isContextStarted = false;

async function startContext() {
    if (!isContextStarted) {
        await Tone.start();
        isContextStarted = true;
        console.log('Audio Context Started');
    }
}

// Event Listeners for File Upload
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
});

removeFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetApp();
});

// Playback Controls
playBtn.addEventListener('click', async () => {
    await startContext();
    togglePlayback();
});

// Pitch Controls
pitchSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    updatePitch(val);
});

// Grain Size Control
if (grainSizeSlider) {
    grainSizeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (grainSizeValueDisplay) grainSizeValueDisplay.textContent = val + 's';
        if (grainPlayer) {
            grainPlayer.grainSize = val;
            grainPlayer.overlap = val / 2; // Keep 50% overlap for smoothness
        }
    });
}

resetBtn.addEventListener('click', () => {
    pitchSlider.value = 0;
    updatePitch(0);
    if (grainSizeSlider) {
        grainSizeSlider.value = 0.2;
        if (grainSizeValueDisplay) grainSizeValueDisplay.textContent = '0.2s';
    }
    if (grainPlayer) {
        grainPlayer.grainSize = 0.2;
        grainPlayer.overlap = 0.1;
    }
});

// Export
exportBtn.addEventListener('click', async () => {
    if (!audioBuffer) return;
    await exportAudio();
});

// ---------------------------------------------------------
// Core Functions
// ---------------------------------------------------------

async function handleFile(file) {
    // Basic validation
    if (!file.type.startsWith('audio/')) {
        alert('Please upload a valid audio file.');
        return;
    }

    // Update UI
    fileNameDisplay.textContent = file.name;
    document.querySelector('.upload-content').classList.add('hidden');
    fileInfo.classList.remove('hidden');
    controlsPanel.classList.remove('disabled');
    exportStatus.classList.add('hidden');

    // Read and Decode
    const reader = new FileReader();
    reader.onload = async (e) => {
        const arrayBuffer = e.target.result;
        try {
            // Decode audio data using Tone.context (native AudioContext wrapper)
            audioBuffer = await Tone.context.decodeAudioData(arrayBuffer);
            setupAudioGraph();
            totalTimeDisplay.textContent = formatTime(audioBuffer.duration);
        } catch (error) {
            console.error('Error decoding audio:', error);
            alert('Error decoding audio file.');
        }
    };
    reader.readAsArrayBuffer(file);
}

function setupAudioGraph() {
    // Dispose previous nodes if they exist
    if (grainPlayer) grainPlayer.dispose();
    if (waveform) waveform.dispose();

    // Create Tone.GrainPlayer
    // - Smoothness comes from larger grains + overlap
    // - Tempo preservation comes from playbackRate = 1
    // - Pitch shift comes from detune
    grainPlayer = new Tone.GrainPlayer(audioBuffer).toDestination();

    // Initial Config
    const grainSize = grainSizeSlider ? parseFloat(grainSizeSlider.value) : 0.2;
    grainPlayer.playbackRate = 1;
    grainPlayer.grainSize = grainSize;
    grainPlayer.overlap = grainSize / 2;
    grainPlayer.detune = parseInt(pitchSlider.value) * 100;

    waveform = new Tone.Waveform(512);

    // Connect: GrainPlayer -> Waveform -> Destination
    grainPlayer.connect(waveform);

    // Sync play button state on end
    grainPlayer.onstop = () => {
        isPlaying = false;
        updatePlayButton();
        cancelAnimationFrame(animationId);
    };
}

function updatePitch(semitones) {
    const sign = semitones > 0 ? '+' : '';
    pitchValueDisplay.textContent = `${sign}${semitones}`;

    if (grainPlayer) {
        // Detune in cents (100 cents = 1 semitone)
        grainPlayer.detune = semitones * 100;
    }
}

function togglePlayback() {
    if (!grainPlayer) return;

    if (grainPlayer.state === 'started') {
        grainPlayer.stop();
        isPlaying = false;
        cancelAnimationFrame(animationId);
    } else {
        grainPlayer.start();
        isPlaying = true;
        drawVisualizer();
    }
    updatePlayButton();
}

function updatePlayButton() {
    if (isPlaying) {
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
    } else {
        iconPlay.classList.remove('hidden');
        iconPause.classList.add('hidden');
    }
}

function resetApp() {
    if (grainPlayer) {
        grainPlayer.stop();
        grainPlayer.dispose();
    }

    audioBuffer = null;
    grainPlayer = null;

    fileInput.value = '';
    document.querySelector('.upload-content').classList.remove('hidden');
    fileInfo.classList.add('hidden');
    controlsPanel.classList.add('disabled');

    pitchSlider.value = 0;
    if (grainSizeSlider) {
        grainSizeSlider.value = 0.2;
        if (grainSizeValueDisplay) grainSizeValueDisplay.textContent = '0.2s';
    }
    updatePitch(0);

    currentTimeDisplay.textContent = '0:00';
    totalTimeDisplay.textContent = '0:00';

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ---------------------------------------------------------
// Visualizer and Timer
// ---------------------------------------------------------

function drawVisualizer() {
    if (!isPlaying) return;

    animationId = requestAnimationFrame(drawVisualizer);

    if (grainPlayer) {
        // Estimate time
    }

    const buffer = waveform.getValue();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#8b5cf6';
    ctx.beginPath();

    const sliceWidth = canvas.width * 1.0 / buffer.length;
    let x = 0;

    for (let i = 0; i < buffer.length; i++) {
        const v = buffer[i] * 5 + 0.5; // Scale amplitude
        const y = v * canvas.height;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ---------------------------------------------------------
// Export / Offline Rendering
// ---------------------------------------------------------

async function exportAudio() {
    if (!audioBuffer) return;

    const currentPitch = parseFloat(pitchSlider.value);
    const grainSize = grainSizeSlider ? parseFloat(grainSizeSlider.value) : 0.2;
    const duration = audioBuffer.duration;

    exportBtn.disabled = true;
    exportStatus.classList.remove('hidden');
    exportStatus.textContent = "Rendering audio... please wait.";

    try {
        // Tone.Offline renders a chunk of audio
        const renderedBuffer = await Tone.Offline(({ transport }) => {

            // Recreate the graph in the offline context using GrainPlayer
            const offlineGrainPlayer = new Tone.GrainPlayer(audioBuffer);
            offlineGrainPlayer.playbackRate = 1;
            offlineGrainPlayer.detune = currentPitch * 100;
            offlineGrainPlayer.grainSize = grainSize;
            offlineGrainPlayer.overlap = grainSize / 2;

            offlineGrainPlayer.toDestination();
            offlineGrainPlayer.start(0);

        }, duration);

        // Convert to WAV
        exportStatus.textContent = "Encoding WAV...";
        const wavData = bufferToWave(renderedBuffer, duration * renderedBuffer.sampleRate);
        const blob = new Blob([wavData], { type: 'audio/wav' });

        downloadBlob(blob, `transposed_pitch_${currentPitch > 0 ? '+' : ''}${currentPitch}_smooth_${grainSize}.wav`);

    } catch (e) {
        console.error(e);
        alert("Export failed.");
    }

    exportBtn.disabled = false;
    exportStatus.classList.add('hidden');
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ---------------------------------------------------------
// WAV Encoder Helper
// ---------------------------------------------------------
function bufferToWave(abuffer, len) {
    let numOfChan = abuffer.numberOfChannels,
        length = len * numOfChan * 2 + 44,
        buffer = new ArrayBuffer(length),
        view = new DataView(buffer),
        channels = [],
        i, sample,
        offset = 0,
        pos = 0;

    // Write WAV Header
    setUint32(0x46464952);                         // "RIFF"
    setUint32(length - 8);                         // file length - 8
    setUint32(0x45564157);                         // "WAVE"

    setUint32(0x20746d66);                         // "fmt " chunk
    setUint32(16);                                 // length = 16
    setUint16(1);                                  // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit (hardcoded in this encoder)

    setUint32(0x61746164);                         // "data" - chunk
    setUint32(length - pos - 4);                   // chunk length

    // Write Interleaved Data
    for (i = 0; i < abuffer.numberOfChannels; i++)
        channels.push(abuffer.getChannelData(i));

    while (pos < length) {
        for (i = 0; i < numOfChan; i++) {             // interleave channels
            sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
            sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0; // scale to 16-bit signed int
            view.setInt16(pos, sample, true);          // write 16-bit sample
            pos += 2;
        }
        offset++;
    }

    // Helper functions for header
    function setUint16(data) {
        view.setUint16(pos, data, true);
        pos += 2;
    }

    function setUint32(data) {
        view.setUint32(pos, data, true);
        pos += 4;
    }

    return buffer;
}
