/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

const {mapLogOf: mapLogOf, mapLogPut: mapLogPut, mapLogState: mapLogState, mapLogAdvance: mapLogAdvance, mapGuessAreas: mapGuessAreas, cityYields: cityYields, popBand: popBand, AMOUNT_DEPTH: AMOUNT_DEPTH, AMOUNT_LAYER: AMOUNT_LAYER, AMOUNT_STRIDE: AMOUNT_STRIDE, SETTLEMENT_AMOUNTS: SETTLEMENT_AMOUNTS, mapRoundAmount: mapRoundAmount, mapAmountOrder: mapAmountOrder, localPlayerId: localPlayerId} = globalThis.ozqChronicleCommon;

function err(msg) {
  console.error(`[chronicle-map] ${msg}`);
}

const typeNameCache = new Map;

function typeName(table, field, v) {
  if (null == v || -1 === v) return null;
  const key = table + ":" + v;
  if (typeNameCache.has(key)) return typeNameCache.get(key);
  let name = null;
  try {
    const row = GameInfo[table] && GameInfo[table].lookup(v);
    name = row ? row[field] : null;
  } catch (e) {}
  return null == name && (name = String(v)), typeNameCache.set(key, name), name;
}

const constructibleCache = new Map;

function constructibleInfo(type) {
  if (constructibleCache.has(type)) return constructibleCache.get(type);
  let info = null;
  try {
    const row = GameInfo.Constructibles.lookup(type);
    row && (info = {
      ct: row.ConstructibleType,
      cls: row.ConstructibleClass
    });
  } catch (e) {}
  return constructibleCache.set(type, info), info;
}

function compose(s) {
  if (!s) return null;
  try {
    return Locale.compose(s);
  } catch (e) {
    return String(s);
  }
}

let grid = null;

function perPlot(fn) {
  return (ctx, out) => {
    for (let i = 0; i < ctx.n; i++) {
      const v = fn(ctx, i, ctx.xs[i], ctx.ys[i]);
      null != v && (out[i] = v);
    }
  };
}

function sparsePlot(fn) {
  return (ctx, out) => {
    for (let i = 0; i < ctx.n; i++) {
      const v = fn(ctx, i, ctx.xs[i], ctx.ys[i]);
      null != v && out.set(i, v);
    }
  };
}

const nameCache = {
  rivers: null,
  volcanoes: null,
  river: new Map,
  volcano: new Map
};

function hexNeighbours(i, w, h) {
  const x = i % w, y = (i - x) / w, odd = 1 & y, out = [];
  for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ] ]) out.push([ x + dx, y + dy ]);
  for (const dy of [ -1, 1 ]) out.push([ odd ? x : x - 1, y + dy ], [ odd ? x + 1 : x, y + dy ]);
  return out.filter(([, ny]) => ny >= 0 && ny < h).map(([nx, ny]) => ny * w + (nx % w + w) % w);
}

function nameOf(kind, i, read) {
  let n = nameCache[kind].get(i);
  return void 0 === n && (n = read(), n && nameCache[kind].set(i, n)), n || null;
}

function volcanoPlots(c) {
  if (!nameCache.volcanoes) {
    nameCache.volcanoes = [];
    for (let i = 0; i < c.n; i++) GameplayMap.isVolcano(c.xs[i], c.ys[i]) && nameCache.volcanoes.push(i);
  }
  return nameCache.volcanoes;
}

function noteIcon(c, type) {
  if (null == type || type in c.icons) return type;
  let url = null;
  try {
    url = UI.getIconURL(type) || null;
  } catch (e) {}
  return c.icons[type] = url, type;
}

function cityField(fn) {
  return (ctx, out) => {
    for (const {c: c, i: i} of ctx.cities()) {
      const v = fn(c);
      null != v && out.set(i, v);
    }
  };
}

function riverCode(x, y) {
  const rt = GameplayMap.getRiverType(x, y);
  return rt === RiverTypes.RIVER_MINOR ? 1 : rt === RiverTypes.RIVER_NAVIGABLE ? 2 : null;
}

