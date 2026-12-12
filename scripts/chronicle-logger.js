/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

import "/ozq-chronicle/scripts/chronicle-map.js";

const LOG = "[chronicle-log]", {isSyntheticReligionLabel: isSyntheticReligionLabel, resolvePlayerReligionName: resolvePlayerReligionName, makeIsMajorPid: makeIsMajorPid, cityYields: cityYields, cityUrbanDistricts: cityUrbanDistricts, loadShared: loadShared, saveShared: saveShared, serialiseShared: serialiseShared, writeShared: writeShared, decodeGame: decodeGame, forgetEncodedAge: forgetEncodedAge, hasGameData: hasGameData, FORK_SEP: FORK_SEP, campaignBranchIds: campaignBranchIds, nextForkId: nextForkId, posCmp: posCmp, lastRowPos: lastRowPos, truncateGameAt: truncateGameAt, tfAt: tfAt, svAt: svAt, pickPath: pickPath, replayStep: replayStep, settleStep: settleStep, applySaveCounts: applySaveCounts, prevRowP: prevRowP, typedSum: typedSum, entryReadable: entryReadable, repairEntry: repairEntry, settingsKeeper: settingsKeeper, keeperStatus: keeperStatus, isQuotaError: isQuotaError, L: L, storageLevel: storageLevel, showStorageWarning: showStorageWarning, showStorageDialog: showStorageDialog, storageDialogUp: storageDialogUp, pendingSettings: pendingSettings, settingsSaved: settingsSaved, storedLine: storedLine, keeperLimitLine: keeperLimitLine, syncBackup: syncBackup, backupEntries: backupEntries, backupDropIds: backupDropIds, backupTextSteps: backupTextSteps, backupIndexNow: backupIndexNow, runAcross: runAcross, backupConfirmed: backupConfirmed, noteGamesDeleted: noteGamesDeleted, restoreOfferCount: restoreOfferCount, backupNewestGame: backupNewestGame, whenFileDir: whenFileDir, fileDirKnown: fileDirKnown, noteBackupIgnored: noteBackupIgnored, addRestoredGames: addRestoredGames, showRestoreDialog: showRestoreDialog, mapLogGraft: mapLogGraft, mapLogSeal: mapLogSeal, localPlayerId: localPlayerId, DEBUG: DEBUG, dbg: dbg, relPairKey: relPairKey, RELATIONS_LOG: RELATIONS_LOG, SUZERAIN_LOG: SUZERAIN_LOG, turnLogPut: turnLogPut} = globalThis.ozqChronicleCommon, {captureMap: captureMap, pendingFor: pendingFor} = globalThis.ozqChronicleMap, YIELD_METRICS = [ {
  k: "hap",
  yield: "YIELD_HAPPINESS"
}, {
  k: "inf",
  yield: "YIELD_DIPLOMACY"
}, {
  k: "goldNet",
  yield: "YIELD_GOLD"
}, {
  k: "Science",
  yield: "YIELD_SCIENCE"
}, {
  k: "Culture",
  yield: "YIELD_CULTURE"
}, {
  k: "Production",
  yield: "YIELD_PRODUCTION"
}, {
  k: "Food",
  yield: "YIELD_FOOD"
} ], SUMMARY_SERIES = [ {
  k: "gp",
  id: "GreatPeopleEarned",
  scope: "Player",
  delta: !0
}, {
  k: "tour",
  id: "Tourism",
  scope: "City",
  delta: !1
} ];

let nodeListCache = {};

function countCompletedNodes(pid, ageType, system) {
  if ("undefined" == typeof Game || !Game.ProgressionTrees || "function" != typeof Game.ProgressionTrees.getNode) return null;
  const nodes = function(ageType, system) {
    const ck = ageType + ":" + system;
    if (nodeListCache[ck]) return nodeListCache[ck];
    const list = [];
    try {
      for (const n of GameInfo.ProgressionTreeNodes) {
        const tree = GameInfo.ProgressionTrees.lookup(n.ProgressionTree);
        tree && tree.SystemType === system && tree.AgeType === ageType && list.push(n.ProgressionTreeNodeType);
      }
    } catch (e) {}
    return nodeListCache[ck] = list, list;
  }(ageType, system);
  if (!nodes.length) return null;
  let n = 0;
  try {
    for (const nt of nodes) {
      const nd = Game.ProgressionTrees.getNode(pid, nt);
      nd && nd.depthUnlocked > 0 && (n += nd.depthUnlocked);
    }
  } catch (e) {
    return null;
  }
  return n;
}

function err(msg) {
  console.error(`${LOG} ${msg}`);
}

function round1(n) {
  return Math.round(10 * n) / 10;
}

function gameFingerprint() {
  let seed = null, setup = null, csa = null;
  try {
    const g = Configuration.getGame();
    g && (null != g.gameSeed && (seed = g.gameSeed), null != g.campaignSetupGUID && String(g.campaignSetupGUID).length && (setup = String(g.campaignSetupGUID)), 
    null != g.campaignStartAgeType && (csa = g.campaignStartAgeType));
  } catch (e) {}
  return {
    seed: seed,
    setup: setup,
    csa: csa
  };
}

function resolveType(tableName, hash, field) {
  if (null == hash) return null;
  try {
    const t = "undefined" != typeof GameInfo ? GameInfo[tableName] : null;
    if (t && "function" == typeof t.lookup) {
      const row = t.lookup(hash);
      if (row && null != row[field]) return String(row[field]);
    }
  } catch (e) {}
  return String(hash);
}

function ensureMeta() {
  if (!store) return;
  const fresh = function() {
    const m = {
      updated: Date.now(),
      players: {}
    };
    try {
      const g = Configuration.getGame();
      g && (m.diff = resolveType("Difficulties", g.difficultyType, "DifficultyType"), 
      m.startAge = resolveType("Ages", g.campaignStartAgeType, "AgeType"));
    } catch (e) {}
    try {
      const mp = Configuration.getMap();
      mp && null != mp.mapSizeTypeName && (m.mapSize = String(mp.mapSizeTypeName));
    } catch (e) {}
    try {
      m.local = localPlayerId();
    } catch (e) {}
    let alive = null;
    try {
      alive = Players.getAlive();
    } catch (e) {
      alive = [];
    }
    for (const p of alive) {
      if (!p || !p.isMajor) continue;
      const rec = {
        isMajor: !0
      };
      try {
        const pc = Configuration.getPlayer(p.id);
        pc && (rec.isAI = !!pc.isAI, null != pc.leaderTypeName ? rec.leader = String(pc.leaderTypeName) : null != pc.leaderName && (rec.leader = String(pc.leaderName)));
      } catch (e) {}
      try {
        const pri = UI.Player.getPrimaryColorValueAsString(p.id);
        pri && (rec.pri = String(pri));
      } catch (e) {}
      try {
        const sec = UI.Player.getSecondaryColorValueAsString(p.id);
        sec && (rec.sec = String(sec));
      } catch (e) {}
      m.players[p.id] = rec;
    }
    return m;
  }(), m = store.meta || (store.meta = {
    players: {}
  });
  m.updated = fresh.updated;
  for (const k of [ "ruleset", "diff", "mapSize", "startAge", "local" ]) null != fresh[k] && (m[k] = fresh[k]);
  m.players || (m.players = {});
  for (const pid in fresh.players) m.players[pid] = Object.assign(m.players[pid] || {}, fresh.players[pid]);
}

function currentAge() {
  let key = "unknown", label = "", ci = null;
  try {
    if (key = String(Game.age), "undefined" != typeof GameInfo && GameInfo.Ages) for (const a of GameInfo.Ages) if (a.$hash === Game.age || a.AgeType === Game.age) {
      label = a.AgeType, ci = a.ChronologyIndex;
      break;
    }
  } catch (e) {}
  return {
    key: key,
    label: label,
    ci: ci
  };
}

function snapshotLiveScalars(p, s) {
  const st = p.Stats;
  try {
    if (p.Trade && "function" == typeof p.Trade.countPlayerTradeRoutes) {
      const v = p.Trade.countPlayerTradeRoutes();
      null != v && (s.tr = v);
    }
  } catch (e) {}
  if (st) {
    try {
      if ("function" == typeof st.getTotalGreatWorksSlotted) {
        const v = st.getTotalGreatWorksSlotted();
        null != v && (s.gw = v);
      }
    } catch (e) {}
    try {
      if ("function" == typeof st.getNumWonders) {
        const v = st.getNumWonders(!1, !1);
        null != v && (s.won = v);
      }
    } catch (e) {}
    try {
      null != st.numSettlements && (s.set = st.numSettlements);
    } catch (e) {}
    try {
      null != st.numCities && (s.cityN = st.numCities);
    } catch (e) {}
    try {
      null != st.numTowns && (s.townN = st.numTowns);
    } catch (e) {}
    try {
      null != st.settlementCap && (s.cap = st.settlementCap);
    } catch (e) {}
    try {
      if ("function" == typeof st.getNumConqueredSettlements) {
        const v = st.getNumConqueredSettlements(!0, !0, !0, !1);
        null != v && (s.conqA = v);
      }
    } catch (e) {}
    try {
      if ("function" == typeof st.getNumIndependentsDispersed) {
        const v = st.getNumIndependentsDispersed();
        null != v && (s.indDisp = v);
      }
    } catch (e) {}
  }
  const urb = function(p) {
    if ("undefined" == typeof DistrictTypes || !p.Cities || "function" != typeof p.Cities.getCities) return null;
    let n = 0, any = !1;
    try {
      for (const c of p.Cities.getCities()) try {
        c.Districts && "function" == typeof c.Districts.getIdsOfType && (n += c.Districts.getIdsOfType(DistrictTypes.URBAN).length, 
        any = !0);
      } catch (e) {}
    } catch (e) {
      return null;
    }
    return any ? n : null;
  }(p);
  null != urb && (s.urb = urb);
  try {
    if (p.Cities && "function" == typeof p.Cities.getCities) {
      const cities = p.Cities.getCities() || [];
      s.cit = cities.length;
      let up = 0, tp = 0, any = !1;
      for (const c of cities) try {
        null != c.urbanPopulation && (up += c.urbanPopulation, any = !0), null != c.population && (tp += c.population, 
        any = !0);
      } catch (e) {}
      any && (s.upop = up, s.tpop = tp);
    }
  } catch (e) {}
}

const VICTORY_POINT_METRICS = [ {
  k: "score",
  cls: "VICTORY_CLASS_SCORE"
}, {
  k: "vCul",
  cls: "VICTORY_CLASS_CULTURE"
}, {
  k: "vEco",
  cls: "VICTORY_CLASS_ECONOMIC"
}, {
  k: "vMil",
  cls: "VICTORY_CLASS_MILITARY"
}, {
  k: "vSci",
  cls: "VICTORY_CLASS_SCIENCE"
} ];

