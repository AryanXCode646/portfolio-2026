/**
 * Local Portfolio FAQ Assistant (Rule-Based Knowledge Matcher).
 *
 * Answers questions directly from `window.portfolioData` without external APIs
 * or fabricated capabilities. Uses safe DOM node construction (`textContent` and
 * `SecurityUtils.renderSafeMarkdownFragment`) to prevent XSS.
 */

(function (global) {
  'use strict';

  /**
   * Generate a factual FAQ answer grounded in `portfolioData`.
   * @param {string} query
   * @param {object} [dataSource]
   * @returns {string}
   */
  function generateFaqResponse(query, dataSource) {
    const data = dataSource || (typeof global.portfolioData !== 'undefined' ? global.portfolioData : null);
    const q = String(query || '').trim().toLowerCase();

    if (!q) {
      return 'Please type a question about Aryan Saxena\'s projects, skills, education, or contact details.';
    }

    if (!data) {
      return 'Portfolio data is currently unavailable.';
    }

    if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('python') || q.includes('pytorch')) {
      const primary = data.skills
        .filter((s) => s.proficiency === 'Primary')
        .map((s) => s.name)
        .join(', ');
      return `**Primary technical areas:** ${primary}.\nOther working areas include Reinforcement Learning (PPO/SAC), Quantum Simulation (Qiskit Aer), JavaScript/TypeScript, React, and C/C++.`;
    }

    if (q.includes('q-plastic') || q.includes('quantum')) {
      const p = data.projects.find((x) => x.id === 'q-plastic');
      if (p) {
        return `**${p.title}** (${p.year}): ${p.tagline}.\n${p.measuredResults}\nRepository: [${p.github}](${p.github})`;
      }
    }

    if (q.includes('arl') || q.includes('drone') || q.includes('reinforcement')) {
      const p = data.projects.find((x) => x.id === 'arl');
      if (p) {
        return `**${p.title}**: ${p.tagline}.\n${p.measuredResults}\nRepository: [${p.github}](${p.github})`;
      }
    }

    if (q.includes('project') || q.includes('work') || q.includes('repo') || q.includes('built')) {
      const list = data.projects
        .map((p, idx) => `${idx + 1}. **${p.title}** — ${p.badge}`)
        .join('\n');
      return `**Verified GitHub Case Studies:**\n${list}\nAsk about any project by name or inspect the Projects section.`;
    }

    if (q.includes('education') || q.includes('college') || q.includes('university') || q.includes('degree') || q.includes('b.tech')) {
      const edu = data.education[0];
      return `Aryan is pursuing **${edu.degree}** at **${edu.institution}** (${edu.university}).`;
    }

    if (q.includes('experience') || q.includes('background') || q.includes('internship')) {
      const exp = data.experience[0];
      return `**${exp.role}** (${exp.period}) at ${exp.organization}: ${exp.description}`;
    }

    if (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('phone') || q.includes('reach')) {
      const p = data.personal;
      return `You can reach **${p.name}** via:\n- **Email:** ${p.email}\n- **Phone:** ${p.phone}\n- **GitHub:** [${p.github}](${p.github})\n- **LinkedIn:** [${p.linkedin}](${p.linkedin})`;
    }

    if (q.includes('who are you') || q.includes('who is aryan') || q.includes('about')) {
      return `**${data.personal.name}** is a **${data.personal.title}** (${data.personal.headline}).\n${data.personal.bio}`;
    }

    return 'I am a local keyword-based FAQ matcher for this portfolio and could not match that specific question. Try asking about **projects**, **Q-Plastic**, **ARL**, **skills**, **education**, **experience**, or **contact** details.';
  }

  class PortfolioFaqAssistant {
    constructor() {
      this.widget = null;
      this.panel = null;
      this.messagesContainer = null;
      this.input = null;
      this.isOpen = false;
      this.voiceEnabled = false;
      this.speechSynth =
        typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

      if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
          this.buildDOM();
          this.attachEvents();
        });
      }
    }

    buildDOM() {
      const triggerBtn = document.createElement('button');
      triggerBtn.type = 'button';
      triggerBtn.id = 'ai-companion-btn';
      triggerBtn.className = 'ai-companion-trigger';
      triggerBtn.setAttribute('aria-expanded', 'false');
      triggerBtn.setAttribute('aria-controls', 'ai-companion-panel');

      const pulse = document.createElement('span');
      pulse.className = 'ai-trigger-pulse';
      pulse.setAttribute('aria-hidden', 'true');
      const icon = document.createElement('span');
      icon.className = 'ai-trigger-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'FAQ';
      const label = document.createElement('span');
      label.className = 'ai-trigger-text';
      label.textContent = 'Portfolio FAQ';
      triggerBtn.append(pulse, icon, label);
      document.body.appendChild(triggerBtn);

      const panel = document.createElement('div');
      panel.id = 'ai-companion-panel';
      panel.className = 'ai-companion-dialog hud-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Portfolio FAQ Assistant');
      panel.setAttribute('aria-hidden', 'true');

      panel.innerHTML = `
        <div class="ai-dialog-header">
          <div class="d-flex align-items-center gap-2">
            <div class="ai-status-indicator" aria-hidden="true"></div>
            <div>
              <h3 class="ai-dialog-title">Portfolio FAQ Assistant</h3>
              <span class="mono-tag text-cyan ai-subtitle-tag">LOCAL KNOWLEDGE MATCHER</span>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button type="button" id="ai-voice-toggle" class="ai-mini-btn" aria-label="Toggle speech output" aria-pressed="false" title="Toggle speech output">Mute</button>
            <button type="button" id="ai-dialog-close" class="ai-mini-btn" aria-label="Close FAQ assistant" title="Close">✕</button>
          </div>
        </div>

        <div class="ai-messages-box" id="ai-messages-box" role="log" aria-live="polite" aria-relevant="additions"></div>

        <div class="ai-quick-prompts" aria-label="Quick FAQ topics">
          <button type="button" class="ai-prompt-chip" data-q="What are Aryan's skills?">Skills</button>
          <button type="button" class="ai-prompt-chip" data-q="Tell me about Q-Plastic">Q-Plastic</button>
          <button type="button" class="ai-prompt-chip" data-q="What is Aryan's education?">Education</button>
          <button type="button" class="ai-prompt-chip" data-q="How can I contact Aryan?">Contact</button>
        </div>

        <form id="ai-input-form" class="ai-input-wrapper">
          <label class="sr-only" for="ai-user-query">Ask a question about Aryan's portfolio</label>
          <input type="text" id="ai-user-query" class="ai-input-box" placeholder="Ask about projects, skills, education..." autocomplete="off">
          <button type="submit" class="ai-send-btn" aria-label="Send question">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </form>
      `;
      document.body.appendChild(panel);

      this.widget = triggerBtn;
      this.panel = panel;
      this.messagesContainer = panel.querySelector('#ai-messages-box');
      this.input = panel.querySelector('#ai-user-query');

      this.appendMessage(
        'bot',
        'Hello! I am a **local FAQ assistant** grounded in Aryan Saxena\'s portfolio data. Ask about his verified projects, skills, education, or contact info.'
      );
    }

    attachEvents() {
      this.widget.addEventListener('click', () => this.togglePanel());

      const closeBtn = this.panel.querySelector('#ai-dialog-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.togglePanel(false));
      }

      const voiceBtn = this.panel.querySelector('#ai-voice-toggle');
      if (voiceBtn) {
        if (!this.speechSynth) {
          voiceBtn.disabled = true;
          voiceBtn.title = 'SpeechSynthesis unavailable in this browser';
          voiceBtn.textContent = 'No TTS';
        } else {
          voiceBtn.addEventListener('click', () => {
            this.voiceEnabled = !this.voiceEnabled;
            voiceBtn.setAttribute('aria-pressed', String(this.voiceEnabled));
            voiceBtn.textContent = this.voiceEnabled ? 'Voice On' : 'Mute';
            if (!this.voiceEnabled && this.speechSynth) {
              this.speechSynth.cancel();
            }
          });
        }
      }

      const form = this.panel.querySelector('#ai-input-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const query = this.input.value.trim();
          if (query) {
            this.handleUserQuery(query);
            this.input.value = '';
          }
        });
      }

      this.panel.querySelectorAll('.ai-prompt-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const q = chip.getAttribute('data-q');
          if (q) this.handleUserQuery(q);
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.togglePanel(false);
          this.widget.focus();
        }
      });
    }

    togglePanel(forceState) {
      this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
      this.widget.setAttribute('aria-expanded', String(this.isOpen));
      this.panel.setAttribute('aria-hidden', String(!this.isOpen));

      if (this.isOpen) {
        this.panel.classList.add('active');
        if (global.soundFX) global.soundFX.playModalOpen();
        setTimeout(() => this.input && this.input.focus(), 100);
      } else {
        this.panel.classList.remove('active');
        if (this.speechSynth) this.speechSynth.cancel();
      }
    }

    handleUserQuery(userText) {
      this.appendMessage('user', userText);
      const answer = generateFaqResponse(userText);
      this.appendMessage('bot', answer);
      this.speak(answer);
    }

    appendMessage(role, text) {
      if (!this.messagesContainer) return;

      const msg = document.createElement('div');
      msg.className = `ai-msg ai-${role}`;

      const badge = document.createElement('span');
      badge.className = role === 'bot' ? 'ai-bot-badge' : 'ai-user-badge';
      badge.textContent = role === 'bot' ? 'FAQ' : 'YOU';

      const content = document.createElement('div');
      content.className = 'ai-msg-content';

      if (role === 'user') {
        // User input is always rendered strictly as plain text
        content.textContent = String(text);
      } else if (typeof global.SecurityUtils !== 'undefined' && global.SecurityUtils.renderSafeMarkdownFragment) {
        content.appendChild(global.SecurityUtils.renderSafeMarkdownFragment(document, text));
      } else {
        content.textContent = String(text);
      }

      msg.appendChild(badge);
      msg.appendChild(content);
      this.messagesContainer.appendChild(msg);
      this.scrollToBottom();
    }

    speak(text) {
      if (!this.voiceEnabled || !this.speechSynth) return;
      try {
        this.speechSynth.cancel();
        const plainText = String(text)
          .replace(/[*_#`[\]]/g, '')
          .replace(/https?:\/\/\S+/g, 'link');
        const utter = new window.SpeechSynthesisUtterance(plainText);
        utter.rate = 1.05;
        this.speechSynth.speak(utter);
      } catch (_err) {
        // Ignore browser speech synthesis errors
      }
    }

    scrollToBottom() {
      if (this.messagesContainer) {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
      }
    }
  }

  if (typeof document !== 'undefined') {
    global.aryanAI = new PortfolioFaqAssistant();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateFaqResponse, PortfolioFaqAssistant };
  } else {
    global.generateFaqResponse = generateFaqResponse;
  }
})(typeof window !== 'undefined' ? window : globalThis);
