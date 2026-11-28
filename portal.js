/* ==========================================================================
   SHIV Web Studio — Interactive Portfolio & Self-Building Canvas Engine
   Author: Shivam Gupta (SHIV)
   ========================================================================== */

let currentCategory = 'all';
const prefetchedUrls = new Set();

/* --------------------------------------------------------------------------
   1. High-Speed Demo Prefetcher & Portfolio Filter / Search
   -------------------------------------------------------------------------- */
function prefetchDemo(url) {
  if (!url || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  try {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = url;
    document.head.appendChild(link);
  } catch (e) {
    // Ignore prefetch errors
  }
}

function setCategoryFilter(cat, btn) {
  currentCategory = cat || 'all';
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-filter') === currentCategory);
  });
  filterProspects();
}

function filterProspects() {
  const searchInput = document.getElementById('prospect-search');
  const clearBtn = document.getElementById('search-clear-btn');
  const grid = document.getElementById('prospects-grid');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  if (clearBtn) {
    clearBtn.style.display = query ? 'flex' : 'none';
  }

  const cards = document.querySelectorAll('.prospect-card');
  let visibleCount = 0;

  cards.forEach(card => {
    const cardCat = (card.getAttribute('data-category') || '').toLowerCase();
    const cardTier = (card.getAttribute('data-tier') || '').toLowerCase();
    const cardData = (card.getAttribute('data-name') || '').toLowerCase();

    const matchesCat =
      currentCategory === 'all' ||
      cardCat === currentCategory ||
      cardTier === currentCategory;
    const matchesQuery = !query || cardData.includes(query);

    if (matchesCat && matchesQuery) {
      card.style.display = 'flex';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (grid) {
    let emptyEl = document.getElementById('empty-results-msg');
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'empty-results-msg';
        emptyEl.className = 'empty-state';
        emptyEl.textContent = 'No websites match your current filter or search query.';
        grid.appendChild(emptyEl);
      }
    } else if (emptyEl) {
      emptyEl.remove();
    }
  }

  const countElem = document.getElementById('results-count');
  if (countElem) {
    if (visibleCount === 37 && currentCategory === 'all' && !query) {
      countElem.textContent = 'Showing all 37 websites';
    } else {
      countElem.textContent = `Showing ${visibleCount} of 37 websites`;
    }
  }
}

function clearSearch() {
  const searchInput = document.getElementById('prospect-search');
  const clearBtn = document.getElementById('search-clear-btn');
  if (searchInput) {
    searchInput.value = '';
    searchInput.focus();
  }
  if (clearBtn) {
    clearBtn.style.display = 'none';
  }
  filterProspects();
}

/* --------------------------------------------------------------------------
   2. Multi-Device Viewport Preview Modal
   -------------------------------------------------------------------------- */
function openPreview(urlPath, siteName) {
  const modal = document.getElementById('preview-modal');
  const iframe = document.getElementById('preview-iframe');
  const titleElem = document.getElementById('preview-title');
  const extLink = document.getElementById('preview-ext-link');

  if (modal && iframe) {
    if (titleElem) titleElem.textContent = `${siteName} — Live Simulator`;
    if (extLink) extLink.href = urlPath;
    iframe.src = urlPath;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}

function closePreview() {
  const modal = document.getElementById('preview-modal');
  const iframe = document.getElementById('preview-iframe');
  if (modal) {
    modal.style.display = 'none';
    if (iframe) iframe.src = 'about:blank';
    document.body.style.overflow = '';
  }
}

function setViewport(width, btn) {
  document.querySelectorAll('.vp-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const wrapper = document.getElementById('iframe-wrapper');
  if (wrapper) {
    if (typeof width === 'number') {
      wrapper.style.width = `${width}px`;
      wrapper.style.maxWidth = '95%';
      wrapper.classList.add('is-mobile-frame');
    } else {
      wrapper.style.width = '100%';
      wrapper.style.maxWidth = '100%';
      wrapper.classList.remove('is-mobile-frame');
    }
  }
}

/* --------------------------------------------------------------------------
   3. Dynamic Brand Accent Color Switcher
   -------------------------------------------------------------------------- */
function applyBrandAccent(hex, ink = '#0a0a0a') {
  const root = document.documentElement;
  root.style.setProperty('--accent', hex);
  root.style.setProperty('--accent-ink', ink);

  // Compute soft glow matching selected hex
  const r = parseInt(hex.slice(1, 3), 16) || 255;
  const g = parseInt(hex.slice(3, 5), 16) || 230;
  const b = parseInt(hex.slice(5, 7), 16) || 0;
  root.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, 0.24)`);

  document.querySelectorAll('.swatch-pick').forEach(btn => {
    btn.classList.toggle('active', (btn.getAttribute('data-accent') || '').toLowerCase() === hex.toLowerCase());
  });
}

/* --------------------------------------------------------------------------
   4. Multiplayer Self-Building Canvas Choreography (16 Cursors + Figma Boxes)
   -------------------------------------------------------------------------- */
const CURSOR_ROSTER = [
  { name: 'Architect', color: '#FFE600' },
  { name: 'Layout',    color: '#38BDF8' },
  { name: 'Type',      color: '#4ADE80' },
  { name: 'Grid',      color: '#FB7185' },
  { name: 'Motion',    color: '#A78BFA' },
  { name: 'Tokens',    color: '#FBBF24' },
  { name: 'Portrait',  color: '#2DD4BF' },
  { name: 'Shader',    color: '#F472B6' },
  { name: 'SEO',       color: '#60A5FA' },
  { name: 'Schema',    color: '#34D399' },
  { name: 'Edge',      color: '#FB923C' },
  { name: 'Viewport',  color: '#C084FC' },
  { name: 'Preview',   color: '#22D3EE' },
  { name: 'System',    color: '#A3E635' },
  { name: 'QA',        color: '#F87171' },
  { name: 'Deploy',    color: '#FACC15' }
];

const cursorState = {
  nodes: [],
  timers: [],
  isIntroActive: false,
  assembledGroups: new Set(),
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

function clearBuildTimers() {
  cursorState.timers.forEach(id => clearTimeout(id));
  cursorState.timers = [];
}

function scheduleBuild(fn, delay) {
  const id = setTimeout(fn, delay);
  cursorState.timers.push(id);
  return id;
}

function ensureBuildOverlays() {
  document.querySelectorAll('[data-build]').forEach(el => {
    if (el.querySelector('.build-box-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'build-box-overlay';
    overlay.setAttribute('data-label', el.getAttribute('data-label') || 'FRAME');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<span class="build-handle tl"></span>' +
      '<span class="build-handle tr"></span>' +
      '<span class="build-handle bl"></span>' +
      '<span class="build-handle br"></span>';
    el.appendChild(overlay);
  });
}

function createCursorsLayer() {
  const layer = document.getElementById('builder-cursors-layer');
  if (!layer) return;
  layer.innerHTML = '';
  cursorState.nodes = [];

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  CURSOR_ROSTER.forEach((meta, idx) => {
    const el = document.createElement('div');
    el.className = 'sim-cursor';
    el.style.opacity = '0';
    el.innerHTML =
      `<svg viewBox="0 0 24 24" fill="${meta.color}" stroke="#0a0a0a" stroke-width="1.6">` +
      `<path d="M4 2L20 11L12.5 13.5L9.5 21L4 2Z"/>` +
      `</svg>` +
      `<span class="sim-cursor-tag" style="background:${meta.color};">${meta.name}</span>`;

    // Start distributed around outer perimeter
    const angle = (idx / CURSOR_ROSTER.length) * Math.PI * 2;
    const sx = vw * 0.5 + Math.cos(angle) * (vw * 0.58);
    const sy = vh * 0.5 + Math.sin(angle) * (vh * 0.58);
    el.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;

    layer.appendChild(el);
    cursorState.nodes.push({ el, meta, x: sx, y: sy });
  });
}

function moveCursorTo(idx, x, y, durationMs = 520, clickAtEnd = false) {
  const node = cursorState.nodes[idx % cursorState.nodes.length];
  if (!node) return;
  node.el.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease`;
  node.el.style.opacity = '1';
  node.el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  node.x = x;
  node.y = y;

  if (clickAtEnd) {
    scheduleBuild(() => {
      node.el.classList.add('is-clicking');
      setTimeout(() => node.el.classList.remove('is-clicking'), 160);
    }, Math.max(80, durationMs - 60));
  }
}

function hideAllCursors() {
  cursorState.nodes.forEach(n => {
    n.el.style.opacity = '0';
  });
}

function hydrateElement(el, cursorIdx, delay = 0) {
  scheduleBuild(() => {
    el.classList.add('is-skeleton', 'is-wireframe');
    el.classList.remove('is-hydrated', 'is-done');

    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
      const tx = rect.left + Math.min(rect.width * 0.65, rect.width - 28);
      const ty = rect.top + Math.min(rect.height * 0.45, 70);
      moveCursorTo(cursorIdx, tx, ty, 420, true);
    }

    scheduleBuild(() => {
      el.classList.remove('is-skeleton');
      el.classList.add('is-hydrated');
    }, 260);

    scheduleBuild(() => {
      el.classList.add('is-done');
      el.classList.remove('is-wireframe');
    }, 640);
  }, delay);
}

function assembleGroup(groupName) {
  if (cursorState.assembledGroups.has(groupName)) return;
  cursorState.assembledGroups.add(groupName);

  const items = Array.from(document.querySelectorAll(`[data-build-group="${groupName}"]`));
  items.forEach((el, i) => {
    hydrateElement(el, (i * 3 + 1) % CURSOR_ROSTER.length, i * 110);
  });

  scheduleBuild(() => {
    if (!cursorState.isIntroActive) {
      hideAllCursors();
    }
  }, items.length * 110 + 780);
}

function skipBuildSequence() {
  clearBuildTimers();
  cursorState.isIntroActive = false;

  const boot = document.getElementById('canvas-boot-mark');
  if (boot) boot.classList.remove('is-active');

  const skipBtn = document.getElementById('btn-skip-intro');
  if (skipBtn) skipBtn.classList.remove('is-visible');

  const dock = document.getElementById('color-picker-dock');
  if (dock) dock.classList.remove('is-spotlight');

  document.querySelectorAll('[data-build]').forEach(el => {
    el.classList.remove('is-skeleton', 'is-wireframe');
    el.classList.add('is-hydrated', 'is-done');
    const g = el.getAttribute('data-build-group');
    if (g) cursorState.assembledGroups.add(g);
  });

  applyBrandAccent('#ffe600', '#0a0a0a');
  hideAllCursors();
}

function startBuildSequence() {
  if (cursorState.reducedMotion) {
    skipBuildSequence();
    return;
  }

  clearBuildTimers();
  cursorState.isIntroActive = true;
  cursorState.assembledGroups.clear();
  ensureBuildOverlays();
  createCursorsLayer();

  // Reset all build targets into skeleton wireframe state
  document.querySelectorAll('[data-build]').forEach(el => {
    el.classList.add('is-skeleton', 'is-wireframe');
    el.classList.remove('is-hydrated', 'is-done');
  });

  const boot = document.getElementById('canvas-boot-mark');
  const skipBtn = document.getElementById('btn-skip-intro');
  if (boot) boot.classList.add('is-active');
  if (skipBtn) skipBtn.classList.add('is-visible');

  // Reset accent momentarily to neutral white before the live yellow pick
  applyBrandAccent('#ffffff', '#0a0a0a');

  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.5;

  // Phase 1: 16 cursors converge onto center monogram
  scheduleBuild(() => {
    cursorState.nodes.forEach((n, idx) => {
      const a = (idx / cursorState.nodes.length) * Math.PI * 2;
      moveCursorTo(idx, cx + Math.cos(a) * 56, cy + Math.sin(a) * 44, 520, idx % 3 === 0);
    });
  }, 40);

  // Phase 2: Boot overlay clears and Hero blocks wire-up & hydrate
  scheduleBuild(() => {
    if (boot) boot.classList.remove('is-active');
    const heroItems = Array.from(document.querySelectorAll('[data-build-group="hero"]'));
    cursorState.assembledGroups.add('hero');
    heroItems.forEach((el, idx) => {
      hydrateElement(el, idx * 2, idx * 160);
    });
  }, 680);

  // Phase 3: Lead cursor glides to color picker dock & clicks Electric Yellow
  scheduleBuild(() => {
    const dock = document.getElementById('color-picker-dock');
    const yellowBtn = document.querySelector('.swatch-pick[data-accent="#ffe600"]');
    if (dock && yellowBtn) {
      dock.classList.add('is-spotlight');
      const r = yellowBtn.getBoundingClientRect();
      moveCursorTo(0, r.left + r.width * 0.5, r.top + r.height * 0.5, 580, true);
      scheduleBuild(() => {
        applyBrandAccent('#ffe600', '#0a0a0a');
      }, 540);
      scheduleBuild(() => {
        dock.classList.remove('is-spotlight');
      }, 1050);
    }
  }, 1950);

  // Phase 4: Disperse intro cursors & mark intro complete
  scheduleBuild(() => {
    cursorState.isIntroActive = false;
    if (skipBtn) skipBtn.classList.remove('is-visible');
    hideAllCursors();
  }, 3250);
}

function replayBuildSequence() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(startBuildSequence, 250);
}

