/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

import "/ozq-chronicle/scripts/chronicle-map-view.js";

import "/ozq-chronicle/scripts/chronicle-relations-view.js";

const LOG = "[ozq-chronicle]", {chronicleI18n: chronicleI18n, L: T, metricKeyLabel: metricKeyLabel, typeDisplayName: typeDisplayName, prettifyTypeEnglish: prettifyTypeEnglish, resolveTypeNameOrNull: resolveTypeNameOrNull, isResolvedLoc: isResolvedLoc, PANEL_BOX: PANEL_BOX, HEADER_BOX: HEADER_BOX, TITLE_COL_ROW: TITLE_COL_ROW, TITLE_TEXT: TITLE_TEXT, HEADER_ACTIONS: HEADER_ACTIONS, CHART_SRC: CHART_SRC, makeNativeButton: makeNativeButton, highlightButton: highlightButton, makeSettingsButton: makeSettingsButton, leaderIconCss: leaderIconCss, CANCEL_ACTIONS: CANCEL_ACTIONS, isPressFinished: isPressFinished, installFrontInputHandler: installFrontInputHandler, removeFrontInputHandler: removeFrontInputHandler, scheduleInstall: scheduleInstall, noteOverlayOpened: noteOverlayOpened, isTopOverlay: isTopOverlay, forgetOverlay: forgetOverlay, observeBody: observeBody, isSyntheticReligionLabel: isSyntheticReligionLabel, resolvePlayerReligionName: resolvePlayerReligionName, makeIsMajorPid: makeIsMajorPid, localPlayerId: localPlayerId, cityYields: cityYields, cityUrbanDistricts: cityUrbanDistricts, readSettings: readSettings, formatHotkeyCode: formatHotkeyCode, resolveHotkeyCode: resolveHotkeyCode, isWatchedEngineAction: isWatchedEngineAction, engineCodesForAction: engineCodesForAction, engineLabelsForAction: engineLabelsForAction, isEngineBoundHotkeyCode: isEngineBoundHotkeyCode, refreshEngineKeyMap: refreshEngineKeyMap, hotkeySlotForCode: hotkeySlotForCode, isEatableWorldAction: isEatableWorldAction, noteKeydownPress: noteKeydownPress, isKeydownPress: isKeydownPress, stopKeydownPeers: stopKeydownPeers, readHotkeys: readHotkeys, SHARED_KEY: SHARED_KEY, SUB_KEY: SUB_KEY, decodeGame: decodeGame, hasGameData: hasGameData, mapLogOf: mapLogOf, mapLogState: mapLogState, mapLogAdvance: mapLogAdvance, mapAmountOrder: mapAmountOrder, mapAmounts: mapAmounts, AMOUNT_LAYER: AMOUNT_LAYER, AMOUNT_DEPTH: AMOUNT_DEPTH, SIZE_BAND_CODES: SIZE_BAND_CODES, popBand: popBand, sizeBandLabel: sizeBandLabel, SUZERAIN_LOG: SUZERAIN_LOG, RELATIONS_LOG: RELATIONS_LOG, relPairKey: relPairKey, turnLogState: turnLogState, forColorblind: forColorblind, makeCanvasKeepAlive: makeCanvasKeepAlive} = globalThis.ozqChronicleCommon, {makeMapView: makeMapView} = globalThis.ozqChronicleMapView, {makeRelationsView: makeRelationsView, RELATION_STATES: RELATION_STATES} = globalThis.ozqChronicleRelationsView;

function catLabel(cat) {
  return T("LOC_CHRONICLE_CAT_" + cat);
}

function metricYTitle(id) {
  const api = chronicleI18n();
  return api && api.metricYTitle && api.metricYTitle(id) || "";
}

function formatChartNumber(n, opts) {
  const api = chronicleI18n();
  return api && api.formatChartNumber ? api.formatChartNumber(n, opts) : null != n && isFinite(Number(n)) ? String(n) : "";
}

const SCREEN_TAG = "screen-victory-progress";

let activeRoot = null, rootCounter = 0;

let viewMode = null;

function isHistoricalView() {
  return !(!viewMode || !viewMode.store);
}

function currentGameSeed() {
  try {
    const g = Configuration.getGame();
    if (g && null != g.gameSeed) return g.gameSeed;
  } catch (e) {}
  return null;
}

function resolveGameId() {
  const setup = function() {
    try {
      const g = Configuration.getGame();
      if (g && null != g.campaignSetupGUID && String(g.campaignSetupGUID).length) return String(g.campaignSetupGUID);
    } catch (e) {}
    return null;
  }(), seed = currentGameSeed(), seedOk = null != seed && "0" !== String(seed);
  return setup && seedOk ? `${setup}_${seed}` : seedOk ? `seed:${seed}` : setup || null;
}

let _storeLayoutCache = null;

const NO_STORE = {};

let _trendSourceCache = null, _probeTrendCache = null, _gameLogSpliceCache = null, _stockSnapshotCache = null, _civNameCache = null;

function invalidateOpenCaches() {
  _storeLayoutCache = null, _stockSnapshotCache = null, _civNameCache = null, _trendSourceCache = null, 
  _probeTrendCache = null, _gameLogSpliceCache = null, _settleLogCache = null, _visiblePidCache = null, 
  _relVisibleCache = null, _hiddenMajorCount = null, _unmetLetters = null, _anonColors = null, 
  _settleNos = null, _metPos = null;
}

function loadLoggerStoreUncached() {
  if (viewMode && viewMode.store) return viewMode.store;
  const live = function() {
    try {
      const log = "undefined" != typeof globalThis && globalThis.ozqChronicleLog || "undefined" != typeof window && window.ozqChronicleLog, s = log && "function" == typeof log.liveStore ? log.liveStore() : null;
      return s && s.ages ? s : null;
    } catch (e) {
      return null;
    }
  }();
  if (live) return live;
  let container = null;
  try {
    const raw = localStorage.getItem(SHARED_KEY), row0 = raw ? JSON.parse(raw) : null;
    row0 && row0[SUB_KEY] && row0[SUB_KEY].games ? container = row0[SUB_KEY] : row0 && row0.games && (container = row0);
  } catch (e) {}
  if (!container || !container.games) return null;
  const gid = resolveGameId();
  if (gid && hasGameData(container.games[gid])) return decodeGame(container.games[gid]);
  const seed = currentGameSeed();
  if (null != seed) for (const k in container.games) {
    const g = container.games[k];
    if (hasGameData(g) && g.fp && g.fp.seed === seed) return decodeGame(g);
  }
  return null;
}

function loadLoggerStore() {
  const ctx = ensureStoreLayout();
  return ctx ? ctx.store : null;
}

const isMajorPid = makeIsMajorPid(loadLoggerStore, isLiveGameContext);

let openedFromEndGame = !1, unmetLevel = "show", fogOn = !1, unitFogOn = !1, milRivalsHidden = !1, _visiblePidCache = null, _relVisibleCache = null, _hiddenMajorCount = null, _unmetLetters = null, _metPos = null, hasMetThrewLogged = !1, revealThrewLogged = !1;

function fogContextAllows() {
  return !isHistoricalView() && (!!isLiveGameContext() && !(openedFromEndGame && !function() {
    try {
      return !(!Game.AgeProgressManager || !Game.AgeProgressManager.isExtendedGame);
    } catch (e) {
      return !1;
    }
  }()));
}

function setUnmetLevel(level) {
  unmetLevel = level, fogOn = "show" !== level;
}

function isVisiblePid(pid) {
  return !fogOn || "anon" === unmetLevel || isMetPid(pid);
}

function isMetPid(pid) {
  if (!fogOn) return !0;
  const n = Number(pid);
  if (_visiblePidCache || (_visiblePidCache = new Map), _visiblePidCache.has(n)) return _visiblePidCache.get(n);
  let visible = !1;
  const local = localPlayerId();
  if (n === local) visible = !0; else if (local >= 0) try {
    visible = !!Game.Diplomacy.hasMet(local, n);
  } catch (e) {
    visible = !1, hasMetThrewLogged || (hasMetThrewLogged = !0, console.error(`${LOG} fog: Game.Diplomacy.hasMet threw for pid ${n} (${e}) — hiding it`));
  }
  return _visiblePidCache.set(n, visible), visible;
}

function isVisibleMajorPid(pid) {
  return isMajorPid(pid) && isVisiblePid(pid);
}

function isAnonPid(pid) {
  return "anon" === unmetLevel && isMajorPid(pid) && !isMetPid(pid);
}

function rivalLetters() {
  if (!_unmetLetters) {
    _unmetLetters = new Map;
    const pids = new Set, store = loadLoggerStore(), players = store && store.meta && store.meta.players || {};
    for (const k in players) players[k] && players[k].isMajor && pids.add(Number(k));
    if (isLiveGameContext()) try {
      for (const p of Players.getAlive()) p && p.isMajor && pids.add(Number(p.id));
    } catch (e) {}
    const local = localPlayerId();
    Array.from(pids).filter(n => n !== local).sort((a, b) => a - b).forEach((n, i) => _unmetLetters.set(n, i < 26 ? String.fromCharCode(65 + i) : String(i + 1)));
  }
  return _unmetLetters;
}

function unmetLetter(pid) {
  return rivalLetters().get(Number(pid)) || "?";
}

const ANON_HUES = [ 210, 30, 120, 300, 165, 345, 75, 255 ];

let _anonColors = null;

function settlementLabel(pid, name, plot, revealed) {
  return isAnonPid(pid) ? T("LOC_CHRONICLE_UNMET_SETTLEMENT", unmetLetter(pid) + settlementNumber(pid, plot)) : "anon" === unmetLevel && !revealed && isMajorPid(pid) ? T("LOC_CHRONICLE_LEADER_SETTLEMENT", ownerName({
    ownerPlayer: pid
  }), settlementNumber(pid, plot)) : name;
}

function settlementShown(pid, revealed) {
  return revealed || "anon" === unmetLevel && isMajorPid(pid);
}

let _settleNos = null;

function settlementNumber(pid, plot) {
  if (!_settleNos) {
    _settleNos = {
      at: new Map,
      next: new Map
    };
    const F = settleLog(), lays = F && F.mp.l;
    if (lays && lays.owner && lays.sName) {
      const mp = {
        w: F.mp.w,
        h: F.mp.h,
        f: F.mp.f,
        l: {
          owner: lays.owner,
          sName: lays.sName
        }
      }, st = mapLogState();
      for (let fi = 0; fi < mp.f.length; fi++) {
        mapLogAdvance(mp, st, fi);
        const own = st.L.owner, names = st.L.sName;
        if (own && names) for (const i of Array.from(names.keys()).sort((a, b) => a - b)) {
          const c = own instanceof Map ? own.get(i) : own[i], o = c ? lays.owner.v[c - 1] : null;
          if (null == o) continue;
          const k = o + ":" + i;
          if (_settleNos.at.has(k)) continue;
          const n = (_settleNos.next.get(o) || 0) + 1;
          _settleNos.next.set(o, n), _settleNos.at.set(k, n);
        }
      }
    }
  }
  const k = Number(pid) + ":" + plot;
  if (!_settleNos.at.has(k)) {
    const n = (_settleNos.next.get(Number(pid)) || 0) + 1;
    _settleNos.next.set(Number(pid), n), _settleNos.at.set(k, n);
  }
  return _settleNos.at.get(k);
}

function metPositions() {
  if (!_metPos) {
    _metPos = new Map;
    const store = loadLoggerStore();
    for (const k in store && store.met || {}) {
      const e = store.met[k], a = e && null != e.t && store.ages && store.ages[e.a];
      a && null != a.ci && _metPos.set(Number(k), {
        ci: a.ci,
        t: e.t
      });
    }
  }
  return _metPos;
}

function isUnmetAt(pid, ci, t) {
  if ("strict" !== unmetLevel || Number(pid) === localPlayerId()) return !1;
  const m = metPositions().get(Number(pid));
  return !!m && (ci < m.ci || ci === m.ci && t < m.t);
}

function isVisibleTrendPid(pid, trend) {
  return !!isVisibleMajorPid(pid) && (!(trend && trend.milRivals && milRivalsHidden) || Number(pid) === localPlayerId());
}

function isVisibleReligionHash(hash) {
  if (!fogOn) return !0;
  if (_relVisibleCache || (_relVisibleCache = new Map), _relVisibleCache.has(hash)) return _relVisibleCache.get(hash);
  const meta = religionMeta(hash), visible = !(!meta || null == meta.pid || !isVisiblePid(meta.pid));
  return _relVisibleCache.set(hash, visible), visible;
}

function isSettlementRevealed(city) {
  if (!fogOn) return !0;
  try {
    const loc = city && city.location;
    if (!loc || null == loc.x || null == loc.y) return !1;
    return GameplayMap.getRevealedState(localPlayerId(), loc.x, loc.y) !== RevealedStates.HIDDEN;
  } catch (e) {
    revealThrewLogged || (revealThrewLogged = !0, console.error(`${LOG} fog: GameplayMap.getRevealedState unavailable (${e}) — hiding unrevealed settlements by owner-met instead`));
    try {
      return isMetPid(city.owner);
    } catch (e2) {
      return !1;
    }
  }
}

function fogNote() {
  const n = function() {
    if (!fogOn) return 0;
    if (null != _hiddenMajorCount) return _hiddenMajorCount;
    let n = 0;
    try {
      for (const p of Players.getAlive()) p && p.isMajor && !isMetPid(p.id) && n++;
    } catch (e) {
      n = 0;
    }
    return _hiddenMajorCount = n, n;
  }();
  return n ? 1 === n ? T("LOC_CHRONICLE_FOG_UNMET_ONE") : T("LOC_CHRONICLE_FOG_UNMET_N", n) : "";
}

function bracketCiTurn() {
  if (isHistoricalView()) return {
    curCi: null,
    curTurn: 1 / 0
  };
  return {
    curCi: currentAgeCi(),
    curTurn: "undefined" != typeof Game && null != Game.turn ? Game.turn : 1 / 0
  };
}

function ensureStoreLayout() {
  const bracketKey = function() {
    const {curCi: curCi, curTurn: curTurn} = bracketCiTurn();
    return (isHistoricalView() ? "h" : "l") + ":" + String(curCi) + ":" + String(curTurn);
  }();
  if (_storeLayoutCache && _storeLayoutCache !== NO_STORE && _storeLayoutCache.bracketKey === bracketKey) return _storeLayoutCache;
  if (_storeLayoutCache === NO_STORE) return null;
  const store = loadLoggerStoreUncached();
  if (!store) return _storeLayoutCache = NO_STORE, null;
  const built = function(store) {
    const empty = {
      layout: [],
      earliestCi: null,
      end: 0
    };
    if (!store || !store.ages) return empty;
    const ages = Object.keys(store.ages).map(k => {
      const m = resolveAgeMeta(k, store.ages[k]);
      return {
        key: k,
        turns: store.ages[k].turns,
        ci: m.ci,
        label: m.label
      };
    }).sort((a, b) => a.ci - b.ci), {curCi: curCi, curTurn: curTurn} = bracketCiTurn();
    let cursor = 0;
    const layout = [];
    for (const age of ages) {
      if (null != curCi && age.ci > curCi) continue;
      let turns = Object.keys(age.turns || {}).map(Number).sort((a, b) => a - b);
      if (null != curCi && age.ci === curCi && (turns = turns.filter(t => t <= curTurn)), 
      !turns.length) continue;
      const minT = turns[0], maxT = turns[turns.length - 1];
      layout.push({
        age: age,
        turns: turns,
        minT: minT,
        offset: cursor
      }), cursor += maxT - minT + 1;
    }
    const end = Math.max(0, cursor - 1);
    return {
      layout: layout,
      earliestCi: layout.length ? layout[0].age.ci || 0 : null,
      end: end
    };
  }(store);
  return _storeLayoutCache = {
    store: store,
    layout: built.layout,
    earliestCi: built.earliestCi,
    end: built.end,
    bracketKey: bracketKey
  }, _storeLayoutCache;
}

