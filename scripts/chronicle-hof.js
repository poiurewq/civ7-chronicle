/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

import "/ozq-chronicle/scripts/chronicle-triumphs-data.js";

const LOG = "[ozq-hof]", {chronicleI18n: chronicleI18n, L: L, typeDisplayName: typeDisplayName, resolveTypeNameOrNull: resolveTypeNameOrNull, PANEL_BOX: PANEL_BOX, HEADER_BOX: HEADER_BOX, TITLE_COL_ROW: TITLE_COL_ROW, TITLE_TEXT: TITLE_TEXT, HEADER_ACTIONS: HEADER_ACTIONS, makeNativeButton: makeNativeButton, highlightButton: highlightButton, makeSettingsButton: makeSettingsButton, uiIconCss: uiIconCss, leaderIconCss: leaderIconCss, CANCEL_ACTIONS: CANCEL_ACTIONS, isPressFinished: isPressFinished, installFrontInputHandler: installFrontInputHandler, removeFrontInputHandler: removeFrontInputHandler, scheduleInstall: scheduleInstall, noteOverlayOpened: noteOverlayOpened, isTopOverlay: isTopOverlay, forgetOverlay: forgetOverlay, observeBody: observeBody, loadShared: loadShared, saveShared: saveShared, keeperStatus: keeperStatus, storageLevel: storageLevel, showStorageWarning: showStorageWarning, storageWarningLine: storageWarningLine, fmtStoredSize: fmtStoredSize, pendingSettings: pendingSettings, settingsSaved: settingsSaved, storedLine: storedLine, deleteNeedText: deleteNeedText, keeperLimitLine: keeperLimitLine, storedGameBytes: storedGameBytes, hofSummaryView: hofSummaryView, decodeGame: decodeGame, forkNumber: forkNumber, metaLocalPid: metaLocalPid, hasGameData: hasGameData, storagePrecise: storagePrecise, OWN_LIMIT_BYTES: OWN_LIMIT_BYTES, syncBackup: syncBackup, backupEntries: backupEntries, backupDropIds: backupDropIds, backupConfirmed: backupConfirmed, backupTextSteps: backupTextSteps, backupIndexNow: backupIndexNow, runAcross: runAcross, noteGamesDeleted: noteGamesDeleted, restoreOfferCount: restoreOfferCount, noteStoreDoubt: noteStoreDoubt, exportAvailable: exportAvailable, exportGames: exportGames, restoreCandidates: restoreCandidates, whenFileDir: whenFileDir, fileDirKnown: fileDirKnown, backupGameText: backupGameText, noteBackupIgnored: noteBackupIgnored, addRestoredGames: addRestoredGames, showRestoreDialog: showRestoreDialog, storageDialogUp: storageDialogUp, resolveHotkeyCode: resolveHotkeyCode, isWatchedEngineAction: isWatchedEngineAction, engineCodesForAction: engineCodesForAction, isEngineBoundHotkeyCode: isEngineBoundHotkeyCode, refreshEngineKeyMap: refreshEngineKeyMap, hotkeySlotForCode: hotkeySlotForCode, isEatableWorldAction: isEatableWorldAction, noteKeydownPress: noteKeydownPress, isKeydownPress: isKeydownPress, stopKeydownPeers: stopKeydownPeers, readHotkeys: readHotkeys, dbg: dbg} = globalThis.ozqChronicleCommon, OVERLAY_ID = "ozq-chronicle-hof-overlay", IS_GAME = "undefined" != typeof Game;

function err(msg) {
  try {
    console.error(`${LOG} ${msg}`);
  } catch (e) {}
}

function typeNameOrUnknown(t) {
  return null == t || "" === t ? L("LOC_HOF_UNKNOWN") : typeDisplayName(t) || L("LOC_HOF_UNKNOWN");
}

function resolveName(table, type) {
  return resolveTypeNameOrNull(table, type) || typeNameOrUnknown(type);
}

function leaderName(type) {
  return resolveName("Leaders", type);
}

function civName(type) {
  return resolveName("Civilizations", type);
}

