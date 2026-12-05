/* ==========================================================================
   JOJO CHRONICLE — 来客数カウンターモジュール
   --------------------------------------------------------------------------
   無料・CORS対応の公開カウント API（Abacus / Valkey バックエンド）を用いて、
   GitHub Pages 上の静的サイトで全訪問者の「累計来客数」「本日の来客数 (JST)」
   および「あなたの訪問回数（このブラウザ）」を表示します。

   - 同一ブラウザセッション内のリロード重複カウントを sessionStorage で防止
   - ローカル環境（localhost / file:）では /get のみ参照し本番値を水増ししない
   - オフライン・通信タイムアウト時は localStorage キャッシュ／ローカル値へ安全フォールバック
   ========================================================================== */

window.VISITOR_COUNTER_CONFIG = {
  baseUrl: "https://abacus.jasoncameron.dev",
  namespace: "pg-darksan.github.io",
  totalKey: "jojo-chronicle-total",
  dailyKeyPrefix: "jojo-chronicle-day-",
  timeoutMs: 6500
};

(function () {
  "use strict";

  const CFG = window.VISITOR_COUNTER_CONFIG;
  const SESSION_FLAG = "jojo_chronicle_session_counted_v1";
  const PERSONAL_KEY = "jojo_chronicle_personal_visits_v1";
  const CACHE_TOTAL_KEY = "jojo_chronicle_cache_total_v1";
  const CACHE_DAILY_KEY = "jojo_chronicle_cache_daily_v1";

  function getJstDateKey() {
    const now = new Date();
    const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    const y = jst.getUTCFullYear();
    const m = String(jst.getUTCMonth() + 1).padStart(2, "0");
    const d = String(jst.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function safeGet(store, key) {
    try {
      return store.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSet(store, key, val) {
    try {
      store.setItem(key, val);
    } catch (_) {
      // Ignore private browsing or storage quota errors
    }
  }

  function fetchJson(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = window.setTimeout(() => {
        if (controller) controller.abort();
        reject(new Error("timeout"));
      }, timeoutMs);

      window
        .fetch(url, {
          method: "GET",
          mode: "cors",
          cache: "no-store",
          credentials: "omit",
          signal: controller ? controller.signal : undefined
        })
        .then((res) => {
          window.clearTimeout(timer);
          if (!res.ok) {
            const err = new Error(`HTTP ${res.status}`);
            err.status = res.status;
            throw err;
          }
          return res.json();
        })
        .then(resolve)
        .catch((err) => {
          window.clearTimeout(timer);
          reject(err);
        });
    });
  }

  function queryAbacus(key, shouldIncrement, isLocal) {
    const action = shouldIncrement ? "hit" : "get";
    const url = `${CFG.baseUrl}/${action}/${encodeURIComponent(CFG.namespace)}/${encodeURIComponent(key)}`;

    return fetchJson(url, CFG.timeoutMs)
      .then((data) => {
        const raw = data && (data.value !== undefined ? data.value : data.count);
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0) throw new Error("invalid count");
        return Math.floor(n);
      })
      .catch((err) => {
        if (err && err.status === 404 && action === "get") {
          if (isLocal) return 0;
          return queryAbacus(key, true, false);
        }
        throw err;
      });
  }

  function animateValue(el, target) {
    if (!el) return;
    const finalVal = Math.max(0, Math.floor(target));
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || finalVal < 4) {
      el.textContent = finalVal.toLocaleString("ja-JP");
      return;
    }
    const start = Math.max(0, finalVal - Math.min(finalVal, 28));
    const duration = 560;
    const t0 = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (finalVal - start) * eased);
      el.textContent = val.toLocaleString("ja-JP");
      if (p < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = finalVal.toLocaleString("ja-JP");
      }
    }

    window.requestAnimationFrame(tick);
  }

  function initVisitorCounter() {
    const headerEl = document.getElementById("header-visitor-count");
    const totalEl = document.getElementById("footer-visitor-count");
    const todayEl = document.getElementById("today-visitor-count");
    const personalEl = document.getElementById("personal-visit-count");
    const statusDot = document.getElementById("vc-status-dot");
    const statusNote = document.getElementById("vc-status-note");

    const host = window.location.hostname || "";
    const isLocalHost =
      window.location.protocol === "file:" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.endsWith(".local");

    const alreadyCountedSession = Boolean(safeGet(window.sessionStorage, SESSION_FLAG));

    let personalVisits = Number(safeGet(window.localStorage, PERSONAL_KEY) || "0");
    if (!Number.isFinite(personalVisits) || personalVisits < 0) personalVisits = 0;
    if (!alreadyCountedSession) {
      personalVisits += 1;
      safeSet(window.localStorage, PERSONAL_KEY, String(personalVisits));
    }
    if (personalVisits < 1) personalVisits = 1;
    if (personalEl) {
      personalEl.textContent = personalVisits.toLocaleString("ja-JP");
    }

    function renderCounts(totalVal, todayVal, isLive, noteText) {
      animateValue(headerEl, totalVal);
      animateValue(totalEl, totalVal);
      animateValue(todayEl, todayVal);
      if (statusDot) {
        statusDot.classList.remove("is-live", "is-fallback");
        statusDot.classList.add(isLive ? "is-live" : "is-fallback");
      }
      if (statusNote) {
        statusNote.textContent = noteText;
      }
    }

    const jstDay = getJstDateKey();
    const dailyKey = `${CFG.dailyKeyPrefix}${jstDay}`;

    const cachedTotal = Number(safeGet(window.localStorage, CACHE_TOTAL_KEY) || "0");
    let cachedToday = 1;
    try {
      const rawDaily = JSON.parse(safeGet(window.localStorage, CACHE_DAILY_KEY) || "null");
      if (rawDaily && rawDaily.day === jstDay && Number.isFinite(rawDaily.val)) {
        cachedToday = rawDaily.val;
      }
    } catch (_) {}

    function applyFallback() {
      const fallbackTotal = Math.max(cachedTotal || 0, personalVisits, 1);
      const fallbackToday = Math.max(cachedToday || 1, 1);
      renderCounts(
        fallbackTotal,
        fallbackToday,
        false,
        isLocalHost ? "ローカル環境（公開後に全体集計）" : "オフライン／キャッシュ表示"
      );
    }

    if (typeof window.fetch !== "function" || !/^https?:$/.test(window.location.protocol)) {
      applyFallback();
      return;
    }

    const shouldIncrement = !isLocalHost && !alreadyCountedSession;

    Promise.all([
      queryAbacus(CFG.totalKey, shouldIncrement, isLocalHost),
      queryAbacus(dailyKey, shouldIncrement, isLocalHost)
    ])
      .then(([totalCount, todayCount]) => {
        const displayTotal = Math.max(1, totalCount);
        const displayToday = Math.max(isLocalHost ? 0 : 1, todayCount);
        renderCounts(
          displayTotal,
          displayToday,
          true,
          isLocalHost ? "全体集計参照（ローカル非加算）" : "全訪問者リアルタイム集計"
        );
        safeSet(window.localStorage, CACHE_TOTAL_KEY, String(displayTotal));
        safeSet(window.localStorage, CACHE_DAILY_KEY, JSON.stringify({ day: jstDay, val: displayToday }));
        if (shouldIncrement) {
          safeSet(window.sessionStorage, SESSION_FLAG, "1");
        }
      })
      .catch(() => {
        applyFallback();
      });
  }

  window.initJojoVisitorCounter = initVisitorCounter;
})();