const CATEGORIES = [ "Research", "Economy", "Society", "Expansion", "Military", "Victory", "World" ], METRICS = [ {
  id: "score",
  category: "Victory",
  trend: {
    loggerKey: "score"
  }
}, {
  id: "vCul",
  category: "Victory",
  trend: {
    loggerKey: "vCul"
  }
}, {
  id: "vEco",
  category: "Victory",
  trend: {
    loggerKey: "vEco"
  }
}, {
  id: "vMil",
  category: "Victory",
  trend: {
    loggerKey: "vMil"
  }
}, {
  id: "vSci",
  category: "Victory",
  trend: {
    loggerKey: "vSci"
  }
}, {
  id: "Science",
  category: "Research",
  default: !0,
  trend: {
    loggerKey: "Science",
    summary: {
      id: "Science",
      scope: "Player"
    }
  }
}, {
  id: "Culture",
  category: "Research",
  trend: {
    loggerKey: "Culture",
    summary: {
      id: "Culture",
      scope: "Player"
    }
  }
}, {
  id: "TechsAcquired",
  category: "Research",
  trend: {
    loggerKey: "TechsAcquired",
    stepped: !0,
    summary: {
      id: "TechsAcquired",
      scope: "Player"
    }
  }
}, {
  id: "CivicsAcquired",
  category: "Research",
  trend: {
    loggerKey: "CivicsAcquired",
    stepped: !0
  }
}, {
  id: "ratioSciPerCitizen",
  category: "Research",
  trend: {
    ratioKey: {
      num: "Science",
      den: "tpop",
      scale: 1,
      dp: 1
    }
  }
}, {
  id: "ratioCulPerCitizen",
  category: "Research",
  trend: {
    ratioKey: {
      num: "Culture",
      den: "tpop",
      scale: 1,
      dp: 1
    }
  }
}, {
  id: "trendGreatWorks",
  category: "Research",
  trend: {
    loggerKey: "gw",
    stepped: !0
  }
}, {
  id: "goldNet",
  category: "Economy",
  trend: {
    loggerKey: "goldNet",
    signed: !0
  }
}, {
  id: "ratioGoldPerCitizen",
  category: "Economy",
  trend: {
    ratioKey: {
      num: "goldNet",
      den: "tpop",
      scale: 1,
      dp: 1
    },
    signed: !0
  }
}, {
  id: "Gold",
  category: "Economy",
  trend: {
    loggerKey: "gold",
    summary: {
      id: "Gold",
      scope: "Player"
    }
  }
}, {
  id: "trendTrade",
  category: "Economy",
  trend: {
    loggerKey: "tr",
    stepped: !0
  }
}, {
  id: "Production",
  category: "Economy",
  trend: {
    loggerKey: "Production",
    summary: {
      id: "Production",
      scope: "City"
    }
  }
}, {
  id: "trendBuildings",
  category: "Economy",
  trend: {
    loggerKey: "bld",
    stepped: !0,
    summary: {
      id: "BuildingsConstructed",
      scope: "Player",
      delta: !0
    }
  }
}, {
  id: "trendImprovements",
  category: "Economy",
  trend: {
    loggerKey: "imp",
    stepped: !0
  }
}, {
  id: "trendOverbuilds",
  category: "Economy",
  trend: {
    loggerKey: "ob",
    stepped: !0,
    includeDead: !0
  }
}, {
  id: "WondersConstructed",
  category: "Economy",
  trend: {
    loggerKey: "won",
    stepped: !0,
    summary: {
      id: "WondersConstructed",
      scope: "Player",
      delta: !0
    }
  }
}, {
  id: "gp",
  category: "Economy",
  trend: {
    loggerKey: "gp",
    stepped: !0,
    summary: {
      id: "GreatPeopleEarned",
      scope: "Player",
      delta: !0
    }
  }
}, {
  id: "Population",
  category: "Society",
  trend: {
    loggerKey: "tpop",
    summary: {
      id: "Population",
      scope: "City"
    }
  }
}, {
  id: "Food",
  category: "Society",
  trend: {
    loggerKey: "Food",
    summary: {
      id: "Food",
      scope: "City"
    }
  }
}, {
  id: "hap",
  category: "Society",
  trend: {
    loggerKey: "hap",
    signed: !0
  }
}, {
  id: "inf",
  category: "Society",
  trend: {
    loggerKey: "inf",
    signed: !0
  }
}, {
  id: "trendUrban",
  category: "Society",
  trend: {
    loggerKey: "urb",
    stepped: !0
  }
}, {
  id: "ratioUrban",
  category: "Society",
  trend: {
    ratioKey: {
      num: "upop",
      den: "tpop",
      scale: 100,
      dp: 0
    }
  }
}, {
  id: "tour",
  category: "Society",
  trend: {
    loggerKey: "tour",
    summary: {
      id: "Tourism",
      scope: "City"
    }
  }
}, {
  id: "CitiesTotal",
  category: "Expansion",
  trend: {
    loggerKey: "set",
    stepped: !0,
    summary: {
      id: "CitiesFounded",
      scope: "Player",
      delta: !0
    }
  }
}, {
  id: "trendCities",
  category: "Expansion",
  trend: {
    loggerKey: "cityN",
    stepped: !0
  }
}, {
  id: "trendTowns",
  category: "Expansion",
  trend: {
    loggerKey: "townN",
    stepped: !0
  }
}, {
  id: "trendSettlementsLost",
  category: "Expansion",
  trend: {
    loggerKey: "sLost",
    stepped: !0,
    includeDead: !0,
    lowerBetter: !0
  }
}, {
  id: "trendSettlementCap",
  category: "Expansion",
  trend: {
    loggerKey: "cap",
    stepped: !0
  }
}, {
  id: "ratioSettlementCap",
  category: "Expansion",
  trend: {
    ratioKey: {
      num: "set",
      den: "cap",
      scale: 100,
      dp: 0
    }
  }
}, {
  id: "mil",
  category: "Military",
  trend: {
    loggerKey: "mil",
    milRivals: !0
  }
}, {
  id: "uKill",
  category: "Military",
  trend: {
    loggerKey: "uKill",
    stepped: !0,
    includeDead: !0,
    summary: {
      id: "UnitsKilled",
      scope: "Player",
      delta: !0,
      counter: !0
    }
  }
}, {
  id: "uLost",
  category: "Military",
  trend: {
    loggerKey: "uLost",
    stepped: !0,
    includeDead: !0,
    lowerBetter: !0,
    summary: {
      id: "UnitsLost",
      scope: "Player",
      delta: !0,
      counter: !0
    }
  }
}, {
  id: "UnitsOwnedByType",
  category: "Military",
  kind: "bar",
  byType: "stock",
  lookup: "Units"
}, {
  id: "UnitsKilledByType",
  category: "Military",
  kind: "bar",
  byType: "event",
  eventKey: "kbt",
  majorsOnly: !0,
  lookup: "Units"
}, {
  id: "UnitsLostByType",
  category: "Military",
  kind: "bar",
  byType: "event",
  eventKey: "lbt",
  majorsOnly: !0,
  lookup: "Units"
}, {
  id: "CitiesConquered",
  category: "Military",
  trend: {
    loggerKey: "conqA",
    campaignFromAgeLocal: !0,
    stepped: !0,
    summary: {
      id: "CitiesConquered",
      scope: "Player",
      delta: !0
    }
  }
}, {
  id: "ratioConquest",
  category: "Military",
  trend: {
    ratioKey: {
      num: "conqA",
      den: "set",
      scale: 100,
      dp: 0,
      campaignSumNum: !0
    }
  }
}, {
  id: "trendRazed",
  category: "Military",
  trend: {
    loggerKey: "rz",
    stepped: !0,
    includeDead: !0
  }
}, {
  id: "trendIndDisp",
  category: "Military",
  trend: {
    loggerKey: "indDisp",
    stepped: !0,
    includeDead: !0
  }
}, {
  id: "liveLargestCities",
  category: "World",
  kind: "live",
  compute: function() {
    const rows = settlementRowsForCharts().slice();
    rows.sort((a, b) => b.pop - a.pop);
    const top = rows.slice(0, AMOUNT_DEPTH);
    return {
      labels: top.map(r => r.name),
      data: top.map(r => r.pop),
      colors: top.map(r => ownerColor({
        ownerPlayer: r.pid
      })),
      indexAxis: "y",
      valueTitle: metricKeyLabel("Population"),
      catTitle: ""
    };
  },
  settle: {
    amount: "pop",
    title: "Population"
  }
}, {
  id: "liveTopScience",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("sc", "Science"),
  settle: {
    amount: "sci",
    title: "Science"
  }
}, {
  id: "liveTopCulture",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("cu", "Culture"),
  settle: {
    amount: "cul",
    title: "Culture"
  }
}, {
  id: "liveTopGold",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("g", "goldNet"),
  settle: {
    amount: "gold",
    title: "goldNet"
  }
}, {
  id: "liveTopFood",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("fd", "Food"),
  settle: {
    amount: "food",
    title: "Food"
  }
}, {
  id: "liveTopProduction",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("pr", "Production"),
  settle: {
    amount: "prod",
    title: "Production"
  }
}, {
  id: "liveHappiest",
  category: "World",
  kind: "live",
  compute: () => computeTopByYield("hp", "yieldHappiness"),
  settle: {
    amount: "hap",
    title: "yieldHappiness"
  }
}, {
  id: "liveMostUrbanized",
  category: "World",
  kind: "live",
  compute: function() {
    const rows = [];
    for (const r of settlementRowsForCharts()) null == r.ud || isNaN(r.ud) || r.ud <= 0 || rows.push({
      name: r.name,
      n: r.ud,
      pid: r.pid
    });
    rows.sort((a, b) => b.n - a.n);
    const top = rows.slice(0, AMOUNT_DEPTH);
    if (!top.length) return {
      labels: [],
      data: [],
      colors: [],
      indexAxis: "y",
      valueTitle: "",
      catTitle: ""
    };
    return {
      labels: top.map(r => r.name),
      data: top.map(r => r.n),
      colors: top.map(r => ownerColor({
        ownerPlayer: r.pid
      })),
      indexAxis: "y",
      valueTitle: metricKeyLabel("ud"),
      catTitle: ""
    };
  },
  settle: {
    amount: "urb",
    title: "ud"
  }
}, {
  id: "liveSizeDist",
  category: "World",
  kind: "live",
  compute: function() {
    const counts = new Map;
    for (const r of settlementRowsForCharts()) {
      if (null == r.pop || isNaN(r.pop)) continue;
      const c = popBand(r.pop);
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    const res = sizeBars(SIZE_BAND_CODES, counts);
    if (!res) return {
      labels: [],
      data: [],
      colors: [],
      indexAxis: "y",
      valueTitle: "",
      catTitle: ""
    };
    return Object.assign(res, {
      indexAxis: "y",
      valueTitle: metricKeyLabel("set"),
      catTitle: metricKeyLabel("Population")
    });
  },
  settle: {
    title: "set",
    cat: "Population",
    dist: !0
  }
}, {
  id: "WondersOwnedByType",
  category: "World",
  kind: "board",
  byType: "stock",
  lookup: "Constructibles"
}, {
  id: "BuildingsOwnedByType",
  category: "World",
  kind: "bar",
  byType: "stock",
  lookup: "Constructibles"
}, {
  id: "ImprovementsOwnedByType",
  category: "World",
  kind: "bar",
  byType: "stock",
  lookup: "Constructibles"
}, {
  id: "DistrictsOwnedByType",
  category: "World",
  kind: "bar",
  byType: "stock",
  lookup: "Districts"
}, {
  id: "popShare",
  category: "World",
  trend: {
    ratioKey: {
      num: "tpop",
      denSum: "tpop",
      scale: 100,
      dp: 1
    }
  }
}, {
  id: "relSpread",
  category: "World",
  trend: {
    religionKey: "s",
    stepped: !0
  }
}, {
  id: "relPop",
  category: "World",
  trend: {
    religionKey: "p"
  }
} ];

function resolveLeaderTypeName(type) {
  return resolveTypeNameOrNull("Leaders", type) || prettifyType(type);
}

function ownerName(obj, fallback) {
  const pid = obj && obj.ownerPlayer;
  if (isAnonPid(pid)) return T("LOC_CHRONICLE_UNMET_NAME", unmetLetter(pid));
  if (isHistoricalView() && viewMode.store && viewMode.store.meta && viewMode.store.meta.players) {
    const rec = viewMode.store.meta.players[pid] || viewMode.store.meta.players[String(pid)];
    if (rec && rec.leader) return resolveLeaderTypeName(rec.leader);
  }
  if (isLiveGameContext()) try {
    const p = Players.get(pid);
    if (p && p.leaderName) return Locale.compose(p.leaderName);
  } catch (e) {}
  return fallback || `Player ${pid}`;
}

function ownerColor(obj) {
  const pid = obj && obj.ownerPlayer;
  if (isAnonPid(pid)) return function(pid) {
    if (!_anonColors) {
      _anonColors = new Map;
      const placed = [];
      try {
        for (const c of colorMap().values()) {
          const rgb = parseColor(c);
          rgb && placed.push(rgb);
        }
      } catch (e) {}
      let i = 0;
      for (const n of rivalLetters().keys()) {
        const rgb = disambiguate(ensureContrast(hslToRgb({
          h: ANON_HUES[i % ANON_HUES.length],
          s: .32,
          l: .62 - .08 * Math.floor(i / ANON_HUES.length)
        })), placed);
        placed.push(rgb), _anonColors.set(n, rgbCss(rgb)), i++;
      }
    }
    return _anonColors.get(Number(pid)) || "#9A9A9A";
  }(pid);
  try {
    const m = colorMap();
    if (m.has(pid)) return m.get(pid);
  } catch (e) {}
  let raw = "#B0B0B0";
  if (isLiveGameContext()) try {
    raw = UI.Player.getPrimaryColorValueAsString(pid);
  } catch (e) {} else {
    const n = Number(pid);
    raw = bankedPrimaryColor(pid) || (Number.isFinite(n) ? HIST_PALETTE[(n % HIST_PALETTE.length + HIST_PALETTE.length) % HIST_PALETTE.length] : raw);
  }
  return function(raw) {
    const rgb = parseColor(raw);
    return rgb ? rgbCss(ensureContrast(rgb)) : raw;
  }(raw);
}

function ownerColorSecondary(obj) {
  const pid = obj && obj.ownerPlayer;
  if (isHistoricalView() && viewMode.store && viewMode.store.meta && viewMode.store.meta.players) {
    const rec = viewMode.store.meta.players[pid] || viewMode.store.meta.players[String(pid)];
    if (rec && rec.sec) return rec.sec;
  }
  if (!isLiveGameContext()) return "#FFFFFF";
  try {
    return UI.Player.getSecondaryColorValueAsString(pid);
  } catch (e) {
    return "#FFFFFF";
  }
}

function resolveAgeMeta(ageKey, ageObj) {
  let ci = ageObj && null != ageObj.ci ? ageObj.ci : null, label = ageObj && ageObj.label ? ageObj.label : "";
  if (null == ci || !label) try {
    if ("undefined" != typeof GameInfo && GameInfo.Ages) for (const a of GameInfo.Ages) if (String(a.$hash) === String(ageKey) || a.AgeType === ageKey) {
      null == ci && (ci = a.ChronologyIndex), label || (label = a.AgeType);
      break;
    }
  } catch (e) {}
  return {
    ci: null != ci ? ci : 0,
    label: label || String(ageKey)
  };
}

function loggerValueOf(metric) {
  const r = metric.ratioKey;
  if (r) {
    const scale = null != r.scale ? r.scale : 1, dp = null != r.dp ? r.dp : 1, f = Math.pow(10, dp);
    return (v, all) => {
      if (!v || null == v[r.num]) return null;
      let den;
      if (r.denSum) {
        if (!all) return null;
        den = 0;
        for (const pid in all) isVisiblePid(pid) && all[pid] && null != all[pid][r.denSum] && (den += all[pid][r.denSum]);
      } else den = v[r.den];
      return null == den || 0 === den ? null : Math.round(scale * v[r.num] / den * f) / f;
    };
  }
  const key = metric.loggerKey;
  return v => v && null != v[key] ? v[key] : null;
}

const TURN_STEPS = [ 10, 20, 50, 100, 200, 500, 1e3 ], SHORT_SPAN_STEPS = [ 1, 2, 5 ];

function shortAgeName(full) {
  return /^[\u3400-\u9fff]/.test(full) ? full.charAt(0) : full.charAt(0) + ".";
}

function planTurnTicks(blocks, start, end, pxPerX, measure, em) {
  const labels = new Map, visible = [];
  for (const b of blocks) {
    const bEndX = b.offset + (b.maxT - b.minT);
    bEndX < start || b.offset > end || visible.push({
      b: b,
      lo: b.minT + (Math.max(start, b.offset) - b.offset),
      hi: b.minT + (Math.min(end, bEndX) - b.offset)
    });
  }
  if (!visible.length) return {
    values: [],
    labels: labels
  };
  const gap = .5 * em, turnText = t => String(Math.round(t)), numW = Math.max(...visible.map(v => measure(turnText(v.hi)))), step = (end - start < 3 * TURN_STEPS[0] ? SHORT_SPAN_STEPS.concat(TURN_STEPS) : TURN_STEPS).find(s => s * pxPerX >= numW + 2 * em) || TURN_STEPS[TURN_STEPS.length - 1], placed = [], tryPut = (x, lab) => {
    const px = x * pxPerX, half = (lab => Array.isArray(lab) ? Math.max(...lab.map(measure)) : measure(lab))(lab) / 2;
    for (const p of placed) if (px - half < p.r + gap && px + half > p.l - gap) return !1;
    return placed.push({
      l: px - half,
      r: px + half
    }), labels.set(x, lab), !0;
  }, xOf = (v, t) => v.b.offset + (t - v.b.minT);
  for (let i = visible.length - 1; i >= 0; i--) {
    const v = visible[i], tl = turnText(v.lo), x = xOf(v, v.lo);
    tryPut(x, [ v.b.label, tl ]) || tryPut(x, [ shortAgeName(v.b.label), tl ]) || tryPut(x, tl);
  }
  for (const v of visible) for (let t = Math.ceil(v.lo / step) * step; t <= v.hi; t += step) t > v.lo && tryPut(xOf(v, t), turnText(t));
  const last = visible[visible.length - 1];
  return last.hi > last.lo && !labels.has(xOf(last, last.hi)) && tryPut(xOf(last, last.hi), turnText(last.hi)), 
  {
    values: Array.from(labels.keys()).sort((a, z) => a - z),
    labels: labels
  };
}

function countTurnsWhere(hasData, layout, earliestCi) {
  let turnCount = 0, firstCi = null, firstT = null, firstAgeLabel = "";
  for (const L of layout) for (const t of L.turns) hasData(L.age.turns[t]) && (turnCount++, 
  null == firstCi && (firstCi = L.age.ci || 0, firstT = t, firstAgeLabel = L.age.label || L.age.key));
  const fromGameStart = function(firstCi, firstT, earliestCi) {
    return null != firstCi && null != earliestCi && firstCi === earliestCi && null != firstT && firstT <= 1;
  }(firstCi, firstT, earliestCi);
  return {
    turnCount: turnCount,
    firstCi: firstCi,
    firstT: firstT,
    firstAgeLabel: firstAgeLabel,
    fromGameStart: fromGameStart,
    lineOk: turnCount >= (fromGameStart ? 2 : 3),
    standOk: turnCount >= 1
  };
}

const NO_TURNS = {
  turnCount: 0,
  firstCi: null,
  firstT: null,
  firstAgeLabel: "",
  fromGameStart: !1,
  lineOk: !1,
  standOk: !1
};

function countLoggerTurns(metric, layout, earliestCi) {
  if (!layout || !layout.length || !metric.loggerKey && !metric.ratioKey) return NO_TURNS;
  const valueOf = loggerValueOf(metric);
  return countTurnsWhere(turnRow => {
    const p = turnRow && turnRow.p || {};
    for (const pid in p) if (isVisibleTrendPid(pid, metric) && null != valueOf(p[pid], p)) return !0;
    return !1;
  }, layout, earliestCi);
}

function countReligionTurns(metric, layout, earliestCi) {
  const key = metric.religionKey;
  return key && layout && layout.length ? countTurnsWhere(turnRow => {
    const rel = turnRow && turnRow.rel;
    for (const h in rel) if (rel[h] && null != rel[h][key] && isVisibleReligionHash(h)) return !0;
    return !1;
  }, layout, earliestCi) : NO_TURNS;
}

function probeTrend(trend) {
  if (!trend) return {
    standOk: !1,
    trendOk: !1
  };
  if (_probeTrendCache || (_probeTrendCache = new WeakMap), _probeTrendCache.has(trend)) return _probeTrendCache.get(trend);
  let counted = NO_TURNS;
  if (trend.religionKey || trend.loggerKey || trend.ratioKey) {
    const ctx = trendLayout(trend), layout = ctx ? ctx.layout : [], earliestCi = ctx ? ctx.earliestCi : null;
    counted = trend.religionKey ? countReligionTurns(trend, layout, earliestCi) : countLoggerTurns(trend, layout, earliestCi);
  }
  const result = {
    standOk: counted.standOk,
    trendOk: counted.lineOk
  };
  return _probeTrendCache.set(trend, result), result;
}

function trendAvailable(metric) {
  try {
    return !!(metric && metric.trend && probeTrend(metric.trend).trendOk);
  } catch (e) {
    return !1;
  }
}

function standAvailable(metric) {
  try {
    return !!(metric && metric.trend && probeTrend(metric.trend).standOk);
  } catch (e) {
    return !1;
  }
}

function majorPidsIn(layout, trend) {
  const pids = new Set;
  for (const L of layout) for (const t of L.turns) {
    const turnRow = L.age.turns[t], p = turnRow && turnRow.p || {};
    for (const pid in p) isVisibleTrendPid(pid, trend) && pids.add(pid);
  }
  return pids;
}

function makePlayerSeries(metric, pid) {
  const valueOf = loggerValueOf(metric), campaignPlain = !!metric.campaignFromAgeLocal, ratioSpec = metric.ratioKey, campaignRatio = !(!ratioSpec || !ratioSpec.campaignSumNum);
  let pastLocal = 0, lastLocal = null;
  return {
    value(turnRow) {
      const p = turnRow && turnRow.p || {}, row = p[pid];
      if (campaignRatio) {
        const r = function(row, ratioSpec, pastLocal) {
          const local = row && null != row[ratioSpec.num] ? row[ratioSpec.num] : null, den = row && null != row[ratioSpec.den] ? row[ratioSpec.den] : null;
          if (null == local || null == den || 0 === den) return {
            local: local,
            y: null
          };
          const scale = null != ratioSpec.scale ? ratioSpec.scale : 1, dp = null != ratioSpec.dp ? ratioSpec.dp : 1, f = Math.pow(10, dp);
          return {
            local: local,
            y: Math.round(scale * (pastLocal + local) / den * f) / f
          };
        }(row, ratioSpec, pastLocal);
        return null != r.local && (lastLocal = r.local), r.y;
      }
      const y = valueOf(row, p);
      return null == y ? null : campaignPlain ? (lastLocal = y, pastLocal + y) : y;
    },
    ageEnd() {
      null != lastLocal && (pastLocal += lastLocal), lastLocal = null;
    }
  };
}

function buildSeriesDatasets(metric, spec, ctx) {
  const empty = {
    datasets: [],
    start: 0,
    end: 0,
    blocks: [],
    turnCount: 0,
    startedLate: !1,
    firstAgeLabel: "",
    firstTurn: 0,
    gameLog: null
  };
  if (!ctx || !ctx.layout.length) return empty;
  const layout = ctx.layout, counted = spec.count(layout, ctx.earliestCi);
  if (!counted.lineOk) return empty;
  const {turnCount: turnCount, firstT: firstT, firstAgeLabel: firstAgeLabel, fromGameStart: fromGameStart} = counted, datasets = [];
  for (const key of spec.seriesKeys(layout)) {
    const reader = spec.reader(key), data = [];
    for (const L of layout) {
      for (const t of L.turns) {
        const y = reader.value(L.age.turns[t]);
        null == y || spec.unmetAt && spec.unmetAt(key, L.age.ci, t) || data.push({
          x: L.offset + (t - L.minT),
          y: y
        });
      }
      reader.ageEnd();
    }
    data.length && datasets.push(Object.assign({
      data: data,
      parsing: !1,
      pointRadius: 0,
      stepped: !!metric.stepped,
      tension: metric.stepped ? 0 : .15
    }, spec.style(key)));
  }
  const startedLate = !fromGameStart && null != firstT, blocks = layout.map(L => ({
    offset: L.offset,
    minT: L.minT,
    maxT: L.turns[L.turns.length - 1],
    ci: L.age.ci,
    label: prettifyType(L.age.label || L.age.key)
  }));
  let firstX = null, lastX = null;
  for (const ds of datasets) {
    if (!ds.data.length) continue;
    const a = ds.data[0].x, b = ds.data[ds.data.length - 1].x;
    (null == firstX || a < firstX) && (firstX = a), (null == lastX || b > lastX) && (lastX = b);
  }
  return {
    datasets: datasets,
    start: null != firstX ? firstX : 0,
    end: null != lastX ? lastX : ctx.end,
    blocks: blocks,
    turnCount: turnCount,
    startedLate: startedLate,
    firstAgeLabel: firstAgeLabel,
    firstTurn: null != firstT ? firstT : 0,
    gameLog: null
  };
}

function buildLoggerDatasets(metric) {
  if (metric.religionKey) return function(metric) {
    const key = metric.religionKey;
    if (!key) return {
      datasets: [],
      start: 0,
      end: 0,
      blocks: [],
      turnCount: 0,
      startedLate: !1,
      firstAgeLabel: "",
      firstTurn: 0,
      gameLog: null
    };
    const founders = new Map;
    return buildSeriesDatasets(metric, {
      count: (layout, earliestCi) => countReligionTurns(metric, layout, earliestCi),
      seriesKeys: layout => {
        const hashes = new Set;
        for (const L of layout) for (const t of L.turns) {
          const turnRow = L.age.turns[t], rel = turnRow && turnRow.rel;
          for (const h in rel) rel[h] && null != rel[h][key] && isVisibleReligionHash(h) && hashes.add(h);
        }
        return hashes;
      },
      reader: hash => function(key, hash) {
        let seen = !1;
        return {
          value(turnRow) {
            const rel = turnRow && turnRow.rel, raw = rel && rel[hash] && null != rel[hash][key] ? rel[hash][key] : null;
            return null != raw && (seen = !0), seen ? null != raw ? raw : 0 : null;
          },
          ageEnd() {}
        };
      }(key, hash),
      unmetAt: (hash, ci, t) => {
        if ("strict" !== unmetLevel) return !1;
        founders.has(hash) || founders.set(hash, religionMeta(hash).pid);
        const pid = founders.get(hash);
        return null != pid && isUnmetAt(pid, ci, t);
      },
      style: hash => {
        const meta = religionMeta(hash);
        return {
          label: religionChartName(meta),
          borderColor: meta.color,
          backgroundColor: meta.color
        };
      }
    }, ensureStoreLayout());
  }(metric);
  const splice = gameLogSplice(metric), out = buildSeriesDatasets(metric, {
    count: (layout, earliestCi) => countLoggerTurns(metric, layout, earliestCi),
    seriesKeys: layout => majorPidsIn(layout, metric),
    reader: pid => makePlayerSeries(metric, pid),
    unmetAt: isUnmetAt,
    style: pid => {
      const color = ownerColor({
        ownerPlayer: Number(pid)
      }), style = {
        label: ownerName({
          ownerPlayer: Number(pid)
        }),
        pid: Number(pid),
        borderColor: color,
        backgroundColor: color
      };
      if (splice) {
        const faded = function(color) {
          const c = parseColor(color);
          return c ? `rgba(${c.r},${c.g},${c.b},0.4)` : color;
        }(color);
        style.segment = {
          borderColor: c => {
            const x = c.p0.parsed.x;
            return x >= splice.ageX && x < splice.joinX ? faded : void 0;
          }
        };
      }
      return style;
    }
  }, splice ? splice.ctx : ensureStoreLayout());
  return splice && (out.gameLog = {
    joinTurn: splice.joinTurn,
    ageLabel: splice.ageLabel,
    only: splice.only
  }), out;
}

function gameLogSplice(trend) {
  if (!trend || !trend.summary || trend.religionKey || !trend.loggerKey || !function() {
    if (isHistoricalView()) return !1;
    try {
      return !!readSettings().gameLog;
    } catch (e) {
      return !1;
    }
  }()) return null;
  if (_gameLogSpliceCache || (_gameLogSpliceCache = new WeakMap), _gameLogSpliceCache.has(trend)) return _gameLogSpliceCache.get(trend);
  let s = null;
  try {
    s = function(trend) {
      const curCi = currentAgeCi();
      if (null == curCi) return null;
      const gl = function(spec) {
        if ("undefined" == typeof Game || !Game.Summary || "function" != typeof Game.Summary.getDataSets) return null;
        let objectMap, sets;
        try {
          objectMap = new Map, Game.Summary.getObjects().forEach(o => objectMap.set(o.ID, o)), 
          sets = Game.Summary.getDataSets(spec.id);
        } catch (e) {
          return null;
        }
        if (!sets || !sets.length) return null;
        const curTurn = null != Game.turn ? Game.turn : 1 / 0, series = [], turnSet = new Set;
        for (const ds of sets) {
          const o = null != ds.owner ? objectMap.get(ds.owner) : null;
          if (!o || o.type !== spec.scope || null == o.ownerPlayer || !ds.values || !ds.values.length) continue;
          if (!isVisibleMajorPid(o.ownerPlayer)) continue;
          const points = new Map;
          for (const pt of ds.values) null == pt.x || null == pt.y || pt.x > curTurn || (points.set(pt.x, pt.y), 
          turnSet.add(pt.x));
          points.size && series.push({
            pid: String(o.ownerPlayer),
            points: points
          });
        }
        const turns = Array.from(turnSet).sort((a, b) => a - b);
        if (!turns.length) return null;
        const byPid = new Map;
        for (const s of series) {
          const acc = byPid.get(s.pid) || new Map;
          let running = 0, last = null;
          for (const t of turns) spec.delta ? (running += s.points.get(t) || 0, acc.set(t, (acc.get(t) || 0) + running)) : (s.points.has(t) && (last = s.points.get(t)), 
          null != last && acc.set(t, (acc.get(t) || 0) + last));
          byPid.set(s.pid, acc);
        }
        return {
          turns: turns,
          byPid: byPid
        };
      }(trend.summary);
      if (!gl) return null;
      const base = ensureStoreLayout() || {
        store: null,
        layout: [],
        earliestCi: null,
        end: 0
      }, idx = base.layout.findIndex(L => (L.age.ci || 0) === curCi);
      if (idx < 0) return null;
      const cur = base.layout[idx], joinTurn = cur.turns[0], prefix = gl.turns.filter(t => t < joinTurn);
      if (!prefix.length) return null;
      const key = trend.loggerKey, counter = !!trend.summary.counter, before = new Map;
      if (counter) for (const L of base.layout) if (L !== cur) for (const t of L.turns) {
        const p = L.age.turns[t] && L.age.turns[t].p || {};
        for (const pid in p) p[pid] && null != p[pid][key] && before.set(pid, p[pid][key]);
      }
      const rows = {}, atJoin = new Map;
      for (const t of prefix) {
        const p = {};
        for (const [pid, vals] of gl.byPid) {
          const v = vals.get(t);
          null != v && (p[pid] = {
            [key]: (counter && before.get(pid) || 0) + v
          }, atJoin.set(pid, v));
        }
        rows[t] = {
          p: p
        };
      }
      for (const t of cur.turns) {
        const row = cur.age.turns[t];
        if (!counter || !row || !row.p) {
          rows[t] = row;
          continue;
        }
        const p = {};
        for (const pid in row.p) {
          const r = row.p[pid], off = atJoin.get(pid);
          p[pid] = r && null != r[key] && off ? Object.assign({}, r, {
            [key]: r[key] + off
          }) : r;
        }
        rows[t] = Object.assign({}, row, {
          p: p
        });
      }
      const turns = prefix.concat(cur.turns), minT = turns[0], maxT = turns[turns.length - 1], offset = cur.offset, layout = base.layout.slice();
      return layout[idx] = {
        age: Object.assign({}, cur.age, {
          turns: rows
        }),
        turns: turns,
        minT: minT,
        offset: offset
      }, {
        ctx: {
          store: base.store,
          layout: layout,
          earliestCi: layout[0].age.ci || 0,
          end: offset + (maxT - minT)
        },
        ageX: offset,
        joinX: offset + (joinTurn - minT),
        joinTurn: joinTurn,
        ageLabel: cur.age.label || cur.age.key,
        only: 0 === countLoggerTurns(trend, base.layout, base.earliestCi).turnCount
      };
    }(trend);
  } catch (e) {
    console.error(`${LOG} game-log fill failed (${e}) — showing Chronicle's log only`), 
    s = null;
  }
  return _gameLogSpliceCache.set(trend, s), s;
}

function trendLayout(trend) {
  const s = gameLogSplice(trend);
  return s ? s.ctx : ensureStoreLayout();
}

function trendSource(trend) {
  if (_trendSourceCache || (_trendSourceCache = new WeakMap), _trendSourceCache.has(trend)) return _trendSourceCache.get(trend);
  const src = buildLoggerDatasets(trend);
  return _trendSourceCache.set(trend, src), src;
}

function sourceLabel(src) {
  return src && src.gameLog && src.gameLog.only ? T("LOC_CHRONICLE_SOURCE_NATIVE") : T("LOC_CHRONICLE_SOURCE_LOGGER");
}

function gameLogNote(src) {
  const gl = src && src.gameLog;
  return gl ? T("LOC_CHRONICLE_GAMELOG_BEFORE", prettifyType(gl.ageLabel), gl.joinTurn) : "";
}

function metricLabel(metric) {
  return metricKeyLabel(metric.id);
}

function isPlayerAlive(pid) {
  if (isHistoricalView()) return !0;
  try {
    return !!Players.isAlive(Number(pid));
  } catch (e) {
    return !1;
  }
}

function buildStandings(trend, at) {
  if (at) return standingsAtTurn(trend, at);
  if (trend.religionKey) return function(trend) {
    const key = trend.religionKey, relCat = T("LOC_CHRONICLE_RELIGION"), empty = {
      labels: [],
      data: [],
      colors: [],
      indexAxis: "y",
      catTitle: relCat,
      signed: !1
    };
    if (!key) return empty;
    const rel = function() {
      const ctx = ensureStoreLayout();
      if (!ctx) return null;
      for (let i = ctx.layout.length - 1; i >= 0; i--) {
        const L = ctx.layout[i];
        for (let j = L.turns.length - 1; j >= 0; j--) {
          const row = L.age.turns[L.turns[j]];
          if (row && row.rel && Object.keys(row.rel).length) return row.rel;
        }
      }
      return null;
    }();
    if (!rel) return empty;
    const rows = [];
    for (const h in rel) {
      const y = rel[h] && rel[h][key];
      if (null == y) continue;
      if (!isVisibleReligionHash(h)) continue;
      const meta = religionMeta(h);
      rows.push({
        label: religionChartName(meta),
        value: y,
        color: meta.color
      });
    }
    if (rows.sort((a, b) => b.value - a.value), !rows.length) return empty;
    return {
      labels: rows.map(r => r.label),
      data: rows.map(r => r.value),
      colors: rows.map(r => r.color),
      indexAxis: "y",
      catTitle: relCat,
      signed: !1
    };
  }(trend);
  const includeDead = !!trend.includeDead, rows = [];
  for (const [pid, y] of function(trend) {
    const out = new Map, ctx = trendLayout(trend);
    if (!ctx || !ctx.layout.length) return out;
    for (const pid of majorPidsIn(ctx.layout, trend)) {
      const reader = makePlayerSeries(trend, pid);
      let last = null;
      for (const L of ctx.layout) {
        for (const t of L.turns) {
          const y = reader.value(L.age.turns[t]);
          null != y && (last = y);
        }
        reader.ageEnd();
      }
      null != last && out.set(Number(pid), last);
    }
    return out;
  }(trend)) {
    if (!includeDead && !isPlayerAlive(pid)) continue;
    const owner = {
      ownerPlayer: pid
    };
    rows.push({
      pid: Number(pid),
      label: ownerName(owner),
      value: y,
      color: ownerColor(owner)
    });
  }
  return rows.sort(trend.lowerBetter ? (a, b) => a.value - b.value : (a, b) => b.value - a.value), 
  {
    labels: rows.map(r => r.label),
    data: rows.map(r => r.value),
    colors: rows.map(r => r.color),
    pids: rows.map(r => r.pid),
    indexAxis: "y",
    catTitle: "",
    signed: !!trend.signed
  };
}

function sourceXAt(src, pos) {
  for (const b of src && src.blocks || []) if (b.ci === pos.ci && pos.t >= b.minT && pos.t <= b.maxT) return b.offset + (pos.t - b.minT);
  return null;
}

function valueAtOrBefore(data, x) {
  let lo = 0, hi = data.length - 1, y = null;
  for (;lo <= hi; ) {
    const mid = lo + hi >> 1;
    data[mid].x <= x + 1e-9 ? (y = data[mid].y, lo = mid + 1) : hi = mid - 1;
  }
  return y;
}

function standingsAtTurn(trend, at) {
  const src = trendSource(trend);
  if (!src || !src.datasets || !src.datasets.length) return null;
  const x = sourceXAt(src, at.pos);
  if (null == x) return null;
  const rows = [];
  for (const ds of src.datasets) {
    const y = valueAtOrBefore(ds.data, x);
    null != y && isFinite(Number(y)) && ((null == ds.pid || trend.includeDead || at.living.has(Number(ds.pid))) && rows.push({
      pid: null != ds.pid ? Number(ds.pid) : null,
      label: ds.label,
      value: Number(y),
      color: ds.borderColor
    }));
  }
  return rows.length ? (rows.sort(trend.lowerBetter ? (a, b) => a.value - b.value : (a, b) => b.value - a.value), 
  {
    labels: rows.map(r => r.label),
    data: rows.map(r => r.value),
    colors: rows.map(r => r.color),
    pids: rows.map(r => r.pid),
    indexAxis: "y",
    catTitle: trend.religionKey ? T("LOC_CHRONICLE_RELIGION") : "",
    signed: !!trend.signed
  }) : null;
}

const BASE_RELIGION_TYPES = [ "RELIGION_BUDDHISM", "RELIGION_CATHOLICISM", "RELIGION_CONFUCIANISM", "RELIGION_HINDUISM", "RELIGION_ISLAM", "RELIGION_JUDAISM", "RELIGION_ORTHODOXY", "RELIGION_PROTESTANTISM", "RELIGION_SHINTO", "RELIGION_SIKHISM", "RELIGION_TAOISM", "RELIGION_ZOROASTRIANISM", "RELIGION_CUSTOM_1", "RELIGION_CUSTOM_2", "RELIGION_CUSTOM_3", "RELIGION_CUSTOM_4", "RELIGION_CUSTOM_5", "RELIGION_CUSTOM_6", "RELIGION_CUSTOM_7", "RELIGION_CUSTOM_8", "RELIGION_CUSTOM_9", "RELIGION_CUSTOM_10", "RELIGION_CUSTOM_11", "RELIGION_CUSTOM_12" ];

function hash32Eq(a, b) {
  if (null == a || null == b) return !1;
  if (a === b || String(a) === String(b)) return !0;
  const na = Number(a), nb = Number(b);
  return !(!Number.isFinite(na) || !Number.isFinite(nb)) && (na === nb || ((0 | na) == (0 | nb) || na >>> 0 == nb >>> 0));
}

function typeHash(type) {
  try {
    if ("undefined" != typeof Database && "function" == typeof Database.makeHash) return Database.makeHash(type);
  } catch (e) {}
  return null;
}

function bankedRelLookup(map, hash) {
  if (!map) return null;
  if (null != map[String(hash)]) return map[String(hash)];
  if (null != map[hash]) return map[hash];
  for (const k in map) if (hash32Eq(k, hash) && null != map[k]) return map[k];
  return null;
}

function isLiveGameContext() {
  if (isHistoricalView()) return !1;
  try {
    return "undefined" != typeof Game && null != Game && "undefined" != typeof Players && null != Players && "function" == typeof Players.getAlive;
  } catch (e) {
    return !1;
  }
}

function religionStockName(type) {
  if (!type) return null;
  try {
    if ("undefined" != typeof GameInfo && GameInfo.Religions) {
      const def = GameInfo.Religions.lookup ? GameInfo.Religions.lookup(type) : null;
      if (def && def.Name) {
        const n = Locale.compose(def.Name);
        if (n && n.trim() && 0 !== String(n).indexOf("LOC_")) return n;
      }
      for (const r of GameInfo.Religions) if (r && r.ReligionType === type && r.Name) {
        const n = Locale.compose(r.Name);
        if (n && n.trim() && 0 !== String(n).indexOf("LOC_")) return n;
        break;
      }
    }
  } catch (e) {}
  try {
    const locKey = 0 === String(type).indexOf("RELIGION_CUSTOM_") ? "LOC_RELIGION_CUSTOM_NAME" : "LOC_" + type + "_NAME";
    if ("undefined" != typeof Locale && "function" == typeof Locale.compose) {
      const n = Locale.compose(locKey);
      if (n && n.trim() && String(n) !== locKey && 0 !== String(n).indexOf("LOC_")) return n;
    }
  } catch (e) {}
  return prettifyType(type);
}

function religionMeta(hash) {
  let name = `Religion ${hash}`, pid = null, type = null;
  try {
    const store = loadLoggerStore();
    type = function(hash) {
      try {
        const store = loadLoggerStore();
        if (store && store.relTypes) {
          const t = store.relTypes[String(hash)] || store.relTypes[hash];
          if (t) return t;
          for (const k in store.relTypes) if (hash32Eq(k, hash)) return store.relTypes[k];
        }
      } catch (e) {}
      try {
        if ("undefined" != typeof GameInfo && GameInfo.Religions) for (const r of GameInfo.Religions) if (r) {
          if (hash32Eq(r.$hash, hash)) return r.ReligionType || null;
          if (r.ReligionType) {
            const h = typeHash(r.ReligionType);
            if (null != h && hash32Eq(h, hash)) return r.ReligionType;
          }
        }
      } catch (e) {}
      for (const t of BASE_RELIGION_TYPES) {
        const h = typeHash(t);
        if (null != h && hash32Eq(h, hash)) return t;
      }
      return null;
    }(hash);
    const live = isLiveGameContext();
    if (live && type && (pid = function(type) {
      if (!type || !isLiveGameContext()) return null;
      try {
        if (Game.Religion && "function" == typeof Game.Religion.getPlayerFromReligion) {
          const f = Game.Religion.getPlayerFromReligion(type);
          if (null != f && f >= 0) return f;
        }
      } catch (e) {}
      try {
        const alive = Players.getAlive() || [];
        for (const p of alive) {
          if (!p || !p.isMajor || !p.Religion) continue;
          if ("function" == typeof p.Religion.hasCreatedReligion && !p.Religion.hasCreatedReligion()) continue;
          if ("function" != typeof p.Religion.getReligionType) continue;
          const tid = p.Religion.getReligionType();
          if (null != tid) {
            if (hash32Eq(tid, type) || tid === type) return p.id;
            try {
              if ("undefined" != typeof GameInfo && GameInfo.Religions) {
                const def = GameInfo.Religions.lookup(tid);
                if (def && def.ReligionType === type) return p.id;
              }
            } catch (e) {}
          }
        }
      } catch (e) {}
      return null;
    }(type)), null == pid && store) {
      const bf = bankedRelLookup(store.relFounders, hash);
      if (null != bf && "" !== bf) {
        const n = Number(bf);
        Number.isFinite(n) && (pid = n);
      }
    }
    let named = !1;
    if (live && null != pid) try {
      const pl = Players.get(pid), nm = pl && pl.Religion ? resolvePlayerReligionName(pl.Religion) : null;
      nm && (name = nm, named = !0);
    } catch (e) {}
    if (!named && store) {
      const rn = bankedRelLookup(store.relNames, hash);
      rn && !isSyntheticReligionLabel(rn) && (name = String(rn).trim(), named = !0);
    }
    if (!named && type) {
      const sn = religionStockName(type);
      sn && sn.trim() && (name = sn);
    }
  } catch (e) {}
  return {
    name: name,
    pid: pid,
    color: null != pid ? ownerColor({
      ownerPlayer: pid
    }) : "#B0B0B0",
    type: type
  };
}

function religionChartName(meta) {
  return null != meta.pid && isAnonPid(meta.pid) ? T("LOC_CHRONICLE_UNMET_RELIGION", unmetLetter(meta.pid)) : meta.name;
}

function currentAgeCi() {
  if (isHistoricalView()) {
    const ages = viewMode.store.ages || {};
    let last = null;
    for (const k of Object.keys(ages)) {
      const ci = resolveAgeMeta(k, ages[k]).ci;
      (null == last || ci > last) && (last = ci);
    }
    return last;
  }
  try {
    if ("undefined" != typeof Game && null != Game.age) return resolveAgeMeta(String(Game.age), null).ci;
  } catch (e) {}
  return null;
}

function prettifyType(type) {
  return typeDisplayName(type) || prettifyTypeEnglish(type);
}

const RES_CLASS_IDS = [ "BONUS", "CITY", "EMPIRE", "TREASURE", "FACTORY" ];

function resolveTypeName(table, type) {
  if (null == type || "" === String(type).trim()) return T("LOC_CHRONICLE_UNKNOWN");
  try {
    const def = GameInfo[table] && GameInfo[table].lookup(type);
    if (def && def.Name) {
      const name = Locale.compose(def.Name);
      if (name && name.trim()) return name;
    }
  } catch (e) {}
  const pretty = prettifyType(type);
  return pretty && pretty.trim() ? pretty : String(type).trim();
}

function readByTypeData(metric) {
  const rows = [], rawTypes = new Set;
  if ("event" === metric.byType) {
    const map = function(eventKey) {
      const store = loadLoggerStore();
      if (!store || !eventKey) return {};
      const m = store[eventKey];
      return m && "object" == typeof m ? m : {};
    }(metric.eventKey);
    for (const pid in map) if ((!metric.majorsOnly || isMajorPid(pid)) && isVisiblePid(pid)) for (const type in map[pid]) {
      const val = map[pid][type];
      null != val && ("26" !== type && (rows.push({
        pid: Number(pid),
        type: type,
        val: val
      }), rawTypes.add(type)));
    }
  } else {
    const cur = new Map, livePids = new Set;
    if (!isHistoricalView()) {
      const live = function(metricId) {
        if (!_stockSnapshotCache) {
          let snap = null;
          try {
            const log = "undefined" != typeof globalThis && globalThis.ozqChronicleLog || "undefined" != typeof window && window.ozqChronicleLog;
            if (log && "function" == typeof log.snapshotStock) if (unitFogOn) {
              const lp = localPlayerId();
              lp >= 0 ? snap = log.snapshotStock({
                unitVisionLocalPid: lp
              }) : (snap = log.snapshotStock(), snap && "object" == typeof snap && (snap = Object.assign({}, snap), 
              snap.UnitsOwnedByType = {}));
            } else snap = log.snapshotStock();
          } catch (e) {}
          _stockSnapshotCache = snap || {};
        }
        return _stockSnapshotCache[metricId] || {};
      }(metric.id);
      for (const pid in live) if (livePids.add(Number(pid)), isVisiblePid(pid)) for (const type in live[pid]) cur.set(`${pid}|${type}`, live[pid][type]);
      try {
        for (const p of Players.getAlive()) p && p.isMajor && livePids.add(p.id);
      } catch (e) {}
    }
    for (const r of function(metricId) {
      const rows = [], store = loadLoggerStore();
      if (!store || !store.ages) return rows;
      const curCi = currentAgeCi();
      for (const k of Object.keys(store.ages)) {
        const meta = resolveAgeMeta(k, store.ages[k]);
        if (null != curCi && meta.ci !== curCi) continue;
        const bt = store.ages[k].bt && store.ages[k].bt[metricId];
        if (bt) for (const pid in bt) for (const type in bt[pid]) null != bt[pid][type] && rows.push({
          pid: Number(pid),
          type: type,
          val: bt[pid][type]
        });
      }
      return rows;
    }(metric.id)) {
      if (livePids.has(r.pid)) continue;
      if (!isVisiblePid(r.pid)) continue;
      if (unitFogOn && "UnitsOwnedByType" === metric.id) {
        const lp = localPlayerId();
        if (lp < 0 || Number(r.pid) !== lp) continue;
      }
      const k = `${r.pid}|${r.type}`;
      cur.set(k, r.val);
    }
    for (const [k, val] of cur) {
      const sep = k.indexOf("|");
      rows.push({
        pid: Number(k.slice(0, sep)),
        type: k.slice(sep + 1),
        val: val
      }), rawTypes.add(k.slice(sep + 1));
    }
  }
  const canon = function(types, table) {
    const stripNum = id => {
      const tk = String(id).split("_");
      for (;tk.length > 1 && /^\d+$/.test(tk[tk.length - 1]); ) tk.pop();
      return tk.join("_");
    }, groups = new Map;
    for (const t of types) {
      const base = stripNum(t);
      groups.has(base) || groups.set(base, []), groups.get(base).push(t);
    }
    const out = new Map;
    for (const [base, group] of groups) {
      const canon = group.find(t => t === base) || group.slice().sort((a, b) => a.length - b.length)[0], canonName = resolveTypeName(table, canon);
      for (const t of group) out.set(t, resolveTypeName(table, t) === canonName ? canon : t);
    }
    return out;
  }([ ...rawTypes ], metric.lookup), perPlayer = new Map, playerTotal = new Map, typeTotal = new Map;
  for (const {pid: pid, type: type, val: val} of rows) {
    const t = canon.get(type) || type;
    let m = perPlayer.get(pid);
    m || (m = new Map, perPlayer.set(pid, m)), m.set(t, (m.get(t) || 0) + val), playerTotal.set(pid, (playerTotal.get(pid) || 0) + val), 
    typeTotal.set(t, (typeTotal.get(t) || 0) + val);
  }
  const players = [ ...perPlayer.keys() ].sort((a, b) => (playerTotal.get(b) || 0) - (playerTotal.get(a) || 0));
  return {
    perPlayer: perPlayer,
    players: players,
    typeTotal: typeTotal
  };
}

function byTypeNote(metric) {
  return "event" === metric.byType ? T("LOC_CHRONICLE_NOTE_EVENT") : T("LOC_CHRONICLE_NOTE_STOCK");
}

function buildBarChart(metric, page) {
  page = page || 0;
  const {perPlayer: perPlayer, players: players, typeTotal: typeTotal} = readByTypeData(metric), sorted = [ ...typeTotal.keys() ].sort((a, b) => (typeTotal.get(b) || 0) - (typeTotal.get(a) || 0)), shown = sorted.slice(12 * page, 12 * page + 12), nameMap = function(types, table) {
    const byName = new Map;
    for (const t of types) {
      const n = resolveTypeName(table, t);
      byName.has(n) || byName.set(n, []), byName.get(n).push(t);
    }
    const out = new Map;
    for (const [name, group] of byName) {
      if (1 === group.length) {
        out.set(group[0], name);
        continue;
      }
      const tokens = group.map(t => String(t).split("_"));
      let common = 0;
      for (;tokens.every(tk => null != tk[common] && tk[common] === tokens[0][common]); ) common++;
      group.forEach((t, i) => {
        const prefix = tokens[i].slice(common).join(" ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        out.set(t, prefix && prefix !== name ? `${prefix} ${name}` : name);
      });
    }
    return out;
  }(sorted, metric.lookup);
  return {
    labels: shown.map(t => nameMap.get(t)),
    datasets: players.map(pid => {
      const tally = perPlayer.get(pid), color = ownerColor({
        ownerPlayer: pid
      });
      return {
        label: ownerName({
          ownerPlayer: pid
        }),
        data: shown.map(t => tally.get(t) || 0),
        backgroundColor: color,
        borderColor: color
      };
    })
  };
}

function barPageCount(metric) {
  const {typeTotal: typeTotal} = readByTypeData(metric);
  return Math.max(1, Math.ceil(typeTotal.size / 12));
}

function playerCities(p) {
  try {
    if (p && p.Cities && "function" == typeof p.Cities.getCities) return p.Cities.getCities() || [];
  } catch (e) {}
  return [];
}

function cityName(c) {
  try {
    return Locale.compose(c.name);
  } catch (e) {
    return String(c && c.name);
  }
}

function bankedSettlementRows() {
  if (!isHistoricalView() || !viewMode || !viewMode.store) return [];
  const ss = viewMode.store.ss;
  if (!ss || !ss.length) return [];
  const out = [];
  for (const r of ss) r && null != r.p && !isNaN(r.p) && out.push({
    name: null != r.n && "" !== r.n ? r.n : T("LOC_CHRONICLE_SETTLEMENT"),
    pop: r.p,
    urb: r.u,
    ud: r.ud,
    pid: r.o,
    yields: {
      pr: r.pr,
      g: r.g,
      sc: r.sc,
      cu: r.cu,
      hp: r.hp,
      fd: r.fd
    }
  });
  return out;
}

function settlementRowsForCharts() {
  return isHistoricalView() ? bankedSettlementRows() : function() {
    const rows = [];
    if (!isLiveGameContext()) return rows;
    try {
      for (const p of Players.getAlive()) if (p) for (const c of playerCities(p)) try {
        const revealed = isSettlementRevealed(c);
        if (!settlementShown(p.id, revealed)) continue;
        const pop = c.population;
        if (null == pop || isNaN(pop)) continue;
        let urb;
        try {
          urb = c.urbanPopulation;
        } catch (e) {
          urb = null;
        }
        const name = revealed && !isAnonPid(p.id) ? cityName(c) : settlementLabel(p.id, "", GameplayMap.getIndexFromLocation(c.location), revealed);
        rows.push({
          name: name,
          pop: pop,
          urb: urb,
          ud: cityUrbanDistricts(c),
          pid: p.id,
          yields: cityYields(c)
        });
      } catch (e) {}
    } catch (e) {}
    return rows;
  }();
}

const SIZE_BAR_COLORS = {
  1: "#F0DDA0",
  2: "#E0C06A",
  3: "#C9A94E",
  4: "#B0893A",
  5: "#8C6522"
};

function sizeBars(codes, counts) {
  let any = !1;
  for (const n of counts.values()) n && (any = !0);
  return any ? {
    labels: codes.map(sizeBandLabel),
    data: codes.map(c => counts.get(c) || 0),
    colors: codes.map(c => SIZE_BAR_COLORS[c]),
    keys: codes.map(c => "b" + c),
    subs: null,
    pids: null
  } : null;
}

const settleTrends = new Map;

function settleTrend(metric) {
  let t = settleTrends.get(metric);
  return t || settleTrends.set(metric, t = {
    settle: metric.settle
  }), t;
}

let _settleLogCache = null;

function settleLog() {
  const ctx = ensureStoreLayout(), store = ctx && ctx.store, mp = store ? mapLogOf(store) : null;
  if (!mp) return null;
  let F = _settleLogCache;
  if (!F || F.mp !== mp || F.n !== mp.f.length) {
    const pos = mp.f.map(k => {
      const at = k.lastIndexOf(":"), a = store.ages && store.ages[k.slice(0, at)];
      return {
        ci: a && null != a.ci ? a.ci : null,
        t: Number(k.slice(at + 1))
      };
    });
    F = _settleLogCache = {
      mp: mp,
      n: mp.f.length,
      pos: pos,
      st: mapLogState()
    };
  }
  return F;
}

const settleLayer = settle => settle.dist ? "sPop" : "urb" === settle.amount ? "district" : AMOUNT_LAYER;

function isSettleRace(metric) {
  if (!metric || !metric.settle) return !1;
  const F = settleLog();
  return !(!F || !F.mp.l[settleLayer(metric.settle)]);
}

function settleStandings(trend, at) {
  const F = settleLog(), lay = F && F.mp.l[settleLayer(trend.settle)], fi = F ? function(F, pos) {
    if (!pos) return F.mp.f.length - 1;
    let best = -1;
    return F.pos.forEach((p, fi) => {
      null != p.ci && (p.ci < pos.ci || p.ci === pos.ci && p.t <= pos.t) && (best = fi);
    }), best;
  }(F, at && at.pos) : -1;
  if (!lay || fi < (lay.s || 0)) return null;
  const st = mapLogAdvance(F.mp, F.st, fi), val = (id, i) => {
    const cur = st.L[id], c = cur ? cur instanceof Map ? cur.get(i) : cur[i] : 0;
    return c ? F.mp.l[id].v[c - 1] : null;
  };
  if (trend.settle.dist) {
    const counts = new Map;
    for (const i of (st.L.sPop || new Map).keys()) {
      const c = val("sPop", i);
      null == c || fogOn && !settlementShown(val("owner", i), 1 === val("revealed", i)) || counts.set(c, (counts.get(c) || 0) + 1);
    }
    const res = sizeBars(SIZE_BAND_CODES, counts);
    return res && Object.assign(res, {
      indexAxis: "y",
      catTitle: ""
    });
  }
  const cur = mapAmounts(F.mp, st.L, trend.settle.amount), rows = mapAmountOrder(cur.keys(), i => cur.get(i)).filter(([i]) => !fogOn || settlementShown(val("owner", i), 1 === val("revealed", i))).slice(0, AMOUNT_DEPTH);
  if (!rows.length) return null;
  const owners = rows.map(([i]) => val("owner", i));
  return {
    labels: rows.map(([i], r) => settlementLabel(owners[r], val("sName", i) || "?", i, !fogOn || 1 === val("revealed", i))),
    data: rows.map(([, v]) => v),
    colors: owners.map(o => null != o ? ownerColor({
      ownerPlayer: o
    }) : "#B0B0B0"),
    keys: rows.map(([i], r) => "s" + i + ":" + owners[r]),
    subs: owners.map(o => null != o && isVisiblePid(o) ? ownerName({
      ownerPlayer: o
    }, (o => {
      const ip = val("ipName", o);
      if (ip) return ip;
      for (const [i] of st.L.sCap || []) if (val("owner", i) === o && 1 & val("sCap", i)) return val("sName", i);
      return null;
    })(o)) : ""),
    pids: null,
    indexAxis: "y",
    catTitle: "",
    signed: !0
  };
}

const YIELD_BOARD_TOP_N = AMOUNT_DEPTH;

function computeTopByYield(key, valueTitleKey) {
  const rows = [];
  for (const r of settlementRowsForCharts()) {
    const v = r.yields ? r.yields[key] : void 0;
    null == v || isNaN(v) || rows.push({
      name: r.name,
      val: v,
      pid: r.pid
    });
  }
  rows.sort((a, b) => b.val - a.val);
  const top = rows.slice(0, YIELD_BOARD_TOP_N);
  return top.length ? {
    labels: top.map(r => r.name),
    data: top.map(r => r.val),
    colors: top.map(r => ownerColor({
      ownerPlayer: r.pid
    })),
    indexAxis: "y",
    valueTitle: metricKeyLabel(valueTitleKey),
    catTitle: ""
  } : {
    labels: [],
    data: [],
    colors: [],
    indexAxis: "y",
    valueTitle: "",
    catTitle: ""
  };
}

const AXIS_TICK = "#C9BFA6", FOOTER_LINE_STYLE = "height:1.3rem;line-height:1.3rem;flex-shrink:0;width:100%;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-sizing:border-box", NOTE_BASE_STYLE = FOOTER_LINE_STYLE + ";color:#B7A987;font-size:0.85rem;letter-spacing:0.04em", HINT_LINE_STYLE = FOOTER_LINE_STYLE + ";color:#8A7F63;font-size:0.78rem;opacity:0.9";

function axisTitle(text) {
  return text ? {
    display: !0,
    text: text,
    color: AXIS_TICK
  } : {
    display: !1
  };
}

function parseColor(c) {
  if ("string" != typeof c) return null;
  let m = c.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return {
      r: n >> 16 & 255,
      g: n >> 8 & 255,
      b: 255 & n
    };
  }
  if (m = c.match(/^#([0-9a-f]{3})$/i), m) {
    const s = m[1];
    return {
      r: parseInt(s[0] + s[0], 16),
      g: parseInt(s[1] + s[1], 16),
      b: parseInt(s[2] + s[2], 16)
    };
  }
  if (m = c.match(/rgba?\(([^)]+)\)/i), m) {
    const p = m[1].split(",").map(x => parseFloat(x));
    return {
      r: p[0] || 0,
      g: p[1] || 0,
      b: p[2] || 0
    };
  }
  return null;
}

const CHART_BG_RGB = {
  r: 22,
  g: 19,
  b: 14
}, MIN_CONTRAST = 2.4;

function relLuminance(rgb) {
  const chan = v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
  return .2126 * chan(rgb.r) + .7152 * chan(rgb.g) + .0722 * chan(rgb.b);
}

function contrastRatio(a, b) {
  const la = relLuminance(a), lb = relLuminance(b);
  return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}

function rgbToHsl({r: r, g: g, b: b}) {
  r /= 255, g /= 255, b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  const l = (mx + mn) / 2;
  return 0 !== d && (h = mx === r ? (g - b) / d % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4, 
  h *= 60, h < 0 && (h += 360)), {
    h: h,
    s: 0 === d ? 0 : d / (1 - Math.abs(2 * l - 1)),
    l: l
  };
}

function hslToRgb({h: h, s: s, l: l}) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  return h < 60 ? (r = c, g = x) : h < 120 ? (r = x, g = c) : h < 180 ? (g = c, b = x) : h < 240 ? (g = x, 
  b = c) : h < 300 ? (r = x, b = c) : (r = c, b = x), {
    r: Math.round(255 * (r + m)),
    g: Math.round(255 * (g + m)),
    b: Math.round(255 * (b + m))
  };
}