function fmtDate(ms) {
  const api = chronicleI18n();
  if (api && "function" == typeof api.formatDate) return api.formatDate(ms);
  if (!ms) return "";
  try {
    const d = new Date(ms);
    return isNaN(d.getTime()) ? "" : d.toLocaleDateString(void 0, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  } catch (e) {
    return "";
  }
}

var shellSaveRefused = !1;

try {
  const r = loadShared();
  saveShared(r.shared, r.container), r.notes.join(", "), Object.keys(r.container.games).length;
} catch (e) {
  shellSaveRefused = !IS_GAME, err(`boot migration threw: ${e}`);
}

function loadContainer() {
  try {
    const c = loadShared().container;
    if (!c) return null;
    const pending = pendingDeleteIds();
    if (!pending.length) return Object.keys(c.games).length ? c : null;
    const games = Object.assign({}, c.games);
    for (const id of pending) delete games[id];
    return Object.keys(games).length ? Object.assign({}, c, {
      games: games
    }) : null;
  } catch (e) {}
  return null;
}

function agesOrdered(store) {
  return store && store.ages ? Object.keys(store.ages).map(k => {
    const a = store.ages[k];
    return {
      key: k,
      ci: null != a.ci ? a.ci : 999,
      label: a.label || k,
      turns: a.turns || {},
      civ: a.civ || {},
      bt: a.bt
    };
  }).sort((a, b) => a.ci - b.ci) : [];
}

function countTurns(store) {
  let n = 0;
  for (const a of agesOrdered(store)) n += Object.keys(a.turns).length;
  return n;
}

function lastValue(store, pid, key) {
  const ages = agesOrdered(store);
  for (let i = ages.length - 1; i >= 0; i--) {
    const ts = Object.keys(ages[i].turns).map(Number).sort((a, b) => b - a);
    for (const t of ts) {
      const row = ages[i].turns[t], p = row && row.p && row.p[pid];
      if (p && null != p[key]) return p[key];
    }
  }
  return null;
}

function victoryClassLabel(cls) {
  return cls ? typeNameOrUnknown(cls) : "";
}

function ageName(labelOrKey) {
  return null == labelOrKey || "" === labelOrKey ? "" : typeNameOrUnknown(labelOrKey);
}

function turnsLabel(g) {
  const m = function(g) {
    let turn = g.lastTurn, age = g.lastAgeLabel;
    if (g.result && (null != g.result.turn && (turn = g.result.turn), null != g.result.ageKey && g.store && g.store.ages)) {
      const a = g.store.ages[g.result.ageKey];
      age = a && a.label ? a.label : g.result.ageKey;
    }
    return {
      turn: turn,
      age: age
    };
  }(g);
  if (null == m.turn) return "";
  const a = ageName(m.age);
  return a ? L("LOC_CHRONICLE_AGE_TURN", a, m.turn) : L("LOC_CHRONICLE_HOF_N_TURNS", m.turn);
}

function forkLabel(g) {
  const f = g.store && g.store.fork;
  if (!f || null == f.t) return "";
  const a = g.store.ages && g.store.ages[f.a], at = L("LOC_CHRONICLE_HOF_FORKED_AT", ageName(a && a.label || f.a), f.t), n = forkNumber(g.id);
  return n ? L("LOC_CHRONICLE_HOF_FORK_N", n) + " · " + at : at;
}

function speedLabel(g) {
  const t = turnsLabel(g);
  return g.totalTurns > 0 ? t ? L("LOC_CHRONICLE_HOF_SPEED", g.totalTurns, t) : L("LOC_CHRONICLE_HOF_N_TURNS", g.totalTurns) : t;
}

function summarizeGame(id, store) {
  const meta = store.meta || {}, pid = function(store) {
    const m = metaLocalPid(store.meta);
    if (null != m) return m;
    for (const a of agesOrdered(store)) for (const t of Object.keys(a.turns)) {
      const p = a.turns[t].p;
      if (p) {
        const k = Object.keys(p)[0];
        if (null != k) return Number(k);
      }
    }
    return 0;
  }(store), players = meta.players || {}, leader = (players[pid] || players[String(pid)] || {}).leader || null, ages = agesOrdered(store), civs = [];
  for (const a of ages) {
    const c = null != a.civ[pid] ? a.civ[pid] : a.civ[String(pid)];
    c && civs.push({
      ageLabel: a.label,
      civ: c
    });
  }
  const primaryCiv = civs.length ? civs[civs.length - 1].civ : null, lt = function(store) {
    const ages = agesOrdered(store);
    for (let i = ages.length - 1; i >= 0; i--) {
      const ts = Object.keys(ages[i].turns).map(Number).sort((a, b) => a - b);
      if (ts.length) return {
        turn: ts[ts.length - 1],
        ageLabel: ages[i].label,
        ageKey: ages[i].key
      };
    }
    return {
      turn: null,
      ageLabel: "",
      ageKey: ""
    };
  }(store), result = meta.result || null, score = lastValue(store, pid, "score"), peakSet = function(store, pid, key) {
    let max = null;
    for (const a of agesOrdered(store)) for (const t of Object.keys(a.turns)) {
      const p = a.turns[t].p && a.turns[t].p[pid];
      p && null != p[key] && (null == max || p[key] > max) && (max = p[key]);
    }
    return max;
  }(store, pid, "set"), uKill = lastValue(store, pid, "uKill");
  let outcome = "in-progress";
  result && (!0 === result.localWon ? outcome = "victory" : (!0 === result.localDefeated || !1 === result.localWon || null != result.victorTeam) && (outcome = "defeat"));
  let totalTurns = 0;
  for (const a of ages) {
    const ts = Object.keys(a.turns).map(Number);
    ts.length && (totalTurns += Math.max.apply(null, ts));
  }
  return {
    id: id,
    store: store,
    pid: pid,
    leader: leader,
    primaryCiv: primaryCiv,
    civs: civs,
    diff: meta.diff || null,
    mapSize: meta.mapSize || null,
    startAge: meta.startAge || null,
    lastTurn: lt.turn,
    lastAgeLabel: lt.ageLabel,
    totalTurns: totalTurns,
    turnCount: countTurns(store),
    score: null != score ? score : null,
    peakSettlements: peakSet,
    unitsKilled: uKill,
    result: result,
    outcome: outcome,
    updated: store.updated || meta.updated || 0,
    created: store.created || 0
  };
}

function isHofEligible(g) {
  return !!(g && g.leader && g.primaryCiv);
}

const summaryCache = new Map;

function isDecided(g) {
  return "victory" === g.outcome || "defeat" === g.outcome;
}

function progressLine(r) {
  const parts = [];
  return parts.push(1 === r.played ? L("LOC_CHRONICLE_HOF_PLAYED_ONE") : L("LOC_CHRONICLE_HOF_PLAYED_N", r.played)), 
  r.decided > 0 && parts.push(L("LOC_CHRONICLE_HOF_WON_OUT_OF", r.won, r.decided)), 
  null != r.bestScore && parts.push(L("LOC_CHRONICLE_HOF_BEST_SCORE", Math.round(r.bestScore))), 
  parts.join("  ·  ");
}

function el(tag, style, text, className) {
  const n = document.createElement(tag);
  return className && (n.className = className), style && n.setAttribute("style", style), 
  null != text && (n.textContent = text), n;
}

function gameTitle(g) {
  const parts = [ g.leader ? leaderName(g.leader) : L("LOC_CHRONICLE_HOF_UNKNOWN_LEADER") ];
  return g.primaryCiv && parts.push(civName(g.primaryCiv)), parts.join(" · ");
}

function outcomeText(g) {
  if ("victory" === g.outcome) {
    const cls = g.result && g.result.victoryClass ? " (" + victoryClassLabel(g.result.victoryClass) + ")" : "";
    return L("LOC_HOF_VICTORY") + cls;
  }
  if ("defeat" === g.outcome) {
    const cls = g.result && g.result.victoryClass ? " (" + victoryClassLabel(g.result.victoryClass) + ")" : "";
    return L("LOC_HOF_DEFEAT") + cls;
  }
  return g.result && null != g.result.victorTeam ? L("LOC_HOF_NOBODY_WON") : L("LOC_CHRONICLE_HOF_IN_PROGRESS");
}

const VICTORY_BADGE_BLP = {
  VICTORY_CLASS_SCIENCE: "blp:endScreen_icon_scientific.png",
  VICTORY_CLASS_MILITARY: "blp:endScreen_icon_military.png",
  VICTORY_CLASS_CULTURE: "blp:endScreen_icon_cultural.png",
  VICTORY_CLASS_ECONOMIC: "blp:endScreen_icon_economic.png"
}, VICTORY_ICON_FALLBACK = {
  VICTORY_CLASS_SCIENCE: "fs://game/leg_pro_sci_victory_icon.png",
  VICTORY_CLASS_MILITARY: "fs://game/leg_pro_mil_victory_icon.png",
  VICTORY_CLASS_CULTURE: "fs://game/leg_pro_cul_victory_icon.png",
  VICTORY_CLASS_ECONOMIC: "fs://game/leg_pro_eco_victory_icon.png"
};

function victoryIconResolved(cls) {
  if (!cls) return {
    css: "",
    source: ""
  };
  const badge = uiIconCss(cls, "BADGE");
  if (badge) return {
    css: badge,
    source: "BADGE"
  };
  if (VICTORY_BADGE_BLP[cls]) return {
    css: "url('" + VICTORY_BADGE_BLP[cls] + "')",
    source: "blp-badge"
  };
  if (VICTORY_ICON_FALLBACK[cls]) return {
    css: "url('" + VICTORY_ICON_FALLBACK[cls] + "')",
    source: "victory-icon"
  };
  const laurel = uiIconCss(cls);
  return laurel ? {
    css: laurel,
    source: "laurel"
  } : {
    css: "",
    source: ""
  };
}

function makeIcon(css, size, extraStyle, bgSize) {
  const d = el("div", "width:" + size + "px;height:" + size + "px;flex-shrink:0;background-position:center;background-repeat:no-repeat;background-size:" + (bgSize || "contain") + ";" + (extraStyle || ""));
  return css && (d.style.backgroundImage = css), d;
}

function makeLeaderPortrait(leaderType, size) {
  const wrap = el("div", "width:" + (size = size || 112) + "px;height:" + size + "px;flex-shrink:0;border-radius:" + Math.round(size / 2) + "px;overflow:hidden;background:#2A241C;border:2px solid #6B5842;box-sizing:border-box;background-position:center;background-repeat:no-repeat;background-size:cover"), css = leaderIconCss(leaderType);
  if (css) wrap.style.backgroundImage = css; else {
    wrap.style.display = "flex", wrap.style.alignItems = "center", wrap.style.justifyContent = "center";
    const name = leaderType ? leaderName(leaderType) : "?";
    wrap.appendChild(el("div", "color:#B7A987;font-size:" + Math.max(12, Math.round(.38 * size)) + "px;font-weight:600", (name || "?").charAt(0).toUpperCase()));
  }
  return wrap;
}

function makeCivSymbol(civType, size) {
  const wrap = el("div", "width:" + (size = size || 104) + "px;height:" + size + "px;flex-shrink:0;background:#2A241C;border:1px solid #6B5842;box-sizing:border-box;display:flex;align-items:center;justify-content:center"), css = function(civType) {
    if (!civType) return "";
    const viaUi = uiIconCss(civType) || uiIconCss(civType, "DEFAULT");
    if (viaUi) return viaUi;
    const name = String(civType).replace(/^CIVILIZATION_/, "").toLowerCase();
    return name && "unknown" !== name ? "url('blp:civ_sym_" + name + "')" : "";
  }(civType);
  if (css) wrap.appendChild(makeIcon(css, Math.round(.72 * size), "")); else {
    const name = civType ? civName(civType) : "?";
    wrap.appendChild(el("div", "color:#B7A987;font-size:" + Math.max(11, Math.round(.36 * size)) + "px;font-weight:600", (name || "?").charAt(0).toUpperCase()));
  }
  return wrap;
}

function makeVictoryBadge(cls, size) {
  size = size || 112;
  const resolved = victoryIconResolved(cls);
  if (!resolved.css) return null;
  const zoom = "laurel" === resolved.source ? "165%" : "contain";
  return makeIcon(resolved.css, size, "", zoom);
}

function makeWinBar(won, decided, widthPx) {
  const track = el("div", "height:10px;width:" + (widthPx = widthPx || 162) + "px;background:#2A241C;border:1px solid #4A3F32;box-sizing:border-box;overflow:hidden;flex-shrink:0");
  if (decided > 0 && won > 0) {
    const pct = Math.max(2, Math.round(100 * won / decided));
    track.appendChild(el("div", "height:100%;width:" + pct + "%;background:#6BCB77"));
  }
  return track;
}

function makeCard(opts) {
  const card = el("div", "display:flex;align-items:center;background:#1E1A14;border:1px solid #4A3F32;padding:" + ((opts = opts || {}).pad || "19px 23px") + ";box-sizing:border-box" + (opts.clickable ? ";cursor:pointer" : ""));
  return opts.clickable && opts.onClick && (card.addEventListener("click", opts.onClick), 
  card.addEventListener("mouseenter", () => {
    card.style.borderColor = card.ozqBorder || "#8A6F4A", card.style.background = "#241F17";
  }), card.addEventListener("mouseleave", () => {
    card.style.borderColor = card.ozqBorder || "#4A3F32", card.style.background = "#1E1A14";
  })), card;
}

function sectionTitle(text) {
  return el("div", "color:#F0E6D2;font-size:1.53rem;margin-bottom:16px;letter-spacing:0.04em;text-transform:uppercase", text);
}

let historyCards = null;

function stopHistoryCards() {
  historyCards && (historyCards.stop(), historyCards = null);
}

function destroyHofDom() {
  stopHistoryCards(), closeConfirm(), document.getElementById(OVERLAY_ID)?.remove(), 
  forgetOverlay(OVERLAY_ID), removeFrontInputHandler(hofInputHandler), activeHofNav = null, 
  IS_GAME && summaryCache.clear();
}

function closeHof() {
  destroyHofDom();
}

let activeHofNav = null;

const hofInputHandler = {
  handleInput(e) {
    const d = e && e.detail || {};
    if (!isTopOverlay(OVERLAY_ID)) return !0;
    if (!d.name) return !0;
    if (activeConfirm) return CANCEL_ACTIONS.indexOf(d.name) >= 0 ? (isPressFinished(e) && closeConfirm(), 
    !1) : !(isWatchedEngineAction(d.name) || isEatableWorldAction(d.name));
    if (isWatchedEngineAction(d.name)) {
      const codes = engineCodesForAction(d.name);
      if (isKeydownPress(e, codes)) return !1;
      if (isPressFinished(e)) {
        const hk = readHotkeys();
        let slot = null;
        for (let i = 0; i < codes.length && (slot = hotkeySlotForCode(hk, codes[i]), !slot); i++) ;
        "openHof" === slot ? closeHof() : "openOptions" === slot && activeHofNav ? activeHofNav.openOptions() : "catPrev" === slot && activeHofNav ? activeHofNav.stepTab(-1) : "catNext" === slot && activeHofNav && activeHofNav.stepTab(1);
      }
      return !1;
    }
    return !isEatableWorldAction(d.name) && (CANCEL_ACTIONS.indexOf(d.name) < 0 || (isPressFinished(e) && closeHof(), 
    !1));
  },
  handleNavigation: () => !0
};

function onHofKeydown(e) {
  if (!isTopOverlay(OVERLAY_ID) || !activeHofNav) return;
  if (activeConfirm) return;
  if (e.repeat) return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const code = resolveHotkeyCode(e);
  if (!code) return;
  if (isEngineBoundHotkeyCode(code)) return;
  const hk = readHotkeys();
  let handled = !1;
  if (code === hk.catPrev) handled = !!activeHofNav.stepTab(-1); else if (code === hk.catNext) handled = !!activeHofNav.stepTab(1); else if (code === hk.openHof) closeHof(), 
  handled = !0; else if (code === hk.openOptions) handled = !!activeHofNav.openOptions(); else if (0 === code.indexOf("Digit") || 0 === code.indexOf("NumPad") || 0 === code.indexOf("Numpad")) {
    const n = Number(code.replace("Digit", "").replace("NumPad", "").replace("Numpad", ""));
    n >= 1 && n <= 6 && (handled = !!activeHofNav.jumpTab(n - 1));
  }
  handled && (noteKeydownPress(code), stopKeydownPeers(e));
}

const shellPendingDeletes = new Set;

function pendingDeleteIds() {
  if (!IS_GAME) return Array.from(shellPendingDeletes);
  try {
    const api = globalThis.ozqChronicleLog;
    return api && "function" == typeof api.pendingDeleteIds ? api.pendingDeleteIds() : [];
  } catch (e) {
    return [];
  }
}

function flushShellDeletes(mutate) {
  try {
    const r = loadShared(), c = recordsCopy(r.container);
    c.games = Object.assign({}, r.container.games), c.bkIgn && (c.bkIgn = Object.assign({}, c.bkIgn));
    const deleted = Array.from(shellPendingDeletes);
    for (const id of deleted) delete c.games[id];
    noteGamesDeleted(c, deleted), mutate && mutate(c);
    const pend = pendingSettings();
    return pend && (c.settings = Object.assign({}, pend)), !1 === saveShared(r.shared, c) ? (shellSaveRefused = !0, 
    !1) : (deleted.length && deleted.length, shellPendingDeletes.clear(), pend && settingsSaved(), 
    shellSaveRefused = !1, deleted.length && setTimeout(() => whenFileDir(() => shellBackupSync("delete")), 0), 
    !0);
  } catch (e) {
    return shellSaveRefused = !0, err(`store not saved (${shellPendingDeletes.size} delete(s) pending): ${e}`), 
    !1;
  }
}

function restoreGamesDirect(games) {
  let n = 0;
  return flushShellDeletes(c => {
    n = addRestoredGames(c, games).length;
  }) ? n : 0;
}

function ignoreBackupGamesDirect(ids) {
  return flushShellDeletes(c => noteBackupIgnored(c, ids));
}

function noteExportNextDirect(n) {
  return flushShellDeletes(c => {
    c.exN = n;
  });
}

let shellBackupRun = null;

function recordsCopy(c) {
  const out = Object.assign({}, c);
  for (const k of [ "del", "readd" ]) c[k] && (out[k] = Object.assign({}, c[k]));
  return out;
}

function shellBackupSync(why, then) {
  if (IS_GAME) return;
  const next = () => {
    if (then) try {
      then();
    } catch (e) {
      err(`after backup ${why}: ${e && e.message}`);
    }
  };
  if (shellBackupRun) return shellBackupRun.again = why, void next();
  const run = shellBackupRun = {};
  runAcross(function*() {
    const es = backupEntries(loadShared().container, !1), have = backupIndexNow();
    yield* backupTextSteps(es, have);
    const c = loadShared().container, still = es.filter(e => void 0 !== c.games[e.gid] && String(c.games[e.gid] && c.games[e.gid].updated) === e.u);
    return syncBackup(still, backupDropIds(recordsCopy(c)), why);
  }(), res => {
    shellBackupRun = null;
    try {
      if (res && res.ok) {
        const r = loadShared(), c = recordsCopy(r.container);
        backupDropIds(c), backupConfirmed(c, res.gone) && (saveShared(r.shared, c), Object.keys(c.del || {}).length);
      }
    } catch (e) {
      err(`backup ${why} threw: ${e && e.message}`);
    }
    next(), run.again && shellBackupSync(run.again);
  }, `backup ${why}`);
}

function offerRestoreAtLaunch(tries) {
  if (tries = tries || 0, !document.querySelector(".main-menu-button-container") || storageDialogUp()) return void (tries < 120 && setTimeout(() => offerRestoreAtLaunch(tries + 1), 1e3));
  let fresh = 0;
  try {
    fresh = restoreOfferCount(loadShared().container, pendingDeleteIds());
  } catch (e) {
    err(`restore offer threw: ${e && e.message}`);
  }
  fresh > 0 && showRestoreDialog(fresh, "restore offer (main menu)", () => flushShellDeletes(c => {
    c.bkLater = Date.now();
  }));
}

function whenDatabase(fn, tries) {
  tries = tries || 0, "undefined" != typeof Database && Database && "function" == typeof Database.query ? fn() : tries < 20 ? setTimeout(() => whenDatabase(fn, tries + 1), 500) : (err("backup: Database.query not available; no backup this session"), 
  fn());
}

function deleteGamesDirect(ids) {
  const c = loadContainer(), valid = c ? ids.filter(id => c.games[id]) : [];
  if (!valid.length) return !1;
  for (const id of valid) shellPendingDeletes.add(id);
  return flushShellDeletes();
}

function resetGamesDirect() {
  const c = loadContainer(), ids = c ? Object.keys(c.games) : [];
  if (!ids.length) return 0;
  for (const id of ids) shellPendingDeletes.add(id);
  return flushShellDeletes(), ids.length;
}

function storedRowBytes() {
  try {
    return loadShared().rowBytes || 0;
  } catch (e) {
    return 0;
  }
}

function storageEstimate() {
  const pending = pendingDeleteIds();
  let logged = 0, refused = !IS_GAME && shellSaveRefused;
  if (IS_GAME) try {
    const api = globalThis.ozqChronicleLog;
    logged = api && api.lastSaveBytes ? api.lastSaveBytes() : 0, refused = !!(api && api.savesRefused && api.savesRefused());
  } catch (e) {}
  pendingSettings() && (refused = !0);
  let bytes = logged > 0 ? logged : storedRowBytes();
  if (logged <= 0 && pending.length) try {
    const c = loadShared().container;
    for (const id of pending) c.games[id] && (bytes -= JSON.stringify(id).length + 2 + gameStoredBytes(c.games[id], id));
  } catch (e) {}
  const st = keeperStatus(), limitBytes = st && st.limitBytes > 0 ? st.limitBytes : 0;
  return st && st.rowBytes > 0 && (bytes += Math.max(0, st.rowBytes - storedRowBytes())), 
  {
    bytes: Math.max(0, bytes),
    limitBytes: limitBytes,
    pending: pending.length,
    refused: refused
  };
}

function gameStoredBytes(store, id) {
  return storedGameBytes(store, id);
}

function gameStoreOps() {
  if (!IS_GAME) return {
    liveId: null,
    deleteGames: deleteGamesDirect,
    resetGames: resetGamesDirect,
    restoreGames: restoreGamesDirect,
    ignoreBackupGames: ignoreBackupGamesDirect,
    noteExportNext: noteExportNextDirect
  };
  let api = null;
  try {
    api = globalThis.ozqChronicleLog || null;
  } catch (e) {}
  return api && "function" == typeof api.deleteGames && "function" == typeof api.resetGames ? {
    liveId: api.liveGameId(),
    deleteGames: api.deleteGames,
    resetGames: api.resetGames,
    restoreGames: api.restoreGames,
    ignoreBackupGames: api.ignoreBackupGames,
    noteExportNext: api.noteExportNext
  } : null;
}

let activeConfirm = null;

function closeConfirm() {
  activeConfirm && (activeConfirm.remove(), activeConfirm = null);
}

function openConfirm(parent, title, lines, okLabel, onOk, scrollItems, more) {
  closeConfirm();
  const layer = el("div", "position:fixed;left:0;top:0;width:100%;height:100%;z-index:1000000;background:rgba(6,7,10,0.6);display:flex;align-items:center;justify-content:center;pointer-events:auto");
  layer.addEventListener("click", ev => {
    ev.target === layer && closeConfirm();
  });
  const box = el("div", "background:#16130E;border:2px solid #6B5842;padding:32px 40px;max-height:80%;max-width:" + (more && more.wide ? "80rem" : "52rem") + ";display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box");
  box.appendChild(el("div", "color:#F0E6D2;font-size:1.65rem;margin-bottom:16px;flex-shrink:0", title));
  for (const line of lines) line && box.appendChild("string" == typeof line ? el("div", "color:#C9BFA6;font-size:1.38rem;margin-bottom:8px;flex-shrink:0", line) : line);
  if (scrollItems && scrollItems.length) {
    const scroller = el("div", "flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;display:flex;flex-direction:column;margin-top:8px;box-sizing:border-box");
    for (const item of scrollItems) item.style.flexShrink = "0", scroller.appendChild(item);
    box.appendChild(scroller);
  }
  const row = el("div", "display:flex;justify-content:flex-end;margin-top:24px;flex-shrink:0");
  if (okLabel) {
    const ok = hofButton(okLabel, () => {
      closeConfirm(), onOk();
    }, more && more.okColor || "#E8574A");
    ok.style.marginRight = "12px", row.appendChild(ok);
  }
  for (const m of more && more.buttons || []) {
    const b = hofButton(m.label, () => {
      m.keep || closeConfirm(), m.onClick(b);
    }, m.color || "#FFFFFF");
    b.style.marginRight = "12px", row.appendChild(b);
  }
  row.appendChild(hofButton(L(okLabel ? "LOC_CHRONICLE_HOF_CANCEL" : "LOC_GENERIC_CLOSE"), closeConfirm, "#FFFFFF")), 
  box.appendChild(row), layer.appendChild(box), parent.appendChild(layer), activeConfirm = layer;
}

function pathLine(p) {
  const row = el("div", "display:flex;flex-wrap:wrap;color:#F0E6D2;font-size:1.38rem;margin-bottom:8px;flex-shrink:0");
  for (const seg of String(p).match(/[^\/\\]*[\/\\]|[^\/\\]+$/g) || []) row.appendChild(el("div", "white-space:nowrap", seg));
  return row;
}

function confirmGameCard(g) {
  const card = el("div", "background:#1E1A14;border:1px solid #6B5842;padding:12px 18px;margin-bottom:16px;display:flex;flex-direction:column;box-sizing:border-box");
  card.appendChild(el("div", "color:#F0E6D2;font-size:1.43rem", gameTitle(g)));
  const when = fmtDate(g.updated);
  return when && card.appendChild(el("div", "color:#8A7F63;font-size:1.3rem;margin-top:4px", when)), 
  card;
}

function renderEntityGrid(body, rows, opts) {
  if (!rows.length) return void body.appendChild(el("div", "color:#C9BFA6;text-align:center;padding:3rem;font-size:1.78rem", opts.emptyMsg));
  const grid = el("div", "display:flex;flex-wrap:wrap;align-content:flex-start");
  for (const r of rows) {
    const card = makeCard({
      pad: "23px 26px"
    });
    card.style.margin = "0 19px 19px 0", card.style.flex = "1 1 26rem", card.style.minWidth = "24rem", 
    card.style.maxWidth = "39rem", "leader" === opts.kind ? card.appendChild(makeLeaderPortrait(r.leader, 112)) : card.appendChild(makeCivSymbol(r.civ, 104));
    const mid = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin:0 0 0 23px");
    if (mid.appendChild(el("div", "color:#F0E6D2;font-size:1.75rem;margin-bottom:6px", "leader" === opts.kind ? leaderName(r.leader) : civName(r.civ))), 
    mid.appendChild(el("div", "color:#B7A987;font-size:1.38rem;margin-bottom:13px", progressLine(r))), 
    mid.appendChild(makeWinBar(r.won, r.decided, 227)), r.decided > 0) {
      const pct = Math.round(100 * r.won / r.decided);
      mid.appendChild(el("div", "color:#8A7F63;font-size:1.22rem;margin-top:6px", L("LOC_CHRONICLE_HOF_PCT_FINISHED", pct)));
    }
    card.appendChild(mid), grid.appendChild(card);
  }
  body.appendChild(grid);
}

function renderLeaders(body, games) {
  renderEntityGrid(body, function(games) {
    const map = new Map;
    for (const g of games) {
      if (!g.leader) continue;
      const key = g.leader;
      let r = map.get(key);
      r || (r = {
        leader: g.leader,
        played: 0,
        decided: 0,
        won: 0,
        bestScore: null,
        last: g
      }, map.set(key, r)), r.played++, isDecided(g) && (r.decided++, "victory" === g.outcome && r.won++), 
      null != g.score && (null == r.bestScore || g.score > r.bestScore) && (r.bestScore = g.score), 
      (g.updated || 0) >= (r.last.updated || 0) && (r.last = g);
    }
    return [ ...map.values() ].sort((a, b) => b.played - a.played || b.won - a.won);
  }(games), {
    kind: "leader",
    emptyMsg: L("LOC_CHRONICLE_HOF_NO_LEADERS")
  });
}

function renderCivs(body, games) {
  renderEntityGrid(body, function(games) {
    const map = new Map;
    for (const g of games) {
      const seen = new Set;
      for (const c of g.civs) {
        if (!c.civ || seen.has(c.civ)) continue;
        seen.add(c.civ);
        let r = map.get(c.civ);
        r || (r = {
          civ: c.civ,
          played: 0,
          decided: 0,
          won: 0
        }, map.set(c.civ, r)), r.played++, isDecided(g) && (r.decided++, "victory" === g.outcome && r.won++);
      }
    }
    return [ ...map.values() ].sort((a, b) => b.played - a.played || b.won - a.won);
  }(games), {
    kind: "civ",
    emptyMsg: L("LOC_CHRONICLE_HOF_NO_CIVS")
  });
}

function pickName(pair) {
  const api = chronicleI18n();
  return api && "function" == typeof api.pickPair ? api.pickPair(pair) : pair && pair.en || "";
}

function triumphStatus(games) {
  const data = globalThis.ozqChronicleTriumphs;
  if (!data) return null;
  const byType = {};
  for (const g of games) {
    const tri = g.store && g.store.tri;
    if (tri) for (const type in tri) (byType[type] || (byType[type] = [])).push({
      g: g,
      rec: tri[type] || {}
    });
  }
  const native = function() {
    const done = new Set;
    let online = !1;
    try {
      online = "undefined" != typeof Network && "function" == typeof Network.isLoggedIn && !!Network.isLoggedIn();
      const rows = Online.Metaprogression.getChallengeData();
      for (const r of Array.from(rows || [])) r && r.completed && "string" == typeof r.name && done.add(r.name.replace(/^LOC_METAPROGRESSION_/, "").replace(/_NAME$/, ""));
    } catch (e) {
      err(`triumphs: native read failed: ${e}`);
    }
    return {
      online: online,
      done: done
    };
  }(), rows = data.triumphs.map(t => {
    const seen = new Set, campaigns = [];
    for (const type of t.types) for (const c of byType[type] || []) seen.has(c.g.id) || (seen.add(c.g.id), 
    campaigns.push(c));
    return {
      t: t,
      campaigns: campaigns,
      native: native.done.has(t.ch)
    };
  });
  return {
    data: data,
    rows: rows,
    online: native.online
  };
}

function triumphCampaignLine(c) {
  const bits = [ leaderName(c.g.leader) ];
  null != c.rec.t && bits.push(L("LOC_CHRONICLE_HOF_TRI_TURN", c.rec.t));
  const api = chronicleI18n(), when = api && "function" == typeof api.formatShortDate ? api.formatShortDate(c.g.updated) : fmtDate(c.g.updated);
  return when && bits.push(when), bits.join(" · ");
}

function triumphReqNode(req) {
  const text = pickName(req), n = el("div", "color:#B7A987;font-size:1.13rem;margin-top:4px;white-space:normal");
  try {
    if ("undefined" != typeof Locale && "function" == typeof Locale.stylize) return n.innerHTML = Locale.stylize(text), 
    n;
  } catch (e) {
    err(`triumphs: stylize failed: ${e}`);
  }
  return n.textContent = text.replace(/\[\/?B\]|\[icon:[^\]]*\]/g, "").replace(/\s{2,}/g, " "), 
  n;
}

