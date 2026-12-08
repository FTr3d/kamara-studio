/* Kamara — public work list, pulled from GitHub. */
(() => {
  const USER = 'FTr3d';
  const CACHE_KEY = 'kamara:repos:v2';
  /* This site's own source repo is not one of the projects. Remove from HIDDEN to show it. */
  const HIDDEN = new Set(['kamara-studio']);
  const TTL = 60 * 60 * 1000; // GitHub allows 60 unauthenticated calls/hour per visitor IP.

  /* Last known good response. Keeps the page whole if GitHub rate-limits or is down. */
  const FALLBACK = [{
    name: 'agent-os',
    description: 'Personal Agent OS — file-backed knowledge workspace and Hermes integration starter.',
    language: 'TypeScript',
    stargazers_count: 0,
    pushed_at: '2026-12-08T18:38:01Z',
    html_url: 'https://github.com/FTr3d/agent-os',
    homepage: 'https://agent-os-three-lake.vercel.app',
  }];

  /* Hand-written copy beats a repo description that wasn't written for visitors. */
  const OVERRIDES = {
    'agent-os': {
      blurb: 'One account for notes, tasks and the assistant that reads them — a personal life OS built on plain files, so the data stays mine and any agent can read it.',
      stack: 'TypeScript · React · Vite',
      status: 'IN PROGRESS',
      live: 'https://agent-os-three-lake.vercel.app',
    },
  };

  const LANG_COLOR = {
    TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5', HTML: '#e34c26',
    CSS: '#563d7c', Rust: '#dea584', Go: '#00ADD8', Shell: '#89e051', Swift: '#F05138',
  };

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  function since(iso) {
    const then = new Date(iso).getTime();
    if (!then) return 'UNKNOWN';
    const mins = Math.max(1, Math.round((Date.now() - then) / 60000));
    if (mins < 60) return `${mins} MIN AGO`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours} HR AGO`;
    const days = Math.round(hours / 24);
    if (days < 30) return `${days} DAY${days === 1 ? '' : 'S'} AGO`;
    const months = Math.round(days / 30);
    if (months < 12) return `${months} MONTH${months === 1 ? '' : 'S'} AGO`;
    const years = Math.round(months / 12);
    return `${years} YR${years === 1 ? '' : 'S'} AGO`;
  }

  function row(repo) {
    const extra = OVERRIDES[repo.name] || {};
    const live = extra.live || repo.homepage || '';
    const stack = extra.stack || (repo.language ? repo.language : '');
    const meta = [
      stack ? `<span><i class="lang-dot" style="background:${LANG_COLOR[repo.language] || 'var(--accent)'}"></i>${esc(stack)}</span>` : '',
      repo.stargazers_count ? `<span>★ ${repo.stargazers_count}</span>` : '',
      `<span>UPDATED ${since(repo.pushed_at)}</span>`,
      extra.status ? `<span style="color:var(--accent)">${esc(extra.status)}</span>` : '',
    ].filter(Boolean).join('');

    const node = el('article', 'repo reveal');
    node.innerHTML = `
      <div class="repo-title"><a href="${esc(repo.html_url)}" target="_blank" rel="noopener"><strong>${esc(repo.name)}</strong></a><span class="arrow" aria-hidden="true">↗</span></div>
      <p class="repo-desc">${esc(extra.blurb || repo.description || 'No description yet.')}</p>
      <div class="repo-meta mono">${meta}${live ? `<span class="repo-live"><a href="${esc(live)}" target="_blank" rel="noopener">LIVE ↗</a></span>` : ''}</div>`;
    return node;
  }

  function readCache() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (raw && Date.now() - raw.t < TTL && Array.isArray(raw.data)) return raw.data;
    } catch (_) {}
    return null;
  }
  function writeCache(data) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch (_) {}
  }

  async function fetchRepos(signal) {
    const url = `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`;
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' }, signal });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const all = await res.json();
    const clean = all
      .filter((r) => !r.fork && !r.archived && !HIDDEN.has(r.name))
      .map((r) => ({
        name: r.name, description: r.description, language: r.language,
        stargazers_count: r.stargazers_count, pushed_at: r.pushed_at,
        html_url: r.html_url, homepage: r.homepage,
      }));
    const ranked = clean.sort((a, b) => (OVERRIDES[b.name] ? 1 : 0) - (OVERRIDES[a.name] ? 1 : 0));
    writeCache(ranked);
    return ranked;
  }

  function paint(repos, source) {
    const mounts = document.querySelectorAll('[data-repos]');
    mounts.forEach((mount) => {
      const limit = Number(mount.dataset.repos) || repos.length;
      const items = repos.slice(0, limit);
      mount.innerHTML = '';
      if (!items.length) {
        mount.appendChild(el('p', 'list-note', 'Nothing public yet — this list fills itself once a repo goes public.'));
        return;
      }
      const list = el('div', 'repo-list');
      items.forEach((r) => list.appendChild(row(r)));
      mount.appendChild(list);
      mount.querySelectorAll('.repo').forEach((r) => r.classList.add('in'));
    });

    document.querySelectorAll('[data-repo-count]').forEach((n) => {
      n.textContent = `${repos.length} PUBLIC REPO${repos.length === 1 ? '' : 'S'}`;
    });
    const newest = repos.reduce((a, r) => (new Date(r.pushed_at) > new Date(a) ? r.pushed_at : a), repos[0]?.pushed_at || 0);
    document.querySelectorAll('[data-repo-fresh]').forEach((n) => {
      n.textContent = newest ? `NEWEST PUSH ${since(newest)}` : '';
    });
    document.querySelectorAll('[data-repo-status]').forEach((n) => {
      n.textContent = source === 'live' ? 'LIVE FROM GITHUB'
        : source === 'cached' ? 'CACHED SNAPSHOT'
        : 'LAST KNOWN SNAPSHOT';
      n.dataset.state = source;
    });
  }

  /* Paint something real immediately: the page never shows an empty list while GitHub is slow. */
  const cached = readCache();
  let shown = cached || FALLBACK;
  paint(shown, cached ? 'cached' : 'snapshot');

  (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const fresh = await fetchRepos(controller.signal);
      paint(fresh, 'live');
    } catch (err) {
      console.warn('Kamara: showing the last known repo list —', err.message);
      paint(shown, cached ? 'cached' : 'snapshot');
    } finally {
      clearTimeout(timer);
    }
  })();
})();