function rgbCss(rgb) {
  return `rgb(${rgb.r},${rgb.g},${rgb.b})`;
}

function ensureContrast(rgb) {
  if (contrastRatio(rgb, CHART_BG_RGB) >= MIN_CONTRAST) return rgb;
  const hsl = rgbToHsl(rgb);
  let out = rgb;
  for (let L = hsl.l; L <= .95 && (out = hslToRgb({
    h: hsl.h,
    s: hsl.s,
    l: L
  }), !(contrastRatio(out, CHART_BG_RGB) >= MIN_CONTRAST)); L += .03) ;
  return out;
}

const MIN_COLOR_DIST = 90;

function colorDist(a, b) {
  const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function tooClose(rgb, placed) {
  for (const p of placed) if (colorDist(rgb, p) < MIN_COLOR_DIST) return !0;
  return !1;
}

const NUDGE_L_CAP = .78;

function disambiguate(rgb, placed) {
  if (!tooClose(rgb, placed)) return rgb;
  const hsl = rgbToHsl(rgb), s = hsl.s, baseL = Math.min(NUDGE_L_CAP, hsl.l);
  let prefer = 1, nearH = null, best = 1 / 0;
  for (const p of placed) {
    const d = colorDist(rgb, p);
    d < best && (best = d, nearH = rgbToHsl(p).h);
  }
  if (null != nearH) {
    prefer = (hsl.h - nearH + 540) % 360 - 180 >= 0 ? 1 : -1;
  }
  if (hsl.l >= .55) for (const dL of [ -.06, -.1, -.14, -.18, -.22, .04, .08 ]) {
    const L = Math.min(NUDGE_L_CAP, Math.max(.48, baseL + dL)), cand = ensureContrast(hslToRgb({
      h: hsl.h,
      s: s,
      l: L
    }));
    if (!tooClose(cand, placed)) return cand;
  }
  for (let step = 1; step <= 4; step++) for (const dir of [ prefer, -prefer ]) {
    const cand = ensureContrast(hslToRgb({
      h: (hsl.h + dir * step * 8 + 360) % 360,
      s: s,
      l: baseL
    }));
    if (!tooClose(cand, placed)) return cand;
  }
  for (const dL of [ .06, -.06, .12, -.12, .18, -.18 ]) {
    const L = Math.min(NUDGE_L_CAP, Math.max(.35, baseL + dL)), cand = ensureContrast(hslToRgb({
      h: hsl.h,
      s: s,
      l: L
    }));
    if (!tooClose(cand, placed)) return cand;
  }
  for (let step = 1; step <= 5; step++) for (const dir of [ prefer, -prefer ]) {
    const cand = ensureContrast(hslToRgb({
      h: (hsl.h + dir * step * 15 + 360) % 360,
      s: s,
      l: Math.min(NUDGE_L_CAP, Math.max(.4, baseL))
    }));
    if (!tooClose(cand, placed)) return cand;
  }
  return rgb;
}

const HIST_PALETTE = [ "#E8C547", "#5BA3D9", "#D96B6B", "#6BCB77", "#C77DFF", "#FF9F43", "#2ED9A8", "#F368E0", "#B0B0B0" ];

let colorMapCache = null;

function bankedPrimaryColor(pid) {
  if (!(isHistoricalView() && viewMode && viewMode.store && viewMode.store.meta)) return null;
  const players = viewMode.store.meta.players;
  if (!players) return null;
  const rec = players[pid] || players[String(pid)];
  return rec && rec.pri ? rec.pri : null;
}

function colorMap() {
  if (colorMapCache) return colorMapCache;
  const map = new Map, placed = [];
  let pids = [];
  if (isHistoricalView() && viewMode.store && viewMode.store.ages) {
    const seen = new Set;
    for (const k in viewMode.store.ages) {
      const turns = viewMode.store.ages[k].turns || {};
      for (const t in turns) {
        const turnRow = turns[t], p = turnRow && turnRow.p || {};
        for (const pid in p) seen.add(Number(pid));
      }
    }
    try {
      const f = viewMode.store.relFounders;
      if (f) for (const k in f) {
        const n = Number(f[k]);
        Number.isFinite(n) && seen.add(n);
      }
    } catch (e) {}
    try {
      const ss = viewMode.store.ss;
      if (ss) for (const r of ss) if (r && null != r.o) {
        const n = Number(r.o);
        Number.isFinite(n) && seen.add(n);
      }
    } catch (e) {}
    pids = [ ...seen ];
  } else if (isLiveGameContext()) try {
    pids = Players.getAlive().filter(p => p).map(p => p.id);
  } catch (e) {}
  pids.sort((a, b) => a - b);
  let pi = 0;
  for (const pid of pids) {
    let raw = "#B0B0B0";
    if (isHistoricalView() || !isLiveGameContext()) {
      const banked = bankedPrimaryColor(pid);
      raw = banked || HIST_PALETTE[pi % HIST_PALETTE.length];
    } else try {
      raw = UI.Player.getPrimaryColorValueAsString(pid);
    } catch (e) {}
    pi++;
    const rgb = parseColor(raw);
    if (!rgb) {
      map.set(pid, raw);
      continue;
    }
    const finalRgb = disambiguate(ensureContrast(rgb), placed);
    placed.push(finalRgb), map.set(pid, rgbCss(finalRgb));
  }
  return colorMapCache = map, map;
}

let activeChart = null;

function scrubRelativePos(e, chart) {
  if ("undefined" != typeof Chart && Chart.helpers && "function" == typeof Chart.helpers.getRelativePosition) return Chart.helpers.getRelativePosition(e, chart);
  const rect = chart.canvas.getBoundingClientRect(), w = rect.right - rect.left, h = rect.bottom - rect.top;
  return w > 0 && h > 0 ? {
    x: (e.clientX - rect.left) * (chart.width / w),
    y: (e.clientY - rect.top) * (chart.height / h)
  } : {
    x: 0,
    y: 0
  };
}

function scrubValueAtOrBeforeX(data, x) {
  if (!data || !data.length) return null;
  let y = null;
  for (let i = 0; i < data.length && data[i].x <= x + 1e-9; i++) y = data[i].y;
  return y;
}

function scrubCollectItems(chart, x, state) {
  const items = [], datasets = chart.data.datasets || [];
  for (let di = 0; di < datasets.length; di++) {
    const meta = chart.getDatasetMeta(di);
    if (meta && meta.hidden) continue;
    const ds = datasets[di], y = scrubValueAtOrBeforeX(ds.data, x);
    null != y && isFinite(Number(y)) && items.push({
      label: ds.label || "",
      civ: state.civOf && null != ds.pid ? state.civOf(ds.pid, x) : "",
      color: ds.borderColor || "#E8E2D0",
      y: Number(y),
      text: state.fmtVal(y)
    });
  }
  return items.sort((a, b) => b.y - a.y), items;
}

function paintScrubTip(tip, turnTitle, items) {
  for (;tip.firstChild; ) tip.removeChild(tip.firstChild);
  if (!items.length) return void (tip.style.display = "none");
  const title = document.createElement("div");
  title.textContent = turnTitle, title.setAttribute("style", "color:#F5EFDD;margin-bottom:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"), 
  tip.appendChild(title);
  for (let i = 0; i < items.length; i++) {
    const it = items[i], entry = document.createElement("div");
    entry.setAttribute("style", "margin-top:3px;min-width:0;width:100%");
    const row = document.createElement("div");
    row.setAttribute("style", "display:flex;flex-direction:row;align-items:center;min-width:0;width:100%");
    const sw = document.createElement("div");
    sw.setAttribute("style", "width:10px;height:10px;margin-right:8px;flex-shrink:0;background-color:" + it.color);
    const name = document.createElement("div");
    name.textContent = it.label || "", name.setAttribute("style", "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap");
    const val = document.createElement("div");
    if (val.textContent = it.text, val.setAttribute("style", "flex-shrink:0;margin-left:10px;white-space:nowrap"), 
    row.appendChild(sw), row.appendChild(name), row.appendChild(val), entry.appendChild(row), 
    it.civ) {
      const civ = document.createElement("div");
      civ.textContent = it.civ, civ.setAttribute("style", "margin-left:18px;font-size:0.78rem;color:#8A7F63;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"), 
      entry.appendChild(civ);
    }
    tip.appendChild(entry);
  }
  tip.style.display = "block";
}

function positionScrubTip(tip, chart, px) {
  const ca = chart.chartArea;
  if (!ca) return;
  const rect = chart.canvas.getBoundingClientRect(), cssW = rect.right - rect.left, cssH = rect.bottom - rect.top;
  if (!(cssW > 0 && chart.width > 0)) return;
  const scaleX = cssW / chart.width, scaleY = cssH / chart.height, leftCss = px * scaleX, topCss = ca.top * scaleY, tipW = tip.offsetWidth || 280;
  let left = leftCss + 12;
  left + tipW > cssW - 4 && (left = leftCss - tipW - 12), left < 4 && (left = 4), 
  left + tipW > cssW - 4 && (left = Math.max(4, cssW - tipW - 4)), tip.style.left = left + "px", 
  tip.style.top = Math.max(4, topCss) + "px", tip.style.right = "auto";
}

function setTrendsHoverTooltipEnabled(chart, on) {
  if (!chart) return;
  chart.options && chart.options.plugins && chart.options.plugins.tooltip && (chart.options.plugins.tooltip.enabled = !!on);
  const tip = chart.tooltip;
  if (tip && (tip.options && (tip.options.enabled = !!on), !on)) {
    try {
      tip.setActiveElements([], {
        x: 0,
        y: 0
      });
    } catch (e) {}
    tip.opacity = 0;
  }
  if (!on) try {
    chart.setActiveElements([]);
  } catch (e2) {}
}

function endTrendsScrub(chart) {
  const state = chart && chart.$ozqScrub;
  if (!state) return;
  const wasActive = state.active;
  if (state.active = !1, state.pinned = !1, state.x = null, state.items = [], state.tip && (state.tip.style.display = "none"), 
  state.windowBound && (window.removeEventListener("mousemove", state.onMove), window.removeEventListener("mouseup", state.onUp), 
  state.windowBound = !1), setTrendsHoverTooltipEnabled(chart, !0), wasActive) try {
    chart.draw();
  } catch (e) {}
}

function detachTrendsScrubber(chart) {
  if (!chart || !chart.$ozqScrub) return;
  const state = chart.$ozqScrub;
  endTrendsScrub(chart), chart.canvas && state.onDown && chart.canvas.removeEventListener("mousedown", state.onDown), 
  state.tip && state.tip.parentNode && state.tip.parentNode.removeChild(state.tip), 
  chart.$ozqScrub = null;
}

function bindTrendsScrubber(chart, opts) {
  if (detachTrendsScrubber(chart), !chart || !chart.canvas || !chart.canvas.parentNode) return;
  const tip = function(wrap) {
    let el = wrap.querySelector(".ozq-scrub-tip");
    return el || (el = document.createElement("div"), el.className = "ozq-scrub-tip", 
    el.setAttribute("style", "position:absolute;display:none;pointer-events:auto;z-index:4;background:rgba(6,7,10,0.92);border:1px solid rgba(232,226,208,0.25);padding:10px 12px;color:#E8E2D0;font-size:0.95rem;cursor:pointer;box-sizing:border-box;width:280px;overflow:hidden"), 
    wrap.appendChild(el)), el;
  }(chart.canvas.parentNode), state = {
    active: !1,
    x: null,
    items: [],
    pinned: !1,
    turnLabel: opts.turnLabel,
    toTurn: opts.toTurn,
    onPin: opts.onPin,
    onDrag: opts.onDrag,
    fmtVal: opts.fmtVal,
    civOf: opts.civOf,
    start: opts.start,
    end: opts.end,
    tip: tip,
    onDown: null,
    onMove: null,
    onUp: null,
    windowBound: !1
  };
  function applyAtEvent(e) {
    if (!chart.scales || !chart.scales.x || !chart.chartArea) return;
    const pos = scrubRelativePos(e, chart), xScale = chart.scales.x;
    let rawX = xScale.getValueForPixel(pos.x);
    if (null == rawX || !isFinite(rawX)) return;
    null != state.start && isFinite(state.start) && rawX < state.start && (rawX = state.start), 
    null != state.end && isFinite(state.end) && state.end >= state.start && rawX > state.end && (rawX = state.end);
    const x = function(chart, rawX, start, end) {
      let best = null, bestD = 1 / 0;
      const datasets = chart.data.datasets || [];
      for (let di = 0; di < datasets.length; di++) {
        const meta = chart.getDatasetMeta(di);
        if (meta && meta.hidden) continue;
        const data = datasets[di].data;
        if (data) for (let i = 0; i < data.length; i++) {
          const d = Math.abs(data[i].x - rawX);
          d < bestD && (bestD = d, best = data[i].x);
        }
      }
      if (null != best) return best;
      let x = Math.round(rawX);
      return null != start && isFinite(start) && x < start && (x = Math.round(start)), 
      null != end && isFinite(end) && end >= start && x > end && (x = Math.round(end)), 
      x;
    }(chart, rawX, state.start, state.end);
    state.x = x, state.items = scrubCollectItems(chart, x, state), paintScrubTip(state.tip, state.turnLabel(x), state.items);
    const px = xScale.getPixelForValue(x);
    positionScrubTip(state.tip, chart, px), state.onDrag && state.toTurn && state.onDrag(state.toTurn(x)), 
    setTrendsHoverTooltipEnabled(chart, !1);
    try {
      chart.draw();
    } catch (err) {}
  }
  function onDown(e) {
    if (null != e.button && 0 !== e.button) return;
    if (!chart.chartArea || !chart.scales || !chart.scales.x) return;
    const pos = scrubRelativePos(e, chart), ca = chart.chartArea;
    pos.x < ca.left || pos.x > ca.right || pos.y < ca.top || pos.y > ca.bottom || (state.active = !0, 
    state.pinned = !1, setTrendsHoverTooltipEnabled(chart, !1), applyAtEvent(e), state.windowBound || (window.addEventListener("mousemove", onMove), 
    window.addEventListener("mouseup", onUp), state.windowBound = !0), e.preventDefault && e.preventDefault());
  }
  function onMove(e) {
    state.active && applyAtEvent(e);
  }
  function onUp() {
    state.active && (state.pinned = !0, state.windowBound && (window.removeEventListener("mousemove", onMove), 
    window.removeEventListener("mouseup", onUp), state.windowBound = !1), state.onPin && state.toTurn && state.onPin(state.toTurn(state.x)));
  }
  chart.$ozqScrub = state, state.onDown = onDown, state.onMove = onMove, state.onUp = onUp, 
  chart.canvas.addEventListener("mousedown", onDown), tip.addEventListener("click", () => {
    state.pinned && (endTrendsScrub(chart), state.onPin && state.onPin(null));
  });
}

function setTrendsPin(chart, x) {
  const state = chart && chart.$ozqScrub;
  if (state) if (null != x) {
    if (chart.scales && chart.scales.x && chart.chartArea) {
      state.active = !0, state.pinned = !0, state.x = x, state.items = scrubCollectItems(chart, x, state), 
      paintScrubTip(state.tip, state.turnLabel(x), state.items), positionScrubTip(state.tip, chart, chart.scales.x.getPixelForValue(x)), 
      setTrendsHoverTooltipEnabled(chart, !1);
      try {
        chart.draw();
      } catch (e) {}
    }
  } else endTrendsScrub(chart);
}

const RG_AGE_TINTS = {
  band: [ "#313A1D", "#161933", "#131F1B" ],
  tick: [ "#8C7444", "#4F7FB0", "#D8D0C0" ]
}, AGE_TINTS_CVD = {
  1: RG_AGE_TINTS,
  2: RG_AGE_TINTS,
  3: {
    band: [ "#1D1826", "#1E3524", "#3F211D" ],
    tick: [ "#B4A753", "#4B99A2", "#9D1A51" ]
  }
}, {band: AGE_BAND_TINTS, tick: AGE_TICK_TINTS} = forColorblind({
  band: [ "#2A2318", "#1C2226", "#2A1B20" ],
  tick: [ "#8C7444", "#4F6E80", "#8E5262" ]
}, AGE_TINTS_CVD);

function ageTint(list, ageIdx) {
  return list[ageIdx % list.length];
}

const ozqScrubberPlugin = {
  id: "ozqScrubber",
  beforeDatasetsDraw(chart, args, opts) {
    const starts = opts && opts.ageStarts, xScale = chart.scales.x, ca = chart.chartArea;
    if (!(starts && starts.length && xScale && ca)) return;
    const ctx = chart.ctx;
    ctx.save(), ctx.globalAlpha = .55, ctx.lineWidth = 1;
    for (const a of starts) {
      const px = xScale.getPixelForValue(a.x);
      px < ca.left || px > ca.right || (ctx.beginPath(), ctx.moveTo(px, ca.top), ctx.lineTo(px, ca.bottom), 
      ctx.strokeStyle = a.color, ctx.stroke());
    }
    ctx.restore();
  },
  afterDraw(chart) {
    const s = chart.$ozqScrub;
    if (!s || !s.active || null == s.x) return;
    const xScale = chart.scales.x, yScale = chart.scales.y, ca = chart.chartArea;
    if (!xScale || !yScale || !ca) return;
    const px = xScale.getPixelForValue(s.x);
    if (px < ca.left - 1 || px > ca.right + 1) return;
    const ctx = chart.ctx;
    ctx.save(), ctx.beginPath(), ctx.moveTo(px, ca.top), ctx.lineTo(px, ca.bottom), 
    ctx.lineWidth = 1.5, ctx.strokeStyle = "rgba(232,226,208,0.88)", ctx.stroke();
    const items = s.items || [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (null == it.y || !isFinite(it.y)) continue;
      const py = yScale.getPixelForValue(it.y);
      py < ca.top - 2 || py > ca.bottom + 2 || (ctx.beginPath(), ctx.arc(px, py, 5, 0, 2 * Math.PI), 
      ctx.fillStyle = it.color, ctx.fill(), ctx.lineWidth = 1.5, ctx.strokeStyle = "rgba(6,7,10,0.9)", 
      ctx.stroke());
    }
    ctx.restore();
  },
  beforeDestroy(chart) {
    detachTrendsScrubber(chart);
  }
}, PLAY_SPEEDS = [ "slow", "normal", "fast" ], PLAY_SPEED_FACTOR = {
  slow: .5,
  normal: 1,
  fast: 2
};

function easeInOut(f) {
  return f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
}

function chartDatasets(src) {
  return src.datasets.map(ds => Object.assign({}, ds));
}

function lineRaceFrame(chart, xs, i, f) {
  let L = chart.$ozqLine;
  if (!L) {
    if (!(chart.scales && chart.scales.y && chart.options.scales && chart.options.scales.y)) return;
    const yo = chart.options.scales.y;
    L = chart.$ozqLine = {
      full: chart.data.datasets.map(ds => ds.data),
      min: yo.min,
      max: yo.max,
      hx: null
    }, yo.min = chart.scales.y.min, yo.max = chart.scales.y.max, endTrendsScrub(chart);
  }
  const a = xs[i], b = xs[Math.min(i + 1, xs.length - 1)], hx = isFinite(a) && isFinite(b) ? a + (b - a) * f : a;
  if (hx !== L.hx) {
    L.hx = hx, chart.data.datasets.forEach((ds, di) => {
      ds.data = function(data, hx) {
        if (!(data && data.length && hx >= data[0].x)) return [];
        let lo = 0, hi = data.length - 1, k = -1;
        for (;lo <= hi; ) {
          const mid = lo + hi >> 1;
          data[mid].x <= hx + 1e-9 ? (k = mid, lo = mid + 1) : hi = mid - 1;
        }
        const out = data.slice(0, k + 1), a = data[k], b = data[k + 1];
        return b && a.x < hx && null != a.y && null != b.y && isFinite(a.y) && isFinite(b.y) && out.push({
          x: hx,
          y: a.y + (b.y - a.y) * (hx - a.x) / (b.x - a.x)
        }), out;
      }(L.full[di], hx);
    });
    try {
      chart.update("none");
    } catch (e) {}
  }
}

const raceBaseCache = new WeakMap;

function buildRaceFrames(trend, ats) {
  let byTrend = raceBaseCache.get(ats);
  return byTrend || (byTrend = new Map, raceBaseCache.set(ats, byTrend)), byTrend.has(trend) || byTrend.set(trend, function(trend, ats) {
    const order = [], info = new Map, labels = new Set, frames = ats.map(at => {
      const m = new Map, res = trend.settle ? settleStandings(trend, at) : at ? standingsAtTurn(trend, at) : buildStandings(trend);
      return res && res.data ? (res.data.forEach((v, r) => {
        const pid = res.pids ? res.pids[r] : null, key = res.keys ? res.keys[r] : null != pid ? "p" + pid : "l" + res.labels[r];
        info.has(key) || (info.set(key, {
          label: res.labels[r],
          color: res.colors[r],
          pid: pid,
          sub: res.subs ? res.subs[r] : ""
        }), order.push(key)), m.set(key, {
          value: Number(v),
          rank: r,
          label: res.labels[r]
        }), labels.add(res.labels[r]);
      }), m) : m;
    }), hiOf = m => {
      let v = 0;
      for (const e of m.values()) e.value > v && (v = e.value);
      return v;
    }, loOf = m => {
      let v = 0;
      for (const e of m.values()) e.value < v && (v = e.value);
      return v;
    }, next = j => frames[Math.min(j + 1, frames.length - 1)], hiAhead = frames.map((m, j) => Math.max(hiOf(m), hiOf(next(j)))), loAhead = frames.map((m, j) => Math.min(loOf(m), loOf(next(j)))), fixed = !(!trend.settle || !trend.settle.dist);
    return {
      order: order,
      info: info,
      labels: labels,
      frames: frames,
      hiAhead: hiAhead,
      loAhead: loAhead,
      signed: !!trend.signed || !!trend.settle && !fixed,
      lowerBetter: !!trend.lowerBetter,
      fixed: fixed,
      layout: {}
    };
  }(trend, ats)), Object.assign({}, byTrend.get(trend), {
    cur: [],
    slide: new Map,
    seeded: !1,
    n: 1
  });
}

function standValueBounds(R, i, f) {
  const j = Math.min(i + 1, R.frames.length - 1), hi = R.hiAhead[i] + (R.hiAhead[j] - R.hiAhead[i]) * f, lo = R.loAhead[i] + (R.loAhead[j] - R.loAhead[i]) * f;
  return {
    min: R.signed && lo < 0 ? 1.08 * lo : 0,
    max: hi > 0 ? 1.08 * hi : 1
  };
}

function raceFrame(chart, i, f, now) {
  const R = chart.$ozqRace;
  if (!R) return;
  const fr = function(R, i, f, now) {
    const a = R.frames[i] || new Map, b = R.frames[Math.min(i + 1, R.frames.length - 1)] || a, n = Math.max(1, a.size + (b.size - a.size) * easeInOut(f)), rows = [];
    for (const key of R.order) {
      const pa = a.get(key), pb = b.get(key);
      if (!pa && !pb) continue;
      const y0 = pa ? pa.value : 0, y1 = pb ? pb.value : 0;
      rows.push({
        key: key,
        y: y0 + (y1 - y0) * f,
        tie: pa ? pa.rank : 1e3 + pb.rank,
        label: (pa || pb).label
      });
    }
    rows.sort((p, q) => (R.fixed ? 0 : R.lowerBetter ? p.y - q.y : q.y - p.y) || p.tie - q.tie);
    const pos = new Map;
    R.cur = [];
    const first = !R.seeded;
    R.seeded = !0, rows.forEach((r, slot) => {
      let s = R.slide.get(r.key);
      if (!s) {
        const from = first ? slot : Math.ceil(n);
        s = {
          from: from,
          to: from,
          t0: now
        }, R.slide.set(r.key, s);
      }
      const slid = () => s.from + (s.to - s.from) * easeInOut(Math.min(1, (now - s.t0) / 300));
      s.to !== slot && (s.from = slid(), s.to = slot, s.t0 = now);
      const at = slid();
      pos.set(r.key, {
        slot: at,
        value: r.y
      }), R.cur.push({
        key: r.key,
        x: at,
        label: r.label
      });
    });
    for (const key of R.slide.keys()) pos.has(key) || R.slide.delete(key);
    R.n = n;
    const data = R.order.map(key => {
      const p = pos.get(key);
      return p ? {
        x: p.value,
        y: p.slot
      } : {
        x: 0,
        y: Math.ceil(n)
      };
    });
    return Object.assign({
      data: data,
      n: n
    }, standValueBounds(R, i, f));
  }(R, i, f, now);
  chart.data.datasets[0].data = fr.data;
  const sc = chart.options.scales;
  sc.y.max = fr.n - .5, sc.x.min = fr.min, sc.x.max = fr.max;
  try {
    chart.update("none");
  } catch (err) {}
}

function measureTickTexts(scale, texts) {
  const ctx = scale.ctx;
  let w = 0;
  try {
    ctx.save(), ctx.font = Chart.helpers.toFont(scale.options.ticks.font).string;
    for (const t of texts) w = Math.max(w, ctx.measureText(String(t)).width);
    ctx.restore();
  } catch (e) {}
  return w;
}

function standingsConfig(R, o) {
  const L = R.layout || (R.layout = {}), colors = R.order.map(k => R.info.get(k).color);
  let bound = 0;
  for (let k = 0; k < R.frames.length; k++) {
    const b = standValueBounds(R, k, 0);
    bound = Math.max(bound, Math.abs(b.max), Math.abs(b.min));
  }
  return {
    type: "bar",
    data: {
      datasets: [ {
        data: [],
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 0,
        inflateAmount: 0
      } ]
    },
    plugins: [ {
      id: "ozqStandBars",
      afterLayout(chart) {
        const ca = chart.chartArea;
        ca && (chart.data.datasets[0].barThickness = Math.max(1, .72 * (ca.bottom - ca.top) / R.n));
      },
      beforeDraw(chart) {
        const xs = chart.scales.x;
        if (!xs || xs.$ozqCentredTitle) return;
        xs.$ozqCentredTitle = !0;
        const own = xs.drawTitle;
        xs.drawTitle = function() {
          const l = this.left, r = this.right;
          this.left = 0, this.right = this.chart.width;
          try {
            own.call(this);
          } finally {
            this.left = l, this.right = r;
          }
        };
      },
      beforeDatasetsDraw(chart) {
        const ca = chart.chartArea, ctx = chart.ctx;
        if (!ca) return;
        const x = Math.round(ca.right) - .5;
        ctx.save(), ctx.strokeStyle = "#4A4034", ctx.lineWidth = 1, ctx.beginPath(), ctx.moveTo(x, ca.top), 
        ctx.lineTo(x, ca.bottom), ctx.stroke(), ctx.restore(), function(chart) {
          const ca = chart.chartArea, meta = chart.getDatasetMeta(0);
          if (!ca || !meta) return;
          const saved = [];
          for (const el of meta.data) {
            if (!el || null == el.height) continue;
            const top = el.y - el.height / 2, bottom = el.y + el.height / 2;
            if (top >= ca.top && bottom <= ca.bottom) continue;
            saved.push([ el, el.y, el.height ]);
            const t = Math.max(top, ca.top), b = Math.min(bottom, ca.bottom);
            el.height = Math.max(0, b - t), el.y = el.height ? (t + b) / 2 : ca.bottom;
          }
          chart.$ozqCropped = saved;
        }(chart);
      },
      afterDatasetsDraw(chart) {
        !function(chart) {
          for (const [el, y, h] of chart.$ozqCropped || []) el.y = y, el.height = h;
          chart.$ozqCropped = null;
        }(chart);
      }
    } ],
    options: {
      indexAxis: "y",
      maintainAspectRatio: !1,
      animation: !1,
      color: "#E8E2D0",
      plugins: {
        legend: {
          display: !1
        },
        title: {
          display: !1
        },
        tooltip: o.tip ? {
          mode: "nearest",
          intersect: !0,
          callbacks: o.tip
        } : {
          enabled: !1
        }
      },
      scales: {
        y: {
          type: "linear",
          min: -.5,
          max: .5,
          reverse: !0,
          offset: !1,
          title: axisTitle(o.catTitle),
          afterBuildTicks: axis => {
            const ticks = [];
            for (let v = 0; v <= axis.max; v++) ticks.push({
              value: v
            });
            axis.ticks = ticks;
          },
          afterFit: scale => {
            null == L.nameW && (L.nameW = measureTickTexts(scale, Array.from(R.labels)));
            const ls = scale._labelSizes;
            ls && ls.widest && (scale.width += Math.max(0, L.nameW - ls.widest.width));
          },
          ticks: {
            ...o.tickOpts,
            autoSkip: !1,
            callback: v => function(R, v) {
              let best = null, bestD = .5;
              for (const c of R.cur) {
                const d = Math.abs(c.x - v);
                d < bestD && (bestD = d, best = c);
              }
              return best ? null != best.label ? best.label : R.info.get(best.key).label : "";
            }(R, v)
          },
          grid: {
            color: "#4A4034",
            offset: !0
          }
        },
        x: {
          type: "linear",
          min: 0,
          max: 1,
          title: axisTitle(o.valueTitle),
          afterFit: scale => {
            if (null == L.valPad) {
              const t = o.fmtTick;
              L.valPad = Math.ceil(measureTickTexts(scale, [ t(Math.round(bound)), t(-Math.round(bound)) ]) / 2) + 4;
            }
            L.valPad = Math.max(L.valPad, Math.ceil(scale.paddingLeft), Math.ceil(scale.paddingRight)), 
            scale.paddingLeft = L.valPad, scale.paddingRight = L.valPad;
          },
          ticks: {
            ...o.valTicks,
            includeBounds: !1
          },
          grid: {
            color: "#4A4034"
          }
        }
      }
    }
  };
}

function chartReachesTurn(metric, view, at) {
  if (!at || !metric) return !0;
  if (isSettleRace(metric)) return !!settleStandings(settleTrend(metric), at);
  if ("live" === metric.kind || "bar" === metric.kind || "board" === metric.kind) return !1;
  if ("stand" === view) return !!buildStandings(metric.trend, at);
  const src = metric.trend ? trendSource(metric.trend) : null;
  return !!src && null != sourceXAt(src, at.pos);
}

function cantShowNote(ui, text) {
  return ui.at ? [ text, T("LOC_CHRONICLE_CANT_SHOW", ui.at.label) ].filter(Boolean).join("  ·  ") : text;
}

function renderChart(ui, metric, view, page) {
  if ("board" === metric.kind) return activeChart && (activeChart.destroy(), activeChart = null), 
  setNote(ui, cantShowNote(ui, byTypeNote(metric)), metric), ui.chartInner.style.display = "none", 
  ui.board.style.display = "block", void function(container, metric) {
    const {perPlayer: perPlayer, players: players} = readByTypeData(metric);
    if (container.textContent = "", !players.length) return container.textContent = T("LOC_CHRONICLE_NO_TO_SHOW", metricLabel(metric)), 
    void (container.style.color = AXIS_TICK);
    const row = document.createElement("div");
    row.setAttribute("style", "display:flex;gap:14px;align-items:stretch;height:100%;padding-bottom:6px");
    for (const pid of players) {
      const col = document.createElement("div");
      col.setAttribute("style", "flex:0 0 auto;min-width:11rem;max-width:16rem;display:flex;flex-direction:column;border:1px solid #4A4034;background:rgba(255,255,255,0.02)");
      const head = document.createElement("div");
      head.textContent = ownerName({
        ownerPlayer: pid
      }), head.setAttribute("style", `padding:9px 12px;font-weight:700;border-bottom:1px solid #6B5842;background:${ownerColor({
        ownerPlayer: pid
      })};color:${isAnonPid(pid) ? "#FFFFFF" : ownerColorSecondary({
        ownerPlayer: pid
      })};text-shadow:0 1px 2px rgba(0,0,0,0.55)`), col.appendChild(head);
      const names = [ ...perPlayer.get(pid).keys() ].map(t => resolveTypeName(metric.lookup, t)).sort();
      for (const name of names) {
        const item = document.createElement("div");
        item.textContent = name, item.setAttribute("style", "padding:6px 12px;border-bottom:1px solid #2E281F;color:#E8E2D0;font-size:0.95rem"), 
        col.appendChild(item);
      }
      row.appendChild(col);
    }
    container.appendChild(row);
  }(ui.board, metric);
  if (ui.board.style.display = "none", ui.chartInner.style.display = "block", "undefined" == typeof Chart) return;
  if (!ui.chartInner.clientWidth || !ui.chartInner.clientHeight) return void requestAnimationFrame(() => renderChart(ui, metric, view, page));
  activeChart && (activeChart.destroy(), activeChart = null), applyChartDefaults();
  const fs = chartFontSize(), tickFont = {
    size: fs
  }, legendFont = {
    size: fs
  }, plugins = {
    legend: {
      display: !0,
      labels: {
        color: "#E8E2D0",
        font: legendFont,
        boxWidth: 18,
        padding: 12
      }
    },
    title: {
      display: !1
    }
  }, tickOpts = {
    color: AXIS_TICK,
    font: tickFont
  }, pct = isPercentTrend(metric.trend) ? "%" : "", valTicks = (base = tickOpts, Object.assign({}, base || {}, {
    callback: function(value) {
      return formatChartNumber(value);
    }
  }));
  var base;
  let config;
  if (pct && (valTicks.callback = value => formatChartNumber(value) + pct), "bar" === metric.kind) {
    setNote(ui, cantShowNote(ui, byTypeNote(metric)), metric);
    const {labels: labels, datasets: datasets} = buildBarChart(metric, page), hasData = datasets.length > 0 && labels.length > 0;
    if (setNoData(ui.canvas, hasData ? "" : T("LOC_CHRONICLE_NO_DATA_RECORDED", metricLabel(metric))), 
    !hasData) return;
    config = {
      type: "bar",
      data: {
        labels: labels,
        datasets: datasets
      },
      options: {
        maintainAspectRatio: !1,
        animation: !1,
        color: "#E8E2D0",
        plugins: {
          ...plugins,
          tooltip: {
            callbacks: {
              label: item => T("LOC_CHRONICLE_VALUE_SEP", item.dataset.label || item.label || "", formatChartNumber(null != item.parsed ? null != item.parsed.y ? item.parsed.y : item.parsed.x : item.raw))
            }
          }
        },
        scales: {
          x: {
            type: "category",
            ticks: tickOpts,
            grid: {
              color: "#4A4034"
            }
          },
          y: {
            type: "linear",
            min: 0,
            title: axisTitle(metricYTitle(metric.id)),
            ticks: valTicks,
            grid: {
              color: "#4A4034"
            }
          }
        }
      }
    };
  } else if (isSettleRace(metric) || "live" !== metric.kind && "stand" === view) {
    const ats = ui.play ? ui.play.ats : ui.ats && ui.ats.length ? ui.ats : [ null ], settle = isSettleRace(metric), trend = settle ? settleTrend(metric) : metric.trend, R = buildRaceFrames(trend, ats), nowIdx = ats.length - 1;
    let idx = ui.play ? ui.play.i : Math.min(nowIdx, null != ui.atIndex ? ui.atIndex : nowIdx);
    const past = !ui.play && idx < nowIdx && R.frames[idx].size > 0;
    ui.play || past || (idx = nowIdx), ui.play || past ? setNote(ui, settle ? T("LOC_CHRONICLE_SOURCE_LOGGER") : sourceLabel(trendSource(trend)), metric) : setNote(ui, cantShowNote(ui, [ settle ? T("LOC_CHRONICLE_SOURCE_LOGGER") : sourceLabel(trendSource(trend)), T("LOC_CHRONICLE_CURRENT_STANDINGS") ].join("  ·  ")), metric);
    const hasData = ui.play ? R.order.length > 0 : R.frames[idx].size > 0;
    if (setNoData(ui.canvas, hasData ? "" : T("LOC_CHRONICLE_NO_DATA_AVAILABLE", metricLabel(metric))), 
    !hasData) return;
    const dpOpt = trend.ratioKey && null != trend.ratioKey.dp ? {
      dp: trend.ratioKey.dp
    } : void 0, civCi = past ? ats[idx].pos.ci : null, tip = ui.play ? null : {
      title: items => {
        const key = items && items.length ? R.order[items[0].dataIndex] : null, inf = null != key ? R.info.get(key) : null;
        if (!inf) return "";
        const at = R.frames[idx] && R.frames[idx].get(key);
        return settle ? leaderWithCiv(at ? at.label : inf.label, inf.sub) : leaderWithCiv(inf.label, null == inf.pid || trend.religionKey ? "" : chartCivName(inf.pid, civCi));
      },
      label: item => formatChartNumber(item.parsed.x, dpOpt) + pct
    };
    config = standingsConfig(R, {
      tickOpts: tickOpts,
      valTicks: valTicks,
      fmtTick: valTicks.callback,
      tip: tip,
      catTitle: trend.religionKey ? T("LOC_CHRONICLE_RELIGION") : settle && metric.settle.cat ? metricKeyLabel(metric.settle.cat) : "",
      valueTitle: settle ? metricKeyLabel(metric.settle.title) : metricYTitle(metric.id)
    }), config._ozqStand = {
      R: R,
      i: idx,
      f: ui.play ? ui.play.f : 0
    };
  } else if ("live" === metric.kind) {
    isHistoricalView() && bankedSettlementRows().length > 0 ? setNote(ui, cantShowNote(ui, T("LOC_CHRONICLE_NOTE_BANKED")), metric) : setNote(ui, cantShowNote(ui, T("LOC_CHRONICLE_CURRENT_STANDINGS")), metric);
    const res = metric.compute(), hasData = res && res.data && res.data.length > 0;
    if (setNoData(ui.canvas, hasData ? "" : T("LOC_CHRONICLE_NO_DATA_AVAILABLE", metricLabel(metric))), 
    !hasData) return;
    const horiz = "y" === res.indexAxis, catAxis = {
      type: "category",
      title: axisTitle(res.catTitle),
      ticks: tickOpts,
      grid: {
        color: "#4A4034"
      }
    }, valAxis = {
      type: "linear",
      min: res.signed ? void 0 : 0,
      title: axisTitle(res.valueTitle),
      ticks: valTicks,
      grid: {
        color: "#4A4034"
      }
    };
    config = {
      type: "bar",
      data: {
        labels: res.labels,
        datasets: [ {
          data: res.data,
          backgroundColor: res.colors,
          borderColor: res.colors,
          borderWidth: 0,
          inflateAmount: 0
        } ]
      },
      options: {
        indexAxis: horiz ? "y" : "x",
        maintainAspectRatio: !1,
        animation: !1,
        color: "#E8E2D0",
        plugins: {
          legend: {
            display: !1
          },
          title: {
            display: !1
          },
          tooltip: {
            callbacks: {
              title: items => items && items.length ? items[0].label : "",
              label: item => formatChartNumber(null != item.parsed ? horiz ? item.parsed.x : item.parsed.y : item.raw) + pct
            }
          }
        },
        scales: horiz ? {
          x: valAxis,
          y: catAxis
        } : {
          x: catAxis,
          y: valAxis
        }
      }
    };
  } else {
    const trend = metric.trend, src = trendSource(trend);
    if (!function(src) {
      return src && src.turnCount >= 2;
    }(src)) return setNote(ui, "", metric), void setNoData(ui.canvas, T("LOC_CHRONICLE_NO_RECORDED_YET", metricLabel(metric)));
    {
      const {datasets: datasets, start: start, end: end} = src;
      setNoData(ui.canvas, "");
      const gl = src.gameLog, provenance = (gl ? [ gameLogNote(src), gl.only ? "" : T("LOC_CHRONICLE_SOURCE_LOGGER") ] : [ sourceLabel(src), src.startedLate ? T("LOC_CHRONICLE_TRACKED_SINCE", prettifyType(src.firstAgeLabel), src.firstTurn) : "" ]).filter(Boolean).join("  ·  "), hint = datasets.length > 1 ? T("LOC_CHRONICLE_LEGEND_HINT") : "", pinX = ui.at ? sourceXAt(src, ui.at.pos) : ui.pinNow && ui.nowPos ? sourceXAt(src, ui.nowPos) : null, note = [ provenance, hint ].filter(Boolean).join("  ·  ");
      setNote(ui, ui.at && null == pinX && !ui.play ? cantShowNote(ui, note) : note, metric);
      const turnLabel = x => {
        for (const b of src.blocks) {
          const bEndX = b.offset + (b.maxT - b.minT);
          if (x >= b.offset && x <= bEndX) return T("LOC_CHRONICLE_AGE_TURN", b.label, b.minT + (x - b.offset));
        }
        return T("LOC_CHRONICLE_TURN", x);
      }, toTurn = x => {
        for (const b of src.blocks) if (x >= b.offset && x <= b.offset + (b.maxT - b.minT)) return {
          ci: b.ci,
          t: b.minT + Math.round(x - b.offset)
        };
        return null;
      }, civOf = (pid, x) => {
        const tt = toTurn(x);
        return tt ? chartCivName(pid, tt.ci) : "";
      }, dp = trend.ratioKey ? trend.ratioKey.dp : null, fmtVal = y => formatChartNumber(y, {
        dp: null != dp ? dp : Number.isInteger(Number(y)) ? null : 1
      }) + pct;
      let tk = {
        values: [],
        labels: new Map
      };
      const ageStarts = src.blocks.slice(1).map((b, i) => ({
        x: b.offset,
        color: ageTint(AGE_TICK_TINTS, i + 1)
      }));
      config = {
        type: "line",
        data: {
          datasets: chartDatasets(src)
        },
        plugins: [ ozqScrubberPlugin ],
        options: {
          maintainAspectRatio: !1,
          animation: !1,
          color: "#E8E2D0",
          interaction: {
            mode: "nearest",
            intersect: !0
          },
          elements: {
            point: {
              hitRadius: 30
            }
          },
          plugins: {
            ...plugins,
            ozqScrubber: {
              ageStarts: ageStarts
            },
            tooltip: {
              mode: "nearest",
              intersect: !0,
              backgroundColor: "rgba(6,7,10,0.92)",
              borderColor: "rgba(232,226,208,0.25)",
              borderWidth: 1,
              titleColor: "#F5EFDD",
              bodyColor: "#E8E2D0",
              padding: 10,
              titleFont: legendFont,
              bodyFont: tickFont,
              callbacks: {
                title: items => items && items.length ? turnLabel(items[0].raw.x) : "",
                label: item => T("LOC_CHRONICLE_VALUE_SEP", leaderWithCiv(item.dataset.label, null != item.dataset.pid ? civOf(item.dataset.pid, item.raw.x) : ""), fmtVal(item.raw.y))
              }
            }
          },
          scales: {
            x: {
              type: "linear",
              min: start,
              max: end > start ? end : void 0,
              afterBuildTicks: axis => {
                tk = function(axis, blocks, start, end) {
                  let font = null;
                  try {
                    font = Chart.helpers.toFont(axis.options.ticks.font);
                  } catch (e) {}
                  const em = font && font.size || chartFontSize(), ctx = axis.ctx, cache = new Map, measure = s => {
                    if (!cache.has(s)) {
                      let w = 0;
                      try {
                        w = ctx.measureText(s).width;
                      } catch (e) {}
                      cache.set(s, w > 0 ? w : .6 * s.length * em);
                    }
                    return cache.get(s);
                  }, pxPerX = axis.width / Math.max(1, end - start);
                  ctx && font && (ctx.save(), ctx.font = font.string);
                  try {
                    return planTurnTicks(blocks, start, end, pxPerX, measure, em);
                  } finally {
                    ctx && font && ctx.restore();
                  }
                }(axis, src.blocks, start, end), axis.ticks = tk.values.map(v => ({
                  value: v
                }));
              },
              ticks: {
                ...tickOpts,
                autoSkip: !1,
                maxRotation: 0,
                callback: v => {
                  const l = tk.labels.get(v);
                  return null != l ? l : "";
                }
              },
              grid: {
                color: "#4A4034"
              }
            },
            y: {
              type: "linear",
              min: trend.signed ? void 0 : 0,
              title: axisTitle(metricYTitle(metric.id)),
              ticks: valTicks,
              grid: {
                color: "#4A4034"
              }
            }
          }
        }
      }, config._ozqScrubOpts = {
        turnLabel: turnLabel,
        toTurn: toTurn,
        civOf: civOf,
        onPin: ui.onPin,
        onDrag: ui.onDrag,
        fmtVal: fmtVal,
        start: start,
        end: end,
        pinX: ui.play ? null : pinX
      };
    }
  }
  activeChart = new Chart(ui.canvas.getContext("2d"), config), ui.keepAlive && ui.keepAlive.start(), 
  config._ozqStand && (activeChart.$ozqRace = config._ozqStand.R, raceFrame(activeChart, config._ozqStand.i, config._ozqStand.f, Date.now()));
  const scrubOpts = config._ozqScrubOpts;
  scrubOpts && (bindTrendsScrubber(activeChart, scrubOpts), ui.play && ui.play.xsFor && "trend" === view && metric.trend && lineRaceFrame(activeChart, ui.play.xsFor(metric.trend), ui.play.i, ui.play.f));
  const chart = activeChart;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      activeChart === chart && (chart.resize(), scrubOpts && null != scrubOpts.pinX && setTrendsPin(chart, scrubOpts.pinX));
    });
  });
}

