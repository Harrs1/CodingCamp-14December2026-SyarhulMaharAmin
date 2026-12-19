/**
 * app.js — To-Do Life Dashboard
 * Single JS file. Vanilla JavaScript only. No frameworks.
 *
 * Modules:
 *   StorageService  — localStorage wrapper
 *   ThemeModule     — light/dark mode
 *   GreetingModule  — time, date, greeting
 *   TimerModule     — Pomodoro countdown
 *   TodoModule      — to-do list
 *   QuickLinksModule — quick-link buttons
 */

/* ============================================================
   STORAGE SERVICE
   All keys prefixed with "tld_" to avoid collisions.
   ============================================================ */
const StorageService = {
  get(key) {
    try {
      const val = localStorage.getItem('tld_' + key);
      return val === null ? null : JSON.parse(val);
    } catch {
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem('tld_' + key, JSON.stringify(value));
    } catch (e) {
      // localStorage quota exceeded
      showToast('⚠️ Storage full — could not save data.');
    }
  },

  remove(key) {
    localStorage.removeItem('tld_' + key);
  }
};

/* ============================================================
   TOAST HELPER
   ============================================================ */
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden', 'fade-out');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.classList.add('hidden'), 400);
  }, duration);
}

/* ============================================================
   THEME MODULE
   ============================================================ */
const ThemeModule = {
  _current: 'light',

  init() {
    const saved = StorageService.get('theme');
    if (saved) {
      this._current = saved;
    } else {
      // Fall back to OS preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this._current = prefersDark ? 'dark' : 'light';
    }
    this.apply(this._current);

    document.getElementById('theme-toggle').addEventListener('click', () => {
      ThemeModule.toggle();
    });
  },

  toggle() {
    this._current = this._current === 'light' ? 'dark' : 'light';
    StorageService.set('theme', this._current);
    this.apply(this._current);
  },

  apply(theme) {
    document.body.dataset.theme = theme;
    document.documentElement.dataset.theme = theme;
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
};

/* ============================================================
   GREETING MODULE
   ============================================================ */
const GreetingModule = {
  _intervalId: null,

  init() {
    this.tick();
    this._intervalId = setInterval(() => GreetingModule.tick(), 1000);
  },

  tick() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();

    // Time — HH:MM:SS
    const timeStr = [
      String(h).padStart(2, '0'),
      String(m).padStart(2, '0'),
      String(s).padStart(2, '0')
    ].join(':');
    document.getElementById('time').textContent = timeStr;

    // Date
    const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
    const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('date').textContent = dateStr;

    // Greeting
    let greeting;
    if      (h >= 5  && h < 12) greeting = 'Good morning';
    else if (h >= 12 && h < 18) greeting = 'Good afternoon';
    else if (h >= 18 && h < 21) greeting = 'Good evening';
    else                         greeting = 'Good night';
    document.getElementById('greeting').textContent = greeting;
  }
};

/* ============================================================
   TIMER MODULE
   ============================================================ */