const AMOUNT_READ = {
  pop: c => c.population,
  prod: (c, y) => y(c).pr,
  gold: (c, y) => y(c).g,
  sci: (c, y) => y(c).sc,
  cul: (c, y) => y(c).cu,
  hap: (c, y) => y(c).hp,
  food: (c, y) => y(c).fd
};

const LAYERS = [ {
  id: "terrain",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => typeName("Terrains", "TerrainType", GameplayMap.getTerrainType(x, y)))
}, {
  id: "biome",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => typeName("Biomes", "BiomeType", GameplayMap.getBiomeType(x, y)))
}, {
  id: "feature",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => typeName("Features", "FeatureType", GameplayMap.getFeatureType(x, y)))
}, {
  id: "nwonder",
  dense: !1,
  static: !0,
  read: sparsePlot((c, i, x, y) => GameplayMap.isNaturalWonder(x, y) ? typeName("Features", "FeatureType", GameplayMap.getFeatureType(x, y)) : null)
}, {
  id: "resource",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => {
    const h = GameplayMap.getResourceType(x, y), res = typeName("Resources", "ResourceType", h);
    if (null != res && !(res in c.resClass)) {
      let cls = null;
      try {
        const r = GameInfo.Resources.lookup(h);
        cls = r ? r.ResourceClassType : null;
      } catch (e) {}
      c.resClass[res] = cls;
    }
    return res;
  })
}, {
  id: "river",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => riverCode(x, y))
}, {
  id: "riverName",
  dense: !1,
  read: function(c, out) {
    for (const g of function(c) {
      if (nameCache.rivers) return nameCache.rivers;
      const isRiver = new Uint8Array(c.n);
      for (let i = 0; i < c.n; i++) null != riverCode(c.xs[i], c.ys[i]) && (isRiver[i] = 1);
      const seen = new Uint8Array(c.n), groups = [];
      for (let s = 0; s < c.n; s++) {
        if (!isRiver[s] || seen[s]) continue;
        const q = [ s ], g = [];
        for (seen[s] = 1; q.length; ) {
          const i = q.pop();
          g.push(i);
          for (const j of hexNeighbours(i, grid.w, grid.h)) isRiver[j] && !seen[j] && (seen[j] = 1, 
          q.push(j));
        }
        groups.push(g);
      }
      return nameCache.rivers = groups;
    }(c)) {
      const byName = new Map;
      for (const i of g) {
        const n = nameOf("river", i, () => compose(GameplayMap.getRiverName(c.xs[i], c.ys[i])));
        n && (byName.has(n) || byName.set(n, []), byName.get(n).push(i));
      }
      for (const [n, ps] of byName) {
        let mx = 0, my = 0;
        for (const i of ps) mx += c.xs[i], my += c.ys[i];
        mx /= ps.length, my /= ps.length;
        let best = ps[0], bd = 1 / 0;
        for (const i of ps) {
          const d = (c.xs[i] - mx) ** 2 + (c.ys[i] - my) ** 2;
          d < bd && (bd = d, best = i);
        }
        out.set(best, n);
      }
    }
  }
}, {
  id: "volcano",
  dense: !1,
  read: function(c, out) {
    for (const i of volcanoPlots(c)) out.set(i, GameplayMap.isVolcanoActive(c.xs[i], c.ys[i]) ? "a" : "d");
  }
}, {
  id: "volcanoName",
  dense: !1,
  read: function(c, out) {
    for (const i of volcanoPlots(c)) {
      const n = nameOf("volcano", i, () => compose(GameplayMap.getVolcanoName(c.xs[i], c.ys[i])));
      n && out.set(i, n);
    }
  }
}, {
  id: "distant",
  dense: !0,
  static: !0,
  read: perPlot((c, i, x, y) => !GameplayMap.isWater(x, y) && c.local.isDistantLands(c.locs[i]) ? 1 : null)
}, {
  id: "owner",
  dense: !0,
  read: perPlot((c, i) => {
    const o = c.owners()[i];
    return o >= 0 ? o : null;
  })
}, {
  id: "ipName",
  dense: !1,
  read: (c, out) => {
    const owners = c.owners(), seen = new Set;
    for (let i = 0; i < c.n; i++) {
      const o = owners[i];
      if (o < 0 || seen.has(o)) continue;
      seen.add(o);
      const p = Players.get(o);
      if (p && p.isIndependent) {
        const nm = compose(GameplayMap.getOwnerName(c.xs[i], c.ys[i]));
        nm && out.set(o, nm);
      }
    }
  }
}, {
  id: "revealed",
  dense: !0,
  read: (c, out) => {
    const rs = GameplayMap.getRevealedStates(c.localPid);
    for (let i = 0; i < c.n && i < rs.length; i++) rs[i] !== RevealedStates.HIDDEN && (out[i] = 1);
  }
}, {
  id: "disaster",
  dense: !1,
  read: sparsePlot((c, i) => {
    const names = c.effects()[i], hit = names ? names.filter(nm => /BURN|FLOOD|SAND/.test(nm)) : [];
    return hit.length ? hit.join("+") : null;
  })
}, {
  id: "rand",
  dense: !1,
  read: (c, out) => {
    for (const [i, t] of frameEvents.map) out.set(i, t);
  }
}, {
  id: "district",
  dense: !1,
  read: sparsePlot((c, i) => {
    const d = c.districts()[i];
    if (!d) return null;
    const uq = d.isUniqueQuarter ? typeName("UniqueQuarters", "UniqueQuarterType", d.uniqueQuarterType) || "?" : null;
    return d.type === DistrictTypes.URBAN ? uq || 1 : d.type === DistrictTypes.CITY_CENTER ? uq : null;
  })
}, {
  id: "wonder",
  dense: !1,
  read: sparsePlot((c, i) => {
    const list = c.constructibles()[i], w = list && list.find(x => "WONDER" === x.info.cls && x.complete);
    return w ? noteIcon(c, w.info.ct) : null;
  })
}, {
  id: "sName",
  dense: !1,
  read: cityField(c => compose(c.name))
}, {
  id: "sArea",
  dense: !1,
  read: function(c, out) {
    const owners = c.owners(), cities = c.cities(), centreOf = new Map, centres = [], cidKey = id => id ? id.owner + "|" + id.id : "";
    for (const {c: city, i: i} of cities) compose(city.name) && (centres.push(i), city.id && centreOf.set(cidKey(city.id), i));
    const guess = mapGuessAreas(grid.w, grid.h, i => owners[i] >= 0 ? owners[i] : null, centres);
    for (let i = 0; i < c.n; i++) {
      if (owners[i] < 0) continue;
      const id = GameplayMap.getOwningCityFromXY(c.xs[i], c.ys[i]);
      let at = id ? centreOf.get(cidKey(id)) : null;
      if (null == at && id) {
        const city = Cities.get(id);
        at = city && city.location ? GameplayMap.getIndexFromLocation(city.location) : null;
      }
      const truth = null == at ? -1 : at;
      truth !== guess[i] && out.set(i, truth);
    }
  }
}, {
  id: "sTown",
  dense: !1,
  read: cityField(c => c.isTown ? 1 : 2)
}, {
  id: "sPop",
  dense: !1,
  read: cityField(c => popBand(c.population))
}, {
  id: "sCap",
  dense: !1,
  read: cityField(c => (c.isCapital ? 1 : 0) | (c.isOriginalCapital ? 2 : 0) || null)
}, {
  id: "sRel",
  dense: !1,
  read: (ctx, out) => cityField(c => c.Religion ? noteIcon(ctx, typeName("Religions", "ReligionType", c.Religion.majorityReligion)) : null)(ctx, out)
}, {
  id: "sHoly",
  dense: !1,
  read: cityField(c => c.Religion && c.Religion.isHolyCity ? 1 : null)
}, {
  id: "sRaze",
  dense: !1,
  read: cityField(c => c.isBeingRazed ? 1 : null)
}, {
  id: AMOUNT_LAYER,
  dense: !1,
  read: function(ctx, out) {
    SETTLEMENT_AMOUNTS.forEach((m, k) => {
      if (m.retired) return;
      const vals = new Map;
      for (const {c: c, i: i} of ctx.cities()) {
        let v = null;
        try {
          v = mapRoundAmount(AMOUNT_READ[m.id](c, ctx.yields));
        } catch (e) {
          v = null;
        }
        null != v && vals.set(i, v);
      }
      for (const [i, v] of mapAmountOrder(vals.keys(), i => vals.get(i)).slice(0, AMOUNT_DEPTH)) out.set(i * AMOUNT_STRIDE + k, v);
    });
  }
} ], failLogged = new Set;