function setNote(ui, text, metric, inLeaders) {
  if (!ui || !ui.note) return;
  const parts = text ? [ text ] : [];
  if (isHistoricalView() && "show" !== readSettings().unmet && parts.push(T(inLeaders ? "LOC_CHRONICLE_HIST_ALL_CIVS_DEAD" : "LOC_CHRONICLE_HIST_ALL_CIVS")), 
  fogOn) {
    const trend = metric && metric.trend;
    "anon" !== unmetLevel && trend && trend.ratioKey && trend.ratioKey.denSum && parts.push(T("LOC_CHRONICLE_FOG_KNOWN_WORLD"));
    const fog = fogNote();
    fog && parts.push(fog), "strict" === unmetLevel && metPositions().size > 0 && parts.push(T("LOC_CHRONICLE_FOG_STRICT"));
  }
  unitFogOn && metric && "UnitsOwnedByType" === metric.id && parts.push(T("LOC_CHRONICLE_FOG_UNIT_VISION")), 
  milRivalsHidden && metric && metric.trend && metric.trend.milRivals && parts.push(T("LOC_CHRONICLE_FOG_OWN_ONLY")), 
  ui.note.textContent = parts.join("  ·  ");
}

function setNoData(canvas, msg) {
  const wrap = canvas.parentNode;
  if (!wrap) return;
  let el = wrap.querySelector(".ozq-nodata");
  el || (el = document.createElement("div"), el.className = "ozq-nodata", el.setAttribute("style", "position:absolute;left:0;top:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#C9BFA6;font-size:1.2rem;pointer-events:none;text-align:center"), 
  wrap.appendChild(el)), el.textContent = msg || "", el.style.display = msg ? "flex" : "none", 
  canvas.style.display = msg ? "none" : "block";
}