function hofButton(label, onClick, labelColor) {
  const b = makeNativeButton(label, onClick, {});
  if (highlightButton(b, !1), labelColor) {
    const lab = b.querySelector(".ozq-btn-label");
    lab && (lab.style.color = labelColor), b.style.opacity = "1";
  }
  return b;
}

function manageSlot(child) {
  const slot = el("div", "display:flex;align-items:center;justify-content:center;flex-shrink:0;width:14rem;margin-left:16px;box-sizing:border-box");
  return child.style.width = "100%", child.style.boxSizing = "border-box", slot.appendChild(child), 
  slot;
}

function manageLine(card, slotChild, slots) {
  const line = el("div", "display:flex;align-items:center;flex-shrink:0;width:100%;margin-bottom:13px;box-sizing:border-box");
  card ? (card.style.flex = "1 1 auto", card.style.minWidth = "0", card.style.width = "auto", 
  card.style.marginBottom = "0", line.appendChild(card)) : line.appendChild(el("div", "flex:1 1 auto"));
  const slot = manageSlot(slotChild);
  return slots.push(slot), line.appendChild(slot), line;
}

function sizeSlotsToClose(slots, closeEl, tries) {
  if (!slots.length || !closeEl) return;
  let w = closeEl.offsetWidth || 0;
  if (w < 1) try {
    w = closeEl.getBoundingClientRect().width || 0;
  } catch (e) {}
  if (w > 1) for (const s of slots) s.style.width = w + "px"; else (tries || 0) < 10 && requestAnimationFrame(() => sizeSlotsToClose(slots, closeEl, (tries || 0) + 1));
}