let _vpHash;

function snapshotVictoryPoints(p, s) {
  if (!p.Victories || "function" != typeof p.Victories.getPointsForVictoryType) return;
  const byClass = function() {
    if (void 0 !== _vpHash) return _vpHash;
    _vpHash = {};
    try {
      if ("undefined" != typeof GameInfo && GameInfo.Victories) for (const v of GameInfo.Victories) v && null != v.VictoryClassType && null != v.$hash && null == _vpHash[v.VictoryClassType] && (_vpHash[v.VictoryClassType] = v.$hash);
    } catch (e) {
      _vpHash = {};
    }
    return _vpHash;
  }();
  for (const m of VICTORY_POINT_METRICS) {
    const h = byClass[m.cls];
    if (null != h) try {
      const v = p.Victories.getPointsForVictoryType(h);
      null != v && (s[m.k] = round1(v));
    } catch (e) {}
  }
}

function snapshotPlayer(p) {
  const s = {}, st = p.Stats;
  if (st && "function" == typeof st.getNetYield) for (const m of YIELD_METRICS) try {
    const yt = YieldTypes[m.yield];
    if (null != yt) {
      const v = st.getNetYield(yt);
      null != v && (s[m.k] = round1(v));
    }
  } catch (e) {}
  try {
    p.Treasury && null != p.Treasury.goldBalance && (s.gold = round1(p.Treasury.goldBalance));
  } catch (e) {}
  return snapshotVictoryPoints(p, s), snapshotLiveScalars(p, s), s;
}

const razes = {}, settlementsLost = {};

function applySettlementEventCounts(players) {
  for (const pid in players) null != razes[pid] && (players[pid].rz = razes[pid]), 
  null != settlementsLost[pid] && (players[pid].sLost = settlementsLost[pid]);
}

