/* ==========================================================================
   JOJO CHRONICLE — インタラクティブ UI ロジック
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.JOJO_DATA;
  if (!DATA) return;

  const state = {
    activePartId: 1,
    partViewMode: "detail", // "detail" | "grid"
    bloodlineTab: "u1", // "u1" | "u2" | "timeline"
    standQuery: "",
    standPartFilter: "all",
    standCategoryFilter: "all",
    guideTab: "advisor", // "advisor" | "quiz"
    activeAdvisorId: "classic",
    quiz: null
  };

  /* ------------------------------------------------------------------------
     Utility helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function getPartAccent(part) {
    return isDarkTheme() ? part.colorDark : part.colorLight;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /* ------------------------------------------------------------------------
     Part-Specific Original Geometric Emblem SVGs (Parts I – IX)
     ------------------------------------------------------------------------ */
  function getPartEmblemSvg(partId) {
    switch (partId) {
      case 1:
        // Phantom Blood: Sun Ripple + Classical Mask Silhouette
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="40" cy="40" r="32" opacity="0.28"/>
          <circle cx="40" cy="40" r="24" stroke-dasharray="4 4" opacity="0.55"/>
          <path d="M24 22 C24 14, 56 14, 56 22 L54 46 C53 58, 46 65, 40 67 C34 65, 27 58, 26 46 Z" fill="currentColor" fill-opacity="0.08"/>
          <path d="M29 33 L37 35 L30 39 Z M51 33 L43 35 L50 39 Z" fill="currentColor"/>
          <path d="M40 20 V56 M32 50 Q40 55 48 50"/>
          <path d="M40 6 V12 M40 68 V74 M6 40 H12 M68 40 H74" opacity="0.7"/>
        </svg>`;
      case 2:
        // Battle Tendency: Red Stone of Aja + Sunburst + Gear
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="40" cy="40" r="31" opacity="0.26"/>
          <polygon points="40,12 58,32 40,68 22,32" fill="currentColor" fill-opacity="0.12"/>
          <polygon points="40,19 51,32 40,57 29,32" stroke-width="1.4"/>
          <line x1="22" y1="32" x2="58" y2="32"/>
          <line x1="40" y1="12" x2="40" y2="68" opacity="0.55"/>
          <circle cx="40" cy="32" r="3.5" fill="currentColor"/>
          <path d="M16 16 L24 24 M64 16 L56 24 M16 64 L24 56 M64 64 L56 56" opacity="0.55"/>
        </svg>`;
      case 3:
        // Stardust Crusaders: Joestar Star + Compass + Tarot Frame
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="13" y="10" width="54" height="60" rx="5" opacity="0.32"/>
          <circle cx="40" cy="40" r="24" opacity="0.45"/>
          <polygon points="40,17 45.6,31.4 61,32.5 49.2,42.3 53,57.5 40,49.2 27,57.5 30.8,42.3 19,32.5 34.4,31.4" fill="currentColor" fill-opacity="0.14"/>
          <circle cx="40" cy="40" r="4" fill="currentColor"/>
          <path d="M40 6 V13 M40 67 V74 M6 40 H13 M67 40 H74" opacity="0.6"/>
        </svg>`;
      case 4:
        // Diamond Is Unbreakable: Faceted Diamond + Heart + Peace Geometry
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="40,10 66,30 40,70 14,30" fill="currentColor" fill-opacity="0.09"/>
          <path d="M14 30 H66 M27 19 L40 30 L53 19 M27 30 L40 70 L53 30" opacity="0.6"/>
          <path d="M40 48 C40 48 31 42 31 36.5 C31 33.5 33.5 31.5 36.2 31.5 C38 31.5 39.3 32.5 40 34 C40.7 32.5 42 31.5 43.8 31.5 C46.5 31.5 49 33.5 49 36.5 C49 42 40 48 40 48 Z" fill="currentColor" fill-opacity="0.22"/>
          <circle cx="40" cy="40" r="33" stroke-dasharray="3 5" opacity="0.28"/>
        </svg>`;
      case 5:
        // Golden Wind: Stylized Ladybug Brooch & Arrowhead
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="40" cy="40" r="32" opacity="0.25"/>
          <ellipse cx="40" cy="44" rx="18" ry="22" fill="currentColor" fill-opacity="0.1"/>
          <path d="M28 27 C31 18, 49 18, 52 27" fill="currentColor" fill-opacity="0.2"/>
          <line x1="40" y1="26" x2="40" y2="66"/>
          <circle cx="32" cy="39" r="2.6" fill="currentColor"/>
          <circle cx="48" cy="39" r="2.6" fill="currentColor"/>
          <circle cx="33" cy="52" r="2.4" fill="currentColor"/>
          <circle cx="47" cy="52" r="2.4" fill="currentColor"/>
          <path d="M35 19 L31 12 M45 19 L49 12"/>
        </svg>`;
      case 6:
        // Stone Ocean: Butterfly Wings + Möbius String Loop
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="40" cy="40" r="32" opacity="0.24"/>
          <path d="M40 36 C32 18, 13 18, 16 34 C18 43, 30 43, 38 41 C28 45, 20 56, 28 62 C35 66, 40 54, 40 46" fill="currentColor" fill-opacity="0.12"/>
          <path d="M40 36 C48 18, 67 18, 64 34 C62 43, 50 43, 42 41 C52 45, 60 56, 52 62 C45 66, 40 54, 40 46" fill="currentColor" fill-opacity="0.12"/>
          <line x1="40" y1="22" x2="40" y2="58" stroke-width="2.2"/>
          <path d="M40 24 L35 16 M40 24 L45 16"/>
          <circle cx="27" cy="32" r="2.5" fill="currentColor"/>
          <circle cx="53" cy="32" r="2.5" fill="currentColor"/>
        </svg>`;
      case 7:
        // Steel Ball Run: Golden Rectangle Spiral + Steel Ball + Star
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="10" y="18" width="60" height="44" rx="2" opacity="0.32"/>
          <line x1="47" y1="18" x2="47" y2="62" opacity="0.32"/>
          <line x1="47" y1="45" x2="70" y2="45" opacity="0.32"/>
          <path d="M10 62 A37 37 0 0 1 47 25 A23 23 0 0 1 70 48 A14 14 0 0 1 56 62 A9 9 0 0 1 47 53 A5 5 0 0 1 52 48" stroke-width="2.2"/>
          <circle cx="29" cy="40" r="11" fill="currentColor" fill-opacity="0.1"/>
          <circle cx="29" cy="40" r="3" fill="currentColor"/>
        </svg>`;
      case 8:
        // JoJolion: Sailor Anchor + Soap Bubbles + Star
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="40" cy="20" r="5"/>
          <line x1="40" y1="25" x2="40" y2="62" stroke-width="2.2"/>
          <line x1="28" y1="34" x2="52" y2="34"/>
          <path d="M20 48 C20 60, 32 64, 40 64 C48 64, 60 60, 60 48"/>
          <polyline points="16,52 20,46 25,51"/>
          <polyline points="64,52 60,46 55,51"/>
          <circle cx="60" cy="22" r="6" fill="currentColor" fill-opacity="0.12"/>
          <circle cx="20" cy="26" r="4" fill="currentColor" fill-opacity="0.12"/>
          <circle cx="65" cy="34" r="2.5" opacity="0.65"/>
        </svg>`;
      case 9:
      default:
        // The JOJOLands: Lava Crystal Polyhedron + Pacific Waves + Rain Drops
        return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="40,12 60,26 54,50 26,50 20,26" fill="currentColor" fill-opacity="0.1"/>
          <polygon points="40,12 49,31 40,50 31,31" opacity="0.65"/>
          <line x1="20" y1="26" x2="60" y2="26" opacity="0.45"/>
          <path d="M12 60 Q22 54 32 60 T52 60 T70 60"/>
          <path d="M16 68 Q26 62 36 68 T56 68 T68 68" opacity="0.55"/>
          <line x1="27" y1="10" x2="27" y2="17" opacity="0.65"/>
          <line x1="53" y1="10" x2="53" y2="17" opacity="0.65"/>
        </svg>`;
    }
  }

  /* ------------------------------------------------------------------------
     Stand Radar Chart SVG Generator
     ------------------------------------------------------------------------ */
  function statGradeToLevel(grade) {
    const map = { "∞": 5.5, A: 5, B: 4, C: 3, D: 2, E: 1 };
    return map[grade] !== undefined ? map[grade] : 2.5;
  }

  function buildRadarSvg(stats) {
    const labels = [
      { key: "power", label: "破壊力" },
      { key: "speed", label: "スピード" },
      { key: "range", label: "射程距離" },
      { key: "durability", label: "持続力" },
      { key: "precision", label: "精密性" },
      { key: "potential", label: "成長性" }
    ];
    const cx = 110;
    const cy = 110;
    const maxR = 68;

    function polar(index, r) {
      const angle = (-90 + index * 60) * (Math.PI / 180);
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    }

    const rings = [1, 2, 3, 4, 5]
      .map((lvl) => {
        const pts = labels.map((_, i) => polar(i, (lvl / 5) * maxR).join(",")).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="currentColor" stroke-opacity="${lvl === 5 ? 0.3 : 0.14}" stroke-width="1"/>`;
      })
      .join("");

    const axes = labels
      .map((_, i) => {
        const [x, y] = polar(i, maxR);
        return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>`;
      })
      .join("");

    const hasKnown = labels.some((l) => stats[l.key] !== "—" && stats[l.key] !== "?");
    let dataPoly = "";
    let dots = "";

    if (hasKnown) {
      const coords = labels.map((l, i) => {
        const lvl = Math.min(5, statGradeToLevel(stats[l.key]));
        return polar(i, (lvl / 5) * maxR);
      });
      const pts = coords.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
      dataPoly = `<polygon points="${pts}" fill="var(--accent)" fill-opacity="0.22" stroke="var(--accent)" stroke-width="2.1"/>`;
      dots = coords
        .map(
          (p) =>
            `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="var(--accent)"/>`
        )
        .join("");
    }

    const textEls = labels
      .map((l, i) => {
        const [x, y] = polar(i, maxR + 21);
        const val = stats[l.key] || "—";
        return `<g>
          <text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="var(--ink-muted)">${l.label}</text>
          <text x="${x.toFixed(1)}" y="${(y + 9).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">${escapeHtml(val)}</text>
        </g>`;
      })
      .join("");

    const unknownNote = !hasKnown
      ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10" fill="var(--ink-muted)">パラメータ未公表</text>`
      : "";

    return `<svg viewBox="0 0 220 220" width="210" height="210" role="img" aria-label="スタンドパラメータチャート">
      ${rings}
      ${axes}
      ${dataPoly}
      ${dots}
      ${textEls}
      ${unknownNote}
    </svg>`;
  }

  /* ------------------------------------------------------------------------
     Render Hero Quick Part Jump Strip
     ------------------------------------------------------------------------ */
  function renderHeroPartStrip() {
    const container = document.getElementById("hero-quick-parts");
    if (!container) return;

    container.innerHTML = DATA.PARTS.map(
      (p) => `
      <button type="button" class="quick-part-btn" data-jump-part="${p.id}" id="quick-part-${p.id}">
        <span class="quick-part-roman">${p.roman}</span>
        <span class="quick-part-short">${escapeHtml(p.shortName)}</span>
      </button>`
    ).join("");

    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-part]");
      if (!btn) return;
      jumpToPart(Number(btn.dataset.jumpPart));
    });
  }

  /* ------------------------------------------------------------------------
     Section 01: Parts Tabs, Monograph Detail & Overview Grid
     ------------------------------------------------------------------------ */
  function applyActivePartColor(part) {
    const accent = getPartAccent(part);
    const section = document.getElementById("parts");
    if (section) {
      section.style.setProperty("--part-color", accent);
    }
  }

  function renderPartTabs() {
    const tabsEl = document.getElementById("part-tabs");
    if (!tabsEl) return;

    tabsEl.innerHTML = DATA.PARTS.map((p) => {
      const isActive = p.id === state.activePartId;
      const accent = getPartAccent(p);
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          class="part-tab ${isActive ? "is-active" : ""}"
          id="part-tab-${p.id}"
          data-part-id="${p.id}"
          style="--part-color: ${accent}"
        >
          <span class="part-tab-top">
            <span class="part-tab-num">PART ${p.roman}</span>
            <span class="part-tab-world">${p.universe === "u1" ? "旧世界" : "新世界"}</span>
          </span>
          <span class="part-tab-name">${escapeHtml(p.shortName)}</span>
          <span class="part-tab-year">${escapeHtml(p.era)}</span>
        </button>`;
    }).join("");
  }

  function renderPartMonograph() {
    const panel = document.getElementById("part-monograph");
    const gridPanel = document.getElementById("all-parts-grid");
    const selectorWrap = document.getElementById("part-selector-wrap");
    if (!panel || !gridPanel) return;

    if (state.partViewMode === "grid") {
      panel.hidden = true;
      if (selectorWrap) selectorWrap.hidden = true;
      gridPanel.hidden = false;
      renderAllPartsGrid();
      return;
    }

    panel.hidden = false;
    if (selectorWrap) selectorWrap.hidden = false;
    gridPanel.hidden = true;

    const part = DATA.PARTS.find((p) => p.id === state.activePartId) || DATA.PARTS[0];
    applyActivePartColor(part);
    renderPartTabs();

    const prevPart = DATA.PARTS.find((p) => p.id === part.id - 1);
    const nextPart = DATA.PARTS.find((p) => p.id === part.id + 1);

    panel.innerHTML = `
      <div class="monograph-banner">
        <div class="part-emblem-frame">${getPartEmblemSvg(part.id)}</div>
        <div>
          <div class="monograph-kicker-row">
            <span class="monograph-part-code">PART ${part.roman} / IX</span>
            <span class="monograph-meta-chip">${escapeHtml(part.universeLabel)}</span>
            <span class="monograph-meta-chip">${escapeHtml(part.volumes)}</span>
          </div>
          <h3 class="monograph-title">${escapeHtml(part.title)}</h3>
          <p class="monograph-subtitle">${escapeHtml(part.englishTitle)}</p>
          <p class="monograph-tagline">${escapeHtml(part.tagline)}</p>
        </div>
      </div>

      <div class="monograph-specs">
        <div class="spec-cell">
          <span class="spec-label">主人公</span>
          <span class="spec-value">${escapeHtml(part.protagonist)}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">宿敵・主な対立勢力</span>
          <span class="spec-value">${escapeHtml(part.antagonist)}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">物語の時代</span>
          <span class="spec-value">${escapeHtml(part.era)}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">主な舞台</span>
          <span class="spec-value">${escapeHtml(part.setting)}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">戦闘システム</span>
          <span class="spec-value">${escapeHtml(part.powerSystem)}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">アニメ・連載状況</span>
          <span class="spec-value">${escapeHtml(part.animeStatus)}</span>
        </div>
      </div>

      <div class="monograph-body">
        <div class="monograph-two-col">
          <div>
            <h4 class="mono-block-title">あらすじと作品の核心</h4>
            ${part.overview.map((para) => `<p class="mono-prose">${escapeHtml(para)}</p>`).join("")}

            <div class="spoiler-box">
              <button
                type="button"
                class="spoiler-toggle-btn"
                id="spoiler-toggle-btn"
                aria-expanded="false"
                aria-controls="spoiler-content-body"
              >
                <span>
                  <span class="spoiler-badge">ネタバレ注意</span>
                  物語の結末・核心と他部への繋がりを読む
                </span>
                <span id="spoiler-toggle-icon" aria-hidden="true">▼ 開く</span>
              </button>
              <div class="spoiler-content" id="spoiler-content-body" hidden>
                <p style="margin: 0;">${escapeHtml(part.spoilerCore)}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 class="mono-block-title">物語の進行構成（全4フェーズ）</h4>
            <div class="story-arcs">
              ${part.arcs
                .map(
                  (arc) => `
                <div class="arc-item">
                  <span class="arc-step">${arc.step}</span>
                  <div>
                    <h5 class="arc-title">${escapeHtml(arc.title)}</h5>
                    <p class="arc-desc">${escapeHtml(arc.desc)}</p>
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>

        <div class="monograph-two-col">
          <div>
            <h4 class="mono-block-title">この部ならではの見どころ（主題：${escapeHtml(part.theme)}）</h4>
            <ul class="part-highlights-list">
              ${part.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
          </div>

          <div class="quote-strip">
            <span class="section-kicker" style="margin-bottom: 6px;">SIGNATURE QUOTE · 象徴する名言</span>
            <p class="quote-text">${escapeHtml(part.quote.text)}</p>
            <p class="quote-speaker">— ${escapeHtml(part.quote.speaker)}</p>
            <p style="margin: 12px 0 0; font-size: 0.8rem; color: var(--ink-muted);">
              連載期間：${escapeHtml(part.serialPeriod)}
            </p>
          </div>
        </div>

        <div>
          <h4 class="mono-block-title">主要キャラクター名鑑（クリックで詳細プロフィール）</h4>
          <div class="char-grid">
            ${part.characters
              .map(
                (c, idx) => `
              <button
                type="button"
                class="char-card"
                data-part-id="${part.id}"
                data-char-index="${idx}"
              >
                <span class="char-role">${escapeHtml(c.role)}</span>
                <h5 class="char-name">${escapeHtml(c.name)}</h5>
                <span class="char-ability">${escapeHtml(c.ability)}</span>
                <p class="char-summary">${escapeHtml(c.summary)}</p>
                <span class="char-more">詳細プロフィールを見る →</span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="monograph-footer-nav">
        ${
          prevPart
            ? `<button type="button" class="btn btn-secondary" data-nav-part="${prevPart.id}">← 第${prevPart.id}部 ${escapeHtml(prevPart.shortName)}</button>`
            : `<span></span>`
        }
        <button type="button" class="btn btn-ghost btn-sm" id="switch-to-grid-inline">全9部一覧で比較する</button>
        ${
          nextPart
            ? `<button type="button" class="btn btn-primary" data-nav-part="${nextPart.id}">第${nextPart.id}部 ${escapeHtml(nextPart.shortName)} →</button>`
            : `<button type="button" class="btn btn-secondary" data-nav-part="1">第1部 ファントムブラッドへ戻る ↺</button>`
        }
      </div>
    `;

    // Spoiler button binding
    const spoilerBtn = document.getElementById("spoiler-toggle-btn");
    const spoilerBody = document.getElementById("spoiler-content-body");
    const spoilerIcon = document.getElementById("spoiler-toggle-icon");
    if (spoilerBtn && spoilerBody) {
      spoilerBtn.addEventListener("click", () => {
        const expanded = spoilerBtn.getAttribute("aria-expanded") === "true";
        spoilerBtn.setAttribute("aria-expanded", String(!expanded));
        spoilerBody.hidden = expanded;
        if (spoilerIcon) spoilerIcon.textContent = expanded ? "▼ 開く" : "▲ 閉じる";
      });
    }

    // Character card modal bindings
    panel.querySelectorAll(".char-card").forEach((card) => {
      card.addEventListener("click", () => {
        const pId = Number(card.dataset.partId);
        const cIdx = Number(card.dataset.charIndex);
        const targetPart = DATA.PARTS.find((p) => p.id === pId);
        if (targetPart && targetPart.characters[cIdx]) {
          openCharacterModal(targetPart, targetPart.characters[cIdx]);
        }
      });
    });

    // Prev/Next navigation
    panel.querySelectorAll("[data-nav-part]").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpToPart(Number(btn.dataset.navPart));
      });
    });

    const inlineGridBtn = document.getElementById("switch-to-grid-inline");
    if (inlineGridBtn) {
      inlineGridBtn.addEventListener("click", () => setPartViewMode("grid"));
    }
  }

  function renderAllPartsGrid() {
    const gridPanel = document.getElementById("all-parts-grid");
    if (!gridPanel) return;

    gridPanel.innerHTML = DATA.PARTS.map((p) => {
      const accent = getPartAccent(p);
      return `
        <button
          type="button"
          class="part-overview-card"
          data-open-part="${p.id}"
          style="--card-accent: ${accent}"
        >
          <div class="overview-card-head">
            <div class="overview-emblem">${getPartEmblemSvg(p.id)}</div>
            <div style="text-align: right;">
              <div class="overview-part-label">PART ${p.roman}</div>
              <span class="overview-world-tag">${p.universe === "u1" ? "オリジナル世界線" : "SBR・新世界線"}</span>
            </div>
          </div>
          <h3 class="overview-card-title">${escapeHtml(p.shortName)}</h3>
          <p class="overview-card-sub">${escapeHtml(p.englishTitle)} · ${escapeHtml(p.era)}</p>
          <p class="overview-card-desc">${escapeHtml(p.tagline)}</p>
          <div class="overview-card-meta">
            <div>主人公<strong>${escapeHtml(p.protagonist.split("（")[0])}</strong></div>
            <div>舞台<strong>${escapeHtml(p.setting.split("（")[0])}</strong></div>
          </div>
        </button>`;
    }).join("");

    gridPanel.querySelectorAll("[data-open-part]").forEach((card) => {
      card.addEventListener("click", () => {
        state.activePartId = Number(card.dataset.openPart);
        setPartViewMode("detail");
        const partsEl = document.getElementById("parts");
        if (partsEl) partsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function setPartViewMode(mode) {
    state.partViewMode = mode;
    document.querySelectorAll("[data-part-view]").forEach((btn) => {
      const active = btn.dataset.partView === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderPartMonograph();
  }

  function jumpToPart(partId) {
    if (partId < 1 || partId > 9) return;
    state.activePartId = partId;
    state.partViewMode = "detail";
    setPartViewMode("detail");
    const partsEl = document.getElementById("parts");
    if (partsEl) {
      partsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    try {
      window.history.replaceState(null, "", `#part-${partId}`);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     Section 02: Bloodline & Dual Universe Timeline
     ------------------------------------------------------------------------ */
  function renderBloodlineSection() {
    const contentEl = document.getElementById("bloodline-content");
    if (!contentEl) return;

    document.querySelectorAll("[data-bloodline-tab]").forEach((btn) => {
      const active = btn.dataset.bloodlineTab === state.bloodlineTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (state.bloodlineTab === "timeline") {
      contentEl.innerHTML = `
        <div class="timeline-table-wrap">
          <table class="timeline-table">
            <thead>
              <tr>
                <th>部</th>
                <th>世界線</th>
                <th>物語年代</th>
                <th>連載期間・巻数</th>
                <th>主人公 / 宿敵</th>
                <th>アニメ状況（2026年12月時点）</th>
                <th>詳細</th>
              </tr>
            </thead>
            <tbody>
              ${DATA.PARTS.map(
                (p) => `
                <tr>
                  <td><strong>第${p.id}部</strong><br/><span style="color:var(--ink-muted);font-size:0.8rem;">${escapeHtml(p.shortName)}</span></td>
                  <td>${p.universe === "u1" ? "旧世界線" : "新世界線"}</td>
                  <td class="tabular">${escapeHtml(p.era)}</td>
                  <td>${escapeHtml(p.serialPeriod)}<br/><span style="color:var(--ink-muted);font-size:0.78rem;">${escapeHtml(p.volumes)}</span></td>
                  <td>${escapeHtml(p.protagonist)}<br/><span style="color:var(--ink-muted);font-size:0.78rem;">vs ${escapeHtml(p.antagonist)}</span></td>
                  <td>${escapeHtml(p.animeStatus)}</td>
                  <td><button type="button" class="timeline-jump-btn" data-jump-part="${p.id}">解説へ</button></td>
                </tr>`
              ).join("")}
            </tbody>
          </table>
        </div>`;

      contentEl.querySelectorAll("[data-jump-part]").forEach((btn) => {
        btn.addEventListener("click", () => jumpToPart(Number(btn.dataset.jumpPart)));
      });
      return;
    }

    const tree = DATA.BLOODLINES[state.bloodlineTab];
    contentEl.innerHTML = `
      <div style="margin-bottom: 18px;">
        <h3 style="margin: 0 0 4px; font-family: var(--font-serif); font-size: 1.18rem;">${escapeHtml(tree.title)}</h3>
        <p style="margin: 0; font-size: 0.88rem; color: var(--ink-muted);">${escapeHtml(tree.subtitle)}</p>
      </div>
      <div class="tree-scroll">
        <div class="tree-grid">
          ${tree.generations
            .map(
              (g) => `
            <div class="gen-row">
              <div class="gen-label">
                <strong>${escapeHtml(g.gen)}</strong>
                <span class="tabular">${escapeHtml(g.era)}</span>
              </div>
              <div class="gen-nodes">
                ${g.nodes
                  .map(
                    (n) => `
                  <button
                    type="button"
                    class="lineage-node ${n.isJojo ? "is-jojo" : ""}"
                    data-jump-part="${n.part}"
                    title="第${n.part}部の解説へ移動"
                  >
                    <span class="lineage-node-part">${escapeHtml(n.partLabel)}</span>
                    <span class="lineage-node-name">${escapeHtml(n.name)}</span>
                    <span class="lineage-node-rel">${escapeHtml(n.rel)}</span>
                  </button>`
                  )
                  .join("")}
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;

    contentEl.querySelectorAll("[data-jump-part]").forEach((node) => {
      node.addEventListener("click", () => jumpToPart(Number(node.dataset.jumpPart)));
    });
  }

  /* ------------------------------------------------------------------------
     Section 03: Power Systems & Stand Encyclopedia
     ------------------------------------------------------------------------ */
  function renderPowerSystems() {
    const grid = document.getElementById("power-systems-grid");
    if (!grid) return;

    grid.innerHTML = DATA.POWER_SYSTEMS.map(
      (s) => `
      <article class="system-card">
        <span class="system-era">${escapeHtml(s.era)}</span>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.desc)}</p>
      </article>`
    ).join("");
  }

  function renderStands() {
    const grid = document.getElementById("stand-grid");
    const countEl = document.getElementById("stand-count-note");
    if (!grid) return;

    const q = state.standQuery.trim().toLowerCase();
    const filtered = DATA.STANDS.filter((st) => {
      if (state.standPartFilter !== "all" && String(st.part) !== state.standPartFilter) {
        return false;
      }
      if (state.standCategoryFilter !== "all" && st.category !== state.standCategoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${st.name} ${st.user} ${st.type} ${st.ability} ${st.musicRef}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} / ${DATA.STANDS.length} 体を表示`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 36px; color: var(--ink-muted);">条件に一致するスタンドが見つかりませんでした。検索語やフィルターを変更してお試しください。</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (st) => `
      <button type="button" class="stand-card" data-stand-id="${st.id}">
        <div class="stand-card-head">
          <span class="stand-part-badge">PART ${DATA.PARTS[st.part - 1].roman}</span>
          <span class="stand-type-badge">${escapeHtml(st.type)}</span>
        </div>
        <h4 class="stand-name">${escapeHtml(st.name)}</h4>
        <div class="stand-user">本体：${escapeHtml(st.user)}</div>
        <p class="stand-desc">${escapeHtml(st.ability)}</p>
        <div class="stand-mini-stats" aria-label="スタンドパラメータ簡易表示">
          <div class="mini-stat"><span class="mini-stat-k">破壊</span><span class="mini-stat-v">${escapeHtml(st.stats.power)}</span></div>
          <div class="mini-stat"><span class="mini-stat-k">速度</span><span class="mini-stat-v">${escapeHtml(st.stats.speed)}</span></div>
          <div class="mini-stat"><span class="mini-stat-k">射程</span><span class="mini-stat-v">${escapeHtml(st.stats.range)}</span></div>
          <div class="mini-stat"><span class="mini-stat-k">持続</span><span class="mini-stat-v">${escapeHtml(st.stats.durability)}</span></div>
          <div class="mini-stat"><span class="mini-stat-k">精密</span><span class="mini-stat-v">${escapeHtml(st.stats.precision)}</span></div>
          <div class="mini-stat"><span class="mini-stat-k">成長</span><span class="mini-stat-v">${escapeHtml(st.stats.potential)}</span></div>
        </div>
      </button>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Section 04: Entry Guide Advisor & Quiz
     ------------------------------------------------------------------------ */
  function renderGuideSection() {
    const body = document.getElementById("guide-panel-body");
    if (!body) return;

    document.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      const active = btn.dataset.guideTab === state.guideTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (state.guideTab === "advisor") {
      renderAdvisor(body);
    } else {
      if (!state.quiz) startNewQuiz();
      renderQuiz(body);
    }
  }

  function renderAdvisor(container) {
    const selected =
      DATA.ADVISOR_PROFILES.find((p) => p.id === state.activeAdvisorId) || DATA.ADVISOR_PROFILES[0];

    container.innerHTML = `
      <div class="advisor-grid">
        <div>
          <p style="margin: 0 0 14px; font-size: 0.92rem; color: var(--ink-2);">
            「ジョジョは長いからどこから始めればいい？」——今の気分や好みのジャンルを1つ選ぶと、おすすめの入門部と観賞ルートをご案内します。
          </p>
          <div class="advisor-options">
            ${DATA.ADVISOR_PROFILES.map(
              (prof) => `
              <button
                type="button"
                class="advisor-choice ${prof.id === selected.id ? "is-active" : ""}"
                data-advisor-id="${prof.id}"
              >
                <strong>${escapeHtml(prof.label)}</strong>
                <span>${escapeHtml(prof.sub)}</span>
              </button>`
            ).join("")}
          </div>
        </div>

        <div class="advisor-result" aria-live="polite">
          <span class="advisor-rec-kicker">RECOMMENDED ENTRY · おすすめの入門部</span>
          <h3 class="advisor-rec-title">${escapeHtml(selected.recTitle)}</h3>
          <p class="mono-prose" style="margin-bottom: 14px;">${escapeHtml(selected.reason)}</p>
          <div style="font-size: 0.78rem; color: var(--ink-muted); font-weight: 600;">おすすめの読み進め／視聴ルート</div>
          <div class="advisor-route">
            ${selected.route
              .map(
                (step, i) =>
                  `${i > 0 ? '<span aria-hidden="true" style="color: var(--gold);">→</span>' : ""}<span class="route-pill">${escapeHtml(step)}</span>`
              )
              .join("")}
          </div>
          <button type="button" class="btn btn-primary" id="advisor-jump-btn" data-jump-part="${selected.recPart}">
            第${selected.recPart}部の詳細解説を見る →
          </button>
        </div>
      </div>`;

    container.querySelectorAll("[data-advisor-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeAdvisorId = btn.dataset.advisorId;
        renderAdvisor(container);
      });
    });

    const jumpBtn = document.getElementById("advisor-jump-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => jumpToPart(Number(jumpBtn.dataset.jumpPart)));
    }
  }

  function startNewQuiz() {
    state.quiz = {
      questions: shuffle(DATA.QUIZ_QUESTIONS).slice(0, 10),
      index: 0,
      score: 0,
      answered: false,
      selectedIndex: -1
    };
  }

  function getQuizRank(score) {
    if (score >= 10) return { title: "天国に到達せし者（全問正解）", msg: "第1部から第9部まで完璧な知識！黄金の精神と漆黒の意志を併せ持つ究極のジョジョ博士です。" };
    if (score >= 8) return { title: "黄金の精神の継承者", msg: "素晴らしい見識！二つの世界線とスタンドの系譜を深く理解しています。" };
    if (score >= 5) return { title: "波紋＆スタンド使い見習い", msg: "主要ポイントをしっかり押さえています！気になる部のモノグラフを読み返して満点を目指しましょう。" };
    return { title: "奇妙な冒険の旅立ち", msg: "これからジョジョの世界が広がります！ぜひ第1部や気になる部の解説から冒険を始めてみてください。" };
  }

  function renderQuiz(container) {
    const qState = state.quiz;
    if (!qState) return;

    if (qState.index >= qState.questions.length) {
      const rank = getQuizRank(qState.score);
      container.innerHTML = `
        <div class="quiz-wrap quiz-result-box">
          <span class="section-kicker">QUIZ COMPLETE · 検定結果</span>
          <div style="font-family: var(--font-display); font-size: 2.3rem; font-weight: 700;">
            ${qState.score} / ${qState.questions.length}
          </div>
          <div class="quiz-rank-badge">${escapeHtml(rank.title)}</div>
          <p class="mono-prose" style="max-width: 54ch; margin: 0 auto 22px;">${escapeHtml(rank.msg)}</p>
          <button type="button" class="btn btn-primary" id="quiz-retry-btn">別の10問でもう一度挑戦する</button>
        </div>`;

      const retry = document.getElementById("quiz-retry-btn");
      if (retry) {
        retry.addEventListener("click", () => {
          startNewQuiz();
          renderQuiz(container);
        });
      }
      return;
    }

    const item = qState.questions[qState.index];
    const progressPct = ((qState.index + (qState.answered ? 1 : 0)) / qState.questions.length) * 100;

    container.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-progress">
          <span>第 ${qState.index + 1} 問 / ${qState.questions.length} 問（出題：${escapeHtml(item.part)}）</span>
          <span class="tabular">現在の正解数：${qState.score}</span>
        </div>
        <div class="quiz-bar-track"><div class="quiz-bar-fill" style="width: ${progressPct}%"></div></div>
        <h3 class="quiz-question-text">${escapeHtml(item.q)}</h3>
        <div class="quiz-options">
          ${item.options
            .map((opt, idx) => {
              let cls = "quiz-option-btn";
              if (qState.answered) {
                if (idx === item.answer) cls += " is-correct";
                else if (idx === qState.selectedIndex) cls += " is-wrong";
              }
              return `<button type="button" class="${cls}" data-quiz-opt="${idx}" ${qState.answered ? "disabled" : ""}>${escapeHtml(opt)}</button>`;
            })
            .join("")}
        </div>
        ${
          qState.answered
            ? `
          <div class="quiz-feedback" role="status">
            <strong>${qState.selectedIndex === item.answer ? "正解！" : "惜しい！正解は「" + escapeHtml(item.options[item.answer]) + "」"}</strong>
            <p style="margin: 6px 0 0;">${escapeHtml(item.exp)}</p>
          </div>
          <button type="button" class="btn btn-primary" id="quiz-next-btn">
            ${qState.index + 1 < qState.questions.length ? "次の問題へ →" : "結果と称号を見る →"}
          </button>`
            : ""
        }
      </div>`;

    container.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (qState.answered) return;
        const chosen = Number(btn.dataset.quizOpt);
        qState.answered = true;
        qState.selectedIndex = chosen;
        if (chosen === item.answer) qState.score += 1;
        renderQuiz(container);
      });
    });

    const nextBtn = document.getElementById("quiz-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        qState.index += 1;
        qState.answered = false;
        qState.selectedIndex = -1;
        renderQuiz(container);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Detail Modal (Characters & Stands)
     ------------------------------------------------------------------------ */
  let lastFocusedEl = null;

  function openModal(kicker, title, bodyHtml) {
    const backdrop = document.getElementById("detail-modal");
    const headContent = document.getElementById("modal-head-content");
    const bodyContent = document.getElementById("modal-body-content");
    if (!backdrop || !headContent || !bodyContent) return;

    lastFocusedEl = document.activeElement;
    headContent.innerHTML = `
      <span class="modal-kicker">${escapeHtml(kicker)}</span>
      <h3 class="modal-title" id="modal-title">${escapeHtml(title)}</h3>`;
    bodyContent.innerHTML = bodyHtml;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";

    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const backdrop = document.getElementById("detail-modal");
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openCharacterModal(part, ch) {
    const html = `
      <div class="modal-kv-list">
        <div class="modal-kv"><span>登場部</span><strong>${escapeHtml(part.title)}</strong></div>
        <div class="modal-kv"><span>立場・役割</span><strong>${escapeHtml(ch.role)}</strong></div>
        <div class="modal-kv"><span>能力・スタンド</span><strong>${escapeHtml(ch.ability)}</strong></div>
        <div class="modal-kv"><span>象徴モチーフ</span><strong>${escapeHtml(ch.motif)}</strong></div>
      </div>
      <div>
        <h4 style="margin: 0 0 8px; font-family: var(--font-serif); font-size: 1.04rem;">人物解説</h4>
        <p class="mono-prose">${escapeHtml(ch.summary)}</p>
        <p class="mono-prose">${escapeHtml(ch.detail)}</p>
      </div>`;
    openModal(`PART ${part.roman} · CHARACTER PROFILE`, ch.name, html);
  }

  function openStandModal(st) {
    const part = DATA.PARTS[st.part - 1];
    const html = `
      <div class="stand-modal-layout">
        <div class="radar-wrap">${buildRadarSvg(st.stats)}</div>
        <div style="display: grid; gap: 12px;">
          <div class="modal-kv-list" style="grid-template-columns: 1fr;">
            <div class="modal-kv"><span>本体（使い手）</span><strong>${escapeHtml(st.user)}（${escapeHtml(part.title)}）</strong></div>
            <div class="modal-kv"><span>能力タイプ</span><strong>${escapeHtml(st.type)}</strong></div>
            <div class="modal-kv"><span>名前の由来・モチーフ</span><strong>${escapeHtml(st.musicRef)}</strong></div>
          </div>
        </div>
      </div>
      <div>
        <h4 style="margin: 0 0 6px; font-family: var(--font-serif); font-size: 1.02rem;">能力の概要</h4>
        <p class="mono-prose">${escapeHtml(st.ability)}</p>
        <h4 style="margin: 14px 0 6px; font-family: var(--font-serif); font-size: 1.02rem;">戦術・応用と攻略のポイント</h4>
        <p class="mono-prose">${escapeHtml(st.tactics)}</p>
      </div>
      <div style="display: flex; justify-content: flex-end;">
        <button type="button" class="btn btn-secondary btn-sm" id="modal-jump-part-btn">
          第${st.part}部『${escapeHtml(part.shortName)}』の解説へ →
        </button>
      </div>`;

    openModal(`PART ${part.roman} · STAND ARCHIVE`, st.name, html);

    const jumpBtn = document.getElementById("modal-jump-part-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        closeModal();
        jumpToPart(st.part);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Theme & Navigation Init
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle-btn");
    if (!btn) return;

    function syncIcon() {
      const dark = isDarkTheme();
      btn.setAttribute("aria-pressed", String(dark));
      btn.innerHTML = dark
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
    }

    syncIcon();

    btn.addEventListener("click", () => {
      const nextDark = !isDarkTheme();
      if (nextDark) {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      try {
        window.localStorage.setItem("jojo_chronicle_theme", nextDark ? "dark" : "light");
      } catch (_) {}
      syncIcon();
      renderPartMonograph();
    });
  }

  function initMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;

    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function bindEvents() {
    // Part tabs delegation
    const partTabs = document.getElementById("part-tabs");
    if (partTabs) {
      partTabs.addEventListener("click", (e) => {
        const tab = e.target.closest("[data-part-id]");
        if (!tab) return;
        state.activePartId = Number(tab.dataset.partId);
        renderPartMonograph();
        try {
          window.history.replaceState(null, "", `#part-${state.activePartId}`);
        } catch (_) {}
      });
    }

    // View mode switch
    document.querySelectorAll("[data-part-view]").forEach((btn) => {
      btn.addEventListener("click", () => setPartViewMode(btn.dataset.partView));
    });

    // Bloodline tabs
    document.querySelectorAll("[data-bloodline-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bloodlineTab = btn.dataset.bloodlineTab;
        renderBloodlineSection();
      });
    });

    // Stand filters
    const searchInput = document.getElementById("stand-search-input");
    const partFilter = document.getElementById("stand-part-filter");
    const catFilter = document.getElementById("stand-category-filter");
    const standGrid = document.getElementById("stand-grid");

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.standQuery = searchInput.value;
        renderStands();
      });
    }
    if (partFilter) {
      partFilter.addEventListener("change", () => {
        state.standPartFilter = partFilter.value;
        renderStands();
      });
    }
    if (catFilter) {
      catFilter.addEventListener("change", () => {
        state.standCategoryFilter = catFilter.value;
        renderStands();
      });
    }
    if (standGrid) {
      standGrid.addEventListener("click", (e) => {
        const card = e.target.closest("[data-stand-id]");
        if (!card) return;
        const st = DATA.STANDS.find((item) => item.id === card.dataset.standId);
        if (st) openStandModal(st);
      });
    }

    // Guide / Quiz tabs
    document.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.guideTab = btn.dataset.guideTab;
        renderGuideSection();
      });
    });

    // Modal close handlers
    const modalBackdrop = document.getElementById("detail-modal");
    const modalClose = document.getElementById("modal-close-btn");
    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function handleInitialHash() {
    const match = window.location.hash && window.location.hash.match(/^#part-([1-9])$/);
    if (match) {
      state.activePartId = Number(match[1]);
    }
  }

  function init() {
    handleInitialHash();
    initThemeToggle();
    initMobileMenu();
    bindEvents();

    renderHeroPartStrip();
    renderPartMonograph();
    renderBloodlineSection();
    renderPowerSystems();
    renderStands();
    renderGuideSection();

    if (typeof window.initJojoVisitorCounter === "function") {
      window.initJojoVisitorCounter();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