function historyCard(g, onClick) {
  const row = makeCard({
    pad: "19px 23px",
    clickable: !!onClick,
    onClick: onClick
  });
  row.style.marginBottom = "13px", row.style.width = "100%", row.appendChild(makeLeaderPortrait(g.leader, 112));
  const mid = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin:0 23px"), titleLine = el("div", "display:flex;align-items:center;min-width:0;margin-bottom:5px");
  if (titleLine.appendChild(el("div", "color:#F0E6D2;font-size:1.65rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", g.leader ? leaderName(g.leader) : L("LOC_CHRONICLE_HOF_UNKNOWN_LEADER"))), 
  g.primaryCiv) {
    const civSym = makeCivSymbol(g.primaryCiv, 66);
    civSym.style.marginLeft = "16px", civSym.style.border = "none", civSym.style.background = "transparent", 
    titleLine.appendChild(civSym), titleLine.appendChild(el("div", "color:#B7A987;font-size:1.46rem;margin-left:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", civName(g.primaryCiv)));
  }
  mid.appendChild(titleLine);
  const settings = [ g.diff ? typeNameOrUnknown(g.diff) : "", g.mapSize ? typeNameOrUnknown(g.mapSize) : "", g.startAge ? ageName(g.startAge) : "" ].filter(Boolean).join(" · "), subBits = [];
  settings && subBits.push(settings);
  const when = fmtDate(g.updated);
  when && subBits.push(when);
  const forked = forkLabel(g);
  forked && subBits.push(forked), isHofEligible(g) || (null == g.storedBytes && (g.storedBytes = gameStoredBytes(g.stored, g.id)), 
  subBits.push(fmtStoredSize(g.storedBytes))), subBits.length && mid.appendChild(el("div", "color:#8A7F63;font-size:1.3rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", subBits.join("  ·  "))), 
  row.appendChild(mid);
  const right = el("div", "display:flex;flex-direction:column;align-items:flex-end;flex-shrink:0;min-width:11rem"), outcomeRow = el("div", "display:flex;align-items:center;margin-bottom:5px");
  if ("victory" === g.outcome && g.result && g.result.victoryClass) {
    const vb = makeVictoryBadge(g.result.victoryClass, 90);
    vb && (vb.style.marginRight = "13px", outcomeRow.appendChild(vb));
  } else if ("defeat" === g.outcome) {
    const def = makeIcon("url('blp:ntf_player_defeated')", Math.round(90 * .7));
    def.style.marginRight = "13px", outcomeRow.appendChild(def);
  }
  outcomeRow.appendChild(el("div", "color:" + function(g) {
    return "victory" === g.outcome ? "#6BCB77" : "defeat" === g.outcome ? "#D96B6B" : "#B7A987";
  }(g) + ";font-size:1.49rem;font-weight:600;white-space:nowrap", outcomeText(g))), 
  right.appendChild(outcomeRow);
  const statsLine = el("div", "display:flex;align-items:center");
  null != g.score && statsLine.appendChild(el("div", "color:#FFD98A;font-size:1.43rem;margin-right:19px;white-space:nowrap", L("LOC_CHRONICLE_HOF_PTS", Math.round(g.score))));
  const tl = turnsLabel(g);
  return tl && statsLine.appendChild(el("div", "color:#B7A987;font-size:1.38rem;white-space:nowrap", tl)), 
  statsLine.children.length && right.appendChild(statsLine), row.appendChild(right), 
  row;
}

function renderHistory(body, games, openDetail, manage, restore, keep) {
  stopHistoryCards();
  Date.now();
  const showManage = !!(manage && manage.erasable > 0), managing = showManage && manage.on, slots = [], topRows = [];
  if (showManage && topRows.push(manageLine(managing ? function(est) {
    const text = storedLine(est.bytes, est.limitBytes);
    return el("div", "font-size:1.38rem;padding:0 23px;" + (storageProblem(est) ? "color:" + PROBLEM_RED + ";font-weight:700" : "color:#C9BFA6"), text);
  }(manage.estimate) : null, hofButton(L(manage.on ? "LOC_CHRONICLE_HOF_DONE" : "LOC_CHRONICLE_HOF_MANAGE"), manage.toggle), slots)), 
  restore && !managing) {
    const btn = hofButton(L("LOC_CHRONICLE_HOF_RESTORE"), restore.open);
    if (topRows.length) {
      const slot = manageSlot(btn);
      slots.push(slot), topRows[0].insertBefore(slot, topRows[0].lastChild);
    } else topRows.push(manageLine(null, btn, slots));
  }
  const selSlots = [], paintSelection = () => {
    for (const s of selSlots) s.style.display = manage.selectedCount() > 0 ? "flex" : "none";
  };
  if (managing) {
    const top = topRows[0], resetSlot = manageSlot(hofButton(L("LOC_CHRONICLE_HOF_RESET"), manage.requestReset));
    slots.push(resetSlot), top.insertBefore(resetSlot, top.lastChild);
    const acts = manage.canExport ? [ [ "LOC_CHRONICLE_HOF_EXPORT", manage.requestExport ] ] : [];
    acts.push([ "LOC_CHRONICLE_HOF_DELETE", manage.requestDelete ]);
    for (const [key, fn] of acts) {
      const slot = manageSlot(hofButton(L(key), fn));
      slots.push(slot), selSlots.push(slot), top.insertBefore(slot, resetSlot);
    }
    paintSelection();
  }
  if (restore && restore.fresh > 0 && !managing && topRows.push(noticeBox(L("LOC_CHRONICLE_RESTORE_TITLE"), 1 === restore.fresh ? L("LOC_CHRONICLE_RESTORE_BODY_ONE") : L("LOC_CHRONICLE_RESTORE_BODY_N", restore.fresh), !1)), 
  showManage) {
    const est = manage.estimate;
    if (storageProblem(est)) topRows.push(function(est) {
      const over = est.limitBytes > 0 && est.bytes > est.limitBytes, line = over ? keeperLimitLine(est.limitBytes, est.bytes) + "[N]" + deleteNeedText(est.pending > 0 ? "LOC_CHRONICLE_HOF_PENDING_NEED" : "LOC_CHRONICLE_HOF_DELETE_NEED", 3, est.bytes, est.limitBytes) : L("LOC_CHRONICLE_HOF_DELETE_TO_SAVE");
      return noticeBox(L("LOC_CHRONICLE_SAVE_REFUSED_TITLE"), line, !0);
    }(est)); else {
      const level = storageLevel(est.bytes, est.limitBytes);
      level > 0 && topRows.push(function(level, bytes, keeperLimitBytes) {
        return noticeBox(L(level >= 2 ? "LOC_CHRONICLE_STORAGE_HARD_TITLE" : "LOC_CHRONICLE_STORAGE_SOFT_TITLE"), storageWarningLine(level, bytes, keeperLimitBytes), level >= 2);
      }(level, est.bytes, est.limitBytes));
    }
  }
  if (!games.length) {
    for (const r of topRows) body.appendChild(r);
    return body.appendChild(el("div", "color:#C9BFA6;text-align:center;padding:3rem;font-size:1.78rem", L("LOC_CHRONICLE_HOF_NO_GAMES"))), 
    sizeSlotsToClose(slots, manage && manage.closeEl), null;
  }
  const list = el("div", "display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:auto;width:100%;box-sizing:border-box");
  for (const r of topRows) body.appendChild(r);
  const addCard = (g, cardSlots) => {
    const row = historyCard(g, () => openDetail(g));
    if (managing) {
      const cell = el("div", "display:flex;flex-direction:column;align-items:stretch");
      if (manage.isLive(g)) cell.appendChild(el("div", "color:#8A7F63;font-size:1.3rem;text-align:center", L("LOC_CHRONICLE_HOF_CURRENT_GAME"))); else {
        const sel = hofButton(L("LOC_CHRONICLE_HOF_SELECT"), () => {
          paintSelect(manage.toggleSelect(g)), paintSelection();
        }), paintSelect = on => {
          const lab = sel.querySelector(".ozq-btn-label");
          lab && (lab.textContent = L(on ? "LOC_CHRONICLE_HOF_SELECTED" : "LOC_CHRONICLE_HOF_SELECT")), 
          highlightButton(sel, on), row.ozqBorder = on ? SELECTED_RED : null, row.style.borderColor = on ? SELECTED_RED : "#4A3F32";
        };
        paintSelect(manage.isSelected(g)), cell.appendChild(sel);
      }
      null == g.storedBytes && (g.storedBytes = gameStoredBytes(g.stored, g.id)), cell.appendChild(el("div", "color:#8A7F63;font-size:1.13rem;text-align:center;margin-top:5px", fmtStoredSize(g.storedBytes)));
      const line = manageLine(row, cell, cardSlots);
      return list.appendChild(line), line;
    }
    return list.appendChild(row), row;
  }, keepAt = keep ? games.findIndex(g => g.id === keep.id) : -1, first = Math.min(games.length, Math.max(12, keepAt + 12));
  let keepLine = null;
  for (let i = 0; i < first; i++) {
    const line = addCard(games[i], slots);
    line.ozqGid = games[i].id, i === keepAt && (keepLine = line);
  }
  if (keepLine && (list.style.visibility = "hidden"), body.appendChild(list), sizeSlotsToClose(slots, manage && manage.closeEl), 
  keepLine && requestAnimationFrame(() => restoreHistoryScroll(list, keepLine, keep, 1)), 
  games.length, Date.now(), first === games.length) return list;
  const job = historyCards = runAcross(function*() {
    for (let i = first; i < games.length; i++) {
      const more = [];
      addCard(games[i], more).ozqGid = games[i].id;
      const w = more.length && slots.length ? slots[0].style.width : "";
      if (w) for (const s of more) s.style.width = w; else more.length && sizeSlotsToClose(more, manage && manage.closeEl);
      yield;
    }
  }(), () => {
    historyCards === job && (historyCards = null);
  }, `history: ${games.length - first} more card(s)`);
  return list;
}