/* --------------------------------------------------------------------------
   5. 760-Cursor Dot-Matrix Swarm Finale (#cursor-swarm-canvas)
   -------------------------------------------------------------------------- */
function initCursorSwarm() {
  const canvas = document.getElementById('cursor-swarm-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const TARGET_COUNT = 760;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let hasTriggered = false;
  let rafId = null;
  const mouse = { x: -9999, y: -9999, active: false };

  function sampleGlyphTargets(w, h) {
    const off = document.createElement('canvas');
    off.width = Math.max(300, Math.floor(w));
    off.height = Math.max(140, Math.floor(h));
    const octx = off.getContext('2d');

    octx.clearRect(0, 0, off.width, off.height);
    octx.fillStyle = '#ffffff';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';

    const fontSize = Math.min(off.height * 0.62, off.width * 0.185);
    octx.font = `900 ${Math.floor(fontSize)}px "Anton", "Bebas Neue", Impact, sans-serif`;
    if ('letterSpacing' in octx) {
      octx.letterSpacing = w < 540 ? '4px' : '10px';
    }
    octx.fillText('SHIVAM', off.width / 2, off.height / 2 + 2);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const candidates = [];
    const step = w < 540 ? 3 : 5;

    for (let y = 6; y < off.height - 8; y += step) {
      for (let x = 6; x < off.width - 8; x += step) {
        const alpha = img[(y * off.width + x) * 4 + 3];
        if (alpha > 110) {
          candidates.push({ x, y });
        }
      }
    }

    if (candidates.length === 0) return [];

    // Sample evenly across glyph pixels
    const count = w < 540 ? 480 : TARGET_COUNT;
    const chosen = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor((i / count) * candidates.length);
      const pt = candidates[idx];
      chosen.push({
        x: pt.x + (Math.random() - 0.5) * 1.4,
        y: pt.y + (Math.random() - 0.5) * 1.4
      });
    }
    return chosen;
  }

  function resizeSwarm() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const nextW = Math.max(280, Math.floor(rect.width));
    const nextH = Math.max(140, Math.floor(rect.height));
    if (nextW === width && nextH === height && particles.length > 0) return;

    width = nextW;
    height = nextH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targets = sampleGlyphTargets(width, height);
    if (!targets.length) return;

    particles = targets.map((t, i) => {
      const prev = particles[i];
      if (prev && hasTriggered) {
        return {
          ...prev,
          tx: t.x,
          ty: t.y
        };
      }
      const edge = i % 4;
      let sx = Math.random() * width;
      let sy = Math.random() * height;
      if (edge === 0) sx = -30 - Math.random() * 140;
      else if (edge === 1) sx = width + 30 + Math.random() * 140;
      else if (edge === 2) sy = -30 - Math.random() * 100;
      else sy = height + 30 + Math.random() * 100;

      return {
        x: cursorState.reducedMotion ? t.x : sx,
        y: cursorState.reducedMotion ? t.y : sy,
        vx: 0,
        vy: 0,
        tx: t.x,
        ty: t.y,
        phase: Math.random() * Math.PI * 2,
        isAccent: i % 19 === 0
      };
    });
  }

  function drawMiniCursor(x, y, isAccent) {
    const s = width < 540 ? 0.72 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(5.6, 3.3);
    ctx.lineTo(3.1, 4.1);
    ctx.lineTo(2.0, 6.6);
    ctx.closePath();
    ctx.fillStyle = isAccent
      ? (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ffe600')
      : 'rgba(245, 245, 245, 0.92)';
    ctx.fill();
    ctx.restore();
  }

  function renderFrame(now) {
    ctx.clearRect(0, 0, width, height);
    const t = now * 0.002;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (hasTriggered || cursorState.reducedMotion) {
        const idleX = Math.sin(t + p.phase) * 0.65;
        const idleY = Math.cos(t * 0.9 + p.phase) * 0.65;
        let dx = p.tx + idleX - p.x;
        let dy = p.ty + idleY - p.y;

        if (mouse.active) {
          const mx = p.x - mouse.x;
          const my = p.y - mouse.y;
          const distSq = mx * mx + my * my;
          if (distSq < 4900 && distSq > 1) {
            const force = (70 - Math.sqrt(distSq)) * 0.24;
            const ang = Math.atan2(my, mx);
            p.vx += Math.cos(ang) * force;
            p.vy += Math.sin(ang) * force;
          }
        }

        p.vx = (p.vx + dx * 0.11) * 0.78;
        p.vy = (p.vy + dy * 0.11) * 0.78;
        p.x += p.vx;
        p.y += p.vy;
      }
      drawMiniCursor(p.x, p.y, p.isAccent);
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.active = true;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  resizeSwarm();
  window.addEventListener('resize', resizeSwarm);
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    const ro = new ResizeObserver(() => resizeSwarm());
    ro.observe(canvas.parentElement);
  }

  const swarmObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          hasTriggered = true;
        }
      });
    },
    { threshold: 0.15 }
  );
  swarmObserver.observe(canvas);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resizeSwarm);
  }

  rafId = requestAnimationFrame(renderFrame);
}