const TimerModule = {
  _durationMs: 25 * 60 * 1000,
  _remainingMs: 25 * 60 * 1000,
  _endTime: null,
  _intervalId: null,
  _running: false,

  init() {
    const saved = StorageService.get('pomoDuration');
    const minutes = (saved && saved >= 1 && saved <= 99) ? saved : 25;
    this._durationMs = minutes * 60 * 1000;
    this._remainingMs = this._durationMs;
    this._renderDisplay();

    document.getElementById('pomo-duration').value = minutes;

    document.getElementById('timer-start').addEventListener('click', () => TimerModule.start());
    document.getElementById('timer-stop') .addEventListener('click', () => TimerModule.stop());
    document.getElementById('timer-reset').addEventListener('click', () => TimerModule.reset());
    document.getElementById('pomo-save')  .addEventListener('click', () => {
      const val = parseInt(document.getElementById('pomo-duration').value, 10);
      TimerModule.setDuration(val);
    });
  },

  start() {
    if (this._running) return;
    if (this._remainingMs <= 0) this._remainingMs = this._durationMs;
    this._running = true;
    this._endTime = Date.now() + this._remainingMs;
    this._setButtonState(true);
    this._hideNotify();

    this._intervalId = setInterval(() => {
      const remaining = this._endTime - Date.now();
      if (remaining <= 0) {
        this._remainingMs = 0;
        this._renderDisplay();
        this._stop();
        this.onComplete();
      } else {
        this._remainingMs = remaining;
        this._renderDisplay();
      }
    }, 500); // tick every 500 ms for smooth display, negligible CPU cost
  },

  stop() {
    if (!this._running) return;
    this._stop();
  },

  _stop() {
    this._running = false;
    clearInterval(this._intervalId);
    this._intervalId = null;
    this._setButtonState(false);
  },

  reset() {
    this._stop();
    this._remainingMs = this._durationMs;
    this._renderDisplay();
    this._hideNotify();
  },

  setDuration(minutes) {
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 99) {
      // Revert input to current saved value
      const saved = StorageService.get('pomoDuration') || 25;
      document.getElementById('pomo-duration').value = saved;
      showToast('Duration must be between 1 and 99 minutes.');
      return;
    }
    StorageService.set('pomoDuration', minutes);
    this._durationMs = minutes * 60 * 1000;
    this.reset();
    document.getElementById('pomo-duration').value = minutes;
  },

  onComplete() {
    // Audio beep via Web Audio API
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.2);
    } catch {
      // AudioContext not supported — silent fallback
    }

    // In-page notification
    const notify = document.getElementById('timer-notify');
    notify.textContent = '🎉 Focus session complete! Take a break.';
    notify.classList.remove('hidden');
    showToast('🎉 Pomodoro complete! Time for a break.');
  },

  _renderDisplay() {
    const totalSec = Math.max(0, Math.ceil(this._remainingMs / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    document.getElementById('timer-display').textContent =
      String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  },

  _setButtonState(running) {
    document.getElementById('timer-start').disabled = running;
    document.getElementById('timer-stop') .disabled = !running;
  },

  _hideNotify() {
    document.getElementById('timer-notify').classList.add('hidden');
  }
};

/* ============================================================
   TODO MODULE
   ============================================================ */
const TodoModule = {
  _tasks: [],
  _sortOrder: 'date', // 'date' | 'status'

  init() {
    this._tasks = StorageService.get('tasks') || [];
    const savedSort = StorageService.get('sortOrder');
    if (savedSort === 'status' || savedSort === 'date') this._sortOrder = savedSort;

    // Set select to match stored sort
    const sel = document.getElementById('sort-select');
    sel.value = this._sortOrder;
    sel.addEventListener('change', () => TodoModule.setSortOrder(sel.value));

    document.getElementById('task-add').addEventListener('click', () => {
      const input = document.getElementById('task-input');
      TodoModule.addTask(input.value);
      input.focus();
    });

    document.getElementById('task-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        TodoModule.addTask(e.target.value);
        e.target.focus();
      }
    });

    this.render();
  },

  addTask(rawTitle) {
    const title = rawTitle.trim();
    if (!title) {
      this._showError('task-error', 'Task title cannot be empty.');
      this._shake('task-input');
      return;
    }
    this._hideError('task-error');
    const task = {
      id:        Date.now().toString(),
      title,
      done:      false,
      createdAt: Date.now()
    };
    this._tasks.push(task);
    this._save();
    this.render();
    document.getElementById('task-input').value = '';
  },

  toggleDone(id) {
    const task = this._tasks.find(t => t.id === id);
    if (task) {
      task.done = !task.done;
      this._save();
      this.render();
    }
  },

  editTask(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (!item) return;
    const task = this._tasks.find(t => t.id === id);
    if (!task) return;

    const titleEl = item.querySelector('.task-title');
    const originalText = task.title;

    const editInput = document.createElement('input');
    editInput.type  = 'text';
    editInput.value = task.title;
    editInput.className = 'task-edit-input';
    editInput.setAttribute('aria-label', 'Edit task');

    titleEl.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    // Hide edit button while editing
    const editBtn = item.querySelector('.btn-edit');
    if (editBtn) editBtn.style.display = 'none';

    const commit = () => {
      const newTitle = editInput.value.trim();
      if (newTitle) {
        task.title = newTitle;
        this._save();
      } else {
        task.title = originalText; // revert on empty
      }
      this.render();
    };

    editInput.addEventListener('blur', commit);
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter')  { editInput.blur(); }
      if (e.key === 'Escape') { task.title = originalText; this.render(); }
    });
  },

  deleteTask(id) {
    this._tasks = this._tasks.filter(t => t.id !== id);
    this._save();
    this.render();
  },

  setSortOrder(order) {
    this._sortOrder = order;
    StorageService.set('sortOrder', order);
    this.render();
  },

  render() {
    const list = document.getElementById('task-list');
    // Sort a copy; don't mutate the stored array order
    const sorted = [...this._tasks].sort((a, b) => {
      if (this._sortOrder === 'status') {
        if (a.done !== b.done) return a.done ? 1 : -1; // incomplete first
        return a.createdAt - b.createdAt;
      }
      return a.createdAt - b.createdAt; // 'date'
    });

    list.innerHTML = '';

    if (sorted.length === 0) {
      const empty = document.createElement('li');
      empty.textContent = 'No tasks yet — add one above!';
      empty.style.cssText = 'color:var(--text-muted);font-size:0.875rem;padding:0.4rem 0;';
      list.appendChild(empty);
      return;
    }

    sorted.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.done ? ' done' : '');
      li.dataset.id = task.id;

      // Checkbox
      const cb = document.createElement('input');
      cb.type    = 'checkbox';
      cb.checked = task.done;
      cb.className = 'task-checkbox';
      cb.setAttribute('aria-label', 'Mark task complete');
      cb.addEventListener('change', () => TodoModule.toggleDone(task.id));

      // Title
      const title = document.createElement('span');
      title.className = 'task-title';
      title.textContent = task.title;

      // Actions
      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn-icon-sm btn-edit';
      editBtn.textContent = '✏️';
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.title = 'Edit';
      editBtn.addEventListener('click', () => TodoModule.editTask(task.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'btn-icon-sm delete';
      delBtn.textContent = '🗑';
      delBtn.setAttribute('aria-label', 'Delete task');
      delBtn.title = 'Delete';
      delBtn.addEventListener('click', () => TodoModule.deleteTask(task.id));

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(cb);
      li.appendChild(title);
      li.appendChild(actions);
      list.appendChild(li);
    });
  },

  _save() {
    StorageService.set('tasks', this._tasks);
  },

  _showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  },

  _hideError(id) {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  },

  _shake(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.classList.remove('shake');
    // Force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  }
};