function historyAnchor(list) {
  if (!(list && list.parentNode && list.scrollTop > 0)) return null;
  const first = list.firstElementChild;
  for (let c = first; c; c = c.nextElementSibling) {
    const top = c.offsetTop - first.offsetTop;
    if (top + c.offsetHeight > list.scrollTop) return null == c.ozqGid ? null : {
      id: c.ozqGid,
      y: list.offsetTop + top - list.scrollTop
    };
  }
  return null;
}

function restoreHistoryScroll(list, line, keep, tries) {
  if (list.parentNode) return list.offsetHeight > 0 && line.offsetHeight > 0 ? (list.scrollTop = Math.max(0, list.offsetTop + (line.offsetTop - list.firstElementChild.offsetTop) - keep.y), 
  list.style.visibility = "", void keep.id) : void (tries < 30 ? requestAnimationFrame(() => restoreHistoryScroll(list, line, keep, tries + 1)) : (list.style.visibility = "", 
  err(`history: scroll not kept, list unmeasured after ${tries} frames`)));
}

function restoreFit(rs) {
  let add = 0;
  for (const g of rs.cards) rs.selected.has(g.id) && (add += JSON.stringify(g.id).length + 2 + g.storedBytes);
  const est = rs.estimate, limit = est.limitBytes, total = est.bytes + add, p = storagePrecise(total, limit);
  return {
    add: add,
    total: total,
    limit: limit,
    text: add ? limit > 0 ? L("LOC_CHRONICLE_HOF_RESTORE_SIZE_KEEPER", fmtStoredSize(add, p), fmtStoredSize(total, p), fmtStoredSize(limit, p)) : L("LOC_CHRONICLE_HOF_RESTORE_SIZE", fmtStoredSize(add, p), fmtStoredSize(total, p)) : storedLine(est.bytes, limit),
    over: limit > 0 && total > limit,
    warn: !(limit > 0) && total > OWN_LIMIT_BYTES
  };
}

const SELECTED_RED = "#C8453A", SELECTED_GOLD = "#FFD98A";

function storageProblem(est) {
  return est.limitBytes > 0 && est.bytes > est.limitBytes || est.refused || est.pending > 0;
}

const PROBLEM_RED = "#FF8A7A";

function optionsStorageBox() {
  return storageProblem(storageEstimate()) ? noticeBox(L("LOC_CHRONICLE_SAVE_REFUSED_TITLE"), L("LOC_CHRONICLE_OPT_SETTINGS_LOST"), !0) : null;
}

function noticeBox(headline, line, red) {
  const text = red ? "#FFD2C8" : "#E8DFC6", box = el("div", "display:flex;flex-direction:column;" + (red ? "background:rgba(110,24,20,0.55);border:2px solid #C8453A;" : "background:rgba(58,50,34,0.55);border:2px solid #8A7F63;") + "padding:13px 23px;margin-bottom:13px;flex-shrink:0;box-sizing:border-box;width:100%");
  return box.appendChild(el("div", "color:" + text + ";font-size:1.49rem;font-weight:700", headline)), 
  String(line).split("[N]").forEach((part, i) => {
    box.appendChild(el("div", "color:" + text + ";font-size:1.38rem;margin-top:" + (i ? 2 : 6) + "px", part));
  }), box;
}