function makeScrollRow(opts) {
  opts = opts || {};
  let items = [], startIdx = 0, endIdx = 0, overflowing = !1, retryPending = !1;
  const root = document.createElement("div"), mb = null != opts.marginBottom ? opts.marginBottom : 0;
  root.setAttribute("style", "position:relative;width:100%;max-width:100%;min-width:0;flex:0 0 auto;box-sizing:border-box;overflow:visible;" + (mb ? `margin-bottom:${mb}px;` : ""));
  const viewport = document.createElement("div");
  viewport.setAttribute("style", "width:100%;max-width:100%;min-width:0;overflow:hidden;position:relative;box-sizing:border-box");
  const track = document.createElement("div");
  track.setAttribute("style", "display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;position:relative;left:0;top:0;margin:0;padding:0;border:0;box-sizing:border-box;width:100%"), 
  viewport.appendChild(track), root.appendChild(viewport);
  const makeArrow = (label, dir, side) => {
    const b = document.createElement("div");
    b.textContent = label, b.setAttribute("activatable", "true");
    const sidePos = "left" === side ? "left:-30px;" : "right:-30px;";
    return b.setAttribute("style", "position:absolute;" + sidePos + "top:50%;margin-top:-14px;width:24px;height:28px;display:flex;align-items:center;justify-content:center;color:#C9BFA6;font-size:1.35rem;line-height:1;font-weight:700;cursor:pointer;user-select:none;z-index:3;background:transparent;border:none;padding:0;visibility:hidden;pointer-events:none"), 
    b.addEventListener("click", e => {
      try {
        e.stopPropagation(), e.preventDefault();
      } catch (err) {}
      b._inert || "hidden" === b.style.visibility || function(dir) {
        if (!overflowing) return;
        if (dir > 0) {
          if (endIdx >= items.length) return;
          startIdx = Math.min(items.length - 1, startIdx + 1);
        } else {
          if (startIdx <= 0) return;
          startIdx = Math.max(0, startIdx - 1);
        }
        relayout();
      }(dir);
    }), b;
  }, prev = makeArrow("‹", -1, "left"), next = makeArrow("›", 1, "right");
  function setArrowState(btn, enabled) {
    if (btn._inert = !enabled, !overflowing) return btn.style.visibility = "hidden", 
    void (btn.style.pointerEvents = "none");
    btn.style.visibility = "visible", btn.style.opacity = enabled ? "0.95" : "0.35", 
    btn.style.cursor = enabled ? "pointer" : "default", btn.style.pointerEvents = enabled ? "auto" : "none", 
    btn.style.color = enabled ? "#C9BFA6" : "#6B6350";
  }
  function scheduleRetry() {
    retryPending || (retryPending = !0, requestAnimationFrame(() => {
      retryPending = !1, relayout();
    }));
  }
  function applyBaseGaps(fromIdx, toIdx) {
    const lo = null == fromIdx ? 0 : fromIdx, hi = null == toIdx ? items.length : toIdx;
    for (let i = lo; i < hi; i++) {
      const el = items[i].el;
      el.style.flexShrink = "0", el.style.flexGrow = "0", el.style.marginLeft = "0", el.style.marginRight = i < hi - 1 ? "9px" : "0";
    }
  }
  function widthsCached() {
    for (let i = 0; i < items.length; i++) if ((items[i].w || 0) < 1) return !1;
    return items.length > 0;
  }
  function sumBtnW(from, end) {
    let s = 0;
    for (let i = from; i < end; i++) s += items[i].w || 0;
    return s;
  }
  function planGaps(count, btnW, vw, opts) {
    opts = opts || {};
    const gaps = Math.max(0, count - 1);
    if (count < 1) return {
      used: 0,
      gapEach: 0,
      extraRem: 0
    };
    if (0 === gaps) return btnW > vw + .5 ? null : {
      used: btnW,
      gapEach: 0,
      extraRem: 0
    };
    if (btnW + 4 * gaps > vw + .5) return null;
    let gapEach = 9, used = btnW + gaps * gapEach;
    if (used > vw + .5) {
      const avail = Math.max(0, Math.floor(vw - btnW));
      gapEach = Math.max(4, Math.floor(avail / gaps));
      const extraRem = Math.max(0, avail - gapEach * gaps);
      return used = btnW + gapEach * gaps + extraRem, {
        used: used,
        gapEach: gapEach,
        extraRem: extraRem
      };
    }
    const leftover = Math.max(0, Math.floor(vw - used)), avgW = count > 0 ? btnW / count : 0, widthCapped = !!opts.widthCapped, nearlyFull = leftover > 0 && leftover <= Math.max(32, .35 * avgW), doSpread = leftover > 0 && (widthCapped || nearlyFull), extraEach = doSpread ? Math.floor(leftover / gaps) : 0, extraRem = doSpread ? leftover - extraEach * gaps : 0;
    return gapEach = 9 + extraEach, used = btnW + gapEach * gaps + extraRem, {
      used: used,
      gapEach: gapEach,
      extraRem: extraRem
    };
  }
  function packEnd(from, vw, n) {
    let end = from;
    for (let i = from; i < n; i++) {
      const trialEnd = i + 1;
      if (!planGaps(trialEnd - from, sumBtnW(from, trialEnd), vw, {})) break;
      end = trialEnd;
    }
    if (end === from && from < n) return end = from + 1, {
      end: end,
      plan: {
        used: items[from].w || 0,
        gapEach: 0,
        extraRem: 0
      }
    };
    const btnW = sumBtnW(from, end);
    return {
      end: end,
      plan: planGaps(end - from, btnW, vw, {
        widthCapped: end < n
      }) || {
        used: btnW,
        gapEach: 4,
        extraRem: 0
      }
    };
  }
  function relayout() {
    root.style.width = "100%", root.style.maxWidth = "100%", root.style.minWidth = "0", 
    root.style.height = "", root.style.minHeight = "", viewport.style.width = "100%", 
    viewport.style.maxWidth = "100%", viewport.style.height = "", viewport.style.minHeight = "", 
    track.style.height = "", track.style.minHeight = "", track.style.width = "100%";
    const n = items.length;
    if (n < 1) return track.textContent = "", track.style.visibility = "visible", overflowing = !1, 
    startIdx = 0, endIdx = 0, setArrowState(prev, !1), void setArrowState(next, !1);
    const vw = viewport.clientWidth || root.clientWidth || 0;
    if (vw < 1) return track.style.visibility = "hidden", void scheduleRetry();
    if (track.style.visibility = "hidden", !widthsCached() && !function() {
      const n = items.length;
      if (n < 1) return !0;
      const prevOverflow = viewport.style.overflow;
      track.textContent = "", track.style.width = "10000px", viewport.style.overflow = "visible", 
      applyBaseGaps(0, n);
      for (let i = 0; i < n; i++) track.appendChild(items[i].el);
      let allOk = !0;
      for (let i = 0; i < n; i++) {
        const el = items[i].el;
        let w = el.offsetWidth || 0;
        if (w < 1) try {
          w = el.getBoundingClientRect().width || 0;
        } catch (e) {}
        w > 1 ? items[i].w = w : (items[i].w || 0) > 1 || (allOk = !1);
      }
      return track.style.width = "100%", viewport.style.overflow = prevOverflow || "hidden", 
      allOk;
    }()) return void scheduleRetry();
    const allBtnW = sumBtnW(0, n), allPlan = planGaps(n, allBtnW, vw, {});
    let plan;
    if (overflowing = !allPlan, overflowing) {
      startIdx > n - 1 && (startIdx = Math.max(0, n - 1)), startIdx < 0 && (startIdx = 0);
      let packed = packEnd(startIdx, vw, n);
      if (endIdx = packed.end, plan = packed.plan, endIdx >= n && startIdx > 0) {
        let s = startIdx;
        for (;s > 0; ) {
          const trial = packEnd(s - 1, vw, n);
          if (trial.end < n) break;
          s -= 1, endIdx = trial.end, plan = trial.plan;
        }
        startIdx = s;
      }
    } else startIdx = 0, endIdx = n, plan = planGaps(n, allBtnW, vw, {
      widthCapped: !1
    }) || allPlan;
    track.textContent = "", track.style.marginLeft = "0", track.style.left = "0", track.style.transform = "", 
    track.style.width = "100%";
    let extraRem = plan.extraRem || 0;
    const gapEach = plan.gapEach || 0;
    for (let i = startIdx; i < endIdx; i++) {
      const el = items[i].el;
      if (el.style.flexShrink = "0", el.style.flexGrow = "0", el.style.marginLeft = "0", 
      i < endIdx - 1) {
        let mr = gapEach;
        extraRem > 0 && (mr += 1, extraRem -= 1), el.style.marginRight = mr + "px";
      } else el.style.marginRight = "0";
      track.appendChild(el);
    }
    track.style.visibility = "visible", setArrowState(prev, overflowing && startIdx > 0), 
    setArrowState(next, overflowing && endIdx < n);
  }
  return root.appendChild(prev), root.appendChild(next), {
    root: root,
    setButtons: function(els) {
      const list = els || [];
      track.style.visibility = "hidden", items = list.map((el, i) => (el.style.flexShrink = "0", 
      el.style.flexGrow = "0", el.style.marginLeft = "0", el.style.marginRight = i < list.length - 1 ? "9px" : "0", 
      {
        el: el,
        w: 0
      })), startIdx = 0, endIdx = 0, track.textContent = "", items.forEach(it => {
        track.appendChild(it.el);
      }), relayout();
    },
    scrollToShow: function(el) {
      if (!el || !items.length) return;
      let idx = -1;
      for (let i = 0; i < items.length; i++) if (items[i].el === el) {
        idx = i;
        break;
      }
      if (idx < 0) return;
      if (idx >= startIdx && idx < endIdx) return;
      const vw = viewport.clientWidth || root.clientWidth || 0;
      if (vw > 1 && widthsCached()) {
        let s = Math.max(0, idx);
        for (;s > 0; ) {
          if (packEnd(s - 1, vw, items.length).end <= idx) break;
          s -= 1;
        }
        startIdx = s;
      } else startIdx = Math.max(0, idx);
      relayout(), (idx >= endIdx || idx < startIdx) && (startIdx = Math.max(0, idx), relayout());
    },
    remeasure: function() {
      for (let i = 0; i < items.length; i++) items[i].w = 0;
      applyBaseGaps(0, items.length), relayout();
    }
  };
}

let activeNav = null;

function onWorldOpenChronicleHotkey() {
  if (activeRoot) isTopOverlay(activeRoot.id) && closeOverlay(); else if (isLiveGameContext()) try {
    openOverlay();
  } catch (e) {
    console.error(LOG + " world open hotkey failed: " + e);
  }
}

const chronicleInputHandler = {
  handleInput(e) {
    const d = e && e.detail || {};
    if (!activeRoot || !isTopOverlay(activeRoot.id)) return !0;
    if (!d.name) return !0;
    if ("open-ozq-chronicle" === d.name) return isPressFinished(e) && closeOverlay(), 
    !1;
    if (isWatchedEngineAction(d.name)) {
      const codes = engineCodesForAction(d.name);
      if (isKeydownPress(e, codes)) return !1;
      if (isPressFinished(e) && activeNav) {
        const hk = readHotkeys();
        let slot = null;
        for (let i = 0; i < codes.length && (slot = hotkeySlotForCode(hk, codes[i]), !slot); i++) ;
        "openHof" === slot ? activeNav.openHof() : "openOptions" === slot ? activeNav.openOptions() : "catPrev" === slot ? activeNav.stepCategory(-1) : "catNext" === slot ? activeNav.stepCategory(1) : "chartPrev" === slot ? activeNav.stepChart(-1) : "chartNext" === slot ? activeNav.stepChart(1) : "pagePrev" === slot ? activeNav.secondaryPrev() : "pageNext" === slot ? activeNav.secondaryNext() : "chartsMode" === slot ? activeNav.modeKey("charts") : "leadersMode" === slot ? activeNav.modeKey("leaders") : "mapMode" === slot ? activeNav.modeKey("map") : "relationsMode" === slot ? activeNav.modeKey("relations") : "leadersCompare" === slot ? activeNav.toggleCompare() : "leadersGrouped" === slot ? activeNav.toggleGrouped() : "leadersSelectAll" === slot ? activeNav.selectAllLeaders() : "leadersStatGroups" === slot ? activeNav.toggleAllGroups() : "turnPrev" === slot ? activeNav.stepTurn(-1) : "turnNext" === slot ? activeNav.stepTurn(1) : "playPause" === slot ? activeNav.togglePlay() : "playSlower" === slot ? activeNav.stepSpeed(-1) : "playFaster" === slot && activeNav.stepSpeed(1);
      }
      return !1;
    }
    return !isEatableWorldAction(d.name) && (CANCEL_ACTIONS.indexOf(d.name) < 0 || (isPressFinished(e) && closeOverlay(), 
    !1));
  },
  handleNavigation: () => !0
};

function hotkeyHintText(mode, compare, turns, mapKeys) {
  const h = readHotkeys(), openLabs = engineLabelsForAction("open-ozq-chronicle"), openPhrase = (openLabs.length ? openLabs.join(" / ") : "F2") + " " + T("LOC_CHRONICLE_TITLE"), cats = formatHotkeyCode(h.catPrev) + " " + formatHotkeyCode(h.catNext), charts = formatHotkeyCode(h.chartPrev) + " " + formatHotkeyCode(h.chartNext), page = formatHotkeyCode(h.pagePrev) + " " + formatHotkeyCode(h.pageNext), turnsHint = turns ? " · " + T("LOC_CHRONICLE_HOTKEY_HINT_TURNS", formatHotkeyCode(h.turnPrev) + " " + formatHotkeyCode(h.turnNext)) + (h.playPause ? " · " + T("LOC_CHRONICLE_HOTKEY_HINT_PLAY", formatHotkeyCode(h.playPause)) : "") + (h.playSlower || h.playFaster ? " · " + T("LOC_CHRONICLE_HOTKEY_HINT_SPEED", [ h.playSlower, h.playFaster ].filter(Boolean).map(formatHotkeyCode).join(" ")) : "") : "", mapKey = formatHotkeyCode(h.mapMode), relKey = formatHotkeyCode(h.relationsMode);
  if ("leaders" === mode) {
    const all = formatHotkeyCode(h.leadersStatGroups), grp = formatHotkeyCode(h.leadersGrouped), cmp = formatHotkeyCode(h.leadersCompare), mode = formatHotkeyCode(h.chartsMode);
    return (compare ? T("LOC_CHRONICLE_HOTKEY_HINT_LEADERS_COMPARE", openPhrase, all, grp, formatHotkeyCode(h.leadersSelectAll), cmp, mode, mapKey, relKey) : T("LOC_CHRONICLE_HOTKEY_HINT_LEADERS", openPhrase, all, grp, charts, cmp, mode, mapKey, relKey)) + turnsHint;
  }
  return "map" === mode ? T("LOC_CHRONICLE_HOTKEY_HINT_MAP", openPhrase, formatHotkeyCode(h.chartsMode), formatHotkeyCode(h.leadersMode), mapKeys || "1–8", relKey) + turnsHint : "relations" === mode ? T("LOC_CHRONICLE_HOTKEY_HINT_RELATIONS", openPhrase, formatHotkeyCode(h.chartsMode), formatHotkeyCode(h.leadersMode), mapKey) + turnsHint : T("LOC_CHRONICLE_HOTKEY_HINT", openPhrase, cats, charts, page, formatHotkeyCode(h.leadersMode), mapKey, relKey) + turnsHint;
}

function onOverlayKeydown(e) {
  if (!activeRoot || !isTopOverlay(activeRoot.id) || !activeNav) return;
  if (e.repeat) return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const code = resolveHotkeyCode(e);
  if (!code) return;
  if (isEngineBoundHotkeyCode(code)) return;
  const hk = readHotkeys();
  let handled = !1;
  if (code === hk.catPrev) handled = !!activeNav.stepCategory(-1); else if (code === hk.catNext) handled = !!activeNav.stepCategory(1); else if (code === hk.chartPrev) handled = !!activeNav.stepChart(-1); else if (code === hk.chartNext) handled = !!activeNav.stepChart(1); else if (code === hk.pagePrev) handled = !!activeNav.secondaryPrev(); else if (code === hk.pageNext) handled = !!activeNav.secondaryNext(); else if (code === hk.openHof) handled = !!activeNav.openHof(); else if (code === hk.openOptions) handled = !!activeNav.openOptions(); else if (code === hk.chartsMode) handled = !!activeNav.modeKey("charts"); else if (code === hk.leadersMode) handled = !!activeNav.modeKey("leaders"); else if (code === hk.mapMode) handled = !!activeNav.modeKey("map"); else if (code === hk.relationsMode) handled = !!activeNav.modeKey("relations"); else if (code === hk.leadersCompare) handled = !!activeNav.toggleCompare(); else if (code === hk.leadersGrouped) handled = !!activeNav.toggleGrouped(); else if (code === hk.leadersSelectAll) handled = !!activeNav.selectAllLeaders(); else if (code === hk.leadersStatGroups) handled = !!activeNav.toggleAllGroups(); else if (code === hk.turnPrev) handled = !!activeNav.stepTurn(-1); else if (code === hk.turnNext) handled = !!activeNav.stepTurn(1); else if (code === hk.playPause) handled = !!activeNav.togglePlay(); else if (code === hk.playSlower) handled = !!activeNav.stepSpeed(-1); else if (code === hk.playFaster) handled = !!activeNav.stepSpeed(1); else if (0 === code.indexOf("Digit") || 0 === code.indexOf("NumPad") || 0 === code.indexOf("Numpad")) {
    const n = Number(code.replace("Digit", "").replace("NumPad", "").replace("Numpad", ""));
    n >= 1 && n <= 8 && (handled = !!activeNav.jumpCategory(n - 1));
  }
  handled && (noteKeydownPress(code), stopKeydownPeers(e));
}

const suspendedOverlays = [];

function closeOverlay() {
  activeChart && (activeChart.destroy(), activeChart = null), activeRoot && (forgetOverlay(activeRoot.id), 
  activeRoot.remove(), activeRoot = null), activeNav && activeNav.dispose && activeNav.dispose(), 
  activeNav = null;
  const onClose = viewMode && viewMode.onClose;
  if (viewMode = null, setUnmetLevel("show"), unitFogOn = !1, milRivalsHidden = !1, 
  openedFromEndGame = !1, colorMapCache = null, invalidateOpenCaches(), function() {
    const s = suspendedOverlays.pop();
    s && (activeRoot = s.root, activeNav = s.nav || null, viewMode = s.viewMode, activeChart = s.activeChart, 
    colorMapCache = s.colorMapCache, setUnmetLevel(s.unmetLevel || "show"), unitFogOn = !!s.unitFogOn, 
    milRivalsHidden = !!s.milRivalsHidden, openedFromEndGame = !!s.openedFromEndGame, 
    activeRoot.style.visibility = "", invalidateOpenCaches(), activeNav && activeNav.paintSpeed && activeNav.paintSpeed(), 
    activeNav && activeNav.resume && activeNav.resume());
  }(), activeRoot || removeFrontInputHandler(chronicleInputHandler), "function" == typeof onClose) try {
    onClose();
  } catch (e) {}
}

let chartWaiters = null;

function chartFontSize() {
  try {
    if ("undefined" != typeof Chart && Chart.defaults && Chart.defaults.font) {
      const cur = Number(Chart.defaults.font.size) || 0;
      if (cur >= 33) return cur;
    }
  } catch (e) {}
  return 33;
}

function applyChartDefaults() {
  if ("undefined" != typeof Chart && Chart.defaults) try {
    Chart.defaults.maintainAspectRatio = !1, Chart.defaults.font || (Chart.defaults.font = {});
    const cur = Number(Chart.defaults.font.size) || 0;
    Chart.defaults.font.size = Math.max(cur, 33);
    try {
      "undefined" != typeof BODY_FONTS && BODY_FONTS && BODY_FONTS.length && (Chart.defaults.font.family = BODY_FONTS.join(", "));
    } catch (e) {}
    Chart.defaults.color && "#666" !== Chart.defaults.color && "#666666" !== Chart.defaults.color || (Chart.defaults.color = "#E8E2D0");
  } catch (e) {}
}

function viewerPid() {
  if (isHistoricalView()) {
    const m = viewMode.store && viewMode.store.meta;
    return m && null != m.local ? Number(m.local) : -1;
  }
  return localPlayerId();
}

function isPercentTrend(trend) {
  return !(!trend || !trend.ratioKey || 100 !== trend.ratioKey.scale);
}

function civValueDp(metric) {
  const r = metric.trend && metric.trend.ratioKey;
  return r && null != r.dp ? r.dp : null;
}

function roundCivValue(v, dp) {
  if (null != dp) {
    const f = Math.pow(10, dp);
    return Math.round(v * f) / f;
  }
  return Number.isInteger(v) ? v : Math.round(10 * v) / 10;
}

function formatCivValue(v, dp, pct) {
  return formatChartNumber(v, null != dp ? {
    dp: dp
  } : void 0) + (pct ? "%" : "");
}

function civNameAt(pid, ci) {
  const key = pid + ":" + ci;
  if (_civNameCache || (_civNameCache = new Map), _civNameCache.has(key)) return _civNameCache.get(key);
  let civ = "";
  const ctx = ensureStoreLayout(), ages = ctx && ctx.store && ctx.store.ages, L = ages && (null == ci ? ctx.layout[ctx.layout.length - 1] : ctx.layout.find(x => x.age.ci === ci)), a = L && ages[L.age.key], t = a && a.civ && (a.civ[pid] || a.civ[String(pid)]);
  return t && (civ = resolveTypeNameOrNull("Civilizations", t) || resolveTypeName("Civilizations", t)), 
  _civNameCache.set(key, civ), civ;
}

function chartCivName(pid, ci) {
  return isAnonPid(pid) ? "" : civNameAt(pid, ci);
}

function leaderWithCiv(leader, civ) {
  return civ ? T("LOC_CHRONICLE_LEADER_CIV", leader, civ) : leader;
}

