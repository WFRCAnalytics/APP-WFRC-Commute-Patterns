// ── Modals: Welcome (first visit), About the Map, Data & Credits ─────────────
//
// All three are built once at boot and live outside the sidebar, so a sidebar
// re-render (year change) never touches them. The welcome modal opens on load
// unless the visitor ticked "Don't show again"; the masthead info button
// reopens it and clears that choice.

const WELCOME_HIDE_KEY = 'wfrc-welcome-hidden';

const _modals = {};      // name → { backdrop, focusEl }
let _returnFocus = null; // element to refocus when the open modal closes

function _createModal(name, labelId, html, extraClass = '') {
  const backdrop = document.createElement('div');
  backdrop.id = `${name}-backdrop`;
  backdrop.className = 'credits-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', labelId);
  backdrop.innerHTML = `<div class="credits-modal ${extraClass}">${html}</div>`;
  document.body.appendChild(backdrop);

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop || e.target.closest('[data-modal-close]')) closeModal(name);
  });

  _modals[name] = { backdrop, focusEl: backdrop.querySelector('.credits-close') };
}

function _openModal(name) {
  const m = _modals[name];
  if (!m) return;
  // Opening one modal from inside another: keep the original return target.
  const fromModal = Object.values(_modals).some(o => o.backdrop.classList.contains('is-open'));
  if (!fromModal) _returnFocus = document.activeElement;
  for (const other of Object.keys(_modals)) {
    if (other !== name) _modals[other].backdrop.classList.remove('is-open');
  }
  m.backdrop.classList.add('is-open');
  m.focusEl?.focus();
}

export function closeModal(name) {
  const m = _modals[name];
  if (!m || !m.backdrop.classList.contains('is-open')) return;
  m.backdrop.classList.remove('is-open');
  _returnFocus?.focus?.();
  _returnFocus = null;
}

export const openAbout   = () => _openModal('about');
export const openCredits = () => _openModal('credits');

export function openWelcome() {
  // Reopening on purpose resets "Don't show again".
  try { localStorage.removeItem(WELCOME_HIDE_KEY); } catch {}
  const cb = document.getElementById('welcome-hide-input');
  if (cb) cb.checked = false;
  _openModal('welcome');
}

// ── Content ──────────────────────────────────────────────────────────────────

const WELCOME_HTML = `
  <button class="credits-close" id="welcome-close-btn" aria-label="Close" data-modal-close>&times;</button>
  <h2 class="credits-title" id="welcome-modal-title">Where Utahns Live and Work</h2>

  <p class="about-body">This map uses the US Census Bureau's <strong>LEHD</strong> data, anonymized from payroll records, which link workers' home locations to their job locations. It shows generalized locations for where residents live and work, not daily trips.</p>

  <div class="credits-section welcome-gaps">
    <div class="credits-section-label">Known gaps</div>
    <ul class="credits-list">
      <li><strong>Defense and selected other federal employment</strong> is not included, so Hill Air Force Base and similar sites are greatly undercounted.</li>
      <li><strong>Employer-reported locations can be wrong.</strong> In past years, we've noticed University of Utah jobs placed in Millcreek.</li>
    </ul>
    <p class="welcome-caveat">Similar issues may exist in any year.</p>
  </div>

  <div class="credits-rule"></div>

  <div class="welcome-footer">
    <label class="welcome-hide">
      <input type="checkbox" id="welcome-hide-input" />
      <span>Don't show again</span>
    </label>
    <div class="welcome-actions">
      <button class="credits-link-btn" data-open="about">About the Map</button>
      <button class="credits-link-btn" data-open="credits">Data &amp; Credits</button>
      <button class="welcome-start-btn" data-modal-close>Get started</button>
    </div>
  </div>
`;

const ABOUT_HTML = `
  <button class="credits-close" id="about-close-btn" aria-label="Close" data-modal-close>&times;</button>
  <h2 class="credits-title" id="about-modal-title">About the Map</h2>

  <div class="credits-section">
    <p class="about-body">Utah's continued investment in roads, transit, and other transportation improvements has helped create one of the strongest transportation networks in the nation. This map explores how those investments connect workers to jobs across the state and beyond.</p>
    <p class="about-body">As the cost of building new roads and expanding transit rises, communities are looking for solutions that reduce the need for long commutes — such as creating a better balance between housing and jobs. When people live closer to where they work, they gain time back and our transportation system operates more efficiently for everyone.</p>
  </div>

  <div class="credits-section">
    <div class="credits-section-label">What this map shows</div>
    <p class="about-body">Commute flows between Utah cities, counties, and neighboring-state areas using US Census Bureau data anonymized from payroll records. Flows show <strong>generalized locations for where residents live and work</strong> — not daily travel routes. A flow from Provo to Salt Lake City indicates that workers live in Provo and their employers report their place of work as Salt Lake City; it does not imply that the worker necessarily travels between those locations every workday.</p>
  </div>

  <div class="credits-section">
    <div class="credits-section-label">Neighboring states</div>
    <p class="about-body">Cities and counties in the six surrounding states (ID, WY, CO, NM, AZ, NV) are included by buffering Utah's boundary by approximately 80 km (50 mi) and intersecting with all counties in those states. Areas within this zone — including the Las Vegas (Clark County) metro area — appear as point markers on the map. They show cross-border inflows and outflows but are not selectable as a subject area.</p>
  </div>

  <div class="credits-section">
    <div class="credits-section-label">Data limitations</div>
    <ul class="credits-list">
      <li><strong>Unincorporated areas</strong> within each county are grouped under a single label (e.g. "Salt Lake County Unincorporated") and are not available as individual selectable zones.</li>
      <li><strong>Job coverage:</strong> LEHD is built from state Unemployment Insurance (UI) wage records, which do not cover military personnel, self-employed workers, or informal employment. Federal civilian jobs are added from Office of Personnel Management (OPM) records for 2010 onward, but some agencies are excluded. <a href="https://lehd.ces.census.gov/doc/help/onthemap/FederalEmploymentInOnTheMap.pdf#page=1" target="_blank" rel="noopener">Learn more</a></li>
      <li><strong>Hill Air Force Base</strong> and selected federal sites are therefore underrepresented, and commute flows to and from these sites are not fully reflected in this data.</li>
    </ul>
  </div>

  <div class="credits-rule"></div>
  <p class="about-body" style="margin:0;">To learn about the datasets powering this map, see the <button class="credits-inline-link" data-open="credits">Data &amp; Credits</button> section or read our companion article at <a class="credits-inline-link" href="https://wfrc.utah.gov/what-commuting-patterns-reveal-about-wasatch-front-communities/" target="_blank" rel="noopener">WFRC Blog</a>.</p>
`;

