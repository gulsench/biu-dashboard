/* BIU Intelligence — interaction layer.
   Everything here operates on local state + the mock data already in the DOM.
   No control is wired to a no-op: if it renders as interactive, it does something. */

/* ---------------------------------------------------------------- utilities */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------- toasts */
function ensureToastStack() {
  let s = $('.toast-stack');
  if (!s) {
    s = document.createElement('div');
    s.className = 'toast-stack';
    s.setAttribute('role', 'status');
    s.setAttribute('aria-live', 'polite');
    document.body.appendChild(s);
  }
  return s;
}

function toast(title, text = '', kind = 'ok') {
  const stack = ensureToastStack();
  const el = document.createElement('div');
  el.className = `toast toast--${kind}`;
  const glyph = kind === 'warn' ? '!' : kind === 'info' ? 'i' : '✓';
  el.innerHTML = `
    <span class="toast__icon">${glyph}</span>
    <div class="toast__body">
      <div class="toast__title"></div>
      ${text ? '<div class="toast__text"></div>' : ''}
    </div>
    <button class="toast__close" aria-label="Dismiss">×</button>`;
  el.querySelector('.toast__title').textContent = title;
  if (text) el.querySelector('.toast__text').textContent = text;
  stack.appendChild(el);

  const close = () => {
    el.classList.add('toast--out');
    setTimeout(() => el.remove(), 200);
  };
  el.querySelector('.toast__close').addEventListener('click', close);
  setTimeout(close, 4200);
}

/* -------------------------------------------------------------------- modal */
function openModal({ title, body, confirmLabel, onConfirm }) {
  const scrim = document.createElement('div');
  scrim.className = 'scrim';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', title);
  modal.innerHTML = `
    <div class="modal__head">
      <h2 class="modal__title"></h2>
      <button class="modal__close" aria-label="Close">×</button>
    </div>
    <div class="modal__body"></div>
    <div class="modal__foot">
      <button class="pill" data-act="cancel">Cancel</button>
      ${confirmLabel ? `<button class="pill pill--primary" data-act="confirm"></button>` : ''}
    </div>`;
  modal.querySelector('.modal__title').textContent = title;
  modal.querySelector('.modal__body').innerHTML = body;
  if (confirmLabel) modal.querySelector('[data-act="confirm"]').textContent = confirmLabel;

  document.body.append(scrim, modal);
  const lastFocused = document.activeElement;

  const close = () => {
    scrim.remove();
    modal.remove();
    document.removeEventListener('keydown', onKey);
    lastFocused?.focus();
  };
  // Focus trap: Tab cycles within the dialog, Escape closes it.
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const [first, last] = [f[0], f[f.length - 1]];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);

  scrim.addEventListener('click', close);
  modal.querySelector('.modal__close').addEventListener('click', close);
  modal.querySelector('[data-act="cancel"]').addEventListener('click', close);
  modal.querySelector('[data-act="confirm"]')?.addEventListener('click', () => {
    onConfirm?.();
    close();
  });

  modal.querySelector('.modal__close').focus();
  return close;
}

/* --------------------------------------------------------- dropdown menus */
function initMenus() {
  // <div class="menu-wrap"><button data-menu>…</button><div class="menu" hidden>…</div></div>
  $$('.menu-wrap').forEach(wrap => {
    const btn = $('[data-menu]', wrap);
    const menu = $('.menu', wrap);
    if (!btn || !menu) return;

    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');

    const close = () => {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    };
    const open = () => {
      $$('.menu').forEach(m => { if (m !== menu) m.hidden = true; });
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      $('.menu__item', menu)?.focus();
    };

    btn.addEventListener('click', e => {
      e.stopPropagation();
      menu.hidden ? open() : close();
    });

    menu.addEventListener('keydown', e => {
      const items = $$('.menu__item', menu);
      const i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { close(); btn.focus(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    });

    // Selecting an option updates the trigger label and fires a change event.
    $$('.menu__item', menu).forEach(item => {
      item.addEventListener('click', () => {
        if (item.dataset.value !== undefined) {
          $$('.menu__item', menu).forEach(o => o.setAttribute('aria-selected', 'false'));
          item.setAttribute('aria-selected', 'true');
          const label = $('[data-menu-label]', btn);
          if (label) label.textContent = item.dataset.label || item.textContent.trim();
          wrap.dispatchEvent(new CustomEvent('menu:change', {
            bubbles: true,
            detail: { value: item.dataset.value, label: item.textContent.trim() },
          }));
        }
        close();
        btn.focus();
      });
    });

    document.addEventListener('click', e => {
      if (!wrap.contains(e.target)) close();
    });
  });
}

/* ------------------------------------------------------------ tab switching */
function initTabs() {
  $$('.tabs').forEach(group => {
    const tabs = $$('.tab', group);
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('tabindex', tab.classList.contains('tab--active') ? '0' : '-1');
      tab.setAttribute('aria-selected', tab.classList.contains('tab--active') ? 'true' : 'false');

      const activate = () => {
        tabs.forEach(t => {
          t.classList.remove('tab--active');
          t.setAttribute('aria-selected', 'false');
          t.setAttribute('tabindex', '-1');
        });
        tab.classList.add('tab--active');
        tab.setAttribute('aria-selected', 'true');
        tab.setAttribute('tabindex', '0');
        tab.focus();

        // Swap panels when they exist; otherwise report the switch honestly.
        const key = tab.dataset.tab;
        const panels = $$('[data-panel]');
        if (key && panels.length) {
          panels.forEach(p => {
            const on = p.dataset.panel === key;
            p.hidden = !on;
            if (on && !prefersReducedMotion()) {
              p.style.animation = 'none';
              void p.offsetWidth;
              p.style.animation = '';
              p.classList.add('row-enter');
              setTimeout(() => p.classList.remove('row-enter'), 300);
            }
          });
        } else {
          toast(`${tab.textContent.trim()}`, 'No data connected for this channel yet.', 'info');
        }
      };

      tab.addEventListener('click', activate);
      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); tabs[(i + 1) % tabs.length].click(); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); tabs[(i - 1 + tabs.length) % tabs.length].click(); }
      });
    });
    group.setAttribute('role', 'tablist');
  });
}