function civIdentity(pid, ci) {
  const owner = {
    ownerPlayer: pid
  };
  if (isAnonPid(pid)) return {
    pid: pid,
    name: ownerName(owner),
    civ: "",
    color: ownerColor(owner),
    leaderType: "",
    anon: !0
  };
  const store = loadLoggerStore(), players = store && store.meta && store.meta.players, rec = players && (players[pid] || players[String(pid)]);
  let leaderType = rec && rec.leader ? String(rec.leader) : "";
  if (!leaderType && !isHistoricalView()) try {
    const pc = Configuration.getPlayer(pid);
    pc && pc.leaderTypeName && (leaderType = String(pc.leaderTypeName));
  } catch (e) {}
  const civ = civNameAt(pid, ci);
  return {
    pid: pid,
    name: ownerName(owner),
    civ: civ,
    color: ownerColor(owner),
    leaderType: leaderType
  };
}

function relationsPids() {
  const store = loadLoggerStore(), players = store && store.meta && store.meta.players || {};
  return Object.keys(players).filter(k => players[k] && players[k].isMajor && isVisiblePid(k)).map(Number).sort((a, b) => a - b);
}

function relationsPairShown(a, b) {
  return "anon" !== unmetLevel || isMetPid(a) || isMetPid(b);
}

function competitionRanks(values, lowerBetter) {
  return values.map(v => {
    let ahead = 0;
    for (const w of values) (lowerBetter ? w < v : w > v) && ahead++;
    return ahead + 1;
  });
}

const COUNTER_ONLY_KEYS = {
  uKill: !0,
  uLost: !0,
  ob: !0,
  sLost: !0,
  rz: !0,
  bld: !0,
  imp: !0
};

function isFullSnapshotRow(row) {
  if (!row) return !1;
  for (const k in row) if (!COUNTER_ONLY_KEYS[k]) return !0;
  return !1;
}

function timelineIndexOf(timeline, turn) {
  const ps = timeline.positions;
  if (!turn || !ps.length) return null;
  let best = 0;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    (p.ci < turn.ci || p.ci === turn.ci && p.t <= turn.t) && (best = i);
  }
  return best;
}

function civRankColor(rank) {
  return 1 === rank ? "#FFCF3F" : 2 === rank ? "#C8D2DC" : 3 === rank ? "#D2874A" : "#B7A987";
}

const CIV_GROUP_ACCENT = {
  Research: "#6EA0DA",
  Economy: "#EEE97C",
  Society: "#7DBB6A",
  Expansion: "#4FB8B0",
  Military: "#D96A5E",
  Victory: "#A68CE0",
  World: "#E37FB4"
};

function civGroupAccent(cat) {
  return CIV_GROUP_ACCENT[cat] || "#8A7F63";
}

function civEl(tag, style, text) {
  const e = document.createElement(tag);
  return style && e.setAttribute("style", style), null != text && (e.textContent = text), 
  e;
}

function civPortrait(id, size) {
  const wrap = civEl("div", "width:" + size + "px;height:" + size + "px;flex-shrink:0;border-radius:" + Math.round(size / 2) + "px;overflow:hidden;background:#2A241C;border:2px solid " + id.color + ";box-sizing:border-box;background-position:center;background-repeat:no-repeat;background-size:cover;display:flex;align-items:center;justify-content:center"), css = leaderIconCss(id.leaderType);
  return css ? wrap.style.backgroundImage = css : wrap.appendChild(civEl("div", "color:#B7A987;font-weight:600;font-size:" + Math.max(12, Math.round(.4 * size)) + "px", id.anon ? "?" : (id.name || "?").charAt(0).toUpperCase())), 
  wrap;
}

function makeLeadersView(opts) {
  const {catList: catList, memory: memory} = opts;
  let stats = opts.stats;
  const root = civEl("div", "display:none;flex-direction:row;flex:1 1 auto;width:100%;min-height:0;overflow:hidden"), col = civEl("div", "display:flex;flex-direction:column;width:18rem;flex-shrink:0;margin-right:18px;min-height:0"), list = civEl("div", "flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden"), colFoot = civEl("div", "display:flex;flex-direction:column;align-items:center;flex-shrink:0;margin-top:10px");
  col.appendChild(list), col.appendChild(colFoot);
  const content = civEl("div", "flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overflow-x:auto;padding-right:6px");
  root.appendChild(col), root.appendChild(content), memory.picks || (memory.picks = []);
  const inCompare = () => !!memory.compare && stats.pids.length >= 2, shownPid = () => stats.pids.includes(memory.pid) ? memory.pid : stats.pids.length ? stats.pids[0] : null, shownPicks = () => memory.picks.filter(p => stats.pids.includes(p)), rowsIn = cat => stats.rows.filter(r => r.metric.category === cat), groupHasRows = cat => rowsIn(cat).length > 0, groupOn = cat => !memory.off[cat], shownGroups = () => catList.filter(c => groupOn(c) && groupHasRows(c)), shownRows = () => {
    const out = [];
    for (const cat of shownGroups()) for (const r of rowsIn(cat)) out.push(r);
    return out;
  }, rankIn = (r, pid) => {
    const c = r.byPid.get(pid);
    return c ? c.rank : 1 / 0;
  }, portraits = new Map, portrait = (id, size) => {
    const k = id.pid + ":" + size;
    let el = portraits.get(k);
    return el || (el = civPortrait(id, size), portraits.set(k, el)), el;
  };
  let listKey = null;
  const byRankFor = (rows, pid) => rows.map((r, i) => ({
    r: r,
    i: i,
    k: rankIn(r, pid)
  })).sort((a, b) => a.k - b.k || a.i - b.i).map(x => x.r);
  function toggleCompare() {
    return !(stats.pids.length < 2) && (memory.compare = !inCompare(), memory.compare && !shownPicks().length && null != shownPid() && memory.picks.push(shownPid()), 
    render(), !0);
  }
  function toggleGrouped() {
    return memory.ungrouped = !memory.ungrouped, render(), !0;
  }
  const allPicked = () => stats.pids.every(p => memory.picks.includes(p));
  function selectAll() {
    if (!inCompare()) return !1;
    if (allPicked()) memory.picks = []; else for (const p of stats.pids) memory.picks.includes(p) || memory.picks.push(p);
    return render(), !0;
  }
  const allGroupsOn = () => catList.every(c => !groupHasRows(c) || groupOn(c));
  function toggleAllGroups() {
    if (!catList.some(groupHasRows)) return !1;
    const turnOff = allGroupsOn();
    for (const c of catList) groupHasRows(c) && (turnOff ? memory.off[c] = !0 : delete memory.off[c]);
    return render(), opts.onGroupsChanged && opts.onGroupsChanged(), !0;
  }
  function footnote(any) {
    any && content.appendChild(civEl("div", "color:#8A7F63;font-size:0.8rem;margin:6px 0 4px 2px", T("LOC_CHRONICLE_LEADERS_DEAD_NOTE")));
  }
  function message(text) {
    content.appendChild(civEl("div", "color:#C9BFA6;font-size:1.15rem;text-align:center;padding:3rem", text));
  }
  function groupTitle(cat) {
    const t = civEl("div", "font-size:0.95rem;margin-bottom:10px;color:" + civGroupAccent(cat), catLabel(cat));
    return t.className = "font-title uppercase tracking-150", t;
  }
  function tile(r, c) {
    const t = civEl("div", "flex:1 1 14rem;min-width:13rem;margin:0 10px 10px 0;padding:10px 12px;box-sizing:border-box;background:#221D16;border:1px solid #3A3226;border-left:4px solid " + civGroupAccent(r.metric.category));
    return t.appendChild(civEl("div", "font-size:0.85rem;color:#B7A987;white-space:nowrap;overflow:hidden;text-overflow:ellipsis", metricLabel(r.metric))), 
    t.appendChild(civEl("div", "font-size:1.55rem;color:#F0E6D2;margin:4px 0 4px 0", formatCivValue(c.value, r.dp, isPercentTrend(r.metric.trend)))), 
    t.appendChild(civEl("div", "font-size:0.9rem;color:" + civRankColor(c.rank), T("LOC_CHRONICLE_LEADERS_RANK", c.rank, c.of) + (r.deadCounted ? " *" : ""))), 
    t;
  }
  function renderCompare(picked) {
    if (!picked.length) return void message(T("LOC_CHRONICLE_LEADERS_PICK"));
    const groups = shownGroups();
    if (!groups.length) return void message(T("LOC_CHRONICLE_LEADERS_NO_GROUPS"));
    const sortPid = picked.includes(memory.sortPid) ? memory.sortPid : null, colRow = memory.colMetric ? stats.rows.find(r => r.metric.id === memory.colMetric) : null, pids = colRow ? picked.map((p, i) => ({
      p: p,
      i: i,
      k: rankIn(colRow, p)
    })).sort((a, b) => a.k - b.k || a.i - b.i).map(x => x.p) : picked, LABEL_W = null != fit.labelPx ? fit.labelPx + "px" : "15rem", CELL = "flex:1 1 0px;min-width:0;margin-left:6px;box-sizing:border-box;", table = civEl("div", "display:flex;flex-direction:column;width:100%;box-sizing:border-box;min-width:" + compareMinWidth(fit.labelPx, pids.length));
    null == fit.labelPx && (table.style.visibility = "hidden");
    const head = civEl("div", "display:flex;flex-direction:row;align-items:stretch;margin-bottom:4px"), spacer = civEl("div", "width:" + LABEL_W + ";flex-shrink:0");
    head.appendChild(spacer);
    const labs = [];
    for (const pid of pids) {
      const id = stats.ident.get(pid), on = pid === sortPid, cell = civEl("div", CELL + "display:flex;align-items:center;padding:8px 10px;cursor:pointer;background:" + (on ? "#2E271D" : "#1E1A14") + ";border-top:4px solid " + id.color + ";border-bottom:2px solid " + (on ? "#FFD98A" : "transparent"));
      cell.appendChild(portrait(id, 34));
      const t = civEl("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin-left:8px");
      t.appendChild(civEl("div", "font-size:1rem;color:" + (on ? "#FFD98A" : "#F0E6D2"), id.name)), 
      id.civ && t.appendChild(civEl("div", "font-size:0.78rem;color:#8A7F63", id.civ)), 
      cell.appendChild(t), cell.addEventListener("click", () => {
        memory.sortPid = on ? null : pid, render();
      }), head.appendChild(cell);
    }
    table.appendChild(head);
    let anyDead = !1;
    const line = (r, i) => {
      const ln = civEl("div", "display:flex;flex-direction:row;align-items:center;background:" + (i % 2 ? "#16130E" : "#1A1712")), on = colRow === r, lab = civEl("div", "width:" + LABEL_W + ";flex-shrink:0;padding:6px 8px;box-sizing:border-box;font-size:0.9rem;cursor:pointer;border-left:4px solid " + civGroupAccent(r.metric.category) + ";color:" + (on ? "#FFD98A" : "#C9BFA6"), metricLabel(r.metric));
      labs.push(lab), lab.addEventListener("click", () => {
        memory.colMetric = on ? null : r.metric.id, render();
      }), ln.appendChild(lab);
      let best = 1 / 0;
      for (const p of pids) best = Math.min(best, rankIn(r, p));
      r.deadCounted && (anyDead = !0);
      for (const p of pids) {
        const c = r.byPid.get(p), cell = civEl("div", CELL + "display:flex;align-items:center;padding:6px 10px");
        c ? (cell.appendChild(civEl("div", "font-size:1rem;color:" + (c.rank === best && pids.length > 1 ? "#FFD98A" : "#E8E2D0"), formatCivValue(c.value, r.dp, isPercentTrend(r.metric.trend)))), 
        cell.appendChild(civEl("div", "font-size:0.8rem;margin-left:8px;color:" + civRankColor(c.rank), T("LOC_CHRONICLE_LEADERS_RANK", c.rank, c.of) + (r.deadCounted ? " *" : "")))) : cell.appendChild(civEl("div", "font-size:1rem;color:#6B5842", "—")), 
        ln.appendChild(cell);
      }
      table.appendChild(ln);
    }, order = rows => null != sortPid ? byRankFor(rows, sortPid) : rows, has = r => pids.some(p => r.byPid.has(p));
    if (memory.ungrouped) order(shownRows().filter(has)).forEach(line); else for (const cat of groups) {
      const rows = order(rowsIn(cat).filter(has));
      if (!rows.length) continue;
      const gt = groupTitle(cat);
      gt.style.margin = "14px 0 4px 0", gt.style.paddingBottom = "4px", gt.style.borderBottom = "1px solid #4A3F32", 
      table.appendChild(gt), rows.forEach(line);
    }
    content.appendChild(table), footnote(anyDead), function(table, spacer, labs, n) {
      const meter = civEl("div", "position:absolute;left:0;top:0;visibility:hidden;display:flex;flex-direction:row");
      for (const l of labs) meter.appendChild(civEl("div", "flex:none;white-space:nowrap;font-size:0.9rem", l.textContent));
      content.appendChild(meter);
      let tries = 0;
      const run = () => {
        if (table.parentNode !== content) return;
        tries++;
        let sw = 0, natural = 0;
        try {
          sw = spacer.getBoundingClientRect().width;
        } catch (e) {
          sw = 0;
        }
        for (const c of Array.prototype.slice.call(meter.children)) try {
          natural = Math.max(natural, c.getBoundingClientRect().width);
        } catch (e) {}
        if ((!sw || labs.length && !natural) && tries < 60) return void requestAnimationFrame(run);
        if (meter.parentNode && meter.parentNode.removeChild(meter), table.style.visibility = "visible", 
        !sw) return;
        null == fit.remPx && null == fit.labelPx && (fit.remPx = sw / 15);
        const cap = Math.round(LABEL_CAP * content.clientWidth), w = natural ? Math.min(Math.ceil(natural) + LABEL_EXTRA_PX, cap) : Math.round(sw);
        if (w !== fit.labelPx || Math.round(sw) !== w) {
          fit.labelPx = w, spacer.style.width = w + "px";
          for (const l of labs) l.style.width = w + "px";
          table.style.minWidth = compareMinWidth(w, n);
        }
      };
      requestAnimationFrame(run);
    }(table, spacer, labs, pids.length);
  }
  const LABEL_CAP = .35, LABEL_EXTRA_PX = 22, fit = {
    labelPx: null,
    remPx: null
  };
  function compareMinWidth(labelPx, n) {
    return null != labelPx && fit.remPx ? Math.round(labelPx + fit.remPx * (1 + 10 * n)) + "px" : 16 + 10 * n + "rem";
  }
  function render() {
    !function() {
      const key = stats.pids.join(",") + "|" + (inCompare() ? "c" + shownPicks().join(",") : "s" + shownPid()) + "|" + stats.pids.map(p => stats.ident.get(p).civ).join(",");
      if (key !== listKey) {
        listKey = key, list.textContent = "";
        for (const pid of stats.pids) {
          const id = stats.ident.get(pid), sel = inCompare() ? memory.picks.includes(pid) : pid === shownPid(), row = civEl("div", "display:flex;align-items:center;padding:8px 10px;margin-bottom:6px;cursor:pointer;box-sizing:border-box;background:" + (sel ? "#2E271D" : "#1E1A14") + ";border:1px solid " + (sel ? "#8A6F4A" : "#3A3226") + ";border-left:4px solid " + id.color);
          inCompare() && !sel && (row.style.opacity = "0.45"), row.appendChild(portrait(id, 40));
          const text = civEl("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin-left:10px");
          text.appendChild(civEl("div", "font-size:1.05rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:" + (sel ? "#FFD98A" : "#E8E2D0"), id.name));
          const sub = [ id.civ, pid === stats.me ? T("LOC_CHRONICLE_LEADERS_YOU") : "" ].filter(Boolean).join("  ·  ");
          sub && text.appendChild(civEl("div", "font-size:0.8rem;color:#8A7F63;white-space:nowrap;overflow:hidden;text-overflow:ellipsis", sub)), 
          row.appendChild(text), row.addEventListener("click", () => {
            if (inCompare()) {
              const i = memory.picks.indexOf(pid);
              i >= 0 ? memory.picks.splice(i, 1) : memory.picks.push(pid);
            } else memory.pid = pid;
            render();
          }), list.appendChild(row);
        }
      }
    }(), function() {
      colFoot.textContent = "";
      const add = (label, fn, on) => {
        const b = makeNativeButton(label, fn, {
          secondary: !0
        });
        colFoot.firstChild && (b.style.marginTop = "6px"), highlightButton(b, !!on), colFoot.appendChild(b);
      };
      stats.pids.length >= 2 && (inCompare() && add(T("LOC_CHRONICLE_LEADERS_ALL_LEADERS"), selectAll, allPicked()), 
      add(T(inCompare() ? "LOC_CHRONICLE_LEADERS_DONE" : "LOC_CHRONICLE_LEADERS_COMPARE"), toggleCompare, inCompare())), 
      add(T(allGroupsOn() ? "LOC_CHRONICLE_LEADERS_ALL_GROUPS_OFF" : "LOC_CHRONICLE_LEADERS_ALL_GROUPS_ON"), toggleAllGroups, !1), 
      add(T("LOC_CHRONICLE_LEADERS_GROUPED"), toggleGrouped, !memory.ungrouped);
    }(), content.textContent = "", stats.pids.length ? inCompare() ? renderCompare(shownPicks()) : function(pid) {
      const id = stats.ident.get(pid), hero = civEl("div", "display:flex;align-items:center;padding:16px 20px;margin-bottom:16px;box-sizing:border-box;background:#1E1A14;border:1px solid #4A3F32;border-left:6px solid " + id.color);
      hero.appendChild(portrait(id, 76));
      const htext = civEl("div", "display:flex;flex-direction:column;min-width:0;flex:1 1 auto;margin-left:18px");
      htext.appendChild(civEl("div", "font-size:1.7rem;color:#F0E6D2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis", id.name));
      const sub = [ id.civ, pid === stats.me ? T("LOC_CHRONICLE_LEADERS_YOU") : "" ].filter(Boolean).join("  ·  ");
      sub && htext.appendChild(civEl("div", "font-size:1rem;color:#B7A987;margin-top:4px", sub)), 
      hero.appendChild(htext), content.appendChild(hero);
      const groups = shownGroups();
      if (!groups.length) return void message(T("LOC_CHRONICLE_LEADERS_NO_GROUPS"));
      let anyDead = !1;
      const card = (cat, rows) => {
        const c = civEl("div", "margin-bottom:14px;padding:14px 16px 6px 16px;background:#1A1712;border:1px solid #3A3226;box-sizing:border-box");
        cat && c.appendChild(groupTitle(cat));
        const tiles = civEl("div", "display:flex;flex-wrap:wrap;margin-right:-10px");
        for (const r of rows) r.deadCounted && (anyDead = !0), tiles.appendChild(tile(r, r.byPid.get(pid)));
        c.appendChild(tiles), content.appendChild(c);
      };
      if (memory.ungrouped) {
        const rows = byRankFor(shownRows().filter(r => r.byPid.has(pid)), pid);
        rows.length && card(null, rows);
      } else for (const cat of groups) {
        const rows = byRankFor(rowsIn(cat).filter(r => r.byPid.has(pid)), pid);
        rows.length && card(cat, rows);
      }
      footnote(anyDead);
    }(shownPid()) : message(T("LOC_CHRONICLE_LEADERS_EMPTY")), opts.onRender && opts.onRender();
  }
  return {
    el: root,
    render: render,
    isCompare: inCompare,
    groupOn: groupOn,
    groupHasRows: groupHasRows,
    toggleCompare: toggleCompare,
    toggleGrouped: toggleGrouped,
    selectAll: selectAll,
    toggleAllGroups: toggleAllGroups,
    toggleGroup(i) {
      const cat = catList[i];
      return !(!cat || !groupHasRows(cat)) && (memory.off[cat] ? delete memory.off[cat] : memory.off[cat] = !0, 
      render(), opts.onGroupsChanged && opts.onGroupsChanged(), !0);
    },
    setStats(next) {
      stats = next, render(), opts.onGroupsChanged && opts.onGroupsChanged();
    },
    stepCiv(d) {
      if (inCompare() || stats.pids.length < 2) return !1;
      const i = Math.max(0, stats.pids.indexOf(shownPid()));
      return memory.pid = stats.pids[(i + d + stats.pids.length) % stats.pids.length], 
      render(), !0;
    }
  };
}

const NOTCH_SNAP_PX = 10, STRIP_SETTLE_MS = 180;

const PLAY_BTN_W = "2.6rem";

function makePlayButton(onClick) {
  const el = civEl("div", "flex:none;display:flex;flex-direction:row;align-items:center;justify-content:center;box-sizing:border-box;width:" + PLAY_BTN_W + ";padding:5px 0;font-size:0.95rem;background:#1E1A14");
  el.className = "font-title", el.appendChild(civEl("div", "visibility:hidden;width:0;overflow:hidden", "0"));
  const glyph = civEl("div", "display:flex;flex-direction:row;align-items:center");
  el.appendChild(glyph), el.style.border = "2px solid #FFD98A", el.style.cursor = "pointer", 
  el.addEventListener("click", () => {
    onClick();
  });
  const c = "#FFD98A", api = {
    el: el,
    glyph: glyph,
    paint(s) {
      if (glyph.textContent = "", "pause" === s) {
        const bar = "width:4px;height:14px;background:" + c;
        glyph.appendChild(civEl("div", bar + ";margin-right:3px")), glyph.appendChild(civEl("div", bar));
      } else glyph.appendChild(civEl("div", "width:0;height:0;margin-left:3px;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:11px solid " + c));
    }
  };
  return api.paint("play"), api;
}

const PLAY_SPEED_GLYPH = {
  slow: "›",
  normal: "››",
  fast: "›››"
}, SPEED_BTN_COLOUR = "#AEB9C2";

function makeSpeedButton(onClick) {
  const el = civEl("div", "flex:none;display:flex;flex-direction:row;align-items:center;justify-content:center;box-sizing:border-box;width:" + PLAY_BTN_W + ";padding:5px 0;font-size:0.95rem;background:#1E1A14;color:" + SPEED_BTN_COLOUR + ";border:2px solid " + SPEED_BTN_COLOUR + ";cursor:pointer;white-space:nowrap");
  el.className = "font-title", el.appendChild(civEl("div", "visibility:hidden;width:0;overflow:hidden", "0"));
  const glyph = civEl("div", "white-space:nowrap;font-size:1.14rem;line-height:1;position:relative;top:-4px");
  return el.appendChild(glyph), el.addEventListener("click", () => {
    onClick();
  }), {
    el: el,
    paint(speed) {
      glyph.textContent = PLAY_SPEED_GLYPH[speed] || PLAY_SPEED_GLYPH.normal;
    }
  };
}

function hasRelationsLog(ctx) {
  const ages = ctx && ctx.store && ctx.store.ages;
  for (const ak in ages || {}) if (ages[ak] && ages[ak].dp) return !0;
  return !1;
}

function openOverlayForStore(store, opts) {
  opts = opts || {}, store && store.ages && (activeRoot && (activeRoot.style.visibility = "hidden", 
  activeNav && activeNav.pausePlay && activeNav.pausePlay(), activeChart && endTrendsScrub(activeChart), 
  suspendedOverlays.push({
    root: activeRoot,
    viewMode: viewMode,
    activeChart: activeChart,
    colorMapCache: colorMapCache,
    unmetLevel: unmetLevel,
    unitFogOn: unitFogOn,
    milRivalsHidden: milRivalsHidden,
    openedFromEndGame: openedFromEndGame,
    nav: activeNav
  }), activeRoot = null, activeNav = null, viewMode = null, setUnmetLevel("show"), 
  unitFogOn = !1, milRivalsHidden = !1, openedFromEndGame = !1, activeChart = null, 
  colorMapCache = null, invalidateOpenCaches()), viewMode = {
    store: store,
    title: opts.title || T("LOC_HOF_VIEWDETAILS"),
    caption: opts.caption || "",
    onClose: opts.onClose || null
  }, colorMapCache = null, openOverlay());
}

try {
  globalThis.ozqChronicleGraphs = {
    open: openOverlay,
    openForStore: openOverlayForStore,
    close: closeOverlay,
    refreshDockButton: refreshDockButton,
    refreshPauseMenuButton: refreshPauseMenuButton,
    version: "0.54.2"
  };
} catch (e) {
  try {
    window.ozqChronicleGraphs = {
      open: openOverlay,
      openForStore: openOverlayForStore,
      close: closeOverlay,
      refreshDockButton: refreshDockButton,
      refreshPauseMenuButton: refreshPauseMenuButton,
      version: "0.54.2"
    };
  } catch (e2) {}
}

let openSeq = 0, liveSessionSelection = null, playSpeed = "normal";