function readFrame(withStatic) {
  const ctx = function() {
    const {n: n, xs: xs, ys: ys, locs: locs} = grid, memo = {}, once = (name, fn) => () => {
      const m = memo[name];
      if (m) {
        if (m.err) throw m.err;
        return m.v;
      }
      try {
        const v = fn();
        return memo[name] = {
          v: v
        }, v;
      } catch (e) {
        throw memo[name] = {
          err: e
        }, e;
      }
    }, ctx = {
      n: n,
      xs: xs,
      ys: ys,
      locs: locs,
      localPid: localPlayerId(),
      resClass: {},
      icons: {}
    };
    ctx.local = Players.get(ctx.localPid);
    const world = "undefined" != typeof PlayerIds && null != PlayerIds.WORLD_PLAYER ? PlayerIds.WORLD_PLAYER : null;
    ctx.owners = once("owners", () => {
      const out = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        const o = GameplayMap.getOwner(xs[i], ys[i]);
        out[i] = null == o || o === world ? -1 : o;
      }
      return out;
    }), ctx.effects = once("effects", () => {
      const out = new Array(n).fill(null);
      for (let i = 0; i < n; i++) {
        const list = MapPlotEffects.getPlotEffects(i);
        if (!list || !list.length) continue;
        const names = [];
        for (const it of list) {
          const nm = typeName("PlotEffects", "PlotEffectType", it && it.effectType);
          nm && names.push(nm);
        }
        names.length && (out[i] = names.sort());
      }
      return out;
    }), ctx.districts = once("districts", () => {
      const out = new Array(n).fill(null);
      for (let i = 0; i < n; i++) out[i] = Districts.getAtLocation(locs[i]) || null;
      return out;
    }), ctx.constructibles = once("constructibles", () => {
      const ds = ctx.districts(), out = new Array(n).fill(null);
      for (let i = 0; i < n; i++) {
        const d = ds[i];
        if (!d || d.type !== DistrictTypes.WONDER) continue;
        const ids = MapConstructibles.getConstructibles(xs[i], ys[i]);
        if (!ids || !ids.length) continue;
        const list = [];
        for (const id of ids) {
          const c = Constructibles.getByComponentID(id), info = c && constructibleInfo(c.type);
          info && list.push({
            info: info,
            complete: !!c.complete
          });
        }
        list.length && (out[i] = list);
      }
      return out;
    });
    const yieldsOf = new Map;
    return ctx.yields = c => {
      let y = yieldsOf.get(c);
      return y || yieldsOf.set(c, y = cityYields(c)), y;
    }, ctx.cities = once("cities", () => {
      const out = [];
      for (const p of Players.getAlive()) {
        const cities = p && p.Cities && p.Cities.getCities() || [];
        for (const c of cities) c && c.location && out.push({
          c: c,
          i: GameplayMap.getIndexFromLocation(c.location)
        });
      }
      return out;
    }), ctx;
  }(), values = {};
  for (const l of LAYERS) {
    if (l.static && !withStatic) continue;
    const out = l.dense ? new Array(ctx.n).fill(null) : new Map;
    try {
      l.read(ctx, out), values[l.id] = out;
    } catch (e) {
      const msg = String(e && e.message || e);
      failLogged.has(l.id + "|" + msg) || (failLogged.add(l.id + "|" + msg), err(`layer ${l.id} read failed: ${msg}`));
    }
  }
  return {
    values: values,
    rc: ctx.resClass,
    ic: ctx.icons
  };
}