/* --------------------------------------------------------- filter chips */
function initFilterChips() {
  $$('[data-filter-group]').forEach(group => {
    const chips = $$('[data-filter]', group);
    const targetSel = group.dataset.filterTarget;

    chips.forEach(chip => {
      chip.setAttribute('aria-pressed', chip.dataset.filter === (group.dataset.filterActive || ''));
      chip.addEventListener('click', () => {
        chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
        chip.setAttribute('aria-pressed', 'true');
        const value = chip.dataset.filter;

        if (targetSel) {
          $$(targetSel).forEach(item => {
            const match = value === 'all' || item.dataset.category === value;
            item.hidden = !match;
            if (match) {
              item.classList.add('row-enter');
              setTimeout(() => item.classList.remove('row-enter'), 260);
            }
          });
        }
        group.dispatchEvent(new CustomEvent('filter:change', { bubbles: true, detail: { value } }));
      });
    });
  });
}

/* ------------------------------------------------------------ table search */
function initSearch() {
  $$('[data-search-for]').forEach(box => {
    const input = $('input', box);
    const clear = $('.search__clear', box);
    const target = $(box.dataset.searchFor);
    if (!input || !target) return;

    const rows = () => $$('tbody tr, .rank-row', target);
    const empty = target.parentElement.querySelector('[data-search-empty]');

    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      rows().forEach(r => {
        const hit = !q || r.textContent.toLowerCase().includes(q);
        r.hidden = !hit;
        if (hit) shown++;
      });
      if (clear) clear.hidden = !q;
      if (empty) empty.hidden = shown !== 0;
      const count = box.querySelector('[data-search-count]');
      if (count) count.textContent = q ? `${shown} match${shown === 1 ? '' : 'es'}` : '';
    };

    input.addEventListener('input', apply);
    clear?.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
    apply();
  });
}

/* ------------------------------------------------------------ table sorting */
function initSort() {
  $$('table[data-sortable]').forEach(table => {
    const tbody = $('tbody', table);
    $$('thead th', table).forEach((th, col) => {
      if (th.dataset.nosort !== undefined) return;
      th.classList.add('sortable');
      th.setAttribute('aria-sort', 'none');
      th.tabIndex = 0;

      const sort = () => {
        const cur = th.getAttribute('aria-sort');
        const dir = cur === 'ascending' ? 'descending' : 'ascending';
        $$('thead th', table).forEach(o => o.setAttribute('aria-sort', 'none'));
        th.setAttribute('aria-sort', dir);

        // Numeric when every cell parses as a number, else locale string compare.
        const rows = $$('tr', tbody);
        const val = r => {
          const raw = r.children[col]?.textContent.trim() ?? '';
          const num = parseFloat(raw.replace(/[^0-9.\-]/g, ''));
          return { raw, num, isNum: raw !== '' && !Number.isNaN(num) };
        };
        const allNum = rows.every(r => val(r).isNum);
        rows.sort((a, b) => {
          const A = val(a), B = val(b);
          const cmp = allNum ? A.num - B.num : A.raw.localeCompare(B.raw);
          return dir === 'ascending' ? cmp : -cmp;
        });
        rows.forEach((r, i) => {
          tbody.appendChild(r);
          if (!prefersReducedMotion()) {
            r.classList.add('row-enter');
            r.style.animationDelay = `${Math.min(i * 14, 140)}ms`;
            setTimeout(() => { r.classList.remove('row-enter'); r.style.animationDelay = ''; }, 400);
          }
        });
      };

      th.addEventListener('click', sort);
      th.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); }
      });
    });
  });
}