function openOverlay(opts) {
  const fromEndGame = !(!opts || !0 !== opts.fromEndGame);
  if (activeRoot) return;
  if ("undefined" == typeof Chart) return void function(done) {
    if ("undefined" != typeof Chart) return applyChartDefaults(), void done();
    if (chartWaiters) chartWaiters.push(done); else {
      chartWaiters = [ done ];
      try {
        const s = document.createElement("script");
        s.src = CHART_SRC, s.onload = () => {
          const q = chartWaiters || [];
          if (chartWaiters = null, "undefined" != typeof Chart) {
            applyChartDefaults();
            for (const fn of q) try {
              fn();
            } catch (e) {}
          }
        }, s.onerror = () => {
          chartWaiters = null;
        }, (document.head || document.documentElement).appendChild(s);
      } catch (e) {
        chartWaiters = null;
      }
    }
  }(() => openOverlay(opts));
  const seq = ++openSeq;
  applyChartDefaults();
  const historical = isHistoricalView();
  if (openedFromEndGame = fromEndGame, setUnmetLevel(function() {
    if (!fogContextAllows()) return "show";
    try {
      return readSettings().unmet || "hide";
    } catch (e) {
      return "hide";
    }
  }()), unitFogOn = function() {
    if (!fogContextAllows()) return !1;
    try {
      return !!readSettings().unitFog;
    } catch (e) {
      return !0;
    }
  }(), milRivalsHidden = function() {
    if (!fogContextAllows()) return !1;
    try {
      return !1 === readSettings().milRivals;
    } catch (e) {
      return !1;
    }
  }(), invalidateOpenCaches(), !historical) try {
    const log = "undefined" != typeof globalThis && globalThis.ozqChronicleLog || "undefined" != typeof window && window.ozqChronicleLog;
    log && "function" == typeof log.flushNow && log.flushNow("open", !0);
  } catch (e) {}
  invalidateOpenCaches();
  const byTypeIds = isHistoricalView() ? new Set : function() {
    const withData = new Set;
    for (const m of METRICS) if ("bar" === m.kind || "board" === m.kind) try {
      const {typeTotal: typeTotal} = readByTypeData(m);
      typeTotal && typeTotal.size && withData.add(m.id);
    } catch (e) {}
    return withData;
  }(), metrics = METRICS.filter(m => {
    if (isHistoricalView() && ("bar" === m.kind || "board" === m.kind)) return !1;
    if ("live" === m.kind) {
      if (isSettleRace(m) && settleStandings(settleTrend(m), null)) return !0;
      try {
        const r = m.compute();
        return !!(r && r.data && r.data.length);
      } catch (e) {
        return !1;
      }
    }
    return "bar" === m.kind || "board" === m.kind ? byTypeIds.has(m.id) : standAvailable(m) || trendAvailable(m);
  }), catList = CATEGORIES.filter(c => metrics.some(m => m.category === c)), root = document.createElement("div");
  root.id = "ozq-chronicle-graphs-overlay-" + ++rootCounter, activeRoot = root, noteOverlayOpened(root.id), 
  installFrontInputHandler(chronicleInputHandler);
  try {
    refreshEngineKeyMap("graphs-open");
  } catch (e) {}
  const backdrop = document.createElement("div");
  backdrop.setAttribute("style", "position:fixed;left:0;top:0;width:100%;height:100%;z-index:999998;background:rgba(6,7,10,0.78);pointer-events:auto"), 
  backdrop.addEventListener("click", closeOverlay), root.appendChild(backdrop);
  const panel = document.createElement("div");
  panel.setAttribute("style", PANEL_BOX), root.appendChild(panel);
  const header = document.createElement("div");
  header.setAttribute("style", HEADER_BOX);
  const titleCol = document.createElement("div");
  titleCol.setAttribute("style", "display:flex;flex-direction:column;align-items:stretch;gap:4px;flex:1 1 auto;min-width:0;overflow:hidden");
  const titleRow = document.createElement("div");
  titleRow.setAttribute("style", TITLE_COL_ROW);
  const title = document.createElement("div");
  title.textContent = historical ? viewMode && viewMode.title || T("LOC_HOF_VIEWDETAILS") : T("LOC_CHRONICLE_TITLE"), 
  title.className = "font-title uppercase tracking-150", title.setAttribute("style", TITLE_TEXT), 
  titleRow.appendChild(title);
  const modeSwitch = catList.length ? function(onPick, dim) {
    const wrap = civEl("div", "display:flex;flex-direction:row;flex-shrink:0;margin-right:20px;margin-bottom:3px;border:1px solid #6B5842;background:#110F0B"), segs = {};
    for (const [key, loc] of [ [ "charts", "LOC_CHRONICLE_MODE_CHARTS" ], [ "leaders", "LOC_CHRONICLE_MODE_LEADERS" ], [ "relations", "LOC_CHRONICLE_MODE_RELATIONS" ], [ "map", "LOC_CHRONICLE_MODE_MAP" ] ]) {
      const seg = civEl("div", "padding:6px 16px;font-size:0.85rem;cursor:pointer", T(loc));
      seg.className = "font-title uppercase tracking-150", seg.addEventListener("click", () => onPick(key)), 
      segs[key] = seg, wrap.appendChild(seg);
    }
    return {
      el: wrap,
      paint(mode) {
        for (const key in segs) {
          const on = key === mode;
          segs[key].style.background = on ? "#4A3B26" : "transparent", segs[key].style.color = on ? "#FFD98A" : dim[key] ? "#5E5644" : "#B7A987";
        }
      }
    };
  }(m => setMode(m), {
    map: (ctx = ensureStoreLayout(), !(ctx && ctx.store && null != ctx.store.mp)),
    relations: !hasRelationsLog(ensureStoreLayout())
  }) : null;
  var ctx;
  modeSwitch && titleRow.appendChild(modeSwitch.el);
  const note = document.createElement("div");
  if (note.className = "font-body text-sm", note.setAttribute("style", NOTE_BASE_STYLE), 
  titleCol.appendChild(titleRow), historical && viewMode && viewMode.caption) {
    const cap = document.createElement("div");
    cap.className = "font-body text-sm", cap.textContent = viewMode.caption, cap.setAttribute("style", "color:#B7A987;font-size:0.9rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"), 
    titleCol.appendChild(cap);
  }
  header.appendChild(titleCol);
  const headerActions = document.createElement("div");
  function muteHeaderBtn(b) {
    b.style.opacity = "0.72";
    const lab = b.querySelector(".ozq-btn-label");
    lab && (lab.style.color = "#E8E2D0");
  }
  headerActions.setAttribute("style", HEADER_ACTIONS);
  const optionsOnClose = res => {
    if (res && res.changed && !isHistoricalView()) {
      const wasFromEndGame = openedFromEndGame;
      closeOverlay(), openOverlay({
        fromEndGame: wasFromEndGame,
        navMemory: navMemory
      });
    }
  };
  function openHofFromHeader() {
    if (historical) return !1;
    try {
      const api = "undefined" != typeof globalThis && globalThis.ozqChronicleHof || "undefined" != typeof window && window.ozqChronicleHof;
      if (api && "function" == typeof api.open) return api.open(), !0;
    } catch (e) {}
    return !1;
  }
  function openOptionsFromHeader() {
    try {
      const api = "undefined" != typeof globalThis && globalThis.ozqChronicleOptions || "undefined" != typeof window && window.ozqChronicleOptions;
      if (api && "function" == typeof api.open) return api.open({
        onClose: optionsOnClose
      }), !0;
    } catch (e) {}
    return !1;
  }
  if (!historical) {
    const hofBtn = makeNativeButton(T("LOC_HOF_TITLE"), () => {
      openHofFromHeader();
    }, {});
    muteHeaderBtn(hofBtn), hofBtn.style.marginRight = "9px", headerActions.appendChild(hofBtn);
  }
  const optionsBtn = makeSettingsButton({
    onClose: optionsOnClose
  });
  optionsBtn.style.marginRight = "9px", headerActions.appendChild(optionsBtn);
  const closeBtn = makeNativeButton(T("LOC_GENERIC_CLOSE"), closeOverlay, {});
  if (muteHeaderBtn(closeBtn), headerActions.appendChild(closeBtn), header.appendChild(headerActions), 
  panel.appendChild(header), !catList.length) {
    const empty = document.createElement("div");
    return empty.textContent = T("LOC_CHRONICLE_EMPTY_STATS"), empty.setAttribute("style", "flex:1 1 auto;display:flex;align-items:center;justify-content:center;color:#C9BFA6;font-size:1.15rem;text-align:center;padding:2rem"), 
    panel.appendChild(empty), activeNav = {
      jumpCategory: () => !1,
      stepCategory: () => !1,
      stepChart: () => !1,
      stepPage: () => !1,
      setViewKey: () => !1,
      secondaryPrev: () => !1,
      secondaryNext: () => !1,
      modeKey: () => !1,
      toggleCompare: () => !1,
      toggleGrouped: () => !1,
      selectAllLeaders: () => !1,
      toggleAllGroups: () => !1,
      stepTurn: () => !1,
      togglePlay: () => !1,
      openHof: () => openHofFromHeader(),
      openOptions: () => openOptionsFromHeader()
    }, void document.body.appendChild(root);
  }
  const categoryRow = makeScrollRow({
    marginBottom: 10
  });
  panel.appendChild(categoryRow.root);
  const chartRow = makeScrollRow({
    marginBottom: 16
  });
  panel.appendChild(chartRow.root);
  const chartWrap = document.createElement("div");
  chartWrap.setAttribute("style", "position:relative;flex:1 1 auto;width:100%;min-height:0;overflow:hidden");
  const chartInner = document.createElement("div");
  chartInner.setAttribute("style", "position:relative;width:100%;height:100%");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("style", "display:block;width:100%;height:100%"), chartInner.appendChild(canvas), 
  chartWrap.appendChild(chartInner);
  const board = document.createElement("div");
  board.setAttribute("style", "position:relative;width:100%;height:100%;overflow:auto;display:none"), 
  chartWrap.appendChild(board), panel.appendChild(chartWrap);
  const chipSlot = document.createElement("div");
  chipSlot.setAttribute("style", "position:relative;display:flex;justify-content:center;align-items:center;height:2.4rem;margin-top:10px;flex-shrink:0"), 
  panel.appendChild(chipSlot);
  const ctrlRow = document.createElement("div");
  ctrlRow.setAttribute("style", "position:relative;display:block;width:100%;margin-top:8px;flex-shrink:0"), 
  panel.appendChild(ctrlRow);
  const ctrlSizer = makeNativeButton(T("LOC_CHRONICLE_TRENDS"), () => {}, {
    secondary: !0
  });
  ctrlSizer.style.visibility = "hidden", ctrlSizer.style.pointerEvents = "none";
  for (const a of [ "activatable", "data-audio-press-ref", "data-audio-focus-ref" ]) ctrlSizer.removeAttribute(a);
  ctrlRow.appendChild(ctrlSizer);
  const CTRL_LAYER = "position:absolute;left:0;right:0;top:0;bottom:0;align-items:center;justify-content:center;", viewBar = document.createElement("div");
  viewBar.setAttribute("style", CTRL_LAYER + "display:flex;gap:8px"), ctrlRow.appendChild(viewBar);
  const pageBar = document.createElement("div");
  pageBar.setAttribute("style", CTRL_LAYER + "display:none;gap:12px"), ctrlRow.appendChild(pageBar);
  const footer = document.createElement("div");
  footer.setAttribute("style", "display:flex;flex-direction:column;flex-shrink:0;width:100%;min-width:0;margin-top:10px"), 
  footer.appendChild(note);
  const hotkeyHint = document.createElement("div");
  hotkeyHint.textContent = hotkeyHintText(), hotkeyHint.setAttribute("style", HINT_LINE_STYLE), 
  footer.appendChild(hotkeyHint), panel.appendChild(footer);
  const chartKeepAlive = makeCanvasKeepAlive([ [ canvas, null ] ], () => activeRoot === root && !!activeChart && "none" !== chartWrap.style.display && "none" !== chartInner.style.display && "none" !== canvas.style.display), ui = {
    canvas: canvas,
    chartInner: chartInner,
    board: board,
    note: note,
    keepAlive: chartKeepAlive
  }, chartButtons = [], viewButtons = {
    trend: null,
    stand: null
  };
  let curMetric = null, curView = "trend", pickedView = !historical && liveSessionSelection && liveSessionSelection.view || "trend", curPage = 0, curCatIndex = 0, curChartIndex = 0, curInCat = [];
  const navMemory = !historical && opts && opts.navMemory || {
    chartByCat: {},
    viewByMetric: {}
  }, chartByCat = navMemory.chartByCat, viewByMetric = navMemory.viewByMetric, leadersMemory = navMemory.leaders || (navMemory.leaders = !historical && liveSessionSelection && liveSessionSelection.leaders || {
    mode: "charts",
    prev: null,
    pid: null,
    compare: !1,
    picks: [],
    off: {}
  });
  historical || (liveSessionSelection = Object.assign({}, liveSessionSelection, {
    leaders: leadersMemory
  }));
  let curMode = "charts", leadersView = null, mapView = null, relView = null, turnStrip = null;
  const stripMode = () => "charts" !== curMode, timeline = function() {
    const ctx = ensureStoreLayout(), positions = [];
    return ctx && ctx.layout.length ? (ctx.layout.forEach((L, ageIdx) => {
      const ageLabel = prettifyType(L.age.label || L.age.key);
      L.turns.forEach((t, i) => {
        const p = L.age.turns[t] && L.age.turns[t].p || {}, living = new Set;
        for (const pid in p) isVisibleMajorPid(pid) && isFullSnapshotRow(p[pid]) && !isUnmetAt(pid, L.age.ci, t) && living.add(Number(pid));
        positions.push({
          ci: L.age.ci,
          ageIdx: ageIdx,
          ageLabel: ageLabel,
          t: t,
          x: L.offset + (t - L.minT),
          ageEnd: i === L.turns.length - 1,
          ageStart: 0 === i,
          living: living
        });
      });
    }), {
      positions: positions,
      end: ctx.end
    }) : {
      positions: positions,
      end: 0
    };
  }(), lastPos = timeline.positions.length - 1;
  let selIndex = null;
  if (opts && opts.navMemory) {
    if (leadersMemory.turn) {
      const i = timelineIndexOf(timeline, leadersMemory.turn);
      selIndex = null == i || i >= lastPos ? null : i;
    }
  } else leadersMemory.turn = null, leadersMemory.pinNow = !1;
  let pinNow = null == selIndex && !!leadersMemory.pinNow;
  const atFor = i => {
    if (null == i) return null;
    const p = timeline.positions[i];
    return {
      pos: p,
      living: p.living,
      label: T("LOC_CHRONICLE_AGE_TURN_SHORT", p.ageLabel, p.t)
    };
  };
  ui.at = atFor(selIndex);
  const playAts = [];
  for (let i = 0; i < lastPos; i++) playAts.push(atFor(i));
  playAts.push(null), ui.ats = playAts, Object.defineProperty(ui, "atIndex", {
    get: () => selIndex
  }), ui.nowPos = lastPos >= 0 ? timeline.positions[lastPos] : null, Object.defineProperty(ui, "pinNow", {
    get: () => pinNow
  }), ui.onPin = turn => {
    const i = turn ? timelineIndexOf(timeline, turn) : null;
    setTurn(i, null != i && i >= lastPos);
  }, ui.onDrag = turn => {
    stopPlay(!0);
    const i = turn ? timelineIndexOf(timeline, turn) : null;
    paintChip(atFor(null == i || i >= lastPos ? null : i));
  };
  const statsByIndex = new Map, civStatsAt = i => {
    const k = null == i ? -1 : i;
    return statsByIndex.has(k) || statsByIndex.set(k, function(metrics, at) {
      const rows = [], living = new Set;
      for (const m of metrics) {
        if (!m.trend || m.trend.religionKey) continue;
        const dp = civValueDp(m), pairs = [], alive = at ? pid => at.living.has(pid) : isPlayerAlive;
        let st = null;
        try {
          st = buildStandings(m.trend, at);
        } catch (e) {
          st = null;
        }
        if (!st || !st.data || !st.data.length) continue;
        if (st.data.forEach((v, i) => {
          const n = Number(v);
          isFinite(n) && pairs.push({
            pid: st.pids[i],
            value: roundCivValue(n, dp)
          });
        }), !pairs.length) continue;
        const byPid = new Map;
        let deadCounted = !1;
        const ranks = competitionRanks(pairs.map(p => p.value), !!m.trend.lowerBetter);
        pairs.forEach((p, i) => {
          byPid.set(p.pid, {
            value: p.value,
            rank: ranks[i],
            of: pairs.length
          }), alive(p.pid) ? living.add(p.pid) : deadCounted = !0;
        }), rows.push({
          metric: m,
          dp: dp,
          byPid: byPid,
          deadCounted: deadCounted
        });
      }
      const me = viewerPid(), pids = Array.from(living), ident = new Map(pids.map(p => [ p, civIdentity(p, at ? at.pos.ci : null) ]));
      return pids.sort((a, b) => {
        if (a === me) return -1;
        if (b === me) return 1;
        const na = ident.get(a).name, nb = ident.get(b).name;
        return na < nb ? -1 : na > nb ? 1 : 0;
      }), {
        rows: rows,
        pids: pids,
        ident: ident,
        me: me
      };
    }(metrics, atFor(i))), statsByIndex.get(k);
  };
  let leadersRenderQueued = !1;
  const queueLeadersRender = () => {
    leadersRenderQueued || (leadersRenderQueued = !0, requestAnimationFrame(() => {
      leadersRenderQueued = !1, leadersView && "leaders" === curMode && leadersView.setStats(civStatsAt(selIndex));
    }));
  }, turnChip = civEl("div", "display:none;align-items:center;padding:5px 16px;font-size:0.95rem;letter-spacing:0.06em;box-sizing:border-box;background:#1E1A14;white-space:nowrap;flex:none");
  turnChip.className = "font-title", turnChip.appendChild(civEl("div", "visibility:hidden;width:0;overflow:hidden", "0"));
  const chipText = civEl("div", "white-space:nowrap");
  turnChip.appendChild(chipText);
  const chipGroup = civEl("div", "position:relative;flex:none;display:flex;flex-direction:row;align-items:center");
  chipSlot.appendChild(chipGroup), chipGroup.appendChild(turnChip);
  const chipPlay = makePlayButton(() => {
    togglePlay();
  });
  chipGroup.appendChild(chipPlay.el);
  const playLabel = civEl("div", "position:absolute;left:0;top:0;width:100%;height:100%;display:none;flex-direction:row;align-items:center;justify-content:center;pointer-events:none;box-sizing:border-box;border:2px solid #FFD98A;background:#1E1A14;color:#FFD98A;font-size:0.95rem;letter-spacing:0.06em");
  playLabel.className = "font-title", playLabel.appendChild(civEl("div", "width:0;height:0;margin-right:10px;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:11px solid #FFD98A")), 
  playLabel.appendChild(civEl("div", "white-space:nowrap", T("LOC_CHRONICLE_PLAY"))), 
  playLabel.addEventListener("click", () => {
    togglePlay();
  }), chipGroup.appendChild(playLabel);
  const chipSpeed = makeSpeedButton(() => {
    stepSpeed(0);
  });
  chipSpeed.el.style.position = "absolute", chipSpeed.el.style.left = "100%", chipSpeed.el.style.top = "0", 
  chipSpeed.el.style.marginLeft = "8px", chipSpeed.paint(playSpeed), chipGroup.appendChild(chipSpeed.el);
  let stripPlay = null, stripSpeed = null, chipLive = !1, chipOn = !1, chipRGB = "255,217,138";
  turnChip.addEventListener("click", () => {
    !chipOn && playableNow() ? togglePlay() : chipLive && setTurn(null);
  });
  let chipFit = 0, chipW = 0;
  const chipW88 = {}, paintChip = at => {
    void 0 === at && (at = ui.at);
    const on = !!at && !stripMode();
    if (chipOn = on, chipLive = on && (!!ui.play || chartReachesTurn(curMetric, curView, at)), 
    lastPos >= 1 && (() => {
      if (chipFit) return;
      chipFit = 1;
      const items = [ {
        text: T("LOC_CHRONICLE_TURN_NOW")
      } ], ages = [];
      for (const p of timeline.positions) ages.indexOf(p.ageLabel) >= 0 || (ages.push(p.ageLabel), 
      items.push({
        text: T("LOC_CHRONICLE_AGE_TURN_SHORT", p.ageLabel, 999)
      }), items.push({
        text: T("LOC_CHRONICLE_AGE_TURN_SHORT", p.ageLabel, 88),
        age88: p.ageLabel
      }));
      const meter = civEl("div", "position:absolute;left:0;top:0;visibility:hidden;display:flex;flex-direction:row");
      for (const it of items) {
        const m = civEl("div", "flex:none;white-space:nowrap;font-size:0.95rem;letter-spacing:0.06em", it.text);
        m.className = "font-title", meter.appendChild(m);
      }
      chipSlot.appendChild(meter);
      let tries = 0;
      const run = () => {
        const widths = Array.prototype.slice.call(meter.children).map(c => {
          try {
            return c.getBoundingClientRect().width;
          } catch (e) {
            return 0;
          }
        }), w = Math.max.apply(null, widths);
        !w && ++tries < 120 ? requestAnimationFrame(run) : (meter.parentNode && meter.parentNode.removeChild(meter), 
        w ? (chipFit = 2, chipW = Math.ceil(w + 32 + 4 + 4), items.forEach((it, i) => {
          it.age88 && (chipW88[it.age88] = widths[i]);
        }), paintChip()) : chipFit = 0);
      };
      requestAnimationFrame(run);
    })(), on) {
      chipText.textContent = chipLive ? at.label : T("LOC_CHRONICLE_TURN_NOW"), chipRGB = chipLive ? "255,217,138" : "74,63,50", 
      turnChip.style.color = chipLive ? "#FFD98A" : "#8A7F63", turnChip.style.cursor = chipLive ? "pointer" : "default";
      const w88 = chipLive && 2 === chipFit ? chipW88[at.pos.ageLabel] : null;
      turnChip.style.justifyContent = w88 ? "flex-start" : "center", turnChip.style.paddingLeft = (w88 ? Math.max(0, Math.round((chipW - 4 - w88) / 2)) : 16) + "px", 
      turnChip.style.paddingRight = (w88 ? 0 : 16) + "px";
    }
    paintGroup();
  };
  let morph = 1, morphFrom = 1, morphTo = 1, morphT0 = 0, morphRaf = 0, groupShown = !1;
  const applyMorph = () => {
    const m = morph, g = groupShown ? 8 * m : 0;
    turnChip.style.marginRight = g + "px", turnChip.style.width = 2 === chipFit ? chipW + (groupShown ? 8 : 0) - g + "px" : "";
    const edge = (rgb, a) => "2px solid rgb(" + rgb.split(",").map((c, j) => Math.round([ 30, 26, 20 ][j] + (Number(c) - [ 30, 26, 20 ][j]) * a)).join(",") + ")";
    turnChip.style.border = edge(chipRGB, 1), turnChip.style.borderRight = edge(chipRGB, m), 
    chipPlay.el.style.borderLeft = edge("255,217,138", m), chipText.style.opacity = String(m), 
    chipPlay.glyph.style.opacity = String(m), playLabel.style.display = m < 1 ? "flex" : "none", 
    playLabel.style.opacity = String(1 - m);
  }, morphStep = () => {
    morphRaf = 0;
    const k = Math.min(1, (Date.now() - morphT0) / 220);
    morph = morphFrom + (morphTo - morphFrom) * easeInOut(k), applyMorph(), k < 1 && (morphRaf = requestAnimationFrame(morphStep));
  };
  function paintGroup() {
    const show = !stripMode() && (playing || playableNow());
    chipPlay.el.style.display = show ? "flex" : "none", chipSpeed.el.style.display = show ? "flex" : "none", 
    turnChip.style.display = chipOn || show ? "flex" : "none";
    const to = !show || chipOn || playing ? 1 : 0;
    chipOn || (chipRGB = "255,217,138", turnChip.style.color = "#FFD98A", turnChip.style.cursor = "pointer");
    const animate = show && groupShown;
    if (groupShown = show, to !== morphTo || !animate && morph !== to) {
      if (morphTo = to, animate) return morphFrom = morph, morphT0 = Date.now(), void (morphRaf || (morphRaf = requestAnimationFrame(morphStep)));
      morphRaf && (cancelAnimationFrame(morphRaf), morphRaf = 0), morph = to;
    }
    applyMorph();
  }
  function setTurn(i, nowPin) {
    endSettle(!1), stopPlay(!0);
    const dirty = playDirty;
    null != i && i >= lastPos && (i = null);
    const changed = i !== selIndex, pinChanged = !!nowPin !== pinNow;
    pinNow = !!nowPin, leadersMemory.pinNow = pinNow;
    const reachedBefore = stripMode() || chartReachesTurn(curMetric, curView, ui.at);
    selIndex = i;
    const at = atFor(i);
    if (ui.at = at, leadersMemory.turn = at ? {
      ci: at.pos.ci,
      t: at.pos.t
    } : null, stripMode()) return turnStrip && turnStrip.setIndex(null == i ? lastPos : i), 
    changed && "leaders" === curMode && queueLeadersRender(), "map" === curMode && mapView && mapView.setIndex(i), 
    void ("relations" === curMode && relView && relView.setIndex(i));
    paintChip();
    const sc = activeChart && activeChart.$ozqScrub;
    if (!dirty && sc && "trend" === curView && curMetric && curMetric.trend && reachedBefore === chartReachesTurn(curMetric, curView, at)) {
      const src = trendSource(curMetric.trend);
      setTrendsPin(activeChart, at ? sourceXAt(src, at.pos) : pinNow ? sourceXAt(src, ui.nowPos) : null);
    } else (changed || dirty || pinChanged && "trend" === curView) && curMetric && renderPage();
  }
  let playing = !1, playRaf = 0, playPos = 0, playLast = 0, playDirty = !1;
  const playXsByTrend = new Map;
  function playXsFor(trend) {
    if (playXsByTrend.has(trend)) return playXsByTrend.get(trend);
    const src = trendSource(trend), xs = [];
    let last = -1 / 0;
    for (const p of timeline.positions) {
      const x = sourceXAt(src, p);
      null != x && (last = x), xs.push(last);
    }
    return playXsByTrend.set(trend, xs), xs;
  }
  function firstPlayIndex() {
    if ("map" === curMode) return mapView ? Math.min(mapView.firstIndex, lastPos) : 0;
    if ("relations" === curMode) return relView ? Math.min(relView.firstIndex, lastPos) : 0;
    if (!stripMode() && isSettleRace(curMetric)) {
      const i = timeline.positions.findIndex(p => settleStandings(settleTrend(curMetric), {
        pos: p
      }));
      return i < 0 ? 0 : Math.min(i, lastPos - 1);
    }
    if (stripMode() || !curMetric || !curMetric.trend) return 0;
    const i = playXsFor(curMetric.trend).findIndex(x => x !== -1 / 0);
    return i < 0 ? 0 : Math.min(i, lastPos - 1);
  }
  function playableNow() {
    return !(lastPos < 1) && ("leaders" === curMode || ("map" === curMode ? !!(mapView && mapView.hasMap && mapView.firstIndex < lastPos) : "relations" === curMode ? !!(relView && relView.hasData && relView.firstIndex < lastPos) : !!isSettleRace(curMetric) || !(!curMetric || !curMetric.trend || "live" === curMetric.kind || "bar" === curMetric.kind || "board" === curMetric.kind)));
  }
  function paintPlay() {
    const state = playing ? "pause" : "play";
    chipPlay.paint(state), stripPlay && stripPlay.paint(state), paintSpeed(), paintGroup();
  }
  function paintSpeed() {
    chipSpeed.paint(playSpeed), stripSpeed && stripSpeed.paint(playSpeed);
  }
  function stepSpeed(d) {
    const i = PLAY_SPEEDS.indexOf(playSpeed), j = d ? Math.max(0, Math.min(PLAY_SPEEDS.length - 1, i + d)) : (i + 1) % PLAY_SPEEDS.length;
    return j !== i && (playSpeed = PLAY_SPEEDS[j], paintSpeed(), !0);
  }
  function setPlayIndex(i) {
    selIndex = i, ui.at = atFor(i), leadersMemory.turn = {
      ci: ui.at.pos.ci,
      t: ui.at.pos.t
    }, stripMode() ? (turnStrip && turnStrip.setIndex(i), "leaders" === curMode ? queueLeadersRender() : "relations" === curMode ? relView && relView.setIndex(i) : mapView && mapView.setIndex(i, !0)) : paintChip();
  }
  const mapOnlyNow = () => "map" === curMode && !(!mapView || !mapView.hasMap) && !playableNow();
  function stopPlay(quiet, instant) {
    if (!playing) return !1;
    playing = !1, "map" === curMode && mapView && mapView.setIndex(selIndex);
    const i0 = ui.play ? ui.play.i : 0, f = ui.play ? ui.play.f : 0;
    if (ui.play = null, playRaf && (cancelAnimationFrame(playRaf), playRaf = 0), activeChart && function(chart) {
      const L = chart && chart.$ozqLine;
      if (L) {
        chart.$ozqLine = null, chart.data.datasets.forEach((ds, di) => {
          ds.data = L.full[di];
        }), chart.options.scales.y.min = L.min, chart.options.scales.y.max = L.max;
        try {
          chart.update("none");
        } catch (e) {}
      }
    }(activeChart), turnStrip && (!quiet && stripMode() && null != selIndex ? turnStrip.settle(selIndex) : turnStrip.setIndex(null == selIndex ? lastPos : selIndex)), 
    playDirty = !0, !quiet && !instant && "charts" === curMode && activeChart && activeChart.$ozqRace) {
      const to = i0 >= lastPos ? lastPos : i0;
      selIndex = to >= lastPos ? null : to, ui.at = atFor(selIndex), leadersMemory.turn = ui.at ? {
        ci: ui.at.pos.ci,
        t: ui.at.pos.t
      } : null, paintChip(), settle = {
        chart: activeChart,
        from: i0 + f,
        to: to,
        t0: Date.now()
      }, settleRaf = requestAnimationFrame(settleTick);
    } else !quiet && "charts" === curMode && curMetric && renderPage();
    return paintPlay(), !0;
  }
  let settle = null, settleRaf = 0;
  function endSettle(render) {
    settle && (settle = null, settleRaf && (cancelAnimationFrame(settleRaf), settleRaf = 0), 
    render && "charts" === curMode && curMetric && renderPage());
  }
  function settleTick() {
    if (settleRaf = 0, !settle) return;
    if (activeChart !== settle.chart) return void (settle = null);
    const now = Date.now(), k = Math.min(1, (now - settle.t0) / STRIP_SETTLE_MS), p = settle.from + (settle.to - settle.from) * easeInOut(k), i = k >= 1 ? settle.to : Math.floor(p);
    raceFrame(settle.chart, i, k >= 1 ? 0 : p - i, now), k >= 1 && !function(R, now) {
      for (const s of R.slide.values()) if (s.from !== s.to && now - s.t0 < 300) return !0;
      return !1;
    }(settle.chart.$ozqRace, now) ? endSettle(!0) : settleRaf = requestAnimationFrame(settleTick);
  }
  function togglePlay() {
    return playing ? stopPlay() : !playing && mapOnlyNow() && null != selIndex ? (setTurn(null), 
    !0) : !(playing || !playableNow() || (endSettle(!1), pinNow = !1, leadersMemory.pinNow = !1, 
    playPos = Math.max(null == selIndex ? 0 : selIndex, firstPlayIndex()), playing = !0, 
    playLast = 0, ui.play = {
      ats: playAts,
      i: playPos,
      f: 0,
      xsFor: playXsFor
    }, setPlayIndex(playPos), "charts" === curMode && curMetric && renderPage(), paintPlay(), 
    playRaf = requestAnimationFrame(playTick), 0));
  }
  function playTick() {
    if (playRaf = 0, !playing) return;
    if (activeRoot !== root) return playing = !1, void (ui.play = null);
    if (isTopOverlay(root.id) && mapOnlyNow()) return void setTurn(null);
    if (!isTopOverlay(root.id) || !playableNow()) return void stopPlay(!1, !0);
    const now = Date.now(), race = "charts" === curMode && ("stand" === curView || isSettleRace(curMetric));
    playLast && (playPos += Math.min(100, now - playLast) * PLAY_SPEED_FACTOR[playSpeed] / (race ? 350 : 200)), 
    playLast = now, "map" !== curMode && "relations" !== curMode || (playPos = Math.max(playPos, firstPlayIndex()));
    const p = playPos;
    if (p >= lastPos) return void ("charts" === curMode && activeChart && activeChart.$ozqRace ? (ui.play.i = lastPos, 
    ui.play.f = 0, stopPlay()) : setTurn(null));
    const i = Math.floor(p), f = p - i;
    i !== selIndex && setPlayIndex(i), ui.play.i = i, ui.play.f = f, stripMode() ? turnStrip && turnStrip.glide(i, f) : activeChart && (activeChart.$ozqRace ? raceFrame(activeChart, i, f, now) : "trend" === curView && activeChart.$ozqScrub && curMetric && curMetric.trend && lineRaceFrame(activeChart, playXsFor(curMetric.trend), i, f)), 
    playRaf = requestAnimationFrame(playTick);
  }
  let chartsPending = null;
  const renderPage = () => {
    playDirty = !1, renderChart(ui, curMetric, curView, curPage), paintChip(), paintPlay(), 
    pageBar.textContent = "";
    const pages = curMetric && "bar" === curMetric.kind ? barPageCount(curMetric) : 1;
    if (pageBar.style.display = pages > 1 ? "flex" : "none", pages <= 1) return;
    const prev = makeNativeButton(T("LOC_CHRONICLE_PREV"), () => {
      curPage > 0 && (curPage--, renderPage());
    }, {
      secondary: !0
    }), next = makeNativeButton(T("LOC_CHRONICLE_NEXT"), () => {
      curPage < pages - 1 && (curPage++, renderPage());
    }, {
      secondary: !0
    });
    0 === curPage && (prev.style.opacity = "0.4"), curPage === pages - 1 && (next.style.opacity = "0.4");
    const label = document.createElement("div");
    label.textContent = T("LOC_CHRONICLE_PAGE", curPage + 1, pages), label.setAttribute("style", "color:#E8E2D0;font-size:0.9rem;min-width:6rem;text-align:center"), 
    pageBar.appendChild(prev), pageBar.appendChild(label), pageBar.appendChild(next);
  }, setView = v => {
    const btn = viewButtons[v];
    if (!btn || !1 !== btn._avail) {
      (viewButtons.trend || viewButtons.stand) && (curView = v, viewButtons.trend._avail && viewButtons.stand._avail && (pickedView = v, 
      curMetric && curMetric.id && (viewByMetric[curMetric.id] = v)));
      for (const key of [ "trend", "stand" ]) {
        const b = viewButtons[key];
        if (!b) continue;
        const active = key === v, label = b.querySelector(".ozq-btn-label");
        label && (label.style.color = active ? "#FFD98A" : "#E8E2D0"), b.style.opacity = active ? "1" : b._avail ? "0.72" : "0.4", 
        b.style.cursor = b._avail ? "pointer" : "default";
      }
      curPage = 0, renderPage(), !historical && curMetric && curMetric.id && (liveSessionSelection = Object.assign({}, liveSessionSelection, {
        metricId: curMetric.id,
        view: pickedView
      }));
    }
  }, selectChart = (inCat, index, preferView) => {
    if (!inCat || !inCat.length || index < 0 || index >= inCat.length) return;
    curInCat = inCat, curChartIndex = index, chartButtons.forEach((b, i) => highlightButton(b, i === index)), 
    curMetric = inCat[index], curMetric.id && (chartByCat[curMetric.category] = curMetric.id, 
    viewByMetric[curMetric.id] && (preferView = viewByMetric[curMetric.id]));
    let v = (metric => {
      if (viewBar.textContent = "", viewButtons.trend = viewButtons.stand = null, "live" === metric.kind || "bar" === metric.kind || "board" === metric.kind) return viewBar.style.display = "none", 
      "stand";
      viewBar.style.display = "flex";
      const tAvail = trendAvailable(metric), sAvail = standAvailable(metric);
      return viewButtons.trend = makeNativeButton(T("LOC_CHRONICLE_TRENDS"), () => setView("trend"), {
        secondary: !0
      }), viewButtons.stand = makeNativeButton(T("LOC_CHRONICLE_STANDINGS"), () => setView("stand"), {
        secondary: !0
      }), viewButtons.trend._avail = tAvail, viewButtons.stand._avail = sAvail, viewBar.appendChild(viewButtons.trend), 
      viewBar.appendChild(viewButtons.stand), tAvail ? "trend" : "stand";
    })(curMetric);
    if ("trend" === preferView || "stand" === preferView) {
      const b = viewButtons[preferView];
      b && !1 !== b._avail && (v = preferView);
    }
    setView(v), chartButtons[index] && chartRow.scrollToShow(chartButtons[index]);
  }, selectCategory = (catIndex, preferId, preferView) => {
    if (catIndex < 0 || catIndex >= catList.length) return;
    curCatIndex = catIndex, catButtons.forEach((b, i) => highlightButton(b, i === catIndex)), 
    catButtons[catIndex] && categoryRow.scrollToShow(catButtons[catIndex]), chartButtons.length = 0;
    const inCat = metrics.filter(m => m.category === catList[catIndex]);
    if (inCat.forEach((metric, i) => {
      const b = makeNativeButton(metricLabel(metric), () => selectChart(inCat, i), {
        secondary: !0
      });
      chartButtons.push(b);
    }), chartRow.setButtons(chartButtons), preferId || (preferId = chartByCat[catList[catIndex]]), 
    inCat.length) {
      const idx = preferId ? Math.max(0, inCat.findIndex(m => m.id === preferId)) : 0;
      selectChart(inCat, idx < 0 ? 0 : idx, preferView);
    } else curInCat = [], curChartIndex = 0, curMetric = null;
  }, catButtons = catList.map((cat, i) => makeNativeButton(catLabel(cat), () => {
    "leaders" === curMode ? leadersView && leadersView.toggleGroup(i) : selectCategory(i);
  }, {})), paintCatButtons = () => {
    catButtons.forEach((b, i) => {
      const label = b.querySelector(".ozq-btn-label");
      if ("leaders" !== curMode || !leadersView) return highlightButton(b, i === curCatIndex), 
      void (b.style.cursor = "pointer");
      const cat = catList[i], has = leadersView.groupHasRows(cat), on = has && leadersView.groupOn(cat);
      label && (label.style.color = on ? civGroupAccent(cat) : "#8A7F63"), b.style.opacity = has ? on ? "1" : "0.5" : "0.2", 
      b.style.cursor = has ? "pointer" : "default";
    });
  }, paintHint = () => {
    hotkeyHint.textContent = "leaders" === curMode ? hotkeyHintText("leaders", !(!leadersView || !leadersView.isCompare()), lastPos >= 1) : hotkeyHintText(curMode, !1, lastPos >= 1, mapView ? mapView.layerKeys : "");
  }, ensureStrip = () => {
    if (turnStrip || lastPos < 1) return;
    stripPlay = makePlayButton(() => {
      togglePlay();
    }), stripSpeed = makeSpeedButton(() => {
      stepSpeed(0);
    }), stripSpeed.el.style.marginLeft = "8px", stripSpeed.paint(playSpeed);
    const tail = civEl("div", "flex:none;display:flex;flex-direction:row;align-items:center");
    tail.appendChild(stripPlay.el), tail.appendChild(stripSpeed.el), turnStrip = function(timeline, onPick, tail, onThumb) {
      const ps = timeline.positions, last = ps.length - 1, span = Math.max(1, timeline.end), pct = x => 100 * x / span + "%", root = civEl("div", "display:none;flex-direction:column;align-items:stretch;flex-shrink:0;width:100%;margin-top:12px"), label = civEl("div", "text-align:center;font-size:0.95rem;color:#FFD98A;height:1.4rem;line-height:1.4rem;margin-bottom:4px");
      root.appendChild(label);
      const row = civEl("div", "display:flex;flex-direction:row;align-items:center;width:100%"), track = civEl("div", "position:relative;flex:1 1 auto;min-width:0;height:28px;cursor:pointer;margin:0 8px 0 8px");
      row.appendChild(track);
      const cap = civEl("div", "flex-shrink:0;padding:5px 12px;font-size:0.8rem;cursor:pointer;border:1px solid #6B5842", T(isHistoricalView() ? "LOC_CHRONICLE_TURN_LATEST" : "LOC_CHRONICLE_TURN_NOW"));
      cap.className = "font-title uppercase tracking-150", row.appendChild(cap), tail && (tail.style.marginLeft = "8px", 
      row.appendChild(tail)), root.appendChild(row);
      const ageNames = [];
      let prevEndX = 0;
      for (let i = 0; i <= last; i++) {
        if (!ps[i].ageStart) continue;
        let j = i;
        for (;j < last && !ps[j].ageEnd; ) j++;
        const x0 = prevEndX, x1 = ps[j].x;
        prevEndX = x1;
        const band = civEl("div", "position:absolute;top:0;height:100%;box-sizing:border-box;background:" + ageTint(AGE_BAND_TINTS, ps[i].ageIdx) + ";border-top:1px solid #3A3226;border-bottom:1px solid #3A3226;left:" + pct(x0) + ";width:" + pct(Math.max(0, x1 - x0))), box = civEl("div", "position:absolute;top:0;bottom:0;right:2px;margin-left:6px;overflow:hidden;display:flex;flex-direction:row;align-items:center;left:" + (i > 0 && x1 > x0 ? 100 * (ps[i].x - x0) / (x1 - x0) : 0) + "%"), name = civEl("div", "flex:none;white-space:nowrap;font-size:0.75rem;color:#8A7F63", ps[i].ageLabel);
        box.appendChild(name), band.appendChild(box), track.appendChild(band), ageNames.push({
          box: box,
          name: name,
          full: ps[i].ageLabel
        }), i > 0 && track.appendChild(civEl("div", "position:absolute;top:0;width:2px;height:100%;margin-left:-1px;background:" + ageTint(AGE_TICK_TINTS, ps[i].ageIdx) + ";left:" + pct(ps[i].x)));
      }
      for (let i = 0; i < last; i++) ps[i].ageEnd && track.appendChild(civEl("div", "position:absolute;top:-4px;width:3px;height:36px;margin-left:-1px;background:#C9A94E;left:" + pct(ps[i].x)));
      const thumb = civEl("div", "position:absolute;top:-6px;width:10px;height:40px;margin-left:-5px;background:#FFD98A;border:1px solid #110F0B;box-sizing:border-box");
      track.appendChild(thumb);
      let cur = last, thumbX = ps[last].x, settleRaf = 0;
      function placeThumb(x) {
        thumbX = x, thumb.style.left = pct(x), onThumb && onThumb(x);
      }
      function paint() {
        const p = ps[cur];
        settleRaf && (cancelAnimationFrame(settleRaf), settleRaf = 0), placeThumb(p.x);
        const now = cur === last;
        label.textContent = T("LOC_CHRONICLE_AGE_TURN", p.ageLabel, p.t), cap.style.background = now ? "#4A3B26" : "transparent", 
        cap.style.color = now ? "#FFD98A" : "#B7A987";
      }
      function set(i) {
        return (i = Math.max(0, Math.min(last, i))) !== cur && (cur = i, paint(), onPick(cur), 
        !0);
      }
      function indexAt(e) {
        const r = track.getBoundingClientRect(), w = r.right - r.left;
        if (!(w > 0)) return cur;
        const x = Math.max(0, Math.min(1, (e.clientX - r.left) / w)) * span;
        let best = cur, bestD = 1 / 0, notch = -1, notchD = 1 / 0;
        for (let i = 0; i <= last; i++) {
          const d = Math.abs(ps[i].x - x);
          d < bestD && (bestD = d, best = i), ps[i].ageEnd && d < notchD && (notchD = d, notch = i);
        }
        return notch >= 0 && notchD * w / span <= NOTCH_SNAP_PX ? notch : best;
      }
      const onMove = e => {
        set(indexAt(e));
      }, onUp = () => {
        window.removeEventListener("mousemove", onMove), window.removeEventListener("mouseup", onUp);
      };
      track.addEventListener("mousedown", e => {
        null != e.button && 0 !== e.button || (set(indexAt(e)), window.addEventListener("mousemove", onMove), 
        window.addEventListener("mouseup", onUp), e.preventDefault && e.preventDefault());
      }), cap.addEventListener("click", () => {
        set(last);
      }), paint();
      let fitTries = 0;
      const fitAgeNames = () => {
        if (!root.parentNode) return;
        let pending = !1;
        for (const a of ageNames) {
          if (a.done) continue;
          const bw = a.box.getBoundingClientRect().width, nw = a.name.getBoundingClientRect().width;
          bw && nw ? (a.done = !0, nw > bw && (a.name.textContent = shortAgeName(a.full))) : pending = !0;
        }
        pending && ++fitTries < 120 && requestAnimationFrame(fitAgeNames);
      };
      return requestAnimationFrame(fitAgeNames), {
        el: root,
        track: track,
        thumbX: () => thumbX,
        setIndex(i) {
          cur = Math.max(0, Math.min(last, i)), paint();
        },
        glide(i, f) {
          const a = ps[Math.max(0, Math.min(last, i))], b = ps[Math.min(last, i + 1)];
          placeThumb(a.x + (b.x - a.x) * f);
        },
        settle(i) {
          cur = Math.max(0, Math.min(last, i));
          const from = thumbX, to = ps[cur].x;
          paint(), placeThumb(from);
          const t0 = Date.now(), step = () => {
            const k = Math.min(1, (Date.now() - t0) / STRIP_SETTLE_MS);
            placeThumb(from + (to - from) * easeInOut(k)), settleRaf = k < 1 ? requestAnimationFrame(step) : 0;
          };
          settleRaf = requestAnimationFrame(step);
        }
      };
    }(timeline, i => setTurn(i), tail, x => {
      relView && "relations" === curMode && relView.thumb(x);
    }), panel.insertBefore(turnStrip.el, chipSlot);
  }, setMode = (m, restore) => {
    if ("charts" !== m && "leaders" !== m && "relations" !== m && "map" !== m) return;
    if (m === curMode && ("charts" === m || ("leaders" === m ? leadersView : "relations" === m ? relView : mapView))) return;
    restore || (leadersMemory.prev = curMode), curMode = m, leadersMemory.mode = m, 
    modeSwitch.paint(m);
    const leaders = "leaders" === m, map = "map" === m, relations = "relations" === m, strip = leaders || map || relations;
    if (chartRow.root.style.display = strip ? "none" : "", chartWrap.style.display = strip ? "none" : "", 
    chipSlot.style.display = strip ? "none" : "flex", ctrlRow.style.display = strip ? "none" : "block", 
    categoryRow.root.style.display = map || relations ? "none" : "", leadersView && !leaders && (leadersView.el.style.display = "none"), 
    mapView && !map && (mapView.el.style.display = "none"), relView && !relations && (relView.el.style.display = "none"), 
    strip) {
      if (viewBar.style.display = "none", activeChart && (activeChart.destroy(), activeChart = null), 
      ensureStrip(), leaders) leadersView ? (leadersView.el.style.display = "flex", leadersView.setStats(civStatsAt(selIndex))) : (leadersView = makeLeadersView({
        catList: catList,
        stats: civStatsAt(selIndex),
        memory: leadersMemory,
        onGroupsChanged: paintCatButtons,
        onRender: paintHint
      }), panel.insertBefore(leadersView.el, turnStrip ? turnStrip.el : chipSlot), leadersView.el.style.display = "flex", 
      leadersView.render()); else if (relations) {
        if (!relView) {
          const ctx = ensureStoreLayout();
          relView = makeRelationsView({
            store: ctx && ctx.store,
            timeline: timeline,
            memory: leadersMemory.relations || (leadersMemory.relations = {}),
            pids: relationsPids(),
            ident: pid => civIdentity(pid, lastPos >= 0 ? timeline.positions[lastPos].ci : 0),
            portrait: civPortrait,
            pairShown: relationsPairShown,
            track: () => turnStrip ? turnStrip.track : null,
            thumbX: () => turnStrip ? turnStrip.thumbX() : null,
            onPick: i => setTurn(i),
            turnLabel: (ak, t) => {
              const a = ctx && ctx.store && ctx.store.ages && ctx.store.ages[ak];
              return T("LOC_CHRONICLE_AGE_TURN_SHORT", prettifyType(a && a.label || ak), t);
            }
          }), panel.insertBefore(relView.el, turnStrip ? turnStrip.el : chipSlot);
        }
        relView.show(selIndex);
      } else {
        if (!mapView) {
          const ctx = ensureStoreLayout(), meta = ctx && ctx.store && ctx.store.meta, majors = meta && meta.players || {};
          mapView = makeMapView({
            store: ctx && ctx.store,
            timeline: timeline,
            canReveal: !fogOn,
            memory: leadersMemory.map || (leadersMemory.map = {}),
            suzerainsAt: (ak, t) => {
              const a = ctx && ctx.store && ctx.store.ages && ctx.store.ages[ak];
              return a && a.sz ? turnLogState(a.sz, t, SUZERAIN_LOG) : null;
            },
            relations: {
              memory: leadersMemory.relations || (leadersMemory.relations = {}),
              pids: relationsPids(),
              pairShown: relationsPairShown,
              pairKey: relPairKey,
              states: RELATION_STATES,
              viewer: viewerPid(),
              stateAt: (ak, t) => {
                const a = ctx && ctx.store && ctx.store.ages && ctx.store.ages[ak], log = a && a.dp && "object" == typeof a.dp ? a.dp : null;
                return log && Object.keys(log).some(k => Number(k) <= t) ? turnLogState(log, t, RELATIONS_LOG) : null;
              }
            },
            coloursOf: pid => {
              if (!majors[pid]) return null;
              let pri = null, sec = null;
              try {
                pri = colorMap().get(Number(pid)) || null;
              } catch (e) {}
              try {
                sec = ownerColorSecondary({
                  ownerPlayer: Number(pid)
                }) || null;
              } catch (e) {}
              return [ pri, sec ];
            },
            religionFounder: type => {
              const h = typeHash(type), pid = null != h ? religionMeta(h).pid : null;
              return null != pid && isMetPid(pid) ? pid : null;
            },
            nameOf: pid => {
              const r = majors[pid];
              return r && r.leader ? resolveLeaderTypeName(r.leader) : null;
            },
            civOf: (pid, ak) => {
              const a = ctx && ctx.store && ctx.store.ages && ctx.store.ages[ak];
              return a && null != a.ci ? civNameAt(pid, a.ci) : "";
            },
            typeName: (table, type) => {
              if ("Religions" === table) {
                const h = typeHash(type);
                return null != h ? religionMeta(h).name : religionStockName(type);
              }
              if ("ResourceClasses" === table) return function(cls) {
                const id = String(cls).replace(/^RESOURCECLASS_/, ""), k = "LOC_RESOURCECLASS_" + id + "_NAME", pk = "LOC_RESOURCECLASS_TOOLTIP_NAME";
                try {
                  const n = Locale.compose(k);
                  if (isResolvedLoc(n, k)) {
                    const p = Locale.compose(pk, n);
                    return isResolvedLoc(p, pk) ? p : n;
                  }
                } catch (e) {}
                return RES_CLASS_IDS.indexOf(id) >= 0 ? T("LOC_CHRONICLE_MAP_RESCLASS_" + id) : "";
              }(type);
              if ("PlotEffects" === table) try {
                const k = "LOC_" + type, n = Locale.compose(k);
                if (n && n !== k) return n;
              } catch (e) {}
              return prettifyType(type);
            },
            turnLabel: (ak, t) => {
              const a = ctx && ctx.store && ctx.store.ages && ctx.store.ages[ak];
              return T("LOC_CHRONICLE_AGE_TURN_SHORT", prettifyType(a && a.label || ak), t);
            }
          }), panel.insertBefore(mapView.el, turnStrip ? turnStrip.el : chipSlot);
        }
        mapView.show(selIndex);
      }
      return turnStrip && (turnStrip.setIndex(null == selIndex ? lastPos : selIndex), 
      turnStrip.el.style.display = "flex"), setNote(ui, "", null, !0), paintHint(), paintCatButtons(), 
      void paintPlay();
    }
    if (turnStrip && (turnStrip.el.style.display = "none"), paintHint(), paintCatButtons(), 
    paintPlay(), chartsPending) {
      const p = chartsPending;
      chartsPending = null, selectCategory(p.cat, p.id, p.view);
    } else curInCat.length && selectChart(curInCat, curChartIndex, pickedView);
    requestAnimationFrame(() => {
      activeRoot === root && (chartRow.remeasure(), categoryRow.remeasure());
    });
  };
  activeNav = {
    dispose() {
      chartKeepAlive.stop(), mapView && mapView.destroy(), relView && relView.destroy();
    },
    resume() {
      chartKeepAlive.start();
    },
    jumpCategory: i => "map" === curMode ? !(!mapView || !mapView.toggleLayer(i)) : "relations" !== curMode && (!(i < 0 || i >= catList.length) && ("leaders" === curMode ? !(!leadersView || !leadersView.toggleGroup(i)) : (selectCategory(i), 
    !0))),
    modeKey(m) {
      const back = leadersMemory.prev && leadersMemory.prev !== m ? leadersMemory.prev : "charts", to = m !== curMode ? m : back;
      return to !== curMode && (setMode(to), !0);
    },
    toggleCompare: () => "leaders" === curMode && !(!leadersView || !leadersView.toggleCompare()),
    toggleGrouped: () => "leaders" === curMode && !(!leadersView || !leadersView.toggleGrouped()),
    selectAllLeaders: () => "leaders" === curMode && !(!leadersView || !leadersView.selectAll()),
    toggleAllGroups: () => "leaders" === curMode && !(!leadersView || !leadersView.toggleAllGroups()),
    stepTurn(d) {
      if (lastPos < 1) return !1;
      const cur = null == selIndex ? lastPos : selIndex, next = Math.max(0, Math.min(lastPos, cur + d));
      return next !== cur && (setTurn(next), !0);
    },
    togglePlay: () => togglePlay(),
    stepSpeed: d => lastPos >= 1 && stepSpeed(d),
    paintSpeed() {
      paintSpeed();
    },
    pausePlay() {
      stopPlay(!1, !0), endSettle(!0);
    },
    stepCategory: d => !(!catList.length || "charts" !== curMode) && (selectCategory((curCatIndex + d + catList.length) % catList.length), 
    !0),
    stepChart(d) {
      if ("leaders" === curMode) return !(!leadersView || !leadersView.stepCiv(d));
      if ("map" === curMode || "relations" === curMode) return !1;
      if (!curInCat.length) return !1;
      const next = (curChartIndex + d + curInCat.length) % curInCat.length;
      return selectChart(curInCat, next, pickedView), !0;
    },
    stepPage(d) {
      if ("charts" !== curMode || !curMetric || "bar" !== curMetric.kind) return !1;
      const pages = barPageCount(curMetric);
      if (pages <= 1) return !1;
      const next = Math.max(0, Math.min(pages - 1, curPage + d));
      return next !== curPage && (curPage = next, renderPage(), !0);
    },
    setViewKey(v) {
      if ("charts" !== curMode || "trend" !== v && "stand" !== v) return !1;
      const b = viewButtons[v];
      return !(!b || !1 === b._avail) && (setView(v), !0);
    },
    secondaryPrev() {
      return !!this.stepPage(-1) || this.setViewKey("trend");
    },
    secondaryNext() {
      return !!this.stepPage(1) || this.setViewKey("stand");
    },
    openHof: () => openHofFromHeader(),
    openOptions: () => openOptionsFromHeader()
  }, document.body.appendChild(root), categoryRow.setButtons(catButtons);
  let openMetric = metrics.find(m => m.default) || metrics[0], openView = null;
  if (!historical && liveSessionSelection && liveSessionSelection.metricId) {
    const remembered = metrics.find(m => m.id === liveSessionSelection.metricId);
    remembered && (openMetric = remembered, openView = liveSessionSelection.view || null);
  }
  const openCat = openMetric ? Math.max(0, catList.indexOf(openMetric.category)) : 0;
  requestAnimationFrame(() => {
    seq === openSeq && activeRoot && (modeSwitch.paint("charts"), paintHint(), "leaders" === leadersMemory.mode || "relations" === leadersMemory.mode || "map" === leadersMemory.mode ? (chartsPending = {
      cat: openCat,
      id: openMetric && openMetric.id,
      view: openView
    }, setMode(leadersMemory.mode, !0)) : selectCategory(openCat, openMetric && openMetric.id, openView), 
    requestAnimationFrame(() => {
      seq === openSeq && activeRoot && (categoryRow.remeasure(), chartRow.remeasure());
    }));
  });
}