const CREDITS_HTML = `
  <button class="credits-close" id="credits-close-btn" aria-label="Close credits" data-modal-close>&times;</button>
  <h2 class="credits-title" id="credits-modal-title">Credits &amp; Attribution</h2>

  <div class="credits-section">
    <div class="credits-section-label">Data Sources</div>
    <ul class="credits-list">
      <li>
        <a href="https://lehd.ces.census.gov/data/lodes/" target="_blank" rel="noopener">US Census LEHD LODES 8</a>
        &mdash; Origin-destination employment data for Utah (2002&ndash;2024)
      </li>
      <li>
        <a href="https://www.census.gov/programs-surveys/acs/data.html" target="_blank" rel="noopener">US Census American Community Survey (ACS) 5-Year Estimates</a>
        &mdash; Means of transportation and travel time to work (2009&ndash;2024), shown with 90% margins of error. Published by the Census for places and counties; for districts, planning areas, unincorporated areas and Ogden Valley City, estimated from block-group and tract data and labeled as estimates
      </li>
      <li>
        <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html" target="_blank" rel="noopener">US Census TIGER/Line 2026</a>
        &mdash; Place, county, and legislative district boundary shapefiles
      </li>
    </ul>
  </div>

  <div class="credits-section">
    <div class="credits-section-label">Map Tiles</div>
    <ul class="credits-list">
      <li>
        <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>
        &mdash; Positron (light) &amp; Dark Matter basemap tiles
      </li>
      <li>
        &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors
      </li>
    </ul>
  </div>

  <div class="credits-section">
    <div class="credits-section-label">Open Source Libraries</div>
    <ul class="credits-list">
      <li>
        <a href="https://maplibre.org/" target="_blank" rel="noopener">MapLibre GL JS</a>
        &mdash; WebGL map rendering (BSD 3-Clause)
      </li>
      <li>
        <a href="https://deck.gl/" target="_blank" rel="noopener">deck.gl</a>
        &mdash; WebGL flow arc visualization (MIT)
      </li>
      <li>
        <a href="https://duckdb.org/" target="_blank" rel="noopener">DuckDB-Wasm</a>
        &mdash; In-browser SQL analytics on Parquet (MIT)
      </li>
      <li>
        <a href="https://echarts.apache.org/" target="_blank" rel="noopener">Apache ECharts</a>
        &mdash; Data visualization (Apache 2.0)
      </li>
      <li>
        <a href="https://github.com/visgl/flowmap.gl" target="_blank" rel="noopener">flowmap.gl</a>
        &mdash; Flow map layer (Apache 2.0)
      </li>
      <li>
        <a href="https://vitejs.dev/" target="_blank" rel="noopener">Vite</a>
        &mdash; Build tooling (MIT)
      </li>
    </ul>
  </div>

  <div class="credits-rule"></div>

  <div class="credits-footer">
    <span>Built by <a href="https://wfrc.utah.gov/" target="_blank" rel="noopener">Wasatch Front Regional Council</a></span>
    <a class="credits-github" href="https://github.com/ar-puuk/APP-WFRC-Commute-Patterns" target="_blank" rel="noopener" aria-label="View source on GitHub">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.184 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.026 2.747-1.026.546 1.378.202 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.021C22 6.484 17.522 2 12 2z"/></svg>
      View source
    </a>
  </div>
`;

// ── Init ─────────────────────────────────────────────────────────────────────

export function initModals() {
  if (_modals.welcome) return;

  _createModal('welcome', 'welcome-modal-title', WELCOME_HTML, 'welcome-modal');
  _createModal('about',   'about-modal-title',   ABOUT_HTML,   'about-modal');
  _createModal('credits', 'credits-modal-title', CREDITS_HTML);

  // Cross-links ("About the Map" / "Data & Credits") from any modal
  document.addEventListener('click', e => {
    const btn = e.target.closest('.credits-backdrop [data-open]');
    if (btn) _openModal(btn.dataset.open);
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    for (const name of Object.keys(_modals)) closeModal(name);
  });

  document.getElementById('welcome-hide-input').addEventListener('change', e => {
    try {
      if (e.target.checked) localStorage.setItem(WELCOME_HIDE_KEY, '1');
      else localStorage.removeItem(WELCOME_HIDE_KEY);
    } catch {}
  });

  document.getElementById('info-btn')?.addEventListener('click', openWelcome);

  let hidden = false;
  try { hidden = localStorage.getItem(WELCOME_HIDE_KEY) === '1'; } catch {}
  if (!hidden) _openModal('welcome');
}