/* ============================================================
   QUICK LINKS MODULE
   ============================================================ */
const QuickLinksModule = {
  _links: [],

  init() {
    this._links = StorageService.get('links') || [];

    document.getElementById('link-save').addEventListener('click', () => {
      const label = document.getElementById('link-label').value;
      const url   = document.getElementById('link-url').value;
      QuickLinksModule.addLink(label, url);
    });

    // Allow Enter in URL field to submit
    document.getElementById('link-url').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') QuickLinksModule.addLink(
        document.getElementById('link-label').value,
        e.target.value
      );
    });

    this.render();
  },

  addLink(rawLabel, rawUrl) {
    const label = rawLabel.trim();
    const url   = rawUrl.trim();

    if (!label) {
      this._showError('link-error', 'Label cannot be empty.');
      this._shake('link-label');
      return;
    }

    // Validate URL
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      this._showError('link-error', 'Please enter a valid URL (e.g. https://example.com).');
      this._shake('link-url');
      return;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      this._showError('link-error', 'URL must start with http:// or https://.');
      this._shake('link-url');
      return;
    }

    this._hideError('link-error');
    this._links.push({ id: Date.now().toString(), label, url: parsed.href });
    this._save();
    this.render();

    document.getElementById('link-label').value = '';
    document.getElementById('link-url').value   = '';
  },

  deleteLink(id) {
    this._links = this._links.filter(l => l.id !== id);
    this._save();
    this.render();
  },

  render() {
    const container = document.getElementById('links-list');
    container.innerHTML = '';

    if (this._links.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'No links yet.';
      p.style.cssText = 'color:var(--text-muted);font-size:0.85rem;';
      container.appendChild(p);
      return;
    }

    this._links.forEach(link => {
      const wrap = document.createElement('div');
      wrap.className = 'link-item';

      const a = document.createElement('a');
      a.href      = link.url;
      a.target    = '_blank';
      a.rel       = 'noopener noreferrer';
      a.className = 'link-btn';
      a.textContent = link.label;

      const delBtn = document.createElement('button');
      delBtn.className = 'link-delete';
      delBtn.textContent = '✕';
      delBtn.setAttribute('aria-label', `Delete ${link.label}`);
      delBtn.title = 'Remove link';
      delBtn.addEventListener('click', () => QuickLinksModule.deleteLink(link.id));

      wrap.appendChild(a);
      wrap.appendChild(delBtn);
      container.appendChild(wrap);
    });
  },

  _save() {
    StorageService.set('links', this._links);
  },

  _showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  },

  _hideError(id) {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  },

  _shake(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  }
};

/* ============================================================
   BOOTSTRAP — initialise all modules after DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  ThemeModule.init();
  GreetingModule.init();
  TimerModule.init();
  TodoModule.init();
  QuickLinksModule.init();
});
