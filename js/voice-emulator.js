/**
 * Browser-Based Intent Routing & Speech Synthesis Simulator.
 *
 * Demonstrates deterministic keyword-based intent classification and optional
 * Web Speech API (`window.speechSynthesis`) output in the browser.
 * This is a client-side UI simulation — it does not access the local OS,
 * reclaim system memory, capture screens, or run PyTorch training.
 */

(function (global) {
  'use strict';

  /**
   * Deterministically classify a command string into a simulated intent.
   * @param {string} rawText
   * @returns {{ intent: string, action: string, reply: string, recognized: boolean }}
   */
  function routeIntent(rawText) {
    const clean = String(rawText || '').trim().toLowerCase();
    if (!clean) {
      return {
        intent: 'EMPTY_INPUT',
        action: 'No command text provided. Enter a query or select a preset.',
        reply: 'Please enter a command to simulate intent routing.',
        recognized: false
      };
    }

    if (clean.includes('quantum') || clean.includes('q-plastic') || clean.includes('qubit')) {
      return {
        intent: 'SIM_ROUTE_QPLASTIC',
        action: 'Simulated route -> Q-Plastic VQP 0.2.2 (Qiskit Aer + NumPy reference backend).',
        reply: 'Routing to Q-Plastic documentation: ideal statevector and noisy density-matrix simulation.',
        recognized: true
      };
    }

    if (clean.includes('drone') || clean.includes('arl') || clean.includes('rl')) {
      return {
        intent: 'SIM_ROUTE_ARL',
        action: 'Simulated route -> AdaptiveRL (ARL) PPO/SAC 3D navigation benchmark summary.',
        reply: 'Routing to AdaptiveRL: PPO obstacle-avoidance policy evaluated on disjoint procedural seeds.',
        recognized: true
      };
    }

    if (clean.includes('detect') || clean.includes('track') || clean.includes('yolo') || clean.includes('vision')) {
      return {
        intent: 'SIM_ROUTE_CV_TRACKER',
        action: 'Simulated route -> ObjectDetectionTracking (YOLO ONNX CPU + SORT Kalman tracker).',
        reply: 'Routing to ObjectDetectionTracking: CPU ONNX inference with Hungarian IoU tracking.',
        recognized: true
      };
    }

    if (clean.includes('contact') || clean.includes('hire') || clean.includes('email') || clean.includes('interview')) {
      const email =
        typeof global.portfolioData !== 'undefined' && global.portfolioData.personal
          ? global.portfolioData.personal.email
          : 'aryansaxena407@gmail.com';
      return {
        intent: 'SIM_ROUTE_CONTACT',
        action: `Simulated route -> Contact channel (${email}).`,
        reply: `You can reach Aryan Saxena at ${email} or via the contact form below.`,
        recognized: true
      };
    }

    if (clean.includes('audio') || clean.includes('chime') || clean.includes('sound')) {
      return {
        intent: 'SIM_WEB_AUDIO_TEST',
        action: 'Simulated route -> Web Audio API oscillator chime (browser-only).',
        reply: 'Playing a brief browser Web Audio API test tone.',
        recognized: true
      };
    }

    return {
      intent: 'UNRECOGNIZED_COMMAND',
      action:
        'No matching rule in local intent table. Try keywords like: "quantum", "drone", "vision", "contact", or "audio".',
      reply:
        'Command not matched in this local rule-based router. Try asking about quantum, drone, vision, or contact.',
      recognized: false
    };
  }

  class VoiceIntentSimulator {
    constructor() {
      this.container = typeof document !== 'undefined' ? document.getElementById('voice-emulator-hub') : null;
      if (!this.container) return;

      this.statusTag = document.getElementById('monopoly-status-tag');
      this.intentDisplay = document.getElementById('monopoly-intent-display');
      this.actionDisplay = document.getElementById('monopoly-action-display');
      this.voiceOutput = document.getElementById('monopoly-voice-output');
      this.waveform = document.getElementById('monopoly-waveform');
      this.isProcessing = false;

      this.init();
    }

    init() {
      document.querySelectorAll('.voice-cmd-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-cmd') || btn.textContent || '';
          this.processCommand(text);
        });
      });

      const form = document.getElementById('monopoly-input-form');
      const input = document.getElementById('monopoly-cmd-input');
      if (form && input) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const query = input.value.trim();
          if (query) {
            this.processCommand(query);
            input.value = '';
          }
        });
      }
    }

    processCommand(rawText) {
      if (this.isProcessing) return;
      this.isProcessing = true;

      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (global.soundFX) global.soundFX.playClick();
      if (this.waveform) this.waveform.classList.add('active-waveform');

      if (this.statusTag) {
        this.statusTag.textContent = 'SIMULATION: ROUTING COMMAND...';
        this.statusTag.className = 'mono-tag text-cyan';
      }

      const result = routeIntent(rawText);
      const elapsedMs = Math.max(
        0.1,
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0
      );

      if (result.intent === 'SIM_WEB_AUDIO_TEST' && global.soundFX) {
        global.soundFX.playChime(432, 648);
      }

      if (this.intentDisplay) this.intentDisplay.textContent = result.intent;
      if (this.actionDisplay) this.actionDisplay.textContent = result.action;

      const speechAvailable =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance === 'function';

      if (this.voiceOutput) {
        this.voiceOutput.textContent = speechAvailable
          ? `${result.reply} (Browser SpeechSynthesis)`
          : `${result.reply} (SpeechSynthesis API unavailable in this browser; text output shown.)`;
      }

      if (this.statusTag) {
        const label = result.recognized ? 'SIMULATION: MATCHED' : 'SIMULATION: UNRECOGNIZED';
        this.statusTag.textContent = `${label} (${elapsedMs.toFixed(1)} ms parse)`;
        this.statusTag.className = result.recognized ? 'mono-tag text-emerald' : 'mono-tag text-sub';
      }

      if (speechAvailable && result.intent !== 'SIM_WEB_AUDIO_TEST') {
        try {
          window.speechSynthesis.cancel();
          const utter = new window.SpeechSynthesisUtterance(result.reply);
          utter.rate = 1.05;
          window.speechSynthesis.speak(utter);
        } catch (_err) {
          // Graceful fallback if speech synthesis is blocked by browser policy
        }
      }

      setTimeout(() => {
        if (this.waveform) this.waveform.classList.remove('active-waveform');
        this.isProcessing = false;
      }, 450);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      global.monopolyEmulator = new VoiceIntentSimulator();
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { routeIntent, VoiceIntentSimulator };
  } else {
    global.routeVoiceIntent = routeIntent;
  }
})(typeof window !== 'undefined' ? window : globalThis);
