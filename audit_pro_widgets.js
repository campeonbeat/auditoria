(function () {
  const CB_PRO_STYLES = `
    #cb-pro-dashboard {
      max-width: 1140px;
      margin: 24px auto 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #f3f4f6;
    }
    .cb-pro-card {
      background: #111827;
      border: 1px solid #243044;
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .cb-pro-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
    }
    .cb-pro-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: #f59e0b;
      margin: 0;
    }
    .cb-pro-sub {
      font-size: 0.8rem;
      color: #9ca3af;
    }
    .cb-kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
    }
    .cb-kpi-box {
      background: #1a2333;
      border: 1px solid #243044;
      border-radius: 10px;
      padding: 14px;
    }
    .cb-kpi-label {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #9ca3af;
      margin-bottom: 6px;
    }
    .cb-kpi-val {
      font-size: 1.45rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .cb-pos { color: #10b981; }
    .cb-neg { color: #ef4444; }
    .cb-gold { color: #f59e0b; }
    .cb-neutral { color: #f3f4f6; }
    .cb-policy-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 10px;
    }
    .cb-policy-item {
      background: #1a2333;
      border: 1px solid #243044;
      border-radius: 10px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .cb-policy-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 0.88rem;
    }
    .cb-policy-meta {
      font-size: 0.77rem;
      color: #9ca3af;
    }
    .cb-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
    }
    .cb-select, .cb-toggle {
      background: #1a2333;
      color: #f3f4f6;
      border: 1px solid #243044;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
    }
    .cb-toggle.active {
      background: rgba(16, 185, 129, 0.16);
      border-color: #10b981;
      color: #10b981;
    }
    .cb-table-wrap {
      overflow-x: auto;
    }
    .cb-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.85rem;
    }
    .cb-table th {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 1px solid #243044;
      color: #9ca3af;
      font-size: 0.74rem;
      text-transform: uppercase;
      font-weight: 600;
    }
    .cb-table td {
      padding: 11px 8px;
      border-bottom: 1px solid rgba(36, 48, 68, 0.6);
    }
    .cb-pill {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 0.73rem;
      font-weight: 700;
    }
    .cb-pill-won { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .cb-pill-lost { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .cb-pill-pending { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .cb-pill-void { background: rgba(156, 163, 175, 0.15); color: #9ca3af; }
  `;

  const LEAGUE_NAMES = {
    basketball_nba: "NBA",
    basketball_euroleague: "Euroliga",
    basketball_ncaab: "NCAA Baloncesto",
    americanfootball_nfl: "NFL",
    icehockey_nhl: "NHL",
    soccer_spain_la_liga: "La Liga (España)",
    soccer_spain_copa_del_rey: "Copa del Rey",
    soccer_epl: "Premier League",
    soccer_efl_champ: "EFL Championship",
    soccer_italy_serie_a: "Serie A (Italia)",
    soccer_germany_bundesliga: "Bundesliga",
    soccer_france_ligue_one: "Ligue 1",
    soccer_netherlands_eredivisie: "Eredivisie",
    soccer_portugal_primeira_liga: "Primeira Liga",
    soccer_uefa_champs_league: "Champions League",
    soccer_uefa_europa_league: "Europa League",
    soccer_uefa_europa_conference_league: "Conference League",
    soccer_colombia_primera_a: "Liga BetPlay",
    soccer_conmebol_copa_libertadores: "Copa Libertadores",
    soccer_conmebol_copa_sudamericana: "Copa Sudamericana",
    soccer_brazil_campeonato: "Brasileirão",
    soccer_argentina_primera_division: "Liga Profesional Arg.",
    soccer_mexico_ligamx: "Liga MX",
    soccer_usa_mls: "MLS",
  };

  function prettyLeague(raw) {
    const key = String(raw || "").trim().toLowerCase();
    return LEAGUE_NAMES[key] || raw || "General";
  }

  function fmtSigned(val, suffix = "") {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return "N/D";
    const n = Number(val);
    return `${n >= 0 ? "+" : ""}${n.toFixed(2)}${suffix}`;
  }

  function colorClass(val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return "cb-neutral";
    return Number(val) > 0 ? "cb-pos" : Number(val) < 0 ? "cb-neg" : "cb-neutral";
  }

  function parseStakeSafe(p) {
    const isLadder = Boolean(p.is_ladder) || /cop|escalera/i.test(String(p.stake || ""));
    if (isLadder) return 1.0;
    if (p.stake_units && Number(p.stake_units) > 0 && Number(p.stake_units) <= 10) {
      return Number(p.stake_units);
    }
    const raw = p.stake;
    if (typeof raw === "number" && !Number.isNaN(raw)) {
      return raw > 0 && raw <= 10 ? raw : 1.0;
    }
    if (!raw) return 1.0;
    const match = String(raw).match(/(\d+(?:\.\d+)?)/);
    if (match) {
      const val = parseFloat(match[1]);
      return val > 0 && val <= 10 ? val : 1.0;
    }
    return 1.0;
  }

  async function fetchJsonSafe(url, fallback) {
    try {
      const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return fallback;
      return await res.json();
    } catch (_) {
      return fallback;
    }
  }

  function normalizeHistory(raw) {
    const list = Array.isArray(raw) ? raw : (raw && (raw.history || raw.picks)) || [];
    return list.map((p) => {
      const st = String(p.status || p.resultado || "pending").toLowerCase();
      const status = ["won", "win", "ganada"].includes(st)
        ? "won"
        : ["lost", "loss", "perdida"].includes(st)
        ? "lost"
        : ["void", "push", "nula"].includes(st)
        ? "void"
        : "pending";
      const odds = Number(p.odds || p.cuota || 0) || 1.0;
      const stake = parseStakeSafe(p);
      const net = status === "won" ? stake * (odds - 1) : status === "lost" ? -stake : 0;
      const clv =
        p.clv_pct !== undefined && p.clv_pct !== null && !Number.isNaN(Number(p.clv_pct))
          ? Number(p.clv_pct)
          : p.closing_odds && odds > 1
          ? ((odds / Number(p.closing_odds)) - 1) * 100
          : null;
      const tsStr = p.settled_at || p.sent_at || p.created_at || p.timestamp || p.commence_time || "";
      const ts = tsStr ? Date.parse(tsStr) : 0;
      return {
        ...p,
        _status: status,
        _odds: odds,
        _stake: stake,
        _net: net,
        _clv: clv,
        _isParlay: Boolean(p.is_parlay),
        _league: prettyLeague(p.sport_title || p.sport_label || p.league || p.sport_key),
        _ts: Number.isNaN(ts) ? 0 : ts,
      };
    });
  }

  function compute7dMetrics(allPicks) {
    const cutoff = Date.now() - 7 * 86400 * 1000;
    const subset = allPicks.filter(
      (p) => !p._isParlay && ["won", "lost", "void"].includes(p._status) && p._ts >= cutoff
    );
    const decided = subset.filter((p) => p._status === "won" || p._status === "lost");
    const won = decided.filter((p) => p._status === "won").length;
    const lost = decided.filter((p) => p._status === "lost").length;
    const staked = decided.reduce((acc, p) => acc + p._stake, 0);
    const net = subset.reduce((acc, p) => acc + p._net, 0);
    const yieldPct = staked > 0 ? (net / staked) * 100 : 0;
    const clvs = subset.filter((p) => p._clv !== null).map((p) => p._clv);
    const avgClv = clvs.length ? clvs.reduce((a, b) => a + b, 0) / clvs.length : null;
    const beatClosePct = clvs.length ? (clvs.filter((c) => c > 0).length / clvs.length) * 100 : null;

    return {
      total_settled: subset.length,
      won,
      lost,
      net_units: net,
      yield_pct: yieldPct,
      avg_clv: avgClv,
      beat_close_pct: beatClosePct,
    };
  }

  async function initCampeonBeatPro() {
    const styleEl = document.createElement("style");
    styleEl.textContent = CB_PRO_STYLES;
    document.head.appendChild(styleEl);

    const mount = document.getElementById("cb-pro-root") || document.body;
    const root = document.createElement("section");
    root.id = "cb-pro-dashboard";
    mount.appendChild(root);

    const [weekly, policy, rawHistory] = await Promise.all([
      fetchJsonSafe("./weekly_clv_report.json", null),
      fetchJsonSafe("./league_policy.json", { by_sport_key: {} }),
      fetchJsonSafe("./picks_history.json", { history: [] }),
    ]);

    const allPicks = normalizeHistory(rawHistory);
    const inv7 =
      weekly && weekly.investment_7d && weekly.investment_7d.total_settled > 0
        ? weekly.investment_7d
        : compute7dMetrics(allPicks);

    const leaguesMap = (policy && policy.by_sport_key) || {};
    const leagueEntries = Object.entries(leaguesMap)
      .map(([sk, val]) => ({ ...val, displayLabel: prettyLeague(val.label || sk) }))
      .sort((a, b) => (b.decided || 0) - (a.decided || 0));

    root.innerHTML = `
      <div class="cb-pro-card">
        <div class="cb-pro-header">
          <div>
            <h2 class="cb-pro-title">📈 Pulso Semanal de CLV y Valor Estadístico (Últimos 7 Días)</h2>
            <div class="cb-pro-sub">
              El CLV (Closing Line Value) verifica si nuestras señales superaron el índice de cierre del mercado afilado.
            </div>
          </div>
          <span class="cb-pro-sub">${weekly?.generated_at_cot || "Cálculo en vivo"}</span>
        </div>
        <div class="cb-kpi-grid">
          <div class="cb-kpi-box">
            <div class="cb-kpi-label">CLV Promedio 7D</div>
            <div class="cb-kpi-val ${colorClass(inv7.avg_clv)}">${fmtSigned(inv7.avg_clv, "%")}</div>
          </div>
          <div class="cb-kpi-box">
            <div class="cb-kpi-label">Venció Línea Cierre</div>
            <div class="cb-kpi-val cb-gold">${inv7.beat_close_pct != null ? inv7.beat_close_pct.toFixed(1) + "%" : "N/D"}</div>
          </div>
          <div class="cb-kpi-box">
            <div class="cb-kpi-label">Yield Semanal (7D)</div>
            <div class="cb-kpi-val ${colorClass(inv7.yield_pct)}">${fmtSigned(inv7.yield_pct, "%")}</div>
          </div>
          <div class="cb-kpi-box">
            <div class="cb-kpi-label">Balance Neto 7D</div>
            <div class="cb-kpi-val ${colorClass(inv7.net_units)}">${fmtSigned(inv7.net_units, "u")}</div>
          </div>
          <div class="cb-kpi-box">
            <div class="cb-kpi-label">Récord Individual 7D</div>
            <div class="cb-kpi-val cb-neutral">${inv7.won ?? 0}G - ${inv7.lost ?? 0}P</div>
          </div>
        </div>
      </div>

      <div class="cb-pro-card">
        <div class="cb-pro-header">
          <div>
            <h2 class="cb-pro-title">🚦 Semáforo Algorítmico por Liga (Control de Riesgo Automático)</h2>
            <div class="cb-pro-sub">Las ligas en rojo se bloquean automáticamente; las ligas Core reciben prioridad.</div>
          </div>
        </div>
        <div class="cb-policy-grid">
          ${
            leagueEntries.length
              ? leagueEntries
                  .map(
                    (lg) => `
                <div class="cb-policy-item">
                  <div class="cb-policy-top">
                    <span>${lg.displayLabel}</span>
                    <span>${lg.diagnosis}</span>
                  </div>
                  <div class="cb-policy-meta">
                    Récord: ${lg.win_rate}% (${lg.decided} liq.) • Yield: ${fmtSigned(lg.yield_pct, "%")} • CLV: ${fmtSigned(lg.avg_clv, "%")}
                  </div>
                </div>`
                  )
                  .join("")
              : `<div class="cb-pro-sub">Acumulando muestra mínima por competición para activar el semáforo.</div>`
          }
        </div>
      </div>

      <div class="cb-pro-card">
        <div class="cb-pro-header">
          <div>
            <h2 class="cb-pro-title">🔎 Explorador Cuantitativo Auditado</h2>
            <div id="cb-filtered-summary" class="cb-pro-sub"></div>
          </div>
        </div>
        <div class="cb-filters">
          <select id="cb-filter-portfolio" class="cb-select">
            <option value="singles">Bloque Inversión (Solo Individuales)</option>
            <option value="parlays">Combinadas Recreativas</option>
            <option value="all">Todas las Carteras</option>
          </select>
          <select id="cb-filter-days" class="cb-select">
            <option value="7">Últimos 7 días</option>
            <option value="30" selected>Últimos 30 días</option>
            <option value="9999">Todo el historial</option>
          </select>
          <button id="cb-filter-clv" class="cb-toggle" type="button">Solo CLV Positivo (&gt; 0%)</button>
        </div>
        <div class="cb-table-wrap">
          <table class="cb-table">
            <thead>
              <tr>
                <th>Partido</th>
                <th>Competición</th>
                <th>Selección IA</th>
                <th>Índice</th>
                <th>CLV</th>
                <th>Stake</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody id="cb-history-tbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const selPortfolio = document.getElementById("cb-filter-portfolio");
    const selDays = document.getElementById("cb-filter-days");
    const btnClv = document.getElementById("cb-filter-clv");
    let onlyPosClv = false;

    function renderTable() {
      const portfolio = selPortfolio.value;
      const days = Number(selDays.value);
      const minTs = days >= 9999 ? 0 : Date.now() - days * 86400 * 1000;

      const filtered = allPicks
        .filter((p) => {
          if (portfolio === "singles" && p._isParlay) return false;
          if (portfolio === "parlays" && !p._isParlay) return false;
          if (minTs > 0 && p._ts > 0 && p._ts < minTs) return false;
          if (onlyPosClv && (p._clv === null || p._clv <= 0)) return false;
          return true;
        })
        .sort((a, b) => b._ts - a._ts);

      const decided = filtered.filter((p) => p._status === "won" || p._status === "lost");
      const won = decided.filter((p) => p._status === "won").length;
      const staked = decided.reduce((acc, p) => acc + p._stake, 0);
      const net = filtered.reduce((acc, p) => acc + p._net, 0);
      const yld = staked > 0 ? (net / staked) * 100 : 0;
      const wr = decided.length > 0 ? (won / decided.length) * 100 : 0;

      document.getElementById("cb-filtered-summary").textContent =
        `Muestra: ${decided.length} liquidados • Efectividad: ${wr.toFixed(1)}% • Balance: ${fmtSigned(net, "u")} • Yield: ${fmtSigned(yld, "%")}`;

      const tbody = document.getElementById("cb-history-tbody");
      tbody.innerHTML = filtered
        .slice(0, 60)
        .map((p) => {
          const matchName = p._isParlay ? "Combinada Doble IA" : `${p.home_team || ""} vs ${p.away_team || ""}`;
          const pillCls = `cb-pill cb-pill-${p._status}`;
          const statusLbl = { won: "VERDE", lost: "ROJA", void: "NULA", pending: "PENDIENTE" }[p._status];
          return `
            <tr>
              <td><strong>${matchName}</strong></td>
              <td>${p._league}</td>
              <td>${p.prop || p.selection || "-"}</td>
              <td>@${p._odds.toFixed(2)}</td>
              <td class="${colorClass(p._clv)}">${fmtSigned(p._clv, "%")}</td>
              <td>${p._stake.toFixed(1)} u</td>
              <td><span class="${pillCls}">${statusLbl}</span></td>
            </tr>
          `;
        })
        .join("");
    }

    selPortfolio.addEventListener("change", renderTable);
    selDays.addEventListener("change", renderTable);
    btnClv.addEventListener("click", () => {
      onlyPosClv = !onlyPosClv;
      btnClv.classList.toggle("active", onlyPosClv);
      renderTable();
    });

    renderTable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCampeonBeatPro);
  } else {
    initCampeonBeatPro();
  }
})();