/* --------------------------------------------------------- segmented control */
function initSegmented() {
  $$('.segmented').forEach(seg => {
    const btns = $$('button', seg);
    btns.forEach(b => {
      if (!b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        btns.forEach(o => o.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        seg.dispatchEvent(new CustomEvent('segment:change', {
          bubbles: true, detail: { value: b.dataset.value || b.textContent.trim() },
        }));
      });
    });
  });
}

/* ------------------------------------------------------------ toggle switches */
function initSwitches() {
  $$('.switch input').forEach(input => {
    input.addEventListener('change', () => {
      // The target selector marks the rows that survive when the switch is ON.
      // Everything else in the same table hides. Switching off restores all.
      const target = input.dataset.toggleTarget;
      if (target) {
        const keep = $$(target);
        const scope = keep[0]?.closest('tbody, .rank-list');
        const all = scope ? $$('tr, .rank-row', scope) : keep;
        all.forEach(el => { el.hidden = input.checked && !keep.includes(el); });
      }
      input.closest('.switch')?.dispatchEvent(new CustomEvent('switch:change', {
        bubbles: true, detail: { checked: input.checked },
      }));
    });
  });
}

/* ------------------------------------------- action buttons (mock behaviour) */
function initActions() {
  // Any [data-action] button reports what it did — nothing is a silent no-op.
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;

    if (act === 'toast') {
      toast(btn.dataset.title || 'Done', btn.dataset.text || '', btn.dataset.kind || 'ok');
    }

    if (act === 'modal') {
      openModal({
        title: btn.dataset.title || 'Details',
        body: btn.dataset.body || '<p class="muted">No additional detail available.</p>',
        confirmLabel: btn.dataset.confirm,
        onConfirm: () => toast(btn.dataset.confirmToast || 'Confirmed', btn.dataset.confirmText || ''),
      });
    }

    if (act === 'send-to-plan') {
      btn.disabled = true;
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      setTimeout(() => {
        btn.textContent = 'Sent ✓';
        toast('Sent to Weekly Operating Plan', btn.dataset.item || '', 'ok');
        // Reflect the queue count wherever it's shown.
        $$('[data-plan-count]').forEach(c => {
          c.textContent = String(Number(c.textContent || 0) + 1);
          c.classList.add('is-updating');
          setTimeout(() => c.classList.remove('is-updating'), 300);
        });
        setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 1800);
      }, 550);
    }

    if (act === 'export') {
      btn.disabled = true;
      const original = btn.innerHTML;
      btn.textContent = 'Preparing…';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
        toast('Export ready', 'Intelligence deck generated for August 2026.', 'ok');
      }, 900);
    }

    if (act === 'refresh') {
      const scope = btn.dataset.refreshScope;
      const host = scope ? $(scope) : null;
      btn.disabled = true;
      if (host) showSkeleton(host, () => {
        btn.disabled = false;
        toast('Data refreshed', 'Pulled the latest sync.', 'ok');
      });
      else setTimeout(() => { btn.disabled = false; toast('Data refreshed', '', 'ok'); }, 700);
    }
  });
}

/* ------------------------------------------------------- skeleton loading */
/* Replaces a block with same-shaped placeholders, then restores it. Because the
   skeleton copies the measured height, nothing shifts when real content returns. */
function showSkeleton(host, done, ms = 700) {
  if (host.dataset.busy) return;
  host.dataset.busy = '1';
  const html = host.innerHTML;
  const h = host.getBoundingClientRect().height;
  host.style.minHeight = `${h}px`;
  host.setAttribute('aria-busy', 'true');
  host.innerHTML = `
    <div class="skeleton-card">
      <div class="skeleton skeleton--text" style="width:38%;height:14px"></div>
      <div class="skeleton skeleton--value" style="margin:14px 0"></div>
      <div class="skeleton skeleton--text" style="width:88%"></div>
      <div class="skeleton skeleton--text" style="width:74%"></div>
      <div class="skeleton" style="height:${Math.max(60, h - 150)}px;margin-top:14px"></div>
    </div>`;
  setTimeout(() => {
    host.innerHTML = html;
    host.style.minHeight = '';
    host.removeAttribute('aria-busy');
    delete host.dataset.busy;
    host.querySelectorAll('[data-chart]').forEach(c => {
      delete c.dataset.rendered;
      window.renderChart?.(c);
    });
    if (!prefersReducedMotion()) {
      host.classList.add('row-enter');
      setTimeout(() => host.classList.remove('row-enter'), 300);
    }
    done?.();
  }, ms);
}

/* ------------------------------------------------------- initial page load */
/* Show skeletons on first paint only for data-heavy blocks, then reveal. */
function initFirstPaint() {
  document.documentElement.classList.add('is-ready');
}

/* ------------------------------------------------------------------ export */
window.BIU = { toast, openModal, showSkeleton };

document.addEventListener('DOMContentLoaded', () => {
  initMenus();
  initTabs();
  initFilterChips();
  initSearch();
  initSort();
  initSegmented();
  initSwitches();
  initActions();
  // Wait a frame so entrance animation starts after first paint.
  requestAnimationFrame(initFirstPaint);
});