let pendingEvents = new Map, frameEvents = {
  key: null,
  map: new Map
};

try {
  engine.on("RandomEventOccurred", function(data) {
    try {
      const loc = data && data.location;
      if (!loc) return;
      const row = GameInfo.RandomEvents.lookup(data.eventType), type = row && row.RandomEventType;
      type && pendingEvents.set(GameplayMap.getIndexFromLocation(loc), type);
    } catch (e) {
      err(`RandomEventOccurred: ${e && e.message}`);
    }
  });
} catch (e) {
  err(`RandomEventOccurred not hooked: ${e && e.message}`);
}

function randAt(mp, fi) {
  const lay = mp.l.rand, out = new Map, cur = lay && mapLogAdvance(mp, mapLogState(), fi).L.rand;
  if (cur) for (const [i, c] of cur) out.set(i, lay.v[c - 1]);
  return out;
}

let seeded = !1;

function keyTurn(k) {
  const at = k.lastIndexOf(":");
  return {
    a: k.slice(0, at),
    t: Number(k.slice(at + 1))
  };
}

function addPending(e) {
  for (const i in e) pendingEvents.has(Number(i)) || pendingEvents.set(Number(i), e[i]);
}

let staticsRead = !1;

const api = {
  captureMap: function(g, key) {
    grid || (grid = function() {
      const w = GameplayMap.getGridWidth(), h = GameplayMap.getGridHeight(), n = w * h, xs = new Int16Array(n), ys = new Int16Array(n), locs = new Array(n);
      for (let i = 0; i < n; i++) {
        const loc = GameplayMap.getLocationFromIndex(i);
        xs[i] = loc.x, ys[i] = loc.y, locs[i] = {
          x: loc.x,
          y: loc.y
        };
      }
      return {
        w: w,
        h: h,
        n: n,
        xs: xs,
        ys: ys,
        locs: locs
      };
    }());
    let mp = mapLogOf(g);
    if (mp && (mp.w !== grid.w || mp.h !== grid.h)) return void err(`map log is ${mp.w}x${mp.h}, the map ${grid.w}x${grid.h}: not recorded`);
    mp || (mp = g.mp = {
      w: grid.w,
      h: grid.h,
      f: [],
      l: {}
    });
    const withStatic = !staticsRead || !mp.l.terrain, seed = seeded ? null : function(g, mp, key) {
      const pe = g.mpe, last = mp.f.length ? mp.f[mp.f.length - 1] : null;
      if (!pe || !pe.e) return null;
      const lt = last && keyTurn(last), kt = keyTurn(key), when = pe.a !== last ? null : key === last ? "next" : lt.a === kt.a && kt.t === lt.t + 1 ? "now" : null;
      return when ? {
        when: when,
        e: pe.e
      } : null;
    }(g, mp, key);
    seeded = !0;
    const last = mp.f.length - 1;
    frameEvents.key !== key && last >= 0 && mp.f[last] === key && (frameEvents = {
      key: key,
      map: randAt(mp, last)
    }), seed && "now" === seed.when && addPending(seed.e), function(key) {
      if (frameEvents.key !== key) frameEvents = {
        key: key,
        map: pendingEvents
      }; else for (const [i, t] of pendingEvents) frameEvents.map.set(i, t);
      pendingEvents = new Map;
    }(key), seed && "next" === seed.when && addPending(seed.e), mapLogPut(mp, key, readFrame(withStatic)), 
    staticsRead = staticsRead || withStatic;
  },
  pendingFor: function(g) {
    if (!seeded) return;
    const mp = g && g.mp;
    if (!(pendingEvents.size && mp && Array.isArray(mp.f) && mp.f.length)) return null;
    const e = {};
    for (const [i, t] of pendingEvents) e[i] = t;
    return {
      a: mp.f[mp.f.length - 1],
      e: e
    };
  }
};

try {
  globalThis.ozqChronicleMap = api;
} catch (e) {}

export { };