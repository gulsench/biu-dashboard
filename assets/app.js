/* BIU Intelligence — shared shell (sidebar + topbar), Profound-cloned, white theme */

const ICONS = {
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  trend: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  disc: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  chevD: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M18.4 5.6l-2.1 2.1M21 12h-3M18.4 18.4l-2.1-2.1M12 18v3M7.8 16.3l-2.2 2.1M6 12H3M7.8 7.7 5.6 5.6"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.1 1.2-1 1.3-1 .2-1 1-1 1.7h8c0-.7 0-1.5-1-1.7-.9-.1-1-.7-1-1.3v-2.3M18 2H6v7a6 6 0 0 0 12 0z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  fb: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
};

function icon(name) { return ICONS[name] || ICONS.disc; }

const NAV = [
  { id: 'social',      label: 'Social Media Performance',     icon: 'camera',   href: 'social-media-performance.html' },
  { id: 'competitive', label: 'Competitive Intelligence',      icon: 'building', href: 'competitive-intelligence.html' },
  { id: 'serp',        label: 'SERP Recon',                    icon: 'target',   href: 'serp-recon.html' },
  { id: 'momentum',    label: 'Market Momentum',               icon: 'trend',    href: 'market-momentum.html' },
  { id: 'creator',     label: 'Creator & Reputation',          icon: 'doc',      href: 'creator-reputation.html' },
  { id: 'search',      label: 'Search Landscape & Keywords',   icon: 'disc',     href: 'search-landscape.html' },
  { id: 'plan',        label: 'Weekly Operating Plan',         icon: 'calendar', href: 'weekly-operating-plan.html' },
];

/**
 * Renders sidebar + topbar + page header + tabs around the existing .content block.
 * Page config is read from the `data-page`, `data-title`, … attributes on <body>.
 */
function renderShell() {
  const d = document.body.dataset;
  const app = document.querySelector('.app');
  const main = document.querySelector('.main');
  const content = document.querySelector('.content');

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.innerHTML = `
    <a class="sidebar__workspace" href="index.html">
      <span class="workspace-mark">BU</span>
      <span>Biu</span>
      <span class="chev" style="width:14px;height:14px">${icon('chevD')}</span>
    </a>
    <div class="nav-section-label">Intelligence</div>
    ${NAV.map(n => `
      <a class="nav-item${n.id === d.page ? ' nav-item--active' : ''}" href="${n.href}">
        ${icon(n.icon)}<span>${n.label}</span>
      </a>`).join('')}
    <div class="sidebar__account">
      <span class="account-avatar">FA</span>
      <span class="who"><b>Biu</b><small>fangclawz7@gmail.com</small></span>
      <span style="width:16px;height:16px;color:var(--text-tertiary);margin-left:auto">${icon('chevD')}</span>
    </div>`;
  app.prepend(sidebar);

  const header = document.createElement('div');
  header.innerHTML = `
    <header class="topbar">
      <a class="topbar__breadcrumb" href="index.html">
        <span style="width:14px;height:14px;display:inline-block">${icon('chevL')}</span> Intelligence
      </a>
      <div class="topbar__actions">
        <div class="menu-wrap">
          <button class="pill" data-menu aria-label="Change date range">
            ${icon('calendar')} <span data-menu-label>${d.range || 'Aug 1, 2026 — Aug 31, 2026'}</span> ${icon('chevD')}
          </button>
          <div class="menu" role="listbox" hidden>
            <div class="menu__label">Date range</div>
            <button class="menu__item" role="option" data-value="7d" data-label="Last 7 days">Last 7 days</button>
            <button class="menu__item" role="option" data-value="30d" data-label="Last 30 days">Last 30 days</button>
            <button class="menu__item" role="option" data-value="aug" data-label="Aug 1, 2026 — Aug 31, 2026" aria-selected="true">August 2026</button>
            <button class="menu__item" role="option" data-value="q3" data-label="Q3 2026">Q3 2026</button>
            <button class="menu__item" role="option" data-value="90d" data-label="Trailing 90 days">Trailing 90 days</button>
            <div class="menu__sep"></div>
            <button class="menu__item" role="option" data-value="custom" data-label="Custom range">Custom range…</button>
          </div>
        </div>
        <button class="pill pill--status" data-action="refresh" data-refresh-scope=".content"
                data-tip="Re-pull the latest sync">
          <span class="dot"></span> ${d.status || 'Autonomous · 2h ago'}
        </button>
        <button class="pill pill--primary" data-action="modal"
          data-title="Ask Copilot"
          data-body="&lt;p class=&quot;muted&quot;&gt;Ask a question about this view and Copilot answers from the same data the cards are built on.&lt;/p&gt;&lt;div class=&quot;stack mt-16&quot; style=&quot;gap:8px&quot;&gt;&lt;button class=&quot;pill&quot; style=&quot;width:100%;justify-content:flex-start&quot;&gt;Why did share of voice move this month?&lt;/button&gt;&lt;button class=&quot;pill&quot; style=&quot;width:100%;justify-content:flex-start&quot;&gt;Which competitor gained the most?&lt;/button&gt;&lt;button class=&quot;pill&quot; style=&quot;width:100%;justify-content:flex-start&quot;&gt;What should we do first this week?&lt;/button&gt;&lt;/div&gt;"
          data-confirm="Open Copilot" data-confirm-toast="Copilot session started">${icon('spark')} Ask Copilot</button>
      </div>
    </header>
    <div class="page-header">
      <h1 class="page-title">${d.title || ''}</h1>
      ${d.subtitle ? `<p class="page-subtitle">${d.subtitle}</p>` : ''}
    </div>
    ${d.tabs ? `<nav class="tabs" aria-label="Views">${d.tabs.split('|').map((t, i) =>
      `<button class="tab${i === 0 ? ' tab--active' : ''}" data-tab="${t.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${t}</button>`).join('')}</nav>` : ''}`;

  [...header.children].reverse().forEach(el => main.insertBefore(el, main.firstChild));
  if (content) main.appendChild(content);
}

function initAccordions() {
  document.querySelectorAll('.acc-row__head').forEach(head => {
    head.addEventListener('click', () => head.closest('.acc-row').classList.toggle('open'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderShell();
  initAccordions();

  // Changing the date range reloads the view against the new window.
  document.querySelector('.topbar')?.addEventListener('menu:change', e => {
    const content = document.querySelector('.content');
    if (e.detail.value === 'custom') {
      window.BIU?.openModal({
        title: 'Custom range',
        body: `<label class="metric__desc">Start<input type="date" value="2026-08-01"
                 style="display:block;margin:6px 0 14px;padding:8px 10px;border:1px solid var(--border-strong);border-radius:8px;font:inherit;width:100%"></label>
               <label class="metric__desc">End<input type="date" value="2026-08-31"
                 style="display:block;margin:6px 0 0;padding:8px 10px;border:1px solid var(--border-strong);border-radius:8px;font:inherit;width:100%"></label>`,
        confirmLabel: 'Apply range',
        onConfirm: () => window.BIU.toast('Range applied', 'Recalculating from the selected window.', 'info'),
      });
      return;
    }
    if (content) window.BIU?.showSkeleton(content, () =>
      window.BIU.toast('Range updated', `Recalculated for ${e.detail.label}.`, 'info'));
  });
});