function readEndGameFlag(screen) {
  try {
    let raw = screen.getAttribute("endGameScreen");
    return null == raw && (raw = screen.getAttribute("endgamescreen")), "true" === String(raw).toLowerCase();
  } catch (e) {
    return !1;
  }
}

function injectButton(screen) {
  let tries = 0;
  const attempt = () => {
    if (screen.querySelector("#ozq-chronicle-graphs-button")) return;
    const row = screen.querySelector(".bottom-10.right-10");
    if (!row) return void (tries++ < 180 && requestAnimationFrame(attempt));
    readEndGameFlag(screen) && function() {
      try {
        const log = "undefined" != typeof globalThis && globalThis.ozqChronicleLog || "undefined" != typeof window && window.ozqChronicleLog;
        log && "function" == typeof log.flushNow && log.flushNow("results-screen");
      } catch (e) {}
    }();
    const button = makeNativeButton(T("LOC_CHRONICLE_BUTTON"), () => openOverlay({
      fromEndGame: readEndGameFlag(screen)
    }), {
      id: "ozq-chronicle-graphs-button",
      extraClass: "mr-8"
    });
    row.insertBefore(button, row.firstChild);
  };
  requestAnimationFrame(attempt);
}

function injectPauseMenuButton(container) {
  if (container.querySelector("#ozq-chronicle-pause-button")) return;
  const button = makeNativeButton(T("LOC_CHRONICLE_BUTTON"), () => openOverlay(), {
    id: "ozq-chronicle-pause-button",
    extraClass: "pause-menu-button mt-4"
  }), resume = container.querySelector("#pause-menu-resume-button");
  resume && resume.nextSibling ? container.insertBefore(button, resume.nextSibling) : container.insertBefore(button, container.firstChild);
}

function refreshPauseMenuButton() {
  const container = document.getElementById("pause-menu-button-container");
  if (container) if (readSettings().pauseMenu) injectPauseMenuButton(container); else {
    const existing = document.getElementById("ozq-chronicle-pause-button");
    existing && existing.parentElement && existing.parentElement.removeChild(existing);
  }
}

function injectDockButton(slot) {
  if (slot.querySelector("#ozq-chronicle-dock-button")) return;
  const button = document.createElement("fxs-activatable");
  button.id = "ozq-chronicle-dock-button", button.classList.add("ssb__element", "ssb__button"), 
  button.setAttribute("data-tooltip-content", T("LOC_CHRONICLE_DOCK_TOOLTIP")), button.setAttribute("data-audio-group-ref", "audio-panel-sub-system-dock"), 
  button.setAttribute("data-audio-press-ref", "data-audio-press-small"), button.setAttribute("data-audio-focus-ref", "data-audio-focus-small"), 
  button.setAttribute("data-audio-activate-ref", "none"), button.addEventListener("action-activate", () => openOverlay());
  for (const state of [ "", "--hover", "--active", "--disabled" ]) {
    const layer = document.createElement("div");
    layer.classList.add("ssb__button-iconbg"), state && layer.classList.add(`ssb__button-iconbg${state}`), 
    button.appendChild(layer);
  }
  const icon = document.createElement("div");
  icon.classList.add("ssb__button-icon"), icon.style.backgroundImage = "url('fs://game/ozq-chronicle/art/dock-wreath.png')", 
  icon.style.backgroundSize = "62%", icon.style.backgroundPosition = "55% 53%", button.appendChild(icon), 
  slot.appendChild(button);
}

function refreshDockButton() {
  const slot = document.getElementById("panel-sub-system-dock-mod-slot");
  slot && (readSettings().dock ? injectDockButton(slot) : function() {
    const existing = document.getElementById("ozq-chronicle-dock-button");
    existing && existing.parentElement && existing.parentElement.removeChild(existing);
  }());
}

function findById(node, id) {
  return node instanceof HTMLElement ? node.id === id ? node : node.firstElementChild ? node.querySelector(`#${id}`) : null : null;
}

function inspectNode(node) {
  if (!(node instanceof HTMLElement)) return;
  if ((el = node) instanceof HTMLElement && "string" == typeof el.localName && el.localName.toLowerCase() === SCREEN_TAG) injectButton(node); else if (node.firstElementChild) {
    const screen = node.querySelector(SCREEN_TAG);
    screen && injectButton(screen);
  }
  var el;
  const pause = findById(node, "pause-menu-button-container");
  pause && readSettings().pauseMenu && injectPauseMenuButton(pause);
  const dock = findById(node, "panel-sub-system-dock-mod-slot");
  dock && readSettings().dock && injectDockButton(dock);
}

scheduleInstall(function() {
  const existing = document.querySelector(SCREEN_TAG);
  existing && injectButton(existing), refreshPauseMenuButton(), refreshDockButton(), 
  observeBody(mutations => {
    for (const mutation of mutations) for (const added of mutation.addedNodes) inspectNode(added);
  });
  try {
    document.addEventListener("keydown", onOverlayKeydown, !0);
  } catch (e) {}
  try {
    refreshEngineKeyMap("graphs-install");
  } catch (e) {}
  !function() {
    try {
      window.addEventListener("hotkey-open-ozq-chronicle", onWorldOpenChronicleHotkey);
    } catch (e) {}
    try {
      Promise.all([ import("/core/ui/input/hotkey-manager.js"), import("/core/ui/input/input-support.js") ]).then(([m, isMod]) => {
        const HM = m && m.default;
        if (!HM || "function" != typeof HM.handleInput) return void console.error(LOG + " HotkeyManager missing; world open hotkey not installed");
        const IHS = isMod && isMod.InputHandlerState;
        if (!IHS || "number" != typeof IHS.Handled) return void console.error(LOG + " InputHandlerState missing; world open hotkey not installed");
        if (HM._ozqChronicleOpenPatched) return;
        HM._ozqChronicleOpenPatched = !0;
        const prev = HM.handleInput;
        HM.handleInput = function(inputEvent) {
          try {
            const d = inputEvent && inputEvent.detail || {};
            if ("open-ozq-chronicle" === d.name && "undefined" != typeof InputActionStatuses && d.status === InputActionStatuses.FINISH) return "function" == typeof this.sendHotkeyEvent ? this.sendHotkeyEvent("open-ozq-chronicle") : onWorldOpenChronicleHotkey(), 
            IHS.Handled;
          } catch (e) {
            console.error(LOG + " world open handler: " + e);
          }
          return prev.apply(this, arguments);
        };
      }).catch(e => {
        console.error(LOG + " HotkeyManager import failed: " + e);
      });
    } catch (e) {
      console.error(LOG + " installWorldOpenHotkey: " + e);
    }
  }();
});

export { };