/* --------------------------------------------------------------------------
   6. Initialization & Scroll Observers
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Swatch click listeners
  document.querySelectorAll('.swatch-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-accent') || '#ffe600';
      const ink = btn.getAttribute('data-ink') || '#0a0a0a';
      applyBrandAccent(hex, ink);
    });
  });

  // Hover prefetch for cards
  document.querySelectorAll('.card-actions button, .card-actions a').forEach(el => {
    el.addEventListener('mouseenter', () => {
      const card = el.closest('.prospect-card');
      const previewBtn = card && card.querySelector('button[onclick*="openPreview"]');
      if (previewBtn) {
        const m = previewBtn.getAttribute('onclick').match(/openPreview\(['"]([^'"]+)['"]/);
        if (m && m[1]) prefetchDemo(m[1]);
      }
    });
  });

  // Start self-building intro
  startBuildSequence();

  // Scroll-triggered wireframe assembly for lower sections (also hydrates any skipped upper groups)
  const sectionGroups = ['journey', 'projects', 'skills', 'cta'];
  function checkVisibleGroups() {
    const vh = window.innerHeight || 900;
    sectionGroups.forEach(grp => {
      if (cursorState.assembledGroups.has(grp)) return;
      const first = document.querySelector(`[data-build-group="${grp}"]`);
      if (first && first.getBoundingClientRect().top < vh + 60) {
        assembleGroup(grp);
      }
    });
  }

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          checkVisibleGroups();
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
  );

  sectionGroups.forEach(grp => {
    const first = document.querySelector(`[data-build-group="${grp}"]`);
    if (first) io.observe(first);
  });
  window.addEventListener('scroll', checkVisibleGroups, { passive: true });

  // Safety guarantee: if user clicks any nav link to jump down, hydrate target group immediately
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      sectionGroups.forEach(g => assembleGroup(g));
    });
  });

  // Initialize 760-cursor swarm canvas
  initCursorSwarm();
});

// Modal keyboard & backdrop dismissal
window.addEventListener('click', e => {
  const modal = document.getElementById('preview-modal');
  if (e.target === modal) closePreview();
});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closePreview();
    if (cursorState.isIntroActive) skipBuildSequence();
  }
});
