/**
 * Deterministic In-Browser Neural Network Forward-Propagation Sandbox.
 *
 * Implements a fixed-weight 4 -> 6 -> 6 -> 3 multilayer perceptron (MLP)
 * for educational forward-pass visualization. Not a production-trained model.
 */

(function (global) {
  'use strict';

  const LAYER_SIZES = [4, 6, 6, 3];

  // Fixed, reproducible weights and biases for deterministic forward propagation
  const FIXED_WEIGHTS = [
    // Layer 0 -> 1 (4 x 6)
    [
      [0.62, -0.35, 0.48, -0.22, 0.71, -0.15],
      [-0.28, 0.74, -0.41, 0.53, -0.19, 0.66],
      [0.45, 0.18, -0.63, 0.79, -0.32, 0.24],
      [-0.51, -0.24, 0.67, -0.38, 0.55, 0.42]
    ],
    // Layer 1 -> 2 (6 x 6)
    [
      [0.54, -0.29, 0.41, -0.18, 0.63, -0.33],
      [-0.36, 0.68, -0.25, 0.49, -0.14, 0.57],
      [0.47, 0.12, 0.72, -0.44, 0.28, -0.21],
      [-0.19, 0.43, -0.58, 0.65, 0.31, -0.46],
      [0.61, -0.37, 0.22, -0.15, 0.74, 0.38],
      [-0.24, 0.52, 0.34, -0.61, -0.27, 0.69]
    ],
    // Layer 2 -> 3 (6 x 3)
    [
      [0.68, -0.34, 0.21],
      [-0.29, 0.73, -0.18],
      [0.44, -0.22, 0.65],
      [-0.31, 0.58, 0.27],
      [0.52, 0.19, -0.49],
      [-0.16, -0.41, 0.76]
    ]
  ];

  const FIXED_BIASES = [
    [0.05, -0.04, 0.08, 0.02, -0.06, 0.03],
    [0.02, 0.06, -0.03, 0.04, -0.05, 0.01],
    [0.03, -0.02, 0.04]
  ];

  const ACTIVATIONS = {
    relu(x) {
      return x > 0 ? x : 0;
    },
    gelu(x) {
      // Hendrycks & Gimpel (2016) tanh approximation
      const c = Math.sqrt(2 / Math.PI);
      const inner = c * (x + 0.044715 * x * x * x);
      return 0.5 * x * (1 + Math.tanh(inner));
    },
    sigmoid(x) {
      // Numerically stable logistic sigmoid
      if (x >= 0) {
        const z = Math.exp(-x);
        return 1 / (1 + z);
      }
      const z = Math.exp(x);
      return z / (1 + z);
    },
    tanh(x) {
      return Math.tanh(x);
    }
  };

  /**
   * Run deterministic forward propagation across all layers.
   * @param {number[]} inputVec - Length-4 numeric input vector
   * @param {'relu'|'gelu'|'sigmoid'|'tanh'} activationName
   * @returns {{ layers: number[][], outputs: number[], activation: string }}
   */
  function forwardPass(inputVec, activationName = 'relu') {
    const actFn = ACTIVATIONS[activationName] || ACTIVATIONS.relu;
    const sanitizedInput = LAYER_SIZES[0];
    const inputLayer = [];
    for (let i = 0; i < sanitizedInput; i++) {
      const val = Number(inputVec && inputVec[i]);
      inputLayer.push(Number.isFinite(val) ? val : 0);
    }

    const layers = [inputLayer];

    for (let l = 0; l < FIXED_WEIGHTS.length; l++) {
      const prev = layers[l];
      const wMatrix = FIXED_WEIGHTS[l];
      const bVec = FIXED_BIASES[l];
      const nextSize = LAYER_SIZES[l + 1];
      const nextLayer = [];

      for (let j = 0; j < nextSize; j++) {
        let z = bVec[j];
        for (let i = 0; i < prev.length; i++) {
          z += prev[i] * wMatrix[i][j];
        }
        nextLayer.push(actFn(z));
      }
      layers.push(nextLayer);
    }

    return {
      layers,
      outputs: layers[layers.length - 1].slice(),
      activation: Object.prototype.hasOwnProperty.call(ACTIVATIONS, activationName) ? activationName : 'relu'
    };
  }

  const NeuralEngine = Object.freeze({
    LAYER_SIZES,
    FIXED_WEIGHTS,
    FIXED_BIASES,
    ACTIVATIONS,
    forwardPass
  });

  class NeuralMatrixSandbox {
    constructor(canvasId) {
      this.canvas = typeof document !== 'undefined' ? document.getElementById(canvasId) : null;
      if (!this.canvas) return;

      this.ctx = this.canvas.getContext('2d');
      this.activation = 'relu';
      this.inputs = [0.85, 0.30, 0.65, 0.15];
      this.lastResult = forwardPass(this.inputs, this.activation);
      this.nodes = [];
      this.pulses = [];
      this.animFrame = null;
      this.isVisible = true;
      this.reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.init();
    }

    init() {
      this.resize();
      this.attachControls();
      this.updateReadout();
      this.drawFrame();
      if (!this.reducedMotion) {
        this.startLoop();
      }
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = parent.clientWidth || 600;
      this.height = 300;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.layoutNodes();
    }

    layoutNodes() {
      this.nodes = [];
      const numLayers = LAYER_SIZES.length;
      const xStep = this.width / (numLayers + 1);

      for (let l = 0; l < numLayers; l++) {
        const count = LAYER_SIZES[l];
        const yStep = this.height / (count + 1);
        const layerNodes = [];
        for (let n = 0; n < count; n++) {
          layerNodes.push({
            x: xStep * (l + 1),
            y: yStep * (n + 1),
            activation: this.lastResult.layers[l][n] || 0,
            layer: l,
            index: n
          });
        }
        this.nodes.push(layerNodes);
      }
    }

    computeAndPropagate(triggerPulses = true) {
      this.lastResult = forwardPass(this.inputs, this.activation);
      for (let l = 0; l < this.nodes.length; l++) {
        for (let n = 0; n < this.nodes[l].length; n++) {
          this.nodes[l][n].activation = this.lastResult.layers[l][n];
        }
      }

      if (triggerPulses && !this.reducedMotion) {
        this.pulses = [];
        for (let i = 0; i < this.nodes[0].length; i++) {
          for (let j = 0; j < this.nodes[1].length; j++) {
            this.pulses.push({
              fromX: this.nodes[0][i].x,
              fromY: this.nodes[0][i].y,
              toX: this.nodes[1][j].x,
              toY: this.nodes[1][j].y,
              progress: 0,
              speed: 0.045,
              color: '#06b6d4',
              targetLayer: 1,
              targetNode: j
            });
          }
        }
      }

      this.updateReadout();
      this.drawFrame();
    }

    updateReadout() {
      const readout = document.getElementById('neural-output-readout');
      if (!readout) return;
      const fmt = (arr) => arr.map((v) => v.toFixed(3)).join(', ');
      readout.textContent =
        `Activation: ${this.activation.toUpperCase()} | ` +
        `Input: [${fmt(this.inputs)}] -> ` +
        `Output: [${fmt(this.lastResult.outputs)}]`;
    }

    setActivation(act) {
      this.activation = Object.prototype.hasOwnProperty.call(ACTIVATIONS, act) ? act : 'relu';
      this.computeAndPropagate(true);
      if (window.showToast) window.showToast(`Activation: ${this.activation.toUpperCase()}`, 'info');
    }

    cyclePresetInputs() {
      const presets = [
        [0.85, 0.30, 0.65, 0.15],
        [1.00, 0.00, 0.90, 0.40],
        [0.20, 0.95, 0.10, 0.80],
        [-0.50, 0.70, -0.25, 0.90]
      ];
      const nextIdx = (this._presetIdx = ((this._presetIdx || 0) + 1) % presets.length);
      this.inputs = presets[nextIdx].slice();
      this.syncSliders();
      this.computeAndPropagate(true);
    }

    syncSliders() {
      for (let i = 0; i < 4; i++) {
        const slider = document.getElementById(`neural-input-${i}`);
        const label = document.getElementById(`neural-input-val-${i}`);
        if (slider) slider.value = String(this.inputs[i]);
        if (label) label.textContent = this.inputs[i].toFixed(2);
      }
    }

    attachControls() {
      window.addEventListener('resize', () => {
        this.resize();
        this.drawFrame();
      });

      document.addEventListener('visibilitychange', () => {
        this.isVisible = !document.hidden;
        if (this.isVisible && !this.reducedMotion && !this.animFrame) {
          this.startLoop();
        } else if (!this.isVisible && this.animFrame) {
          cancelAnimationFrame(this.animFrame);
          this.animFrame = null;
        }
      });

      const actSelector = document.getElementById('neural-act-select');
      if (actSelector) {
        actSelector.addEventListener('change', (e) => this.setActivation(e.target.value));
      }

      const stimulateBtn = document.getElementById('neural-stimulate-btn');
      if (stimulateBtn) {
        stimulateBtn.addEventListener('click', () => this.cyclePresetInputs());
      }

      for (let i = 0; i < 4; i++) {
        const slider = document.getElementById(`neural-input-${i}`);
        const label = document.getElementById(`neural-input-val-${i}`);
        if (slider) {
          slider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.inputs[i] = Number.isFinite(val) ? val : 0;
            if (label) label.textContent = this.inputs[i].toFixed(2);
            this.computeAndPropagate(false);
          });
        }
      }

      this.canvas.addEventListener('click', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        // If user clicked an input node, step its value by +0.25 wrapping [-1, 1]
        for (let i = 0; i < this.nodes[0].length; i++) {
          const n = this.nodes[0][i];
          const dist = Math.hypot(cx - n.x, cy - n.y);
          if (dist <= 18) {
            let next = this.inputs[i] + 0.25;
            if (next > 1.0) next = -0.5;
            this.inputs[i] = Number(next.toFixed(2));
            this.syncSliders();
            this.computeAndPropagate(true);
            return;
          }
        }
        this.cyclePresetInputs();
      });
    }

    startLoop() {
      if (this.animFrame) return;
      const tick = () => {
        if (!this.isVisible || this.reducedMotion) {
          this.animFrame = null;
          return;
        }
        this.updatePulses();
        this.drawFrame();
        this.animFrame = requestAnimationFrame(tick);
      };
      this.animFrame = requestAnimationFrame(tick);
    }

    updatePulses() {
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.progress += p.speed;
        if (p.progress >= 1) {
          if (p.targetLayer < this.nodes.length - 1) {
            const nextL = p.targetLayer + 1;
            for (let k = 0; k < this.nodes[nextL].length; k++) {
              this.pulses.push({
                fromX: this.nodes[p.targetLayer][p.targetNode].x,
                fromY: this.nodes[p.targetLayer][p.targetNode].y,
                toX: this.nodes[nextL][k].x,
                toY: this.nodes[nextL][k].y,
                progress: 0,
                speed: 0.045,
                color: nextL === this.nodes.length - 1 ? '#10b981' : '#8b5cf6',
                targetLayer: nextL,
                targetNode: k
              });
            }
          }
          this.pulses.splice(i, 1);
        }
      }
    }

    drawFrame() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Draw synapses using FIXED_WEIGHTS
      for (let l = 0; l < this.nodes.length - 1; l++) {
        for (let i = 0; i < this.nodes[l].length; i++) {
          const from = this.nodes[l][i];
          for (let j = 0; j < this.nodes[l + 1].length; j++) {
            const to = this.nodes[l + 1][j];
            const w = FIXED_WEIGHTS[l][i][j];
            const alpha = Math.min(0.65, Math.abs(w) * 0.55);
            this.ctx.beginPath();
            this.ctx.moveTo(from.x, from.y);
            this.ctx.lineTo(to.x, to.y);
            this.ctx.strokeStyle =
              w >= 0 ? `rgba(6, 182, 212, ${alpha})` : `rgba(139, 92, 246, ${alpha})`;
            this.ctx.lineWidth = Math.max(0.8, Math.abs(w) * 2);
            this.ctx.stroke();
          }
        }
      }

      // Draw signal pulses
      for (let i = 0; i < this.pulses.length; i++) {
        const p = this.pulses[i];
        const curX = p.fromX + (p.toX - p.fromX) * p.progress;
        const curY = p.fromY + (p.toY - p.fromY) * p.progress;
        this.ctx.beginPath();
        this.ctx.arc(curX, curY, 3, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.fill();
      }

      // Draw neurons with actual computed activation labels
      this.ctx.font = '11px "JetBrains Mono", monospace';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';

      for (let l = 0; l < this.nodes.length; l++) {
        for (let n = 0; n < this.nodes[l].length; n++) {
          const node = this.nodes[l][n];
          const isInput = l === 0;
          const isOutput = l === this.nodes.length - 1;
          const intensity = Math.max(0.15, Math.min(1, Math.abs(node.activation)));
          const r = isOutput ? 15 : 11;

          this.ctx.beginPath();
          this.ctx.arc(node.x, node.y, r, 0, Math.PI * 2);

          if (isInput) {
            this.ctx.fillStyle = `rgba(6, 182, 212, ${0.25 + intensity * 0.55})`;
            this.ctx.strokeStyle = '#06b6d4';
          } else if (isOutput) {
            this.ctx.fillStyle = `rgba(16, 185, 129, ${0.25 + intensity * 0.55})`;
            this.ctx.strokeStyle = '#10b981';
          } else {
            this.ctx.fillStyle = `rgba(139, 92, 246, ${0.2 + intensity * 0.55})`;
            this.ctx.strokeStyle = '#8b5cf6';
          }

          this.ctx.lineWidth = 1.75;
          this.ctx.fill();
          this.ctx.stroke();

          if (isInput || isOutput) {
            this.ctx.fillStyle = '#f8fafc';
            const labelX = isInput ? node.x - 32 : node.x + 34;
            this.ctx.fillText(node.activation.toFixed(2), labelX, node.y);
          }
        }
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      global.neuralSandbox = new NeuralMatrixSandbox('neural-canvas');
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NeuralEngine, NeuralMatrixSandbox };
  } else {
    global.NeuralEngine = NeuralEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
