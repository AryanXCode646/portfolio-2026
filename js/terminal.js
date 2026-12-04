/**
 * Portfolio CLI Simulator.
 *
 * Safe, keyboard-accessible command-line interface grounded in `portfolioData`.
 * Uses safe DOM node construction (`createElement` + `textContent`) and event
 * delegation instead of `innerHTML` or inline `onclick` handlers.
 */

(function (global) {
  'use strict';

  class InteractiveTerminal {
    constructor(containerId, inputId, outputId) {
      this.container = document.getElementById(containerId);
      this.input = document.getElementById(inputId);
      this.output = document.getElementById(outputId);
      this.history = [];
      this.historyIndex = -1;

      if (!this.container || !this.input || !this.output) return;
      this.init();
    }

    init() {
      this.printWelcome();
      this.attachEvents();
    }

    el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined && text !== null) node.textContent = String(text);
      return node;
    }

    printWelcome() {
      this.output.textContent = '';
      const line = this.el('div', 'term-line term-intro');

      const header = this.el('span', 'term-cyan', 'PORTFOLIO CLI // ARYAN SAXENA');
      const sub = this.el(
        'span',
        'term-dim',
        'Client-side command reference grounded in portfolioData. No local OS access.'
      );
      const hint = this.el('span', null, 'Type ');
      const helpBtn = this.el('button', 'term-accent term-clickable term-inline-btn', 'help');
      helpBtn.type = 'button';
      helpBtn.setAttribute('data-cmd', 'help');
      const tail = this.el('span', null, ' or select a quick command below.');

      line.append(
        header,
        document.createElement('br'),
        sub,
        document.createElement('br'),
        hint,
        helpBtn,
        tail
      );
      this.output.appendChild(line);
    }

    attachEvents() {
      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const cmd = this.input.value.trim();
          if (cmd) {
            this.history.push(cmd);
            this.historyIndex = this.history.length;
            this.execute(cmd);
            this.input.value = '';
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (this.historyIndex > 0) {
            this.historyIndex -= 1;
            this.input.value = this.history[this.historyIndex];
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex += 1;
            this.input.value = this.history[this.historyIndex];
          } else {
            this.historyIndex = this.history.length;
            this.input.value = '';
          }
        }
      });

      this.output.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cmd]');
        if (btn) {
          e.stopPropagation();
          const cmd = btn.getAttribute('data-cmd');
          if (cmd) this.runCommand(cmd);
        }
      });

      this.container.addEventListener('click', (e) => {
        if (!e.target.closest('a, button')) {
          this.input.focus();
        }
      });
    }

    runCommand(cmd) {
      this.input.value = cmd;
      this.execute(cmd);
      this.input.value = '';
      this.input.focus();
    }

    execute(rawCmd) {
      const cleanCmd = String(rawCmd || '').trim();
      if (!cleanCmd) return;

      const args = cleanCmd.split(/\s+/);
      const command = args[0].toLowerCase();
      const subArg = args[1] ? args[1].toLowerCase() : null;

      const echo = this.el('div', 'term-line term-input-echo');
      echo.append(
        this.el('span', 'term-prompt', 'visitor@portfolio:~$ '),
        this.el('span', 'term-user-text', cleanCmd)
      );
      this.output.appendChild(echo);

      switch (command) {
        case 'help':
          this.appendHelp();
          break;
        case 'whoami':
        case 'about':
          this.appendWhoami();
          break;
        case 'education':
          this.appendEducation();
          break;
        case 'skills':
          this.appendSkills(subArg);
          break;
        case 'projects':
          this.appendProjects();
          break;
        case 'project':
          this.appendProjectDetail(subArg);
          break;
        case 'contact':
          this.appendContact();
          break;
        case 'github': {
          const url =
            typeof global.SecurityUtils !== 'undefined'
              ? global.SecurityUtils.sanitizeUrl(portfolioData.personal.github)
              : portfolioData.personal.github;
          const wrap = this.el('div', 'term-response term-green');
          wrap.append('Opening GitHub profile: ');
          const a = this.el('a', 'term-link', url);
          a.href = url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          wrap.appendChild(a);
          this.output.appendChild(wrap);
          window.open(url, '_blank', 'noopener,noreferrer');
          break;
        }
        case 'theme':
          if (typeof global.toggleTheme === 'function') {
            const newTheme = global.toggleTheme();
            const wrap = this.el('div', 'term-response term-green');
            wrap.append('Switched theme to: ', this.el('strong', null, newTheme));
            this.output.appendChild(wrap);
          }
          break;
        case 'clear':
        case 'cls':
          this.output.textContent = '';
          break;
        default: {
          const err = this.el('div', 'term-response term-err');
          err.append(
            "Command not recognized: '",
            this.el('span', 'term-err-text', cleanCmd),
            "'. Type "
          );
          const helpBtn = this.el('button', 'term-accent term-clickable term-inline-btn', 'help');
          helpBtn.type = 'button';
          helpBtn.setAttribute('data-cmd', 'help');
          err.append(helpBtn, ' for available commands.');
          this.output.appendChild(err);
        }
      }

      this.scrollToBottom();
    }

    appendWhoami() {
      const p = portfolioData.personal;
      const box = this.el('div', 'term-response');
      const title = this.el('p');
      title.append(this.el('strong', 'term-cyan', p.name), ` — ${p.title} (${p.headline})`);
      const bio = this.el('p', 'term-dim', p.bio);
      const edu = this.el('p', null, `Education: ${p.degree} — ${p.college}`);
      const loc = this.el('p', 'term-accent', `Location: ${p.location} | ${p.status}`);
      box.append(title, bio, edu, loc);
      this.output.appendChild(box);
    }

    appendHelp() {
      const box = this.el('div', 'term-response');
      box.appendChild(this.el('p', 'term-cyan', 'Available Portfolio Commands:'));
      const grid = this.el('div', 'term-help-grid');

      portfolioData.terminalHelp.forEach((item) => {
        const row = this.el('div', 'term-help-row');
        const cmdBtn = this.el('button', 'term-cmd term-clickable term-inline-btn', item.cmd);
        cmdBtn.type = 'button';
        cmdBtn.setAttribute('data-cmd', item.cmd);
        row.append(
          cmdBtn,
          this.el('span', 'term-dots', ' — '),
          this.el('span', 'term-desc', item.desc)
        );
        grid.appendChild(row);
      });

      box.appendChild(grid);
      this.output.appendChild(box);
    }

    appendEducation() {
      const box = this.el('div', 'term-response');
      box.appendChild(this.el('p', 'term-cyan', 'Academic Credentials:'));
      const list = this.el('div', 'term-edu-list');

      portfolioData.education.forEach((ed) => {
        const item = this.el('div', 'term-edu-item mb-2');
        item.append(
          this.el('div', 'term-cyan', `${ed.degree} (${ed.period})`),
          this.el('div', 'term-white', `${ed.institution} — ${ed.university}`),
          this.el('div', 'term-dim text-xs', ed.details)
        );
        list.appendChild(item);
      });

      box.appendChild(list);
      this.output.appendChild(box);
    }

    appendSkills(filter) {
      let filtered = portfolioData.skills;
      let title = 'Technical Matrix:';

      if (filter === '--ai' || filter === 'ai') {
        filtered = filtered.filter((s) => s.category === 'ai-ml');
        title = 'AI, ML & Computer Vision Skills:';
      } else if (filter === '--sci' || filter === 'sci') {
        filtered = filtered.filter((s) => s.category === 'scientific');
        title = 'Scientific & Autonomous Systems Skills:';
      } else if (filter === '--web' || filter === 'web') {
        filtered = filtered.filter((s) => s.category === 'web-dev');
        title = 'Web & UI Engineering Skills:';
      } else if (filter === '--core' || filter === 'core') {
        filtered = filtered.filter((s) => s.category === 'languages-core');
        title = 'Languages & Tooling Skills:';
      }

      const box = this.el('div', 'term-response');
      box.appendChild(this.el('p', 'term-cyan', title));
      const grid = this.el('div', 'term-skills-grid');

      filtered.forEach((s) => {
        const item = this.el('div', 'term-skill-item');
        const header = this.el('div', 'term-skill-header');
        header.append(
          this.el('strong', 'term-white', s.name),
          this.el('span', 'term-cyan', `[${s.proficiency}]`)
        );
        item.append(header, this.el('div', 'term-dim text-xs', s.description));
        grid.appendChild(item);
      });

      box.append(
        grid,
        this.el('p', 'term-dim mt-2', "Options: 'skills --ai', 'skills --sci', 'skills --web', 'skills --core'")
      );
      this.output.appendChild(box);
    }

    appendProjects() {
      const box = this.el('div', 'term-response');
      box.appendChild(this.el('p', 'term-cyan', 'Verified GitHub Case Studies:'));
      const list = this.el('div', 'term-projects-list');

      portfolioData.projects.forEach((p) => {
        const item = this.el('div', 'term-project-item');
        const titleRow = this.el('div', 'term-project-title');
        const btn = this.el('button', 'term-accent term-clickable term-inline-btn', `[${p.num}] ${p.title}`);
        btn.type = 'button';
        btn.setAttribute('data-cmd', `project ${p.id}`);
        titleRow.append(btn, this.el('span', 'term-badge', p.badge));

        const tags = this.el('div', 'term-tags');
        p.tech.forEach((t) => tags.appendChild(this.el('span', 'term-tag', t)));

        item.append(titleRow, this.el('p', 'term-dim', p.tagline), tags);
        list.appendChild(item);
      });

      box.append(
        list,
        this.el('p', 'term-dim mt-2', "Click a project above or run 'project q-plastic' / 'project arl'.")
      );
      this.output.appendChild(box);
    }

    appendProjectDetail(name) {
      const target = name
        ? portfolioData.projects.find((x) => x.id.toLowerCase().includes(name))
        : portfolioData.projects[0];

      if (!target) {
        this.output.appendChild(
          this.el('div', 'term-response term-warn', `Project '${name}' not found. Run 'projects' to list all.`)
        );
        return;
      }

      const box = this.el('div', 'term-response term-detail-box');
      box.append(
        this.el('h4', 'term-cyan', `[${target.num}] ${target.title}`),
        this.el('p', 'term-white', target.problem),
        this.el('p', 'term-dim', `Approach: ${target.approach}`),
        this.el('p', 'term-green', `Measured / Verified: ${target.measuredResults}`),
        this.el('p', 'term-dim', `Limitations: ${target.limitations}`),
        this.el('p', 'term-dim', `Stack: ${target.tech.join(', ')}`)
      );

      const url =
        typeof global.SecurityUtils !== 'undefined'
          ? global.SecurityUtils.sanitizeUrl(target.github)
          : target.github;
      const link = this.el('a', 'term-link', `Repository: ${url}`);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      box.appendChild(link);

      this.output.appendChild(box);
    }

    appendContact() {
      const p = portfolioData.personal;
      const box = this.el('div', 'term-response');
      box.appendChild(this.el('p', 'term-cyan', 'Verified Contact Channels:'));
      const ul = this.el('ul', 'term-list');

      const addRow = (label, value, href) => {
        const li = this.el('li');
        li.append(`${label}: `);
        if (href) {
          const safeHref =
            typeof global.SecurityUtils !== 'undefined' ? global.SecurityUtils.sanitizeUrl(href) : href;
          const a = this.el('a', 'term-link', value);
          a.href = safeHref;
          if (safeHref.startsWith('http')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          li.appendChild(a);
        } else {
          li.appendChild(this.el('span', 'term-white', value));
        }
        ul.appendChild(li);
      };

      addRow('Email', p.email, `mailto:${p.email}`);
      addRow('Phone', p.phone, null);
      addRow('Location', p.location, null);
      addRow('GitHub', p.github, p.github);
      addRow('LinkedIn', p.linkedin, p.linkedin);

      box.appendChild(ul);
      this.output.appendChild(box);
    }

    scrollToBottom() {
      this.output.scrollTop = this.output.scrollHeight;
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      global.terminalInstance = new InteractiveTerminal('terminal-window', 'terminal-input', 'terminal-output');
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