function installSettlementEventHandlers() {
  try {
    engine.on("CityRazingStarted", data => {
      try {
        !function(data) {
          if (!data || !data.cityID) return;
          const razer = null != data.cityID.owner ? data.cityID.owner : null;
          null != razer && (razes[razer] = (razes[razer] || 0) + 1, stampEventCounters());
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`settlement events: could not subscribe CityRazingStarted: ${e && e.message}`);
  }
  try {
    engine.on("CityTransfered", data => {
      try {
        !function(data) {
          if (!data || null == data.fromPlayer) return;
          const from = data.fromPlayer;
          let to = null;
          try {
            data.cityID && null != data.cityID.owner && (to = data.cityID.owner);
          } catch (e) {}
          null != to && to === from || (settlementsLost[from] = (settlementsLost[from] || 0) + 1, 
          stampEventCounters());
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`settlement events: could not subscribe CityTransfered: ${e && e.message}`);
  }
}

const kills = {}, losses = {}, killsByType = {}, lossesByType = {}, overbuilds = {}, overbuildsByType = {}, pendingOverbuildRemovals = {}, MONOTONIC_COUNTERS = [ {
  key: "uKill",
  counter: kills
}, {
  key: "uLost",
  counter: losses
}, {
  key: "ob",
  counter: overbuilds
}, {
  key: "rz",
  counter: razes
}, {
  key: "sLost",
  counter: settlementsLost
} ], BY_TYPE_BANKS = [ {
  field: "kbt",
  map: killsByType
}, {
  field: "lbt",
  map: lossesByType
}, {
  field: "obt",
  map: overbuildsByType
} ];

function ownerOf(cid) {
  return cid && null != cid.owner ? cid.owner : null;
}

const unitTypeByCid = {}, UNIT_TYPE_CACHE_CAP = 5e3;

function cidKey(cid) {
  if (!cid || null == cid.id) return null;
  return (null != cid.owner ? cid.owner : null != cid.ownerPlayer ? cid.ownerPlayer : "?") + ":" + cid.id;
}

function unitTypeName(typeOrHash) {
  if (null == typeOrHash) return null;
  try {
    if ("undefined" != typeof GameInfo && GameInfo.Units) {
      const def = GameInfo.Units.lookup(typeOrHash);
      if (def && def.UnitType) return def.UnitType;
    }
  } catch (e) {}
  const s = String(typeOrHash);
  return "26" === s ? null : 0 === s.indexOf("UNIT_") ? s : null;
}

function rememberUnitType(cid, typeOrHash) {
  const name = unitTypeName(typeOrHash);
  if (!name) return null;
  const k = cidKey(cid);
  if (!k) return name;
  unitTypeByCid[k] = name;
  try {
    const keys = Object.keys(unitTypeByCid);
    if (keys.length > UNIT_TYPE_CACHE_CAP) {
      const drop = Math.floor(keys.length / 2);
      for (let i = 0; i < drop; i++) delete unitTypeByCid[keys[i]];
    }
  } catch (e) {}
  return name;
}

function unitTypeFromCid(cid) {
  if (!cid) return null;
  try {
    if ("undefined" != typeof Units && "function" == typeof Units.get) {
      const u = Units.get(cid);
      if (u && null != u.type) {
        const n = rememberUnitType(cid, u.type);
        if (n) return n;
      }
    }
  } catch (e) {}
  const k = cidKey(cid);
  if (k && unitTypeByCid[k]) return unitTypeByCid[k];
  try {
    if (null != cid.unitType) {
      const n = rememberUnitType(cid, cid.unitType);
      if (n) return n;
    }
  } catch (e) {}
  return null;
}

function seedUnitTypeCacheFromMap() {
  try {
    if ("undefined" == typeof Players || "function" != typeof Players.getAlive) return;
    for (const p of Players.getAlive()) if (p) try {
      const pu = p.Units, ids = pu && ("function" == typeof pu.getUnitIds ? pu.getUnitIds() : "function" == typeof pu.getUnits ? pu.getUnits() : null);
      if (!ids) continue;
      for (const uid of ids) try {
        const u = "undefined" != typeof Units && Units.get ? Units.get(uid) : null;
        if (!u || null == u.type) continue;
        let cid = null;
        if (null != u.id && "object" == typeof u.id && null != u.id.id) cid = u.id; else if (null != uid && "object" == typeof uid && null != uid.id) cid = uid; else {
          const owner = null != u.owner ? u.owner : null != p.id ? p.id : null, id = null != u.id && "object" != typeof u.id ? u.id : uid;
          null != owner && null != id && (cid = {
            owner: owner,
            id: id
          });
        }
        cid && rememberUnitType(cid, u.type);
      } catch (e) {}
    } catch (e) {}
  } catch (e) {}
}

function installUnitTypeCacheHandlers() {
  try {
    engine.on("UnitAddedToMap", data => {
      try {
        !function(data) {
          if (!data) return;
          const unit = null != data.unit ? data.unit : null != data.unitID ? data.unitID : null;
          null != data.unitType && unit ? rememberUnitType(unit, data.unitType) : unit && unitTypeFromCid(unit);
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`unit-type cache: could not subscribe UnitAddedToMap: ${e && e.message}`);
  }
}

function bumpByType(map, pid, typeName) {
  if (null == pid || !typeName) return;
  const byPid = map[pid] || (map[pid] = {});
  byPid[typeName] = (byPid[typeName] || 0) + 1;
  try {
    const bank = BY_TYPE_BANKS.find(b => b.map === map);
    if (!bank || !store || null == Game.turn) return;
    const bucket = ageBucket(currentAge()), bd = bucket.bd || (bucket.bd = {}), d = bd[Game.turn] || (bd[Game.turn] = {}), f = d[bank.field] || (d[bank.field] = {}), row = f[pid] || (f[pid] = {});
    row[typeName] = (row[typeName] || 0) + 1;
  } catch (e) {}
}

function applyKillCounts(players) {
  for (const pid in players) null != kills[pid] && (players[pid].uKill = kills[pid]), 
  null != losses[pid] && (players[pid].uLost = losses[pid]);
}

function applyOverbuildCounts(players) {
  for (const pid in players) null != overbuilds[pid] && (players[pid].ob = overbuilds[pid]);
}

function sumMergeByType(dst, src) {
  if (src) for (const pid in src) {
    const row = src[pid];
    if (!row) continue;
    const out = dst[pid] || (dst[pid] = {});
    for (const t in row) null != row[t] && (out[t] = (out[t] || 0) + row[t]);
  }
}

function maxMergeByType(dst, src) {
  if (src) for (const pid in src) {
    const row = src[pid];
    if (!row) continue;
    const out = dst[pid] || (dst[pid] = {});
    for (const t in row) null != row[t] && (out[t] = Math.max(out[t] || 0, row[t]));
  }
}

function seedKillCounters() {
  if (store) {
    for (const bank of BY_TYPE_BANKS) {
      const banked = store[bank.field];
      if (banked && "object" == typeof banked) for (const pid in banked) bank.map[pid] = Object.assign({}, banked[pid]);
    }
    try {
      !function() {
        if (!store || !store.ages) return;
        if (store._kbtMigrated) return;
        const floorK = {}, floorL = {};
        for (const k in store.ages) {
          const bt = store.ages[k].bt;
          bt && (sumMergeByType(floorK, bt.UnitsKilledByType), sumMergeByType(floorL, bt.UnitsLostByType));
        }
        maxMergeByType(killsByType, floorK), maxMergeByType(lossesByType, floorL), Object.keys(killsByType).length && (store.kbt = cloneByTypeMap(killsByType)), 
        Object.keys(lossesByType).length && (store.lbt = cloneByTypeMap(lossesByType)), 
        store._kbtMigrated = 1;
      }();
    } catch (e) {}
    if (store.ages) {
      for (const k in store.ages) {
        const a = store.ages[k];
        if (a && a.turns) for (const t in a.turns) {
          const row = a.turns[t] && a.turns[t].p;
          if (row) for (const pid in row) {
            const r = row[pid];
            for (const {key: key, counter: counter} of MONOTONIC_COUNTERS) null != r[key] && (counter[pid] = Math.max(counter[pid] || 0, r[key]));
          }
        }
      }
      try {
        !function() {
          if (!store || !store.ages) return;
          const ages = Object.keys(store.ages).map(k => {
            const a = store.ages[k];
            return {
              k: k,
              a: a,
              ci: a && null != a.ci ? a.ci : 0
            };
          }).sort((x, y) => x.ci - y.ci || String(x.k).localeCompare(String(y.k))), runs = MONOTONIC_COUNTERS.map(() => ({}));
          let dirty = !1;
          for (const {a: a} of ages) {
            if (!a || !a.turns) continue;
            const turns = Object.keys(a.turns).map(Number).filter(n => !isNaN(n)).sort((x, y) => x - y);
            for (const t of turns) {
              const row = a.turns[t] && a.turns[t].p;
              if (row) for (const pid in row) {
                const r = row[pid];
                for (let i = 0; i < MONOTONIC_COUNTERS.length; i++) {
                  const key = MONOTONIC_COUNTERS[i].key, run = runs[i];
                  null != r[key] && (null != run[pid] && r[key] < run[pid] ? (r[key] = run[pid], dirty = !0, 
                  forgetEncodedAge(a)) : run[pid] = r[key]);
                }
              }
            }
          }
          for (let i = 0; i < MONOTONIC_COUNTERS.length; i++) {
            const counter = MONOTONIC_COUNTERS[i].counter, run = runs[i];
            for (const pid in run) counter[pid] = Math.max(counter[pid] || 0, run[pid]);
          }
          if (dirty && container && guid) {
            store.updated = Date.now();
            try {
              saveContainer(container, guid);
            } catch (e) {}
          }
        }();
      } catch (e) {}
      try {
        !function() {
          if (!store || !store.ages) return;
          if (store._conqAOnly) return;
          let dirty = !1;
          const hadCumFlag = !!store._conqCum;
          for (const k in store.ages) {
            const a = store.ages[k];
            if (a && a.turns) for (const t of Object.keys(a.turns)) {
              const row = a.turns[t] && a.turns[t].p;
              if (row) for (const pid in row) {
                const r = row[pid];
                null != r.conqA || null == r.conq || hadCumFlag || (r.conqA = r.conq, dirty = !0, 
                forgetEncodedAge(a)), null != r.conq && (delete r.conq, dirty = !0, forgetEncodedAge(a));
              }
            }
          }
          store._conqAOnly = 1;
          try {
            delete store._conqCum;
          } catch (e) {}
          if (dirty && container && guid) {
            store.updated = Date.now();
            try {
              saveContainer(container, guid);
            } catch (e) {}
          }
        }();
      } catch (e) {}
    }
  }
}

function plotLocKey(loc) {
  return loc && null != loc.x && null != loc.y ? loc.x + "," + loc.y : null;
}

function ownerFromConstructibleEvent(data) {
  if (!data) return null;
  try {
    if (data.district && null != data.district.owner) return data.district.owner;
  } catch (e) {}
  try {
    if (data.constructible && null != data.constructible.owner) return data.constructible.owner;
  } catch (e) {}
  return null;
}

function installOverbuildHandlers() {
  try {
    engine.on("ConstructibleRemovedFromMap", data => {
      try {
        !function(data) {
          if (!data) return;
          const meta = constructibleTypeName(data.constructibleType);
          if (!meta || "BUILDING" !== meta.cls && "IMPROVEMENT" !== meta.cls) return;
          const key = plotLocKey(data.location);
          if (!key) return;
          let turn = null;
          try {
            turn = Game.turn;
          } catch (e) {}
          pendingOverbuildRemovals[key] = {
            type: meta.type,
            cls: meta.cls,
            owner: ownerFromConstructibleEvent(data),
            turn: turn
          };
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`overbuild: could not subscribe ConstructibleRemovedFromMap: ${e && e.message}`);
  }
  try {
    engine.on("ConstructibleAddedToMap", data => {
      try {
        !function(data) {
          if (!data) return;
          const key = plotLocKey(data.location);
          if (!key) return;
          const pending = pendingOverbuildRemovals[key];
          if (!pending) return;
          delete pendingOverbuildRemovals[key];
          const meta = constructibleTypeName(data.constructibleType);
          if (!meta || "BUILDING" !== meta.cls && "IMPROVEMENT" !== meta.cls) return;
          const owner = ownerFromConstructibleEvent(data);
          null != owner && (overbuilds[owner] = (overbuilds[owner] || 0) + 1, pending.type && bumpByType(overbuildsByType, owner, pending.type), 
          stampEventCounters());
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`overbuild: could not subscribe ConstructibleAddedToMap: ${e && e.message}`);
  }
}

const STOCK_IDS = {
  units: "UnitsOwnedByType",
  buildings: "BuildingsOwnedByType",
  improvements: "ImprovementsOwnedByType",
  districts: "DistrictsOwnedByType",
  wonders: "WondersOwnedByType"
};

function constructibleTypeName(typeOrHash) {
  if (null == typeOrHash) return null;
  try {
    if ("undefined" != typeof GameInfo && GameInfo.Constructibles) {
      const def = GameInfo.Constructibles.lookup(typeOrHash);
      if (def) return {
        type: def.ConstructibleType || String(typeOrHash),
        cls: def.ConstructibleClass || null
      };
    }
  } catch (e) {}
  return {
    type: String(typeOrHash),
    cls: null
  };
}

function districtTypeName(typeOrHash) {
  if (null == typeOrHash) return null;
  try {
    if ("undefined" != typeof GameInfo && GameInfo.Districts) {
      const def = GameInfo.Districts.lookup(typeOrHash);
      if (def && def.DistrictType) return def.DistrictType;
    }
  } catch (e) {}
  return String(typeOrHash);
}

function inc(map, key) {
  key && (map[key] = (map[key] || 0) + 1);
}

const MIL_BASE = 20, MIL_STEP = 25, _milWeight = new Map;

function unitPowerWeight(typeOrHash) {
  if (_milWeight.has(typeOrHash)) return _milWeight.get(typeOrHash);
  let w = 0;
  try {
    const def = GameInfo.Units.lookup(typeOrHash);
    if (def && "CORE_CLASS_MILITARY" === def.CoreClass) {
      const st = GameInfo.Unit_Stats.lookup(def.UnitType), s = st ? Math.max(st.Combat || 0, st.RangedCombat || 0, st.Bombard || 0) : 0;
      s > 0 && (w = Math.exp((s - MIL_BASE) / MIL_STEP));
    }
  } catch (e) {
    w = 0;
  }
  return _milWeight.set(typeOrHash, w), w;
}

function unitHealthShare(u) {
  try {
    const h = u.Health;
    if (h && h.maxDamage > 0 && null != h.damage) return Math.max(0, (h.maxDamage - h.damage) / h.maxDamage);
  } catch (e) {}
  return 1;
}

function snapshotLiveStockByType(opts) {
  const visionPid = opts && null != opts.unitVisionLocalPid ? Number(opts.unitVisionLocalPid) : -1, power = opts && opts.power || null, applyUnitVision = visionPid >= 0;
  let visEnum = null;
  if (applyUnitVision) try {
    visEnum = "undefined" != typeof RevealedStates ? RevealedStates.VISIBLE : null;
  } catch (e) {
    visEnum = null;
  }
  const out = {
    [STOCK_IDS.units]: {},
    [STOCK_IDS.buildings]: {},
    [STOCK_IDS.improvements]: {},
    [STOCK_IDS.districts]: {},
    [STOCK_IDS.wonders]: {}
  };
  try {
    for (const p of Players.getAlive()) {
      if (!p || !p.isMajor) continue;
      const pid = String(p.id), units = out[STOCK_IDS.units][pid] || (out[STOCK_IDS.units][pid] = {}), bld = out[STOCK_IDS.buildings][pid] || (out[STOCK_IDS.buildings][pid] = {}), imp = out[STOCK_IDS.improvements][pid] || (out[STOCK_IDS.improvements][pid] = {}), dist = out[STOCK_IDS.districts][pid] || (out[STOCK_IDS.districts][pid] = {}), won = out[STOCK_IDS.wonders][pid] || (out[STOCK_IDS.wonders][pid] = {});
      try {
        const pu = p.Units, ids = pu && ("function" == typeof pu.getUnitIds ? pu.getUnitIds() : "function" == typeof pu.getUnits ? pu.getUnits() : null);
        if (ids) {
          power && (power[pid] = 0);
          for (const uid of ids) try {
            const u = "undefined" != typeof Units && Units.get ? Units.get(uid) : null;
            if (!u) continue;
            if (power) {
              const w = unitPowerWeight(u.type);
              w && (power[pid] += w * unitHealthShare(u));
            }
            if (applyUnitVision && p.id !== visionPid) {
              try {
                if (!1 === u.isOnMap) continue;
              } catch (eOn) {
                continue;
              }
              const loc = u.location;
              if (!loc || null == loc.x || null == loc.y) continue;
              if (null == visEnum || "undefined" == typeof GameplayMap || "function" != typeof GameplayMap.getRevealedState) continue;
              let st = null;
              try {
                st = GameplayMap.getRevealedState(visionPid, loc.x, loc.y);
              } catch (eRev) {
                continue;
              }
              if (st !== visEnum) continue;
            }
            const un = unitTypeName(u.type);
            if (un) {
              inc(units, un);
              try {
                let cid = null;
                if (null != uid && "object" == typeof uid && null != uid.id) cid = uid; else {
                  const owner = null != u.owner ? u.owner : p.id, id = null != u.id && "object" != typeof u.id ? u.id : uid;
                  null != owner && null != id && (cid = {
                    owner: owner,
                    id: id
                  });
                }
                cid && rememberUnitType(cid, u.type);
              } catch (e2) {}
            }
          } catch (e) {}
        }
      } catch (e) {}
      try {
        if (!p.Cities || "function" != typeof p.Cities.getCities) continue;
        for (const c of p.Cities.getCities() || []) {
          try {
            if (c.Constructibles && "function" == typeof c.Constructibles.getIds) for (const cid of c.Constructibles.getIds() || []) try {
              const inst = "undefined" != typeof Constructibles && Constructibles.getByComponentID ? Constructibles.getByComponentID(cid) : null;
              if (!inst) continue;
              if (!1 === inst.complete) continue;
              if (null != inst.percentComplete && inst.percentComplete < 100) continue;
              const meta = constructibleTypeName(inst.type);
              if (!meta || !meta.type) continue;
              "BUILDING" === meta.cls ? inc(bld, meta.type) : "IMPROVEMENT" === meta.cls ? inc(imp, meta.type) : "WONDER" === meta.cls && inc(won, meta.type);
            } catch (e) {}
          } catch (e) {}
          try {
            if (c.Districts && "function" == typeof c.Districts.getIds) for (const did of c.Districts.getIds() || []) try {
              const d = "undefined" != typeof Districts && Districts.get ? Districts.get(did) : null;
              if (!d) continue;
              const dn = districtTypeName(null != d.type ? d.type : d.districtType);
              dn && inc(dist, dn);
            } catch (e) {}
          } catch (e) {}
        }
      } catch (e) {}
      Object.keys(units).length || delete out[STOCK_IDS.units][pid], Object.keys(bld).length || delete out[STOCK_IDS.buildings][pid], 
      Object.keys(imp).length || delete out[STOCK_IDS.improvements][pid], Object.keys(dist).length || delete out[STOCK_IDS.districts][pid], 
      Object.keys(won).length || delete out[STOCK_IDS.wonders][pid];
    }
  } catch (e) {}
  for (const id of Object.keys(out)) Object.keys(out[id]).length || delete out[id];
  return out;
}

function sumTypeCounts(byType) {
  if (!byType) return null;
  let n = 0, any = !1;
  for (const t in byType) null != byType[t] && (n += byType[t], any = !0);
  return any ? n : null;
}

function cloneByTypeMap(src) {
  const out = {};
  if (!src) return out;
  for (const pid in src) out[pid] = Object.assign({}, src[pid]);
  return out;
}

let bootNotes = [], bootRowBytes = 0;

function saveContainer(c, currentGameId) {
  c.updated = Date.now();
  let ok = !1, error = null, bytes = -1;
  try {
    const r = loadShared(), pend = pendingSettings();
    pend ? c.settings = Object.assign({}, pend) : r.container && r.container.settings && "object" == typeof r.container.settings && (c.settings = Object.assign({}, r.container.settings)), 
    function(c, gid) {
      const g = c && c.games && c.games[gid];
      if (!g || g !== store) return;
      try {
        const pe = pendingFor(g);
        null === pe ? delete g.mpe : pe && (g.mpe = pe);
      } catch (e) {
        err(`pending disasters not kept: ${e && e.message}`);
      }
    }(c, currentGameId);
    const t0 = DEBUG ? nowMs() : 0, str = serialiseShared(r.shared, c, currentGameId), t1 = DEBUG ? nowMs() : 0;
    bytes = str.length, ok = !1 !== writeShared(r.shared, str), DEBUG && ((t1 - t0).toFixed(1), 
    (nowMs() - t1).toFixed(1), store && store.ages && countRows(store)), ok && pend && settingsSaved(), 
    ok && function() {
      if (mapSealTimer) return;
      mapSealTimer = setTimeout(() => {
        mapSealTimer = null;
        try {
          mapLogSeal(store && store.mp);
        } catch (e) {
          err(`map log seal failed: ${e && e.message}`);
        }
      }, 0);
    }();
  } catch (e) {
    error = e;
  }
  return function(ok, error, bytes) {
    bytes > 0 && (lastSaveBytes = bytes);
    if (ok) return pendingDeletes.size && (pendingDeletes.size, pendingDeletes.clear()), 
    void (refusedStreak && (err(`save recovered after ${refusedStreak.n} refused save(s); ${bytes} B written`), 
    refusedStreak = null, refusalNoticePending = !1));
    if (refusedStreak) return void refusedStreak.n++;
    const st = keeperStatus();
    refusedStreak = {
      n: 1,
      quota: isQuotaError(error),
      keeper: !!settingsKeeper(),
      foreign: !(!st || !st.foreign),
      limitBytes: st && st.limitBytes > 0 ? st.limitBytes : 0,
      bytes: bytes
    }, refusalNoticePending = !0, err(`save REFUSED (${error ? (error.name || "") + ": " + (error.message || error) : "write not kept"}); row ${bytes} B; keeper=${refusedStreak.keeper ? "v" + (st && st.version) + " limitBytes=" + (st && st.limitBytes) + " foreign=" + !(!st || !st.foreign) + " blocked=" + !(!st || !st.blocked) : "none"}; history kept in memory, retried next save`);
  }(ok, error, bytes), ok;
}

let mapSealTimer = null;

let refusedStreak = null, refusalNoticePending = !1;

const pendingDeletes = new Set;

let lastSaveBytes = 0;

function gameHasStarted() {
  try {
    return UI.getGameLoadingState() === UIGameLoadingState.GameStarted;
  } catch (e) {
    return !0;
  }
}

let refusalRetry = null;

function maybeShowRefusalNotice() {
  if (!refusalNoticePending || !refusedStreak || !gameHasStarted()) return;
  const up = storageDialogUp();
  if ("warning" === up || "restore" === up) return void (refusalRetry || (refusalRetry = setTimeout(() => {
    refusalRetry = null, maybeShowRefusalNotice();
  }, 1e3)));
  if (refusalNoticePending = !1, "stopped" === up) return void err("refused-save notice covered by the open stopped-saving dialog");
  const s = refusedStreak;
  showStorageDialog(L("LOC_CHRONICLE_SAVE_REFUSED_TITLE"), function(s) {
    if (s.keeper && s.foreign) return L("LOC_CHRONICLE_SAVE_REFUSED_KEEPER_BLOCKED");
    const del = L("LOC_CHRONICLE_SAVE_REFUSED_DELETE");
    return s.keeper && s.quota && s.limitBytes && s.bytes > 0 ? storedLine(s.bytes, s.limitBytes) + "[N][N]" + keeperLimitLine(s.limitBytes, s.bytes) + "[N]" + del : del;
  }(s), !(s.keeper && s.foreign), "refused-save notice");
}

let warnKeeperLimit = -1, turnsSinceHardWarning = 1 / 0, loadNoticesDone = !1;

function maybeWarnStorage(why) {
  if (!container || !gameHasStarted()) return;
  if (warnKeeperLimit < 0) {
    const st = keeperStatus();
    warnKeeperLimit = st && st.limitBytes > 0 ? st.limitBytes : 0;
  }
  const level = storageLevel(lastSaveBytes, warnKeeperLimit);
  if (level >= 3) ("open" === why || "load" === why && !refusedStreak) && showStorageWarning(3, lastSaveBytes, warnKeeperLimit, why); else if (!refusedStreak) if (level < 1) container.sizeWarn && delete container.sizeWarn; else {
    if (level >= 2) {
      if ("turn" === why && turnsSinceHardWarning < 10) return;
      turnsSinceHardWarning = 0, container.sizeWarn = 1;
    } else {
      if ("load" !== why || container.sizeWarn) return;
      container.sizeWarn = 1;
    }
    showStorageWarning(level, lastSaveBytes, warnKeeperLimit, why);
  }
}

let turnsSinceBackup = 0, backupTimer = null, backupWantPast = !1;

function backupSoon(why, past) {
  past && (backupWantPast = !0), backupTimer || (backupTimer = setTimeout(() => {
    backupTimer = null;
    const withPast = backupWantPast;
    backupWantPast = !1, runBackup(why, withPast);
  }, 0));
}

let backupBuild = null;

function runBackup(why, withPast) {
  if (!container) return;
  if (!fileDirKnown()) return void whenFileDir(() => runBackup(why, withPast));
  if (!withPast) return void function(why) {
    try {
      const live = backupEntries(container, !0).filter(e => e.gid === guid);
      syncBackup(live, [], why), turnsSinceBackup = 0;
    } catch (e) {
      err(`backup ${why} threw: ${e && e.message}`);
    }
  }(why);
  if (backupBuild) return void (backupBuild.again = why);
  const build = backupBuild = {};
  runAcross(function*() {
    const all = backupEntries(container, !0), have = backupIndexNow();
    yield* backupTextSteps(all, have);
    return syncBackup(all.filter(e => void 0 !== container.games[e.gid] && (e.gid === guid || String(container.games[e.gid] && container.games[e.gid].updated) === e.u)), backupDropIds(container), why);
  }(), r => {
    backupBuild = null, r && r.ok && backupConfirmed(container, r.gone) && (storeDirty = !0), 
    turnsSinceBackup = 0, build.again && runBackup(build.again, !0);
  }, `backup ${why}`);
}

function maybeOfferRestore(tries) {
  if (fileDirKnown()) try {
    if (storageDialogUp()) return void ((tries || 0) < 120 && setTimeout(() => maybeOfferRestore((tries || 0) + 1), 1e3));
    const fresh = restoreOfferCount(container, Array.from(pendingDeletes));
    fresh > 0 && showRestoreDialog(fresh, "restore offer (load)", () => {
      container.bkLater = Date.now(), saveContainer(container, guid);
    });
  } catch (e) {
    err(`restore offer threw: ${e && e.message}`);
  } else whenFileDir(() => maybeOfferRestore(tries));
}

function watchNoticesAtLoad() {
  let tries = 0;
  const tick = () => {
    if (gameHasStarted()) return loadNoticesDone = !0, maybeShowRefusalNotice(), maybeWarnStorage("load"), 
    void setTimeout(() => maybeOfferRestore(0), 0);
    tries++ < 3600 ? setTimeout(tick, 1e3) : loadNoticesDone = !0;
  };
  tick();
}

function countRows(store) {
  let n = 0;
  for (const k in store.ages) {
    const t = store.ages[k].turns;
    t && (n += Object.keys(t).length);
  }
  return n;
}

let container = null, store = null, guid = "nogid", lastCaptureKey = null, storeDirty = !1;

function eventCounterPids() {
  const out = {};
  for (const map of [ kills, losses, razes, settlementsLost, overbuilds ]) for (const pid in map) out[pid] = !0;
  return out;
}

const isMajorPid = makeIsMajorPid(() => store);

function stampEventCounters() {
  if (store && container) try {
    const age = currentAge(), turn = Game.turn;
    if (null == turn) return;
    const bucket = store.ages[age.key];
    let row = bucket && bucket.turns ? bucket.turns[turn] : null;
    if (!row || !row.p) return void captureTurn("stamp-bootstrap", !0);
    const needPids = eventCounterPids();
    for (const pid in needPids) isMajorPid(pid) && null == row.p[pid] && (row.p[pid] = {});
    applyKillCounts(row.p), applyOverbuildCounts(row.p), applySettlementEventCounts(row.p), 
    Object.keys(killsByType).length && (store.kbt = cloneByTypeMap(killsByType)), Object.keys(lossesByType).length && (store.lbt = cloneByTypeMap(lossesByType)), 
    Object.keys(overbuildsByType).length && (store.obt = cloneByTypeMap(overbuildsByType)), 
    store.updated = Date.now(), storeDirty = !0;
  } catch (e) {}
}

function nowMs() {
  try {
    if ("undefined" != typeof performance && "function" == typeof performance.now) return performance.now();
  } catch (e) {}
  return Date.now();
}

function recordOutcome(reason, noSave) {
  if (!store || "undefined" == typeof Game) return;
  const vm = Game.VictoryManager;
  if (!vm) return;
  let winnerTeam = null, place = null, victoryClass = null;
  try {
    if ("function" == typeof vm.getVictories) {
      const wins = (vm.getVictories() || []).filter(v => v && v.place >= 1).sort((a, b) => a.place - b.place);
      if (wins.length) {
        winnerTeam = wins[0].team, place = wins[0].place;
        try {
          const def = GameInfo.Victories.lookup(wins[0].victory);
          def && (victoryClass = def.VictoryClassType);
        } catch (e) {}
      }
    }
  } catch (e) {}
  let localTeam = null;
  try {
    const lp = Players.get(localPlayerId());
    lp && (localTeam = lp.team);
  } catch (e) {}
  let defeatType = null;
  try {
    if ("PlayerDefeat" === reason && "function" == typeof vm.getLatestPlayerDefeat && "undefined" != typeof DefeatTypes) {
      const d = vm.getLatestPlayerDefeat(localPlayerId());
      if (null != d && d != DefeatTypes.NO_DEFEAT) {
        defeatType = String(d);
        try {
          const def = GameInfo.Defeats.lookup(d);
          def && def.DefeatType && (defeatType = String(def.DefeatType));
        } catch (e) {}
      }
    }
  } catch (e) {
    console.error("[chronicle-log] getLatestPlayerDefeat failed: " + e);
  }
  if (null == winnerTeam && null == defeatType) return;
  const res = store.meta && store.meta.result ? store.meta.result : {};
  if (res.turn = Game.turn, res.ageKey = currentAge().key, null != winnerTeam && (res.victorTeam = winnerTeam, 
  res.place = place, victoryClass && (res.victoryClass = victoryClass), null != localTeam && (res.localWon = winnerTeam === localTeam)), 
  null != defeatType && (res.localDefeated = !0, res.defeatType = defeatType), store.meta || (store.meta = {
    players: {}
  }), store.meta.result = res, store.updated = Date.now(), replay) try {
    !function() {
      if (!replay) return;
      const age = currentAge(), step = settleStep(container, replay.cands, guid, {
        a: age.key,
        ci: age.ci,
        t: Game.turn
      }, replay.root);
      step && applyAttach(step);
    }();
  } catch (e) {
    err(`fork: storing the decided draft threw: ${e && e.message}`);
  }
  if (!noSave) try {
    saveContainer(container, guid);
  } catch (e) {}
}

function recordTriumph(legacyType, turn) {
  if (!store || !legacyType) return !1;
  const tri = store.tri || (store.tri = {}), prev = tri[legacyType];
  if (prev && (null != prev.t || null == turn)) return !1;
  const rec = {
    a: currentAge().key
  };
  null != turn && (rec.t = turn);
  const civ = function() {
    try {
      const pc = Configuration.getPlayer(localPlayerId());
      if (pc && null != pc.civilizationTypeName) return String(pc.civilizationTypeName);
    } catch (e) {}
    return null;
  }();
  return civ && (rec.c = civ), tri[legacyType] = rec, !0;
}

function metWith(pid) {
  try {
    return !!Game.Diplomacy.hasMet(localPlayerId(), pid);
  } catch (e) {
    return !1;
  }
}

function recordMet(pid, turn) {
  if (!store || !store.met || null == pid) return !1;
  const k = String(pid);
  if (store.met[k]) return !1;
  const rec = {
    a: currentAge().key
  };
  return null != turn && (rec.t = turn), store.met[k] = rec, !0;
}

function onDiplomacyMeet(data) {
  const local = localPlayerId();
  if (!data || local < 0) return;
  const other = data.player1 == local ? data.player2 : data.player2 == local ? data.player1 : null;
  if (null != other && isMajorPid(other) && recordMet(Number(other), Game.turn)) {
    store.updated = Date.now();
    try {
      saveContainer(container, guid);
    } catch (e) {}
  }
}

function captureTurn(reason, force, noSave) {
  if (!store || !container) return null;
  const age = currentAge(), ageKey = age.key, turn = Game.turn;
  if (null == turn) return null;
  const dedup = ageKey + ":" + turn;
  if (!force && dedup === lastCaptureKey) return null;
  lastCaptureKey = dedup;
  const t0 = DEBUG ? nowMs() : 0;
  let mark = t0;
  const phases = {}, lap = DEBUG ? name => {
    const n = nowMs();
    phases[name] = Math.round(n - mark), mark = n;
  } : () => {}, bucket = ageBucket(age);
  if (store.meta && store.meta.players && Object.keys(store.meta.players).length || ensureMeta(), 
  !bucket.civ) {
    const civ = function() {
      const civ = {};
      let alive = null;
      try {
        alive = Players.getAlive();
      } catch (e) {
        return civ;
      }
      for (const p of alive) if (p && p.isMajor) try {
        const pc = Configuration.getPlayer(p.id);
        pc && null != pc.civilizationTypeName && (civ[p.id] = String(pc.civilizationTypeName));
      } catch (e) {}
      return civ;
    }();
    Object.keys(civ).length && (bucket.civ = civ);
  }
  lap("meta");
  const summaryByPid = function(turn) {
    const out = {};
    if ("undefined" == typeof Game || !Game.Summary || "function" != typeof Game.Summary.getDataSets) return out;
    let objectMap;
    try {
      objectMap = new Map, Game.Summary.getObjects().forEach(o => objectMap.set(o.ID, o));
    } catch (e) {
      return out;
    }
    for (const sm of SUMMARY_SERIES) {
      let sets;
      try {
        sets = Game.Summary.getDataSets(sm.id);
      } catch (e) {
        continue;
      }
      if (sets) for (const ds of sets) {
        const o = null != ds.owner ? objectMap.get(ds.owner) : null;
        if (!o || o.type !== sm.scope || null == o.ownerPlayer || !ds.values || !ds.values.length) continue;
        let v = null;
        if (sm.delta) {
          let acc = 0;
          for (const pt of ds.values) pt.x <= turn && (acc += pt.y);
          v = acc;
        } else {
          let bestX = -1 / 0;
          for (const pt of ds.values) pt.x <= turn && pt.x > bestX && (bestX = pt.x, v = pt.y);
        }
        if (null == v) continue;
        const row = out[o.ownerPlayer] || (out[o.ownerPlayer] = {});
        row[sm.k] = (row[sm.k] || 0) + v;
      }
    }
    return out;
  }(turn);
  lap("summary");
  const relSnap = function() {
    const out = {
      tallies: {},
      types: {},
      names: {},
      founders: {}
    };
    try {
      if ("undefined" == typeof GameInfo || !GameInfo.Religions) return out;
      const known = new Set, hashToType = new Map;
      for (const r of GameInfo.Religions) r && null != r.$hash && (known.add(r.$hash), 
      r.ReligionType && hashToType.set(r.$hash, r.ReligionType));
      if (!known.size) return out;
      for (const p of Players.getAlive()) if (p && p.isMajor && p.Religion) try {
        if ("function" == typeof p.Religion.hasCreatedReligion && !p.Religion.hasCreatedReligion()) continue;
        if ("function" != typeof p.Religion.getReligionType) continue;
        const typeId = p.Religion.getReligionType();
        if (null == typeId) continue;
        let typeStr = null, hashKey = null;
        try {
          const def = GameInfo.Religions.lookup(typeId);
          def && (typeStr = def.ReligionType || null, null != def.$hash && (hashKey = String(def.$hash)));
        } catch (e) {}
        null == hashKey && (hashKey = String(typeId)), !typeStr && hashToType.has(typeId) && (typeStr = hashToType.get(typeId)), 
        !typeStr && hashToType.has(Number(typeId)) && (typeStr = hashToType.get(Number(typeId))), 
        out.founders[hashKey] = p.id, typeStr && (out.types[hashKey] = typeStr);
        const nm = resolvePlayerReligionName(p.Religion);
        if (nm && (out.names[hashKey] = nm), typeStr) try {
          if ("undefined" != typeof Database && "function" == typeof Database.makeHash) {
            const h = Database.makeHash(typeStr);
            null != h && String(h) !== hashKey && (out.founders[String(h)] = p.id, out.types[String(h)] = typeStr, 
            nm && (out.names[String(h)] = nm));
          }
        } catch (e) {}
      } catch (e) {}
      for (const p of Players.getAlive()) if (p && p.Cities && "function" == typeof p.Cities.getCities) for (const c of p.Cities.getCities() || []) try {
        const rel = c.Religion && c.Religion.majorityReligion;
        if (null == rel || !known.has(rel)) continue;
        const k = String(rel), row = out.tallies[k] || (out.tallies[k] = {
          s: 0,
          p: 0
        });
        if (row.s += 1, null != c.population && (row.p += c.population), !out.types[k] && hashToType.has(rel) && (out.types[k] = hashToType.get(rel)), 
        null == out.founders[k] && "undefined" != typeof Game && Game.Religion && "function" == typeof Game.Religion.getPlayerFromReligion) {
          const type = out.types[k];
          if (type) try {
            const f = Game.Religion.getPlayerFromReligion(type);
            if (null != f && f >= 0) {
              out.founders[k] = f;
              const pl = Players.get(f);
              if (pl && pl.Religion) {
                const nm = resolvePlayerReligionName(pl.Religion);
                nm && (out.names[k] = nm);
              }
            }
          } catch (e) {}
        }
      } catch (e) {}
    } catch (e) {}
    return out;
  }(), rel = relSnap.tallies || {};
  if (Object.keys(relSnap.types || {}).length) {
    store.relTypes = store.relTypes || {};
    for (const k in relSnap.types) store.relTypes[k] = relSnap.types[k];
  }
  if (Object.keys(relSnap.names || {}).length) {
    store.relNames = store.relNames || {};
    for (const k in relSnap.names) {
      const nm = relSnap.names[k];
      isSyntheticReligionLabel(nm) || (store.relNames[k] = nm);
    }
  }
  if (Object.keys(relSnap.founders || {}).length) {
    store.relFounders = store.relFounders || {};
    for (const k in relSnap.founders) store.relFounders[k] = relSnap.founders[k];
  }
  lap("religion"), (Object.keys(kills).length || Object.keys(losses).length) && Object.keys(overbuilds).length || seedKillCounters();
  const prevPlayers = bucket.turns[turn] && bucket.turns[turn].p ? bucket.turns[turn].p : null, players = {};
  for (const p of Players.getAlive()) {
    if (!p || !p.isMajor) continue;
    const s = snapshotPlayer(p), civics = countCompletedNodes(p.id, age.label, "SYSTEM_CULTURE");
    null != civics && (s.CivicsAcquired = civics);
    const techs = countCompletedNodes(p.id, age.label, "SYSTEM_TECH");
    null != techs && (s.TechsAcquired = techs);
    const sm = summaryByPid[p.id];
    if (sm) for (const k in sm) s[k] = round1(sm[k]);
    players[p.id] = s;
  }
  const needPids = eventCounterPids();
  for (const pid in needPids) if (isMajorPid(pid) && null == players[pid]) if (prevPlayers && prevPlayers[pid]) {
    const copy = {};
    for (const k in prevPlayers[pid]) copy[k] = prevPlayers[pid][k];
    players[pid] = copy;
  } else players[pid] = {};
  applyKillCounts(players), applyOverbuildCounts(players), applySettlementEventCounts(players), 
  lap("players");
  try {
    seedUnitTypeCacheFromMap();
  } catch (e) {}
  const power = {}, bt = snapshotLiveStockByType({
    power: power
  });
  Object.keys(bt).length && (bucket.bt = bt), function(players, bt) {
    if (!players || !bt) return;
    const bRoot = bt[STOCK_IDS.buildings] || {}, iRoot = bt[STOCK_IDS.improvements] || {};
    for (const pid in players) {
      const sp = String(pid), bn = sumTypeCounts(bRoot[sp] || bRoot[pid]), inn = sumTypeCounts(iRoot[sp] || iRoot[pid]);
      null != bn && (players[pid].bld = bn), null != inn && (players[pid].imp = inn);
    }
  }(players, bt);
  for (const pid in power) players[pid] && (players[pid].mil = round1(power[pid]));
  lap("stock");
  const turnRow = {
    t: turn,
    p: players
  };
  Object.keys(rel).length && (turnRow.rel = rel), bucket.turns[turn] = turnRow, Object.keys(killsByType).length && (store.kbt = cloneByTypeMap(killsByType)), 
  Object.keys(lossesByType).length && (store.lbt = cloneByTypeMap(lossesByType)), 
  Object.keys(overbuildsByType).length && (store.obt = cloneByTypeMap(overbuildsByType));
  const ss = function() {
    const out = [];
    try {
      for (const p of Players.getAlive()) {
        if (!p) continue;
        const pid = p.id;
        let cities = [];
        try {
          p.Cities && "function" == typeof p.Cities.getCities && (cities = p.Cities.getCities() || []);
        } catch (e) {
          continue;
        }
        for (const c of cities) try {
          const pop = c.population;
          if (null == pop || isNaN(pop)) continue;
          let name;
          try {
            name = Locale.compose(c.name);
          } catch (e) {
            name = String(c && c.name);
          }
          null != name && "" !== name || (name = "Settlement");
          const row = {
            n: name,
            p: pop,
            o: pid
          };
          try {
            const u = c.urbanPopulation;
            null == u || isNaN(u) || (row.u = u);
          } catch (e) {}
          const ud = cityUrbanDistricts(c);
          null != ud && (row.ud = ud), Object.assign(row, cityYields(c)), out.push(row);
        } catch (e) {}
      }
    } catch (e) {}
    return out;
  }();
  ss.length && (store.ss = ss);
  try {
    !function() {
      let turn = null;
      try {
        turn = Game.turn;
      } catch (e) {
        return;
      }
      if (null != turn) for (const k of Object.keys(pendingOverbuildRemovals)) {
        const p = pendingOverbuildRemovals[k];
        p && null != p.turn && p.turn < turn - 1 && delete pendingOverbuildRemovals[k];
      }
    }();
  } catch (e) {}
  try {
    store._rzPend && delete store._rzPend, store._rzFrom && delete store._rzFrom;
  } catch (e) {}
  store.updated = Date.now(), lap("settlements"), MAP_READS.indexOf(reason) >= 0 && readMap(ageKey, turn), 
  lap("map");
  !function() {
    let legacies = null;
    try {
      legacies = Players.get(localPlayerId()).Legacies;
    } catch (e) {
      return 0;
    }
    if (!legacies || "function" != typeof legacies.isTriggered) return 0;
    let n = 0;
    try {
      for (const row of GameInfo.Legacies) row && ("function" != typeof legacies.isValidLegacy || legacies.isValidLegacy(row.LegacyType)) && legacies.isTriggered(row.LegacyType) && recordTriumph(row.LegacyType, null) && n++;
    } catch (e) {}
  }();
  "load" === reason && Object.keys(store.tri || {}).length, lap("triumphs");
  try {
    !function(turn) {
      const local = localPlayerId();
      if (local < 0) return;
      const baseline = !store.met;
      baseline && (store.met = {});
      for (const p of Players.getAlive()) p && p.isMajor && p.id !== local && metWith(p.id) && recordMet(p.id, baseline ? null : turn);
    }(turn);
  } catch (e) {}
  lap("met");
  try {
    !function(bucket, turn) {
      const majors = [], dp = {}, sz = {};
      for (const p of Players.getAlive()) if (p && p.isMajor && p.id < 36 && majors.push(p), 
      p && p.isMinor && p.Influence) {
        const s = p.Influence.getSuzerain();
        null != s && s >= 0 && (sz[p.id] = s);
      }
      for (const p of majors) {
        const d = p.Diplomacy;
        if (d) for (const q of majors) {
          if (q.id <= p.id) continue;
          const s = d.isAtWarWith(q.id) ? "w" : d.hasAllied(q.id) ? "a" : relBand(d.getRelationshipEnum(q.id));
          "n" !== s && (dp[relPairKey(p.id, q.id)] = s);
        }
      }
      bucket.dp = turnLogPut(bucket.dp, turn, dp, RELATIONS_LOG), bucket.sz = turnLogPut(bucket.sz, turn, sz, SUZERAIN_LOG);
    }(bucket, turn);
  } catch (e) {
    relationsFailed || (relationsFailed = !0, err(`relations read threw: ${e && e.message} (logged once per session)`));
  }
  lap("relations");
  try {
    recordOutcome("capture", !0);
  } catch (e) {}
  if (lap("outcome"), noSave ? storeDirty = !0 : (saveContainer(container, guid), 
  storeDirty = !1), lap("save"), !DEBUG) return {};
  const totalMs = Math.round(nowMs() - t0);
  if (force || totalMs >= 50) {
    Object.keys(phases).map(k => k + "=" + phases[k]).join(" ");
  }
  return {
    totalMs: totalMs,
    phases: phases
  };
}

let relBands = null, relationsFailed = !1;

function relBand(v) {
  if (!relBands) {
    relBands = {};
    const E = "undefined" != typeof DiplomacyPlayerRelationships ? DiplomacyPlayerRelationships : {};
    for (const [name, c] of [ [ "HOSTILE", "h" ], [ "UNFRIENDLY", "u" ], [ "FRIENDLY", "f" ], [ "HELPFUL", "p" ] ]) {
      const x = E["PLAYER_RELATIONSHIP_" + name];
      null != x && (relBands[x] = c);
    }
  }
  return relBands[v] || "n";
}

const MAP_READS = [ "load", "TurnEnd", "open", "results-screen" ];

function readMap(ageKey, turn) {
  try {
    captureMap(store, ageKey + ":" + turn);
  } catch (e) {
    err(`map read threw: ${e && e.message}`);
  }
}

function ageBucket(age) {
  const bucket = store.ages[age.key] || (store.ages[age.key] = {
    ci: age.ci,
    label: age.label,
    turns: {}
  });
  return forgetEncodedAge(bucket), null == bucket.ci && null != age.ci && (bucket.ci = age.ci), 
  !bucket.label && age.label && (bucket.label = age.label), bucket;
}

let replay = null;

function fpHash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (33 * h ^ str.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

function turnFingerprint() {
  const fp = {};
  for (const p of Players.getAlive()) {
    if (!p || !p.isMajor) continue;
    const s = snapshotPlayer(p);
    try {
      const units = p.Units && "function" == typeof p.Units.getUnits && p.Units.getUnits() || [];
      s.uH = fpHash(units.map(u => {
        const l = u.location;
        return `${u.id && u.id.id}:${l ? l.x + "," + l.y : "?"}`;
      }).sort().join(";"));
    } catch (e) {
      s.uH = "err";
    }
    try {
      const cities = p.Cities && "function" == typeof p.Cities.getCities && p.Cities.getCities() || [];
      s.cH = fpHash(cities.map(c => `${c.id && c.id.id}:${c.population}`).sort().join(";"));
    } catch (e) {
      s.cH = "err";
    }
    fp[p.id] = s;
  }
  return (16777215 & Number.parseInt(fpHash(JSON.stringify(fp)), 16)).toString(16).padStart(6, "0");
}

function noteSaveFp(fp) {
  if (!store || null == Game.turn) return;
  const bucket = ageBucket(currentAge()), sv = bucket.sv || (bucket.sv = {}), e = sv[Game.turn] || (sv[Game.turn] = {});
  delete e[fp], e[fp] = function(bucket) {
    const keys = MONOTONIC_COUNTERS.map(m => m.key), fields = counterFields(), d = bucket.bd && bucket.bd[Game.turn], prev = prevRowP(store, currentAge().key, Game.turn) || {}, n = {};
    for (const pid in eventCounterPids()) {
      if (!isMajorPid(pid)) continue;
      const extra = MONOTONIC_COUNTERS.map(({counter: counter}, i) => {
        const base = prev[pid] && null != prev[pid][keys[i]] ? prev[pid][keys[i]] : 0;
        return (counter[pid] || 0) - base - typedSum(d, fields[i], pid);
      });
      for (;extra.length && !extra[extra.length - 1]; ) extra.pop();
      extra.length && (n[pid] = extra);
    }
    const rec = {};
    Object.keys(n).length && (rec.n = n);
    d && Object.keys(d).length && (rec.d = JSON.parse(JSON.stringify(d)));
    return rec;
  }(bucket);
  const ks = Object.keys(e);
  for (let i = 0; i < ks.length - 4; i++) delete e[ks[i]];
  store.updated = Date.now(), storeDirty = !0;
}

const COUNTER_BY_TYPE = {
  uKill: "kbt",
  uLost: "lbt",
  ob: "obt"
}, counterFields = () => MONOTONIC_COUNTERS.map(m => COUNTER_BY_TYPE[m.key] || null);

function seedFromSave(g, ageKey, turn, fp) {
  const rec = svAt(g, ageKey, turn)[fp];
  rec && applySaveCounts(g, ageKey, turn, rec, MONOTONIC_COUNTERS.map(m => m.key), counterFields());
}

function chooseBranch(rootId, plan) {
  const age = currentAge(), N = Game.turn;
  null != N && null != age.ci && function(plan, rootId, P, fpNow) {
    if ("none" === plan.kind) return;
    if ("resume" === plan.kind) {
      const g = plan.g;
      return plan.sv && seedFromSave(g, P.a, P.t, fpNow), plan.id !== rootId && (container.games[plan.id] = g), 
      guid = plan.id, store = g, plan.id, P.a, void P.t;
    }
    const tent = plan.tent, draft = truncateGameAt(tent.g, P.ci, P.t);
    tent.sv && seedFromSave(draft, P.a, P.t, fpNow);
    const rp = {
      root: rootId,
      cands: {},
      ci0: P.ci,
      t0: P.t,
      a0: P.a,
      fp0: fpNow,
      a: P.a,
      ci: P.ci,
      t: P.t
    };
    for (const x of plan.cands) rp.cands[x.id] = x.g;
    rp.c0 = counterMaxima(draft), rp.sv0 = Object.keys(svAt(draft, P.a, P.t)), replay = rp, 
    guid = tent.id, store = draft, P.a, P.t, plan.cands.map(x => x.id).join(", ");
  }(plan || planPath(rootId), rootId, {
    a: age.key,
    ci: age.ci,
    t: N
  }, turnFingerprint());
}

function planPath(rootId) {
  const age = currentAge(), N = Game.turn;
  return null == N || null == age.ci ? null : pickPath(container, rootId, store, {
    a: age.key,
    ci: age.ci,
    t: N
  }, turnFingerprint());
}

function pathFallback(rootId, atLoad) {
  replay = null;
  for (const id of campaignBranchIds(container, rootId)) void 0 !== atLoad[id] && (container.games[id] = atLoad[id]);
  let from = null;
  try {
    const g = decodeGame(container.games[rootId]);
    hasGameData(g) && null == g.f && g.ages && (from = {
      id: rootId,
      g: g
    });
  } catch (e) {
    from = null;
  }
  from && (container.games[rootId] = from.g);
  const age = currentAge();
  null != Game.turn && null != age.ci ? function(from, rootId, P) {
    const id = nextForkId(container, rootId), g = from ? truncateGameAt(from.g, P.ci, P.t) : {
      fp: gameFingerprint(),
      ages: {}
    };
    g.created = Date.now(), g.updated = Date.now(), g.fork = {
      of: from ? from.id : null,
      root: rootId,
      a: P.a,
      t: P.t
    }, from || delete g.mp;
    replay = null, container.games[id] = g, guid = id, store = g, err(`fork: recording into a new game ${id}${from ? `, its turns copied from ${from.id}` : ""}`);
  }(from, rootId, {
    a: age.key,
    ci: age.ci,
    t: Game.turn
  }) : store = null;
}

let startKey = null;

function eventText(data) {
  try {
    return JSON.stringify(data);
  } catch (e) {
    return String(data);
  }
}

function localStartFp(data) {
  const key = currentAge().key + ":" + Game.turn;
  if (key === startKey) return eventText(data), null;
  if (data && !1 === data.firstTimeThisTurn) return eventText(data), null;
  startKey = key, eventText(data);
  const fpNow = turnFingerprint();
  return function(fp) {
    if (!store || null == Game.turn) return;
    const bucket = ageBucket(currentAge());
    (bucket.tf || (bucket.tf = {}))[Game.turn] = fp, storeDirty = !0;
  }(fpNow), fpNow;
}

function replayTurnStart(fpNow) {
  if (!replay) return;
  const age = currentAge(), M = Game.turn, step = replayStep(container, replay.cands, guid, {
    a: age.key,
    ci: age.ci,
    t: M
  }, fpNow, replay.root);
  if ("narrow" === step.kind) {
    const cands = {};
    for (const id of step.ids) cands[id] = replay.cands[id];
    return replay.cands = cands, Object.assign(replay, {
      a: age.key,
      ci: age.ci,
      t: M
    }), void (step.rebase && rebaseDraft(step.rebase));
  }
  applyAttach(step);
}

function applyAttach(step) {
  step.rebase && rebaseDraft(step.rebase), function(id, parentId) {
    if (null == parentId) {
      const prev = replay.cands[id];
      store.created = prev.created, prev.fork ? store.fork = prev.fork : delete store.fork, 
      !prev.meta || !prev.meta.result || store.meta && store.meta.result || ((store.meta || (store.meta = {})).result = prev.meta.result);
    } else store.created = Date.now(), store.fork = {
      of: parentId,
      root: replay.root,
      a: replay.a,
      t: replay.t
    }, replay.a, replay.t;
    replay = null, container.games[id] = store, guid = id, store.updated = Date.now(), 
    saveContainer(container, guid), storeDirty = !1, backupSoon("fork", !1);
  }(null != step.id ? step.id : nextForkId(container, replay.root), null != step.id ? null : step.parentId);
}

function counterMaxima(g) {
  const out = {};
  for (const ak in g && g.ages || {}) {
    const a = g.ages[ak];
    for (const tk in a && a.turns || {}) {
      const p = a.turns[tk] && a.turns[tk].p;
      for (const pid in p || {}) for (const {key: key} of MONOTONIC_COUNTERS) {
        const v = p[pid] && p[pid][key];
        if (null == v) continue;
        const o = out[pid] || (out[pid] = {});
        (null == o[key] || v > o[key]) && (o[key] = v);
      }
    }
  }
  return out;
}

function rebaseDraft(src) {
  const ci0 = replay.ci0, t0 = replay.t0, base = truncateGameAt(src.g, ci0, t0);
  svAt(base, replay.a0, t0)[replay.fp0] && seedFromSave(base, replay.a0, t0, replay.fp0);
  const from = counterMaxima(base), moved = (pid, key, v) => v - (replay.c0[pid] && replay.c0[pid][key] || 0) + (from[pid] && from[pid][key] || 0), own = [], sv0 = Object.keys(svAt(base, replay.a0, t0));
  for (const ak in store.ages) {
    const a = store.ages[ak], ci = null != a.ci ? a.ci : -1;
    if (ci < ci0) continue;
    const b = base.ages[ak] || (base.ages[ak] = {
      ci: a.ci,
      label: a.label,
      turns: {}
    });
    for (const key of [ "turns", "tf", "bd", "sv", "dp", "sz" ]) for (const tk in a[key] || {}) {
      if (ci === ci0 && Number(tk) < t0) continue;
      if (ci === ci0 && Number(tk) === t0) {
        if ("sv" !== key) continue;
        for (const fp in a.sv[tk]) replay.sv0.indexOf(fp) < 0 && (((b.sv || (b.sv = {}))[tk] || (b.sv[tk] = {}))[fp] = a.sv[tk][fp]);
        continue;
      }
      const v = a[key][tk];
      if ("turns" === key) {
        const p = v && v.p;
        for (const pid in p || {}) for (const {key: ck} of MONOTONIC_COUNTERS) null != p[pid][ck] && (p[pid][ck] = moved(pid, ck, p[pid][ck]));
      }
      (b[key] || (b[key] = {}))[tk] = v, "bd" === key && own.push(v);
    }
  }
  for (const d of own) for (const field in d) {
    const tot = base[field] || (base[field] = {});
    for (const pid in d[field]) {
      const row = tot[pid] || (tot[pid] = {});
      for (const type in d[field][pid]) row[type] = (row[type] || 0) + d[field][pid][type];
    }
  }
  base.ss = store.ss, base.meta = store.meta, mapLogGraft(base, store, ci0, t0);
  for (const lt in store.tri || {}) {
    const e = store.tri[lt], a = e && store.ages[e.a], ci = a && null != a.ci ? a.ci : -1;
    (ci > ci0 || ci === ci0 && null != e.t && e.t >= t0) && ((base.tri || (base.tri = {}))[lt] = e);
  }
  (store.met || base.met) && (base.met = Object.assign({}, store.met || {}, base.met || {}));
  const live = MONOTONIC_COUNTERS.map(({key: key, counter: counter}) => {
    const m = {};
    for (const pid in counter) m[pid] = moved(pid, key, counter[pid]);
    return m;
  });
  store = base, guid = src.id;
  for (const {counter: counter} of MONOTONIC_COUNTERS) for (const k in counter) delete counter[k];
  for (const {map: map} of BY_TYPE_BANKS) for (const k in map) delete map[k];
  seedKillCounters(), MONOTONIC_COUNTERS.forEach(({counter: counter}, i) => {
    for (const pid in live[i]) counter[pid] = Math.max(counter[pid] || 0, live[i][pid]);
  }), replay.c0 = from, replay.sv0 = sv0, src.id;
}

let sawTurnEnd = !1;

function installPublicApi() {
  const api = {
    flushNow: (reason, noSave) => function(reason, noSave) {
      let r = null;
      try {
        r = captureTurn(reason || "flush", !0, !!noSave);
      } catch (e) {}
      if ("open" === reason) try {
        maybeWarnStorage("open");
      } catch (e) {}
      return r;
    }(reason || "api", noSave),
    isDirty: () => !!storeDirty,
    snapshotStock: opts => {
      try {
        return snapshotLiveStockByType(opts);
      } catch (e) {
        return {};
      }
    },
    liveGameId: () => guid,
    liveStore: () => store,
    deleteGames: ids => {
      if (!container || !Array.isArray(ids)) return !1;
      const gone = [];
      for (const id of ids) null != id && id !== guid && container.games[id] && (delete container.games[id], 
      pendingDeletes.add(id), gone.push(id));
      if (!gone.length) return !1;
      noteGamesDeleted(container, gone);
      const ok = !1 !== saveContainer(container, guid);
      return ok && backupSoon("delete", !0), ok;
    },
    restoreGames: games => {
      if (!container || !games || "object" != typeof games) return 0;
      const added = addRestoredGames(container, games);
      if (!added.length) return 0;
      if (!1 !== saveContainer(container, guid)) return added.length;
      for (const id of added) delete container.games[id];
      return 0;
    },
    ignoreBackupGames: ids => !!(container && Array.isArray(ids) && ids.length) && (noteBackupIgnored(container, ids), 
    !1 !== saveContainer(container, guid)),
    noteExportNext: n => !!container && (container.exN = n, !1 !== saveContainer(container, guid)),
    pendingDeleteIds: () => Array.from(pendingDeletes),
    lastSaveBytes: () => lastSaveBytes,
    savesRefused: () => !!refusedStreak,
    resetGames: () => {
      if (!container) return 0;
      let n = 0;
      const gone = [];
      for (const gid of Object.keys(container.games)) gid !== guid && (delete container.games[gid], 
      pendingDeletes.add(gid), gone.push(gid), n++);
      return n && (noteGamesDeleted(container, gone), !1 !== saveContainer(container, guid) && backupSoon("delete", !0)), 
      n;
    }
  };
  try {
    globalThis.ozqChronicleLog = api;
  } catch (e) {}
  try {
    "undefined" != typeof window && (window.ozqChronicleLog = api);
  } catch (e) {}
}

function init(waited) {
  const resolved = function() {
    const fp = gameFingerprint(), seedOk = null != fp.seed && "0" !== String(fp.seed);
    let chosen = "nogid";
    return fp.setup && seedOk ? chosen = `${fp.setup}_${fp.seed}` : seedOk ? chosen = `seed:${fp.seed}` : fp.setup && (chosen = fp.setup), 
    {
      id: chosen,
      fp: fp,
      diag: `setup=${fp.setup} seed=${fp.seed} csa=${fp.csa}`
    };
  }();
  guid = resolved.id, container = function() {
    const r = loadShared();
    return bootNotes = r.notes, bootRowBytes = r.rowBytes || 0, r.container;
  }(), function(c, gameId, fp) {
    try {
      if (hasGameData(c.games[gameId]) || c.del && null != c.del[gameId]) return;
      if (fp && null != fp.seed) for (const gid in c.games) {
        const g = c.games[gid];
        if (hasGameData(g) && g.fp && g.fp.seed === fp.seed) return;
      }
      const t0 = Date.now(), b = backupNewestGame(gameId);
      if (!b) return;
      err(`backup: game ${gameId} not in storage; ${addRestoredGames(c, {
        [gameId]: JSON.parse(b.text)
      }).length ? "started from" : "could not use"} the backup's copy (${b.file}, ${b.text.length} chars, updated ${b.u}) in ${Date.now() - t0}ms` + (fileDirKnown() ? "" : "; files folder not chosen yet: install folder only"));
    } catch (e) {
      err(`backup adopt threw: ${e && e.message}`);
    }
  }(container, guid, resolved.fp);
  const atLoad = Object.assign({}, container.games), tLoad = Date.now();
  let plan = null, planErr = null;
  const read = () => {
    plan = null, planErr = null;
    try {
      store = function(c, gameId, fp) {
        const cur = c.games[gameId];
        if (hasGameData(cur)) {
          const g = c.games[gameId] = decodeGame(cur);
          return fp && (g.fp = fp), g;
        }
        if (fp && null != fp.seed) for (const gid in c.games) {
          const stored = c.games[gid];
          if (!(gid.indexOf(FORK_SEP) >= 0) && hasGameData(stored) && stored.fp && stored.fp.seed === fp.seed) {
            const g = decodeGame(stored);
            return gid !== gameId && delete c.games[gid], c.games[gameId] = g, g.fp = fp, g;
          }
        }
        const fresh = {
          fp: fp,
          created: Date.now(),
          updated: 0,
          ages: {}
        };
        return c.games[gameId] = fresh, fresh;
      }(container, guid, resolved.fp), plan = planPath(resolved.id);
    } catch (e) {
      store = null, planErr = e;
    }
  };
  if (read(), planErr) {
    const bad = campaignBranchIds(container, resolved.id).filter(id => hasGameData(container.games[id]) && !entryReadable(container.games[id]));
    if (bad.length && !fileDirKnown() && !waited) {
      bad.join(", ");
      let started = !1;
      const go = why => {
        started || (started = !0, init(!0));
      };
      return whenFileDir(() => go("files folder known")), void setTimeout(() => go("files folder not known after 8000 ms"), 8e3);
    }
    let fixed = 0;
    if (fileDirKnown()) for (const id of bad) try {
      repairEntry(container, id, backupNewestGame) && (atLoad[id] = container.games[id], 
      fixed++);
    } catch (e) {}
    fixed && read();
  }
  Date.now();
  try {
    if (planErr) throw planErr;
    chooseBranch(resolved.id, plan);
  } catch (e) {
    err(`fork: choosing the path threw: ${e && e.message}; recording into a new game`), 
    pathFallback(resolved.id, atLoad);
  }
  if (!store) return void err("no game to record into this session (no turn to fork at); nothing is written");
  var g;
  void 0 === atLoad[resolved.id] && guid !== resolved.id && ((g = container.games[resolved.id]) && "object" == typeof g && null == g.f && g.ages && !Object.keys(g.ages).length) && delete container.games[resolved.id], 
  ensureMeta(), saveContainer(container, guid), backupSoon("load", !0);
  const age = currentAge();
  age.key, age.label && age.label, countRows(store), Object.keys(store.ages).length, 
  Object.keys(container.games).length, bootNotes.join(", "), seedKillCounters();
  try {
    installOverbuildHandlers();
  } catch (e) {
    err(`overbuild install threw: ${e && e.message}`);
  }
  try {
    installSettlementEventHandlers();
  } catch (e) {
    err(`settlement events install threw: ${e && e.message}`);
  }
  try {
    installUnitTypeCacheHandlers();
  } catch (e) {
    err(`unit-type cache install threw: ${e && e.message}`);
  }
  try {
    !function() {
      try {
        engine.on("PlayerTurnDeactivated", data => {
          const local = !data || data.player == localPlayerId();
          if (local || !sawTurnEnd) try {
            captureTurn("PlayerTurnDeactivated", !0, !local);
          } catch (e) {}
        });
      } catch (e) {
        err(`PlayerTurnDeactivated subscribe failed: ${e && e.message}`);
      }
      try {
        engine.on("TurnEnd", () => {
          sawTurnEnd = !0;
          try {
            captureTurn("TurnEnd", !0, !0);
          } catch (e) {}
        });
      } catch (e) {
        err(`TurnEnd subscribe failed: ${e && e.message}`);
      }
    }();
  } catch (e) {
    err(`turn-end install threw: ${e && e.message}`);
  }
  try {
    installPublicApi();
  } catch (e) {}
  try {
    seedUnitTypeCacheFromMap();
  } catch (e) {}
  try {
    captureTurn("load", !1);
  } catch (e) {}
  try {
    watchNoticesAtLoad();
  } catch (e) {}
  try {
    engine.on("PlayerTurnActivated", data => {
      try {
        const local = data && data.player == localPlayerId();
        let fp = null;
        if (local) try {
          fp = localStartFp(data);
        } catch (e) {
          err(`fork: turn start fingerprint threw: ${e && e.message}`);
        }
        const captured = captureTurn("PlayerTurnActivated", !1);
        if (fp) try {
          replayTurnStart(fp);
        } catch (e) {
          err(`fork: turn start threw: ${e && e.message}`);
        }
        !captured && storeDirty && local && (saveContainer(container, guid), storeDirty = !1), 
        local && ++turnsSinceBackup >= 10 && backupSoon("turn", !1), local && loadNoticesDone && (maybeShowRefusalNotice(), 
        turnsSinceHardWarning++, maybeWarnStorage("turn"));
      } catch (e) {}
    });
  } catch (e) {}
  try {
    engine.on("UnitKilledInCombat", data => {
      try {
        !function(data) {
          if (!data) return;
          const victim = ownerOf(data.unitKilled), killer = ownerOf(data.unitKiller);
          null != killer && (kills[killer] = (kills[killer] || 0) + 1), null != victim && (losses[victim] = (losses[victim] || 0) + 1);
          try {
            const kType = unitTypeFromCid(data.unitKiller), vType = unitTypeFromCid(data.unitKilled);
            null != killer && kType && bumpByType(killsByType, killer, kType), null != victim && vType && bumpByType(lossesByType, victim, vType);
            const vk = cidKey(data.unitKilled);
            vk && delete unitTypeByCid[vk];
          } catch (e) {}
          stampEventCounters();
        }(data);
      } catch (e) {}
    });
  } catch (e) {}
  try {
    engine.on("PlayerLegacyCompleted", data => {
      try {
        !function(data) {
          if (!data || data.player != localPlayerId()) return;
          let def = null;
          try {
            def = GameInfo.Legacies.lookup(data.legacy);
          } catch (e) {}
          if (def && def.LegacyType && recordTriumph(def.LegacyType, Game.turn)) {
            store.updated = Date.now();
            try {
              saveContainer(container, guid);
            } catch (e) {}
          }
        }(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`PlayerLegacyCompleted subscribe failed: ${e && e.message}`);
  }
  for (const name of [ "DiplomacyMeet", "DiplomacyMeetMajors" ]) try {
    engine.on(name, data => {
      try {
        onDiplomacyMeet(data);
      } catch (e) {}
    });
  } catch (e) {
    err(`${name} subscribe failed: ${e && e.message}`);
  }
  try {
    engine.on("StartSaveRequest", data => {
      try {
        try {
          (function(data) {
            const opt = data && data.saveLocationOption;
            let auto = 4;
            try {
              "undefined" != typeof SaveLocationCategories && null != SaveLocationCategories.AUTOSAVE && (auto = SaveLocationCategories.AUTOSAVE);
            } catch (e) {}
            return "number" == typeof opt && 0 !== (opt & auto);
          })(data) || noteSaveFp(turnFingerprint());
        } catch (e) {}
        if (!storeDirty || !container) return;
        saveContainer(container, guid), storeDirty = !1;
      } catch (e) {}
    });
  } catch (e) {
    err(`StartSaveRequest subscribe failed: ${e && e.message}`);
  }
  try {
    engine.on("BeforeUnload", () => {
      runBackup("exit", !1);
    });
  } catch (e) {
    err(`BeforeUnload subscribe failed: ${e && e.message}`);
  }
  try {
    engine.on("GameAgeEnded", () => {
      store && container && (readMap(currentAge().key, Game.turn), saveContainer(container, guid), 
      storeDirty = !1);
    });
  } catch (e) {
    err(`GameAgeEnded subscribe failed: ${e && e.message}`);
  }
  try {
    engine.on("TeamVictory", () => {
      try {
        recordOutcome("TeamVictory");
      } catch (e) {}
    });
  } catch (e) {}
  try {
    engine.on("PlayerDefeat", () => {
      try {
        recordOutcome("PlayerDefeat");
      } catch (e) {}
    });
  } catch (e) {}
}

try {
  const r = loadShared();
  saveShared(r.shared, r.container), r.notes.join(", "), Object.keys(r.container.games).length;
} catch (e) {
  err(`boot migration threw: ${e}`);
}

let bootTries = 0;

requestAnimationFrame(function boot() {
  !function() {
    try {
      return "undefined" != typeof Game && null != Game.turn && "undefined" != typeof Players && "function" == typeof Players.getAlive && "undefined" != typeof YieldTypes && "undefined" != typeof localStorage && null != localStorage;
    } catch (e) {
      return !1;
    }
  }() ? bootTries++ < 600 && requestAnimationFrame(boot) : init();
});

export { };