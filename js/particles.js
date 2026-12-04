/**
 * Interactive 3D Wireframe Icosahedron & Particle Backdrop.
 *
 * Performance & Accessibility:
 * - Scales canvas with devicePixelRatio (capped at 2).
 * - Scales particle density by viewport size and CPU core count.
 * - Pauses automatically when the tab is hidden (`visibilitychange`).
 * - Renders a static frame with no animation loop when `prefers-reduced-motion` is enabled.
 */

(function (global) {
  'use strict';

  class HologramEngine3D {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');

      this.width = 0;
      this.height = 0;
      this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
      this.rotation = { x: 0.3, y: 0.5, z: 0 };
      this.rotVelocity = { x: 0.0022, y: 0.0038, z: 0.0014 };
      this.nodes = [];
      this.particles = [];
      this.edges = [];
      this.radius = 220;
      this.theme = 'dark';
      this.animFrame = null;
      this.isVisible = !document.hidden;
      this.motionQuery =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      this.reducedMotion = this.motionQuery ? this.motionQuery.matches : false;

      this.init();
    }

    init() {
      this.resize();
      this.build3DGeometry();
      this.buildParticles();
      this.attachEvents();
      this.drawFrame();
      if (!this.reducedMotion && this.isVisible) {
        this.start();
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.centerX = this.width / 2;
      this.centerY = this.height / 2;
      this.radius = Math.min(this.width, this.height) * 0.26;
      if (this.radius > 240) this.radius = 240;
      if (this.radius < 120) this.radius = 120;
    }

    setTheme(theme) {
      this.theme = theme;
      if (this.reducedMotion || !this.animFrame) {
        this.drawFrame();
      }
    }

    build3DGeometry() {
      this.nodes = [];
      this.edges = [];
      const phi = (1 + Math.sqrt(5)) / 2;
      const baseVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ];

      this.nodes = baseVerts.map((v) => {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return {
          x: (v[0] / len) * this.radius,
          y: (v[1] / len) * this.radius,
          z: (v[2] / len) * this.radius
        };
      });

      const numSubNodes = this.width < 768 ? 18 : 28;
      for (let i = 0; i < numSubNodes; i++) {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / numSubNodes);
        const phiAngle = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
        this.nodes.push({
          x: Math.sin(theta) * Math.cos(phiAngle) * (this.radius * 0.88),
          y: Math.sin(theta) * Math.sin(phiAngle) * (this.radius * 0.88),
          z: Math.cos(theta) * (this.radius * 0.88)
        });
      }

      for (let i = 0; i < this.nodes.length; i++) {
        for (let j = i + 1; j < this.nodes.length; j++) {
          const dx = this.nodes[i].x - this.nodes[j].x;
          const dy = this.nodes[i].y - this.nodes[j].y;
          const dz = this.nodes[i].z - this.nodes[j].z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < this.radius * 1.05) {
            this.edges.push([i, j]);
          }
        }
      }
    }

    buildParticles() {
      this.particles = [];
      const cores = navigator.hardwareConcurrency || 4;
      const maxCap = this.width < 768 || cores <= 2 ? 32 : 70;
      const areaCount = Math.floor((this.width * this.height) / 22000);
      const total = Math.min(Math.max(areaCount, 24), maxCap);

      for (let i = 0; i < total; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          size: Math.random() * 1.6 + 0.8
        });
      }
    }

    attachEvents() {
      let resizeTimer = null;
      window.addEventListener(
        'resize',
        () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            this.resize();
            this.build3DGeometry();
            this.buildParticles();
            this.drawFrame();
          }, 120);
        },
        { passive: true }
      );

      window.addEventListener(
        'mousemove',
        (e) => {
          if (this.reducedMotion) return;
          this.mouse.targetX = (e.clientX - this.centerX) / Math.max(1, this.centerX);
          this.mouse.targetY = (e.clientY - this.centerY) / Math.max(1, this.centerY);
          this.mouse.x = e.clientX;
          this.mouse.y = e.clientY;
          this.mouse.active = true;
        },
        { passive: true }
      );

      window.addEventListener(
        'mouseleave',
        () => {
          this.mouse.targetX = 0;
          this.mouse.targetY = 0;
          this.mouse.active = false;
        },
        { passive: true }
      );

      document.addEventListener('visibilitychange', () => {
        this.isVisible = !document.hidden;
        if (this.isVisible && !this.reducedMotion) {
          this.start();
        } else {
          this.stop();
        }
      });

      if (this.motionQuery && typeof this.motionQuery.addEventListener === 'function') {
        this.motionQuery.addEventListener('change', (e) => {
          this.reducedMotion = e.matches;
          if (this.reducedMotion) {
            this.stop();
            this.drawFrame();
          } else if (this.isVisible) {
            this.start();
          }
        });
      }
    }

    start() {
      if (this.animFrame || this.reducedMotion || !this.isVisible) return;
      const loop = () => {
        if (!this.isVisible || this.reducedMotion) {
          this.animFrame = null;
          return;
        }
        this.step();
        this.drawFrame();
        this.animFrame = requestAnimationFrame(loop);
      };
      this.animFrame = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animFrame) {
        cancelAnimationFrame(this.animFrame);
        this.animFrame = null;
      }
    }

    step() {
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;

        if (pt.x < 0 || pt.x > this.width) pt.vx *= -1;
        if (pt.y < 0 || pt.y > this.height) pt.vy *= -1;

        if (this.mouse.active) {
          const dx = this.mouse.x - pt.x;
          const dy = this.mouse.y - pt.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 0 && d < 100) {
            const force = (100 - d) / 100;
            pt.x -= (dx / d) * force * 2;
            pt.y -= (dy / d) * force * 2;
          }
        }
      }

      this.rotation.y += this.rotVelocity.y + this.mouse.targetX * 0.01;
      this.rotation.x += this.rotVelocity.x - this.mouse.targetY * 0.01;
      this.rotation.z += this.rotVelocity.z;
    }

    rotatePoint(p, rx, ry, rz) {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = p.x * cosY + p.z * sinY;
      const z1 = -p.x * sinY + p.z * cosY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const cosZ = Math.cos(rz);
      const sinZ = Math.sin(rz);
      const x3 = x1 * cosZ - y2 * sinZ;
      const y3 = x1 * sinZ + y2 * cosZ;

      const fov = 450;
      const scale = fov / (fov + z2);

      return {
        x: x3 * scale + this.centerX,
        y: y3 * scale + this.centerY,
        z: z2,
        scale
      };
    }

    drawFrame() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

      this.ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(15, 23, 42, 0.16)';
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        this.ctx.beginPath();
        this.ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        this.ctx.fill();
      }

      const projectedNodes = this.nodes.map((node) =>
        this.rotatePoint(node, this.rotation.x, this.rotation.y, this.rotation.z)
      );

      this.ctx.lineWidth = 1;
      for (let i = 0; i < this.edges.length; i++) {
        const [u, v] = this.edges[i];
        const p1 = projectedNodes[u];
        const p2 = projectedNodes[v];
        const avgZ = (p1.z + p2.z) / 2;
        const alpha = Math.max(0.04, Math.min(0.32, (avgZ + this.radius) / (this.radius * 2)));

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.strokeStyle = isDark
          ? `rgba(6, 182, 212, ${alpha * 0.65})`
          : `rgba(8, 145, 178, ${alpha * 0.45})`;
        this.ctx.stroke();
      }

      for (let i = 0; i < projectedNodes.length; i++) {
        const p = projectedNodes[i];
        const alpha = Math.max(0.15, Math.min(0.85, (p.z + this.radius) / (this.radius * 2)));
        const rad = Math.max(1.5, p.scale * 3.2);

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        this.ctx.fillStyle =
          i % 2 === 0
            ? `rgba(6, 182, 212, ${alpha})`
            : `rgba(139, 92, 246, ${alpha})`;
        this.ctx.fill();
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      global.particleEngine = new HologramEngine3D('particle-canvas');
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