function openHof(opts) {
  opts = opts || {};
  const {notice: notice, keep: keep} = opts;
  (notice || keep) && (delete (opts = Object.assign({}, opts)).notice, delete opts.keep);
  Date.now();
  destroyHofDom(), installFrontInputHandler(hofInputHandler);
  let allStored = null, games = null, sumMs = -1;
  function loadGames() {
    if (allStored) return;
    const tSum = Date.now();
    allStored = function() {
      const c = loadContainer();
      if (!c || !c.games) return [];
      const out = [], seen = new Set;
      let liveId = null;
      if (IS_GAME) try {
        const api = globalThis.ozqChronicleLog;
        liveId = api && "function" == typeof api.liveGameId ? api.liveGameId() : null;
      } catch (e) {}
      Date.now();
      for (const id in c.games) {
        const stored = c.games[id];
        if (!hasGameData(stored)) continue;
        seen.add(id);
        let hit = id === liveId ? null : summaryCache.get(id);
        if (!hit || hit.u !== stored.updated) {
          let s;
          try {
            s = summarizeGame(id, hofSummaryView(stored));
          } catch (e) {
            summaryCache.delete(id), err(`game ${id} did not summarise: ${e && e.message}`);
            continue;
          }
          hit = {
            u: stored.updated,
            s: s
          }, id !== liveId && summaryCache.set(id, hit);
        }
        out.push(Object.assign({}, hit.s, {
          stored: stored
        }));
      }
      for (const id of summaryCache.keys()) seen.has(id) || summaryCache.delete(id);
      return out.length, Date.now(), out.sort((a, b) => (b.updated || 0) - (a.updated || 0)), 
      out;
    }(), games = allStored.filter(isHofEligible), sumMs = Date.now() - tSum, caption.textContent = games.length ? 1 === games.length ? L("LOC_CHRONICLE_HOF_ONE_CAMPAIGN") : L("LOC_CHRONICLE_HOF_N_CAMPAIGNS", games.length) : L("LOC_CHRONICLE_HOF_CAMPAIGNS_CAPTION");
  }
  const root = document.createElement("div");
  root.id = OVERLAY_ID, noteOverlayOpened(OVERLAY_ID);
  const tKeys = Date.now();
  try {
    refreshEngineKeyMap("hof-open");
  } catch (e) {}
  Date.now();
  const backdrop = el("div", "position:fixed;left:0;top:0;width:100%;height:100%;z-index:999998;background:rgba(6,7,10,0.78);pointer-events:auto");
  backdrop.addEventListener("click", closeHof), root.appendChild(backdrop);
  const panel = el("div", PANEL_BOX);
  root.appendChild(panel);
  const header = el("div", HEADER_BOX), titleCol = el("div", TITLE_COL_ROW), titleEl = el("div", TITLE_TEXT, L("LOC_HOF_TITLE"), "font-title uppercase tracking-150");
  titleCol.appendChild(titleEl);
  const caption = el("div", "color:#B7A987;font-size:0.85rem;padding-bottom:0.3rem;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", "");
  titleCol.appendChild(caption), header.appendChild(titleCol);
  const headerActions = el("div", HEADER_ACTIONS);
  const optionsBtn = makeSettingsButton({});
  optionsBtn.style.marginRight = "9px", headerActions.appendChild(optionsBtn);
  const closeBtn = makeNativeButton(L("LOC_GENERIC_CLOSE"), closeHof, {});
  closeBtn.style.opacity = "0.72";
  const closeLabel = closeBtn.querySelector(".ozq-btn-label");
  closeLabel && (closeLabel.style.color = "#E8E2D0"), headerActions.appendChild(closeBtn), 
  header.appendChild(headerActions), panel.appendChild(header);
  const tabs = [ {
    id: "overview",
    label: L("LOC_HOF_OVERVIEW")
  }, {
    id: "reports",
    label: L("LOC_HOF_REPORTS")
  }, {
    id: "leaders",
    label: L("LOC_PROFILE_TAB_LEADERS")
  }, {
    id: "civs",
    label: L("LOC_PROFILE_TAB_CIVILIZATIONS")
  }, {
    id: "triumphs",
    label: L("LOC_CHRONICLE_HOF_TRIUMPHS")
  }, {
    id: "history",
    label: L("LOC_HOF_HISTORY")
  } ], tabBar = el("div", "display:flex;flex-wrap:wrap;margin-bottom:16px;flex-shrink:0");
  panel.appendChild(tabBar);
  const body = el("div", "flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;width:100%;box-sizing:border-box");
  panel.appendChild(body);
  const tabButtons = [];
  let curTab = opts.tab || "overview";
  function openDetail(g) {
    let api = null;
    try {
      api = "undefined" != typeof globalThis && globalThis.ozqChronicleGraphs || "undefined" != typeof window && window.ozqChronicleGraphs;
    } catch (e) {}
    if (!api || "function" != typeof api.openForStore) return;
    const bits = [ gameTitle(g), outcomeText(g) ];
    null != g.score && bits.push(L("LOC_CHRONICLE_HOF_SCORE_N", Math.round(g.score)));
    const tl = turnsLabel(g);
    tl && bits.push(tl), g.diff && bits.push(typeNameOrUnknown(g.diff)), g.mapSize && bits.push(typeNameOrUnknown(g.mapSize));
    const when = fmtDate(g.updated);
    when && bits.push(when);
    const forked = forkLabel(g);
    forked && bits.push(forked), api.openForStore(function(g) {
      return g.full || (g.full = decodeGame(g.stored)), g.full;
    }(g), {
      title: L("LOC_HOF_VIEWDETAILS"),
      caption: bits.join("  ·  ")
    });
  }
  let manageOn = !0 === opts.manage;
  const selected = new Set;
  let candidates, historyList = null, historyKeep = keep || null, restoreOn = !0 === opts.restore, restoreView = null;
  function backupList() {
    return void 0 === candidates && (candidates = function() {
      try {
        return restoreCandidates(loadShared().container, pendingDeleteIds());
      } catch (e) {
        return err(`restore listing threw: ${e && e.message}`), null;
      }
    }()), candidates ? candidates.list : null;
  }
  function historyManage() {
    const ops = gameStoreOps();
    if (!ops) return null;
    const erasable = function(liveId) {
      const c = loadContainer();
      return c ? Object.keys(c.games).filter(id => id !== liveId) : [];
    }(ops.liveId), reopen = (notice, keep) => openHof(Object.assign({}, opts, {
      tab: "history",
      manage: !0,
      notice: notice,
      keep: keep
    })), pickedGames = () => allStored.filter(g => selected.has(g.id));
    function deletePicked(ids, notice) {
      const keep = function(ids) {
        const keep = historyAnchor(historyList);
        if (!keep || !ids.includes(keep.id)) return keep;
        const gone = new Set(ids), at = allStored.findIndex(g => g.id === keep.id);
        let near = allStored.slice(at + 1).find(g => !gone.has(g.id));
        near || (near = allStored.slice(0, at).reverse().find(g => !gone.has(g.id)));
        return keep.id, near && near.id, near ? {
          id: near.id,
          y: keep.y
        } : null;
      }(ids);
      ops.deleteGames(ids) || err(`delete of ${ids.length} game(s) not saved yet (pending)`), 
      reopen(notice, keep);
    }
    function exportPicked(picked) {
      let start = 1;
      try {
        start = Number(loadShared().container.exN) || 1;
      } catch (e) {}
      const r = exportGames(picked.map(g => ({
        gid: g.id,
        g: g.stored
      })), start);
      return r.ok && ops.noteExportNext && !ops.noteExportNext(r.next) && err(`export: next number ${r.next} not saved`), 
      r;
    }
    function exportNotice(r) {
      return {
        title: 1 === r.games ? L("LOC_CHRONICLE_HOF_EXPORTED_ONE") : L("LOC_CHRONICLE_HOF_EXPORTED_N", r.games),
        lines: [ L("LOC_CHRONICLE_HOF_EXPORT_WHERE"), pathLine(r.path), r.install ? L("LOC_CHRONICLE_HOF_EXPORT_UNINSTALL") : "" ],
        more: {
          wide: !0,
          buttons: [ {
            label: L("LOC_CHRONICLE_HOF_COPY_PATH"),
            keep: !0,
            onClick(b) {
              let ok = !1;
              try {
                UI.setClipboardText(r.path), ok = !0;
              } catch (e) {
                err(`copy path failed: ${e && e.message}`);
              }
              const lab = b.querySelector(".ozq-btn-label");
              ok && lab && (lab.textContent = L("LOC_CHRONICLE_HOF_COPIED"));
            }
          } ]
        }
      };
    }
    function failNotice(deleting) {
      return {
        title: L("LOC_CHRONICLE_HOF_EXPORT_FAILED_TITLE"),
        lines: [ L("LOC_CHRONICLE_HOF_EXPORT_FAILED"), deleting ? L("LOC_CHRONICLE_HOF_EXPORT_NOTHING_DELETED") : "" ]
      };
    }
    const showNotice = n => openConfirm(root, n.title, n.lines, null, null, null, n.more);
    return {
      on: manageOn,
      toggle() {
        historyKeep = historyAnchor(historyList), historyKeep && historyKeep.id, historyList && historyList.scrollTop, 
        manageOn = !manageOn, restoreOn = !1, selected.clear(), showTab("history");
      },
      erasable: erasable.length,
      estimate: storageEstimate(),
      isLive: g => null != ops.liveId && g.id === ops.liveId,
      closeEl: closeBtn,
      isSelected: g => selected.has(g.id),
      toggleSelect: g => (selected.has(g.id) ? selected.delete(g.id) : selected.add(g.id), 
      selected.has(g.id)),
      selectedCount: () => selected.size,
      canExport: exportAvailable(),
      requestDelete() {
        const picked = pickedGames();
        picked.length && function(picked) {
          const ids = picked.map(g => g.id);
          let lines, cards = null;
          if (1 === picked.length) lines = [ confirmGameCard(picked[0]), L("LOC_CHRONICLE_HOF_DELETE_BODY") ]; else {
            let bytes = 0;
            for (const g of picked) null == g.storedBytes && (g.storedBytes = gameStoredBytes(g.stored, g.id)), 
            bytes += g.storedBytes;
            lines = [ L("LOC_CHRONICLE_HOF_DELETE_N_BODY", picked.length, fmtStoredSize(bytes)) ], 
            cards = picked.map(confirmGameCard);
          }
          const canExport = exportAvailable();
          canExport && lines.push(L("LOC_CHRONICLE_HOF_DELETE_EXPORT_HINT"));
          const more = canExport ? {
            buttons: [ {
              label: L("LOC_CHRONICLE_HOF_EXPORT_DELETE"),
              color: SELECTED_GOLD,
              onClick() {
                const r = exportPicked(picked);
                r.ok ? deletePicked(ids, exportNotice(r)) : showNotice(failNotice(!0));
              }
            } ]
          } : null;
          openConfirm(root, 1 === picked.length ? L("LOC_CHRONICLE_HOF_DELETE_TITLE") : L("LOC_CHRONICLE_HOF_DELETE_N_TITLE", picked.length), lines, L("LOC_CHRONICLE_HOF_DELETE"), () => deletePicked(ids), cards, more);
        }(picked);
      },
      requestExport() {
        const picked = pickedGames();
        picked.length && function(picked) {
          const one = 1 === picked.length;
          openConfirm(root, one ? L("LOC_CHRONICLE_HOF_EXPORT_TITLE") : L("LOC_CHRONICLE_HOF_EXPORT_N_TITLE", picked.length), one ? [ confirmGameCard(picked[0]) ] : [], L("LOC_CHRONICLE_HOF_EXPORT"), () => {
            const r = exportPicked(picked);
            showNotice(r.ok ? exportNotice(r) : failNotice(!1));
          }, one ? null : picked.map(confirmGameCard), {
            okColor: SELECTED_GOLD
          });
        }(picked);
      },
      requestReset() {
        const n = erasable.length;
        openConfirm(root, L("LOC_CHRONICLE_HOF_RESET_TITLE"), [ 1 === n ? L("LOC_CHRONICLE_HOF_RESET_BODY_ONE") : L("LOC_CHRONICLE_HOF_RESET_BODY_N", n), null != ops.liveId ? L("LOC_CHRONICLE_HOF_RESET_KEEPS_LIVE") : "" ], L("LOC_CHRONICLE_HOF_RESET"), () => {
          const erased = ops.resetGames();
          erased === n || err(`reset: erased ${erased} of ${n} game(s)`), reopen();
        });
      }
    };
  }
  let tabToken = 0;
  function showTab(id) {
    const token = ++tabToken;
    curTab = id, tabButtons.forEach((b, i) => highlightButton(b, tabs[i].id === id)), 
    stopHistoryCards(), body.textContent = "", "history" !== id && allStored ? buildTab(id) : (body.appendChild(el("div", "color:#8A7F63;text-align:center;padding:3rem;font-size:1.54rem", L("LOC_CHRONICLE_HOF_LOADING"))), 
    afterPaint(() => {
      token === tabToken && root.parentNode && (loadGames(), body.textContent = "", buildTab(id));
    }));
  }
  function buildTab(id) {
    Date.now();
    "overview" === id ? function(body, games, goHistory) {
      const st = function(games) {
        const decided = games.filter(g => "victory" === g.outcome || "defeat" === g.outcome), wins = games.filter(g => "victory" === g.outcome), losses = games.filter(g => "defeat" === g.outcome), byClass = {};
        for (const g of wins) {
          const cls = g.result && g.result.victoryClass || "UNKNOWN";
          byClass[cls] = (byClass[cls] || 0) + 1;
        }
        let totalTurns = 0;
        for (const g of games) totalTurns += g.totalTurns || 0;
        let highScore = null, fastestWin = null, biggestEmpire = null, mostKills = null;
        for (const g of games) null != g.score && (!highScore || g.score > highScore.score) && (highScore = g), 
        "victory" === g.outcome && g.totalTurns > 0 && (!fastestWin || g.totalTurns < fastestWin.totalTurns) && (fastestWin = g), 
        null != g.peakSettlements && (!biggestEmpire || g.peakSettlements > biggestEmpire.peakSettlements) && (biggestEmpire = g), 
        null != g.unitsKilled && (!mostKills || g.unitsKilled > mostKills.unitsKilled) && (mostKills = g);
        return {
          games: games.length,
          decided: decided.length,
          wins: wins.length,
          losses: losses.length,
          byClass: byClass,
          totalTurns: totalTurns,
          highScore: highScore,
          fastestWin: fastestWin,
          biggestEmpire: biggestEmpire,
          mostKills: mostKills
        };
      }(games);
      if (body.textContent = "", !games.length) {
        const empty = el("div", "color:#C9BFA6;margin-top:52px;text-align:center;font-size:1.78rem");
        return empty.appendChild(el("div", "margin-bottom:13px", L("LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS"))), 
        empty.appendChild(el("div", "color:#8A7F63;font-size:1.54rem", L("LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS_HINT"))), 
        void body.appendChild(empty);
      }
      const hero = el("div", "display:flex;flex-wrap:nowrap;margin:0 0 32px 0;flex-shrink:0;width:100%;box-sizing:border-box");
      function heroTile(label, value, sub, accent) {
        const t = el("div", "background:#1E1A14;border:1px solid #6B5842;padding:26px 32px;flex:1 1 0;min-width:0;margin:0 19px 0 0;box-sizing:border-box");
        t.appendChild(el("div", "color:#8A7F63;font-size:1.17rem;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:13px", label)), 
        t.appendChild(el("div", "color:" + (accent || "#F0E6D2") + ";font-size:3rem;font-weight:600;line-height:1.1", String(value))), 
        sub && t.appendChild(el("div", "color:#B7A987;font-size:1.33rem;margin-top:10px", sub)), 
        hero.appendChild(t);
      }
      const winPct = st.decided ? Math.round(100 * st.wins / st.decided) : null;
      heroTile(L("LOC_CHRONICLE_HOF_CAMPAIGNS"), st.games, st.decided ? L("LOC_CHRONICLE_HOF_FINISHED", st.decided) : L("LOC_CHRONICLE_HOF_IN_PROGRESS_SUB")), 
      heroTile(L("LOC_CHRONICLE_HOF_RECORD"), st.wins + "–" + st.losses, null != winPct ? L("LOC_CHRONICLE_HOF_WIN_RATE", winPct) : L("LOC_CHRONICLE_HOF_NO_FINISHED"), st.wins > st.losses ? "#6BCB77" : st.losses > st.wins ? "#D96B6B" : "#F0E6D2"), 
      heroTile(L("LOC_CHRONICLE_HOF_TURNS_LOGGED"), st.totalTurns, L("LOC_CHRONICLE_HOF_ACROSS_CAMPAIGNS")), 
      hero.lastChild && (hero.lastChild.style.marginRight = "0"), body.appendChild(hero);
      const classes = Object.keys(st.byClass).sort((a, b) => st.byClass[b] - st.byClass[a]);
      if (classes.length) {
        body.appendChild(sectionTitle(L("LOC_CHRONICLE_HOF_VICTORIES_BY_PATH")));
        const vrow = el("div", "display:flex;flex-wrap:wrap;margin:0 0 36px 0;flex-shrink:0");
        for (const cls of classes) {
          const card = el("div", "display:flex;align-items:center;background:#1E1A14;border:1px solid #4A3F32;padding:16px 23px;margin:0 16px 16px 0;flex:1 1 18%;min-width:12rem;max-width:48%;box-sizing:border-box"), badge = makeVictoryBadge(cls, 112);
          badge && (badge.style.marginRight = "19px", card.appendChild(badge));
          const col = el("div", "display:flex;flex-direction:column;min-width:0");
          col.appendChild(el("div", "color:#E8E2D0;font-size:1.54rem", victoryClassLabel(cls))), 
          col.appendChild(el("div", "color:#FFD98A;font-size:2.03rem;font-weight:600", String(st.byClass[cls]))), 
          card.appendChild(col), vrow.appendChild(card);
        }
        body.appendChild(vrow);
      }
      body.appendChild(sectionTitle(L("LOC_HOF_HIGHLIGHTS")));
      const records = el("div", "display:flex;flex-wrap:wrap;margin:0 0 13px 0;width:100%;box-sizing:border-box");
      function recordCard(title, g, valueText, valueColor) {
        if (!g) return;
        const card = makeCard({
          pad: "19px 23px",
          clickable: !0,
          onClick: () => goHistory(g)
        });
        card.style.margin = "0 2% 19px 0", card.style.flex = "0 0 48%", card.style.maxWidth = "48%", 
        card.style.boxSizing = "border-box", card.style.alignItems = "flex-start";
        const portrait = makeLeaderPortrait(g.leader, 112);
        portrait.style.marginTop = "2px", card.appendChild(portrait);
        const main = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin:0 0 0 23px"), topRow = el("div", "display:flex;align-items:flex-start;min-width:0;width:100%"), mid = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto");
        mid.appendChild(el("div", "color:#8A7F63;font-size:1.13rem;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:5px", title)), 
        mid.appendChild(el("div", "color:#E8E2D0;font-size:1.59rem;white-space:normal", gameTitle(g)));
        const metaBits = [];
        if (g.primaryCiv && metaBits.push(civName(g.primaryCiv)), g.result && g.result.victoryClass && "victory" === g.outcome && metaBits.push(victoryClassLabel(g.result.victoryClass)), 
        metaBits.length && mid.appendChild(el("div", "color:#8A7F63;font-size:1.26rem;margin-top:3px;white-space:normal", metaBits.join(" · "))), 
        topRow.appendChild(mid), "victory" === g.outcome && g.result && g.result.victoryClass) {
          const vb = makeVictoryBadge(g.result.victoryClass, 112);
          vb && (vb.style.marginLeft = "14px", vb.style.flexShrink = "0", topRow.appendChild(vb));
        }
        main.appendChild(topRow), main.appendChild(el("div", "color:" + (valueColor || "#FFD98A") + ";font-size:1.86rem;font-weight:600;white-space:nowrap;align-self:flex-end;margin-top:10px", valueText)), 
        card.appendChild(main), records.appendChild(card);
      }
      recordCard(L("LOC_CHRONICLE_HOF_HIGH_SCORE"), st.highScore, st.highScore && null != st.highScore.score ? String(Math.round(st.highScore.score)) : "—"), 
      recordCard(L("LOC_CHRONICLE_HOF_FASTEST_VICTORY"), st.fastestWin, st.fastestWin ? speedLabel(st.fastestWin) : "—", "#6BCB77"), 
      recordCard(L("LOC_CHRONICLE_HOF_BIGGEST_EMPIRE"), st.biggestEmpire, st.biggestEmpire && null != st.biggestEmpire.peakSettlements ? L("LOC_CHRONICLE_HOF_N_SETTLEMENTS", st.biggestEmpire.peakSettlements) : "—"), 
      recordCard(L("LOC_CHRONICLE_HOF_MOST_KILLS"), st.mostKills, st.mostKills && null != st.mostKills.unitsKilled ? String(st.mostKills.unitsKilled) : "—", "#D96B6B"), 
      records.children.length || records.appendChild(el("div", "color:#B7A987;padding:19px;font-size:1.54rem", L("LOC_CHRONICLE_HOF_NO_RECORDS"))), 
      body.appendChild(records);
    }(body, games, openDetail) : "leaders" === id ? renderLeaders(body, games) : "civs" === id ? renderCivs(body, games) : "reports" === id ? function(body, games, openDetail) {
      const boards = el("div", "display:flex;flex-wrap:wrap;align-items:flex-start");
      function rankBoard(title, emptyMsg, items, valueFn, valueColor) {
        const col = el("div", "display:flex;flex-direction:column;flex:0 0 48%;max-width:48%;margin:0 2% 32px 0;box-sizing:border-box;min-width:0");
        if (col.appendChild(sectionTitle(title)), !items.length) return col.appendChild(el("div", "color:#B7A987;padding:13px 0;font-size:1.38rem", emptyMsg)), 
        void boards.appendChild(col);
        items.forEach((g, i) => {
          const row = makeCard({
            pad: "16px 19px",
            clickable: !0,
            onClick: () => openDetail(g)
          });
          row.style.marginBottom = "10px", row.style.width = "100%";
          const rankColor = 0 === i ? "#FFD98A" : 1 === i ? "#C0C0C0" : 2 === i ? "#C48A5A" : "#8A7F63";
          row.appendChild(el("div", "width:2.6rem;color:" + rankColor + ";font-size:1.7rem;font-weight:600;flex-shrink:0;text-align:center", String(i + 1))), 
          row.appendChild(makeLeaderPortrait(g.leader, 112));
          const spacer = el("div", "width:19px;flex-shrink:0");
          row.appendChild(spacer);
          const mid = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto");
          mid.appendChild(el("div", "color:#E8E2D0;font-size:1.54rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", gameTitle(g)));
          const sub = el("div", "display:flex;align-items:center;margin-top:3px;min-width:0");
          if ("victory" === g.outcome && g.result && g.result.victoryClass) {
            const vb = makeVictoryBadge(g.result.victoryClass, 90);
            vb && (vb.style.marginRight = "10px", vb.style.flexShrink = "0", sub.appendChild(vb)), 
            sub.appendChild(el("div", "color:#8A7F63;font-size:1.26rem;flex-shrink:0", victoryClassLabel(g.result.victoryClass)));
          }
          sub.appendChild(el("div", "flex:1 1 auto")), sub.appendChild(el("div", "color:" + (valueColor || "#FFD98A") + ";font-size:1.7rem;font-weight:600;white-space:nowrap;flex-shrink:0;margin-left:14px", valueFn(g))), 
          mid.appendChild(sub), row.appendChild(mid), col.appendChild(row);
        }), boards.appendChild(col);
      }
      const byScore = games.filter(g => null != g.score).slice().sort((a, b) => b.score - a.score).slice(0, 10);
      rankBoard(L("LOC_CHRONICLE_HOF_HIGH_SCORE"), L("LOC_CHRONICLE_HOF_NO_SCORES"), byScore, g => String(Math.round(g.score)), "#FFD98A");
      const bySpeed = games.filter(g => "victory" === g.outcome && g.totalTurns > 0).slice().sort((a, b) => a.totalTurns - b.totalTurns).slice(0, 10);
      rankBoard(L("LOC_CHRONICLE_HOF_FASTEST_VICTORY"), L("LOC_CHRONICLE_HOF_NO_VICTORIES"), bySpeed, g => speedLabel(g), "#6BCB77");
      const byKills = games.filter(g => null != g.unitsKilled && g.unitsKilled > 0).slice().sort((a, b) => b.unitsKilled - a.unitsKilled).slice(0, 10);
      byKills.length && rankBoard(L("LOC_CHRONICLE_HOF_MOST_KILLS"), "", byKills, g => String(g.unitsKilled), "#D96B6B"), 
      body.appendChild(boards);
    }(body, games, openDetail) : "history" === id ? (historyList = null, restoreOn ? function(body, rs) {
      const slots = [], sizeLine = el("div", "font-size:1.38rem;padding:0 23px;color:#C9BFA6"), top = manageLine(sizeLine, hofButton(L("LOC_CHRONICLE_HOF_DONE"), rs.done), slots), acts = [ hofButton(L("LOC_CHRONICLE_HOF_RESTORE_SELECTED"), rs.restore), hofButton(L("LOC_CHRONICLE_HOF_IGNORE_SELECTED"), rs.ignore) ].map(b => {
        const slot = manageSlot(b);
        return slots.push(slot), top.insertBefore(slot, top.lastChild), slot;
      });
      body.appendChild(top);
      const boxHolder = el("div", "display:flex;flex-direction:column;flex-shrink:0;width:100%");
      body.appendChild(boxHolder);
      const paint = () => {
        const f = restoreFit(rs);
        for (const a of acts) a.style.display = rs.selected.size ? "flex" : "none";
        sizeLine.textContent = f.text, sizeLine.style.color = f.over ? PROBLEM_RED : "#C9BFA6", 
        sizeLine.style.fontWeight = f.over ? "700" : "400", boxHolder.textContent = "", 
        rs.failed && boxHolder.appendChild(noticeBox(L("LOC_CHRONICLE_SAVE_REFUSED_TITLE"), L("LOC_CHRONICLE_HOF_RESTORE_FAILED"), !0)), 
        f.over ? boxHolder.appendChild(noticeBox(L("LOC_CHRONICLE_HOF_RESTORE_TOO_BIG_TITLE"), keeperLimitLine(f.limit, f.total) + "[N]" + L("LOC_CHRONICLE_HOF_RESTORE_TOO_BIG"), !0)) : f.warn && boxHolder.appendChild(noticeBox(L("LOC_CHRONICLE_STORAGE_HARD_TITLE"), L("LOC_CHRONICLE_STORAGE_OWN_LIMIT", fmtStoredSize(OWN_LIMIT_BYTES)), !1));
      };
      if (paint(), !rs.cards.length) return body.appendChild(el("div", "color:#C9BFA6;text-align:center;padding:3rem;font-size:1.78rem", L("LOC_CHRONICLE_HOF_RESTORE_NONE"))), 
      void sizeSlotsToClose(slots, rs.closeEl);
      const list = el("div", "display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:auto;width:100%;box-sizing:border-box");
      for (const g of rs.cards) {
        const row = historyCard(g, null), cell = el("div", "display:flex;flex-direction:column;align-items:stretch");
        g.ignored && cell.appendChild(el("div", "color:#8A7F63;font-size:1.3rem;text-align:center;margin-bottom:5px", L("LOC_CHRONICLE_HOF_IGNORED")));
        const sel = hofButton(L("LOC_CHRONICLE_HOF_SELECT"), () => {
          rs.selected.has(g.id) ? rs.selected.delete(g.id) : rs.selected.add(g.id), paintSelect(rs.selected.has(g.id)), 
          paint();
        }), paintSelect = on => {
          const lab = sel.querySelector(".ozq-btn-label");
          lab && (lab.textContent = L(on ? "LOC_CHRONICLE_HOF_SELECTED" : "LOC_CHRONICLE_HOF_SELECT")), 
          highlightButton(sel, on), row.style.borderColor = on ? SELECTED_GOLD : "#4A3F32";
        };
        paintSelect(rs.selected.has(g.id)), cell.appendChild(sel), cell.appendChild(el("div", "color:#8A7F63;font-size:1.13rem;text-align:center;margin-top:5px", fmtStoredSize(g.storedBytes))), 
        list.appendChild(manageLine(row, cell, slots));
      }
      body.appendChild(list), sizeSlotsToClose(slots, rs.closeEl);
    }(body, function() {
      if (restoreView) return restoreView;
      const ops = gameStoreOps(), cards = [];
      for (const m of backupList() || []) try {
        const text = backupGameText(m.file, m.gid);
        if (!text) {
          err(`restore: game ${m.gid} not readable from ${m.file}`);
          continue;
        }
        const stored = JSON.parse(text);
        if (!hasGameData(stored)) continue;
        cards.push(Object.assign(summarizeGame(m.gid, hofSummaryView(stored)), {
          id: m.gid,
          stored: stored,
          storedBytes: text.length,
          ignored: m.ignored
        }));
      } catch (e) {
        err(`backup game ${m.gid} did not summarise: ${e && e.message}`);
      }
      const rs = restoreView = {
        cards: cards,
        selected: new Set(cards.filter(g => !g.ignored).map(g => g.id)),
        estimate: storageEstimate(),
        failed: !1,
        closeEl: closeBtn,
        done() {
          restoreOn = !1, restoreView = null, showTab("history");
        },
        restore() {
          if (!ops || !rs.selected.size || restoreFit(rs).over) return;
          const games = {};
          for (const g of cards) rs.selected.has(g.id) && (games[g.id] = g.stored);
          const n = ops.restoreGames(games), line = `restore: ${n} of ${rs.selected.size} selected game(s) saved`;
          n === rs.selected.size || err(line), n > 0 ? openHof(Object.assign({}, opts, {
            tab: "history",
            manage: !1,
            restore: !1
          })) : (rs.failed = !0, showTab("history"));
        },
        ignore() {
          if (!ops || !rs.selected.size) return;
          const ids = Array.from(rs.selected);
          ops.ignoreBackupGames(ids) || err(`ignore of ${ids.length} game(s) not saved`);
          for (const g of cards) rs.selected.has(g.id) && (g.ignored = !0);
          for (const m of backupList() || []) rs.selected.has(m.gid) && (m.ignored = !0);
          candidates && (candidates.fresh = candidates.list.filter(m => m.bk && !m.ignored).length), 
          rs.selected.clear(), showTab("history");
        }
      };
      return rs;
    }()) : historyList = renderHistory(body, allStored, openDetail, historyManage(), function() {
      if (!fileDirKnown()) return whenFileDir(() => {
        candidates = void 0, "history" === curTab && !restoreOn && root.parentNode && showTab("history");
      }), null;
      const m = backupList();
      if (!m || !m.length) return null;
      const ops = gameStoreOps();
      return ops && "function" == typeof ops.restoreGames ? {
        count: m.length,
        fresh: candidates.fresh,
        open() {
          manageOn = !1, restoreOn = !0, restoreView = null, showTab("history");
        }
      } : null;
    }(), historyKeep), historyKeep = null) : "triumphs" === id && function(body, games, openDetail) {
      const st = triumphStatus(games);
      if (!st) return void err("triumphs: table missing");
      const isDone = r => r.native || r.campaigns.length > 0;
      body.appendChild(el("div", "color:#B7A987;font-size:1.38rem;margin:0 0 26px 0;flex-shrink:0", L("LOC_CHRONICLE_HOF_TRI_TOTAL", st.rows.filter(isDone).length, st.rows.length) + "  ·  " + L(st.online ? "LOC_CHRONICLE_HOF_TRI_NATIVE_ON" : "LOC_CHRONICLE_HOF_TRI_NATIVE_OFF")));
      for (const age of st.data.ages) {
        const inAge = st.rows.filter(r => r.t.age === age);
        body.appendChild(sectionTitle(ageName(age)));
        const aggRow = el("div", "display:flex;flex-wrap:wrap;margin:0 0 19px 0;flex-shrink:0");
        for (const major of [ !0, !1 ]) {
          const set = inAge.filter(r => r.t.major === major);
          if (!set.length) continue;
          const n = set.filter(isDone).length, card = makeCard({
            pad: "16px 23px"
          });
          card.style.margin = "0 19px 0 0", card.appendChild(el("div", "color:#E8E2D0;font-size:1.46rem;margin-right:19px", L(major ? "LOC_CHRONICLE_HOF_TRI_ALL_MAJOR" : "LOC_CHRONICLE_HOF_TRI_ALL_MINOR"))), 
          card.appendChild(el("div", "color:" + (n === set.length ? "#6BCB77" : "#FFD98A") + ";font-size:1.6rem;font-weight:600;margin-right:19px", n + " / " + set.length)), 
          card.appendChild(makeWinBar(n, set.length, 162)), aggRow.appendChild(card);
        }
        body.appendChild(aggRow);
        const grid = el("div", "display:flex;flex-wrap:wrap;align-items:flex-start;margin:0 0 23px 0;flex-shrink:0");
        for (const attr of st.data.attrs) {
          const set = inAge.filter(r => r.t.attr === attr.type), card = el("div", "display:flex;flex-direction:column;background:#1E1A14;border:1px solid #4A3F32;padding:16px 19px;box-sizing:border-box;flex:0 0 32%;max-width:32%;min-width:0;margin:0 1.33% 16px 0"), head = el("div", "display:flex;align-items:center;margin-bottom:10px");
          head.appendChild(el("div", "color:#F0E6D2;font-size:1.46rem;flex:1 1 auto;letter-spacing:0.04em;text-transform:uppercase", pickName(attr.name))), 
          head.appendChild(el("div", "color:#B7A987;font-size:1.33rem;flex-shrink:0", set.filter(isDone).length + " / " + set.length)), 
          card.appendChild(head);
          for (const r of set) {
            const done = isDone(r), line = el("div", "display:flex;margin-top:6px;min-width:0;padding:4px 8px;box-sizing:border-box;border-left:3px solid " + (done ? "#FFD98A;background:rgba(255,217,138,0.08)" : "transparent")), col = el("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto"), top = el("div", "display:flex;align-items:center;min-width:0");
            top.appendChild(el("div", "color:" + (done ? "#FFD98A" : "#6B5F4A") + ";font-size:1.33rem;flex:1 1 auto;min-width:0;white-space:normal", pickName(r.t.name))), 
            top.appendChild(el("div", "color:#6B5842;font-size:1.04rem;letter-spacing:0.06em;text-transform:uppercase;flex-shrink:0;margin-left:10px", L(r.t.major ? "LOC_CHRONICLE_HOF_TRI_MAJOR" : "LOC_CHRONICLE_HOF_TRI_MINOR"))), 
            col.appendChild(top), top.style.cursor = "pointer";
            let reqNode = null;
            top.addEventListener("click", () => {
              if (reqNode) return reqNode.remove(), void (reqNode = null);
              reqNode = triumphReqNode(r.t.req), col.insertBefore(reqNode, top.nextSibling);
            });
            const SUB = "color:#8A7F63;font-size:1.13rem;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
            for (const c of r.campaigns.slice(0, 3)) {
              const sub = el("div", SUB + ";cursor:pointer", triumphCampaignLine(c));
              sub.addEventListener("click", () => openDetail(c.g)), sub.addEventListener("mouseenter", () => {
                sub.style.color = "#E8E2D0";
              }), sub.addEventListener("mouseleave", () => {
                sub.style.color = "#8A7F63";
              }), col.appendChild(sub);
            }
            r.campaigns.length > 3 && col.appendChild(el("div", SUB, L("LOC_CHRONICLE_HOF_TRI_MORE", r.campaigns.length - 3))), 
            !r.campaigns.length && r.native && col.appendChild(el("div", SUB, L("LOC_CHRONICLE_HOF_TRI_ACCOUNT"))), 
            line.appendChild(col), card.appendChild(line);
          }
          grid.appendChild(card);
        }
        body.appendChild(grid);
      }
    }(body, games, openDetail), Date.now();
  }
  tabs.forEach((t, i) => {
    const b = makeNativeButton(t.label, () => showTab(t.id), {});
    i < tabs.length - 1 && (b.style.marginRight = "8px"), b.style.marginBottom = "6px", 
    tabButtons.push(b), tabBar.appendChild(b);
  }), activeHofNav = {
    jumpTab: i => !(i < 0 || i >= tabs.length) && (showTab(tabs[i].id), !0),
    stepTab(d) {
      if (!tabs.length) return !1;
      let idx = 0;
      for (let i = 0; i < tabs.length; i++) if (tabs[i].id === curTab) {
        idx = i;
        break;
      }
      const next = (idx + d + tabs.length) % tabs.length;
      return showTab(tabs[next].id), !0;
    },
    openOptions: () => function() {
      try {
        const api = "undefined" != typeof globalThis && globalThis.ozqChronicleOptions || "undefined" != typeof window && window.ozqChronicleOptions;
        if (api && "function" == typeof api.open) return api.open({}), !0;
      } catch (e) {}
      return !1;
    }()
  };
  const tAttach = Date.now();
  document.body.appendChild(root);
  Date.now();
  showTab(curTab), notice && openConfirm(root, notice.title, notice.lines, null, null, null, notice.more), 
  Date.now(), afterPaint(() => {
    root.parentNode && allStored && Date.now(), function() {
      if (IS_GAME || shellOpenWorkDone) return;
      shellOpenWorkDone = !0, whenDatabase(() => whenFileDir(() => {
        shellBackupSync("first open", () => offerRestoreAtLaunch(0));
      }));
    }();
  }, 1);
}

let shellOpenWorkDone = !1;

function afterPaint(fn, extra) {
  let n = 2 + (extra || 0);
  const tick = () => {
    --n > 0 ? requestAnimationFrame(tick) : fn();
  };
  requestAnimationFrame(tick);
}

try {
  globalThis.ozqChronicleHof = {
    open: openHof,
    close: closeHof,
    storageBox: optionsStorageBox,
    version: "0.54.4"
  };
} catch (e) {
  try {
    window.ozqChronicleHof = {
      open: openHof,
      close: closeHof,
      storageBox: optionsStorageBox,
      version: "0.54.4"
    };
  } catch (e2) {}
}

function plainMainMenuCaption() {
  let caption = L("LOC_HOF_TITLE");
  try {
    "undefined" != typeof Locale && Locale.stylize && (caption = Locale.stylize("LOC_HOF_TITLE"));
  } catch (e) {}
  return String(caption).toUpperCase();
}

function shownCaption(btn) {
  let c = btn.getAttribute("caption") || btn.textContent || "";
  if (/^LOC_/.test(c)) try {
    "undefined" != typeof Locale && Locale.compose && (c = Locale.compose(c));
  } catch (e) {}
  return String(c).trim().toUpperCase();
}

function refreshMainMenuCaption(container) {
  const btn = container.querySelector("#ozq-chronicle-hof-main-menu");
  if (!btn) return;
  const plain = plainMainMenuCaption(), names = [ plain, String(L("LOC_HOF_TITLE")).toUpperCase(), "HALL OF FAME" ];
  let clash = !1;
  for (let i = 0; i < container.children.length && !clash; i++) {
    const el = container.children[i];
    el !== btn && el.tagName && "fxs-text-button" === String(el.tagName).toLowerCase() && (clash = names.indexOf(shownCaption(el)) >= 0);
  }
  const want = clash ? String(L("LOC_CHRONICLE_HOF_MAIN_MENU_CAPTION")).toUpperCase() : plain;
  btn.getAttribute("caption") !== want && btn.setAttribute("caption", want);
}

let mainMenuBuilt = !1;

function injectMainMenuButton(container) {
  if (container && !container.querySelector("#ozq-chronicle-hof-main-menu")) {
    mainMenuBuilt && noteStoreDoubt(), mainMenuBuilt = !0;
    try {
      const btn = document.createElement("fxs-text-button");
      btn.id = "ozq-chronicle-hof-main-menu", btn.classList.add("main-menu-text-button", "self-start", "whitespace-nowrap"), 
      btn.setAttribute("type", "big"), btn.setAttribute("centered", "false"), btn.setAttribute("highlight-style", "decorative"), 
      btn.setAttribute("caption", plainMainMenuCaption()), btn.setAttribute("data-tooltip-style", "none"), 
      btn.addEventListener("action-activate", () => {
        openHof(), function() {
          try {
            const est = storageEstimate(), level = storageLevel(est.bytes, est.limitBytes);
            level >= 2 && showStorageWarning(level, est.bytes, est.limitBytes, "main-menu-hof");
          } catch (e) {
            err(`main menu storage warning threw: ${e && e.message}`);
          }
        }();
      });
      const buttons = [];
      for (let i = 0; i < container.children.length; i++) {
        const el = container.children[i];
        el.tagName && "fxs-text-button" === String(el.tagName).toLowerCase() && buttons.push(el);
      }
      let insertBefore = null;
      buttons.length >= 2 ? insertBefore = buttons[buttons.length - 2] : 1 === buttons.length && (insertBefore = buttons[0]), 
      insertBefore ? container.insertBefore(btn, insertBefore) : container.appendChild(btn), 
      refreshMainMenuCaption(container), container.__ozqHofCaptionObs || (container.__ozqHofCaptionObs = new MutationObserver(() => {
        try {
          refreshMainMenuCaption(container);
        } catch (e) {}
      }), container.__ozqHofCaptionObs.observe(container, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [ "caption" ]
      }));
    } catch (e) {}
  }
}

function inspectNode(node) {
  const c = function(node) {
    return node instanceof HTMLElement ? node.classList && node.classList.contains("main-menu-button-container") ? node : node.querySelector ? node.querySelector(".main-menu-button-container") : null : null;
  }(node);
  c && injectMainMenuButton(c);
}

scheduleInstall(function() {
  try {
    document.addEventListener("keydown", onHofKeydown, !0);
  } catch (e) {}
  const existing = document.querySelector(".main-menu-button-container");
  if (existing && injectMainMenuButton(existing), !IS_GAME) try {
    observeBody(mutations => {
      for (const m of mutations) for (const n of m.addedNodes) inspectNode(n);
    });
  } catch (e) {}
  console.error(`[ozq-chronicle] loaded v0.54.4 (${IS_GAME ? "game" : "shell"})`);
});

export { };