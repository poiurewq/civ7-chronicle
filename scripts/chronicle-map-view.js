/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

const {L: T, mapLogOf: mapLogOf, mapLogState: mapLogState, mapLogAdvance: mapLogAdvance, mapGuessAreas: mapGuessAreas, mapAmounts: mapAmounts, mapAmountOrder: mapAmountOrder, sizeBandLabel: sizeBandLabel, forColorblind: forColorblind, makeCanvasKeepAlive: makeCanvasKeepAlive} = globalThis.ozqChronicleCommon;

function el(tag, style, text) {
  const e = document.createElement(tag);
  return style && e.setAttribute("style", style), null != text && (e.textContent = text), 
  e;
}

const BG = "#0D0B08", WATER = {
  TERRAIN_OCEAN: "#1B3550",
  TERRAIN_COAST: "#2C5878"
}, BIOME = {
  BIOME_GRASSLAND: "#5B7A3A",
  BIOME_PLAINS: "#8A8646",
  BIOME_DESERT: "#BFA56A",
  BIOME_TUNDRA: "#8A8D83",
  BIOME_TROPICAL: "#3E7139",
  BIOME_MARINE: "#2C5878"
}, OTHER_OWNER = [ 235, 235, 228 ], NO_RELIGION = [ 128, 124, 116 ], RG_RELIGIONS = [ [ 143, 188, 243 ], [ 168, 241, 211 ], [ 202, 154, 135 ], [ 215, 228, 169 ], [ 237, 138, 165 ], [ 155, 147, 222 ], [ 218, 186, 124 ], [ 247, 205, 249 ], [ 101, 167, 157 ], [ 182, 156, 98 ], [ 156, 197, 195 ], [ 228, 183, 175 ] ], RELIGION_PALETTE = forColorblind([ [ 214, 200, 240 ], [ 150, 220, 210 ], [ 240, 200, 150 ], [ 190, 230, 140 ], [ 240, 170, 190 ], [ 160, 190, 240 ], [ 230, 230, 150 ], [ 200, 160, 230 ], [ 140, 210, 170 ], [ 235, 180, 120 ], [ 180, 180, 210 ], [ 220, 150, 150 ] ], {
  1: RG_RELIGIONS,
  2: RG_RELIGIONS,
  3: [ [ 191, 198, 244 ], [ 130, 180, 186 ], [ 230, 193, 126 ], [ 221, 215, 142 ], [ 255, 174, 211 ], [ 137, 219, 250 ], [ 211, 232, 161 ], [ 208, 183, 235 ], [ 192, 224, 212 ], [ 241, 161, 129 ], [ 158, 183, 184 ], [ 191, 155, 167 ] ]
}), FALLBACK_OWNER = [ "#E8C547", "#5BA3D9", "#D96B6B", "#6BCB77", "#C77DFF", "#FF9F43", "#2ED9A8", "#F368E0", "#B0B0B0" ], RES_CLASS = {
  RESOURCECLASS_BONUS: "rgba(120,120,110,0.85)",
  RESOURCECLASS_CITY: "rgba(70,120,190,0.85)",
  RESOURCECLASS_EMPIRE: "rgba(190,150,50,0.85)",
  RESOURCECLASS_TREASURE: "rgba(170,90,190,0.85)",
  RESOURCECLASS_FACTORY: "rgba(190,80,60,0.85)"
}, DISASTER = [ [ /FLOOD/, "rgba(80,170,255,0.5)", "blp:ntf_river_floods_0" ], [ /BURN/, "rgba(255,110,30,0.5)", "blp:ntf_volcano_erupts_0" ], [ /SAND/, "rgba(230,200,120,0.55)", "blp:ntf_storm_arrived" ] ], CAPITAL_BADGE = {
  1: "blp:fi_city_capital_icon_curr_64",
  2: "blp:fi_city_capital_icon_og_64",
  3: "blp:fi_city_capital_icon_og_curr_64"
}, NAME_OUTLINE = "text-shadow:1px 1px 0px #000000, -1px -1px 0px #000000, 1px -1px 0px #000000, -1px 1px 0px #000000, 0px 0px 3px #000000";

function parseRgb(c) {
  if ("string" != typeof c) return null;
  let m = /^#([0-9a-f]{6})/i.exec(c.trim());
  if (m) {
    const n = parseInt(m[1], 16);
    return [ n >> 16, n >> 8 & 255, 255 & n ];
  }
  return m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(c), m ? [ Number(m[1]), Number(m[2]), Number(m[3]) ] : null;
}

const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

function shade(c, k) {
  const rgb = parseRgb(c);
  if (!rgb) return c;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(rgb[0])},${f(rgb[1])},${f(rgb[2])})`;
}

function toHsl([r, g, b]) {
  r /= 255, g /= 255, b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [ 0, 0, l ];
  const d = max - min;
  return [ 60 * (max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4), l > .5 ? d / (2 - max - min) : d / (max + min), l ];
}

function fromHsl([h, s, l]) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return [ f(0), f(8), f(4) ];
}

function plotColour(terrain, biome, feature) {
  if ("FEATURE_ICE" === feature) return "#DCE4E8";
  if (WATER[terrain]) return WATER[terrain];
  if ("TERRAIN_MOUNTAIN" === terrain) return "#6A5F56";
  let c = BIOME[biome] || "#6B6650";
  return "TERRAIN_HILL" === terrain && (c = shade(c, -.14)), feature && /FOREST|RAINFOREST|TAIGA|WOODLAND|MANGROVE/.test(feature) ? c = shade(c, -.22) : feature && /FLOODPLAIN/.test(feature) ? c = function(c) {
    const rgb = parseRgb(c);
    return rgb ? `rgb(${Math.round(.9 * rgb[0])},${Math.round(.97 * rgb[1] + 6)},${Math.round(.95 * rgb[2] + 14)})` : c;
  }(c) : feature && /MARSH|BOG/.test(feature) && (c = shade(c, .12)), c;
}

const icons = new Map;

let iconHost = null;

const iconWaiters = new Set;

function iconUrl(type) {
  if (!type) return null;
  try {
    return UI.getIconURL(type) || null;
  } catch (e) {
    return null;
  }
}

const TOGGLES = [ {
  id: "names",
  loc: "LOC_CHRONICLE_MAP_NAMES",
  on: !0
}, {
  id: "events",
  loc: "LOC_CHRONICLE_MAP_EVENTS",
  on: !0
}, {
  id: "geography",
  loc: "LOC_CHRONICLE_MAP_GEOGRAPHY",
  on: !1
} ], COLOURINGS = [ {
  id: "owners",
  loc: "LOC_CHRONICLE_MAP_OWNERS"
}, {
  id: "religion",
  loc: "LOC_CHRONICLE_MAP_RELIGION"
}, {
  id: "top",
  loc: "LOC_CHRONICLE_MAP_TOP"
}, {
  id: "relations",
  loc: "LOC_CHRONICLE_MAP_RELATIONS"
} ], REVEAL = {
  id: "reveal",
  loc: "LOC_CHRONICLE_MAP_REVEAL",
  on: !1
}, RANKS = [ {
  id: "pop",
  loc: "LOC_CHRONICLE_MAP_RANK_POP"
}, {
  id: "sci",
  loc: "LOC_CHRONICLE_MAP_RANK_SCI"
}, {
  id: "cul",
  loc: "LOC_CHRONICLE_MAP_RANK_CUL"
}, {
  id: "gold",
  loc: "LOC_CHRONICLE_MAP_RANK_GOLD"
}, {
  id: "food",
  loc: "LOC_CHRONICLE_MAP_RANK_FOOD"
}, {
  id: "prod",
  loc: "LOC_CHRONICLE_MAP_RANK_PROD"
}, {
  id: "hap",
  loc: "LOC_CHRONICLE_MAP_RANK_HAP"
}, {
  id: "urb",
  loc: "LOC_CHRONICLE_MAP_RANK_URB"
} ], RANK_COLOUR = k => k <= 3 ? "#FFD24A" : "#9FD3FF", WORLD_PLAYER = "undefined" != typeof PlayerIds && null != PlayerIds.WORLD_PLAYER ? PlayerIds.WORLD_PLAYER : 63, DISASTER_KINDS = [ [ /FLOOD/, "LOC_CHRONICLE_MAP_EV_FLOOD", "#8CC8FF" ], [ /VOLCANO/, "LOC_CHRONICLE_MAP_EV_ERUPTION", "#FF9A5A" ], [ /DUST_STORM/, "LOC_CHRONICLE_MAP_EV_DUST", "#E6CC8A" ], [ /BLIZZARD/, "LOC_CHRONICLE_MAP_EV_BLIZZARD", "#E4F0FF" ], [ /PLAGUE/, "LOC_CHRONICLE_MAP_EV_PLAGUE", "#C8E07A" ], [ /THUNDERSTORM/, "LOC_CHRONICLE_MAP_EV_THUNDERSTORM", "#B8C4FF" ], [ /TORNADO/, "LOC_CHRONICLE_MAP_EV_TORNADO", "#D0D0D0" ], [ /HURRICANE/, "LOC_CHRONICLE_MAP_EV_HURRICANE", "#9EE0E0" ] ], disasterKind = type => type && DISASTER_KINDS.find(([re]) => re.test(String(type))) || null;

try {
  globalThis.ozqChronicleMapView = {
    makeMapView: function(opts) {
      const store = opts.store, mp = mapLogOf(store), memory = opts.memory || {};
      memory.layers || (memory.layers = {});
      const keyed = TOGGLES.concat(COLOURINGS, !1 === opts.canReveal ? [] : [ REVEAL ]), colouring = () => COLOURINGS.some(c => c.id === memory.colour) ? memory.colour : "owners", on = id => {
        if ("religion" === id) return "religion" === colouring();
        const t = keyed.find(x => x.id === id);
        return !!t && (id in memory.layers ? !!memory.layers[id] : t.on);
      }, typeName = (table, type) => null == type ? "" : opts.typeName ? opts.typeName(table, type) : String(type), typeIcon = type => type && mp && mp.ic && mp.ic[type] || iconUrl(type), root = el("div", "display:none;flex-direction:column;flex:1 1 auto;width:100%;min-height:0;overflow:hidden"), bar = el("div", "display:flex;flex-direction:row;align-items:center;flex-shrink:0;margin-bottom:8px"), stage = el("div", "position:relative;flex:1 1 auto;min-height:0;width:100%;overflow:hidden;background:" + BG);
      root.appendChild(bar), root.appendChild(stage);
      const note = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;display:none;align-items:center;justify-content:center;text-align:center;font-size:1rem;color:#B7A987;pointer-events:none");
      stage.appendChild(note);
      const showNote = text => {
        note.textContent = text || "", note.style.display = text ? "flex" : "none";
      }, api = {
        el: root,
        hasMap: !!mp,
        layerKeys: `1–${keyed.length}`,
        setIndex() {},
        toggleLayer: () => !1,
        render() {},
        show() {
          root.style.display = "flex";
        },
        destroy() {}
      };
      if (!mp) return showNote(T("LOC_CHRONICLE_MAP_NONE")), api;
      const W = mp.w, H = mp.h, N = W * H, baseCanvas = el("canvas", "position:absolute;left:0px;top:0px");
      stage.insertBefore(baseCanvas, note);
      const tintCanvas = el("canvas", "position:absolute;left:0px;top:0px;opacity:0.3");
      stage.insertBefore(tintCanvas, note);
      const terrainDim = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;display:none;pointer-events:none;background:rgba(8,7,5,0.55)");
      stage.insertBefore(terrainDim, tintCanvas);
      const canvas = el("canvas", "position:absolute;left:0px;top:0px");
      stage.insertBefore(canvas, note);
      const dim = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;display:none;pointer-events:none;background:rgba(8,7,5,0.55)");
      stage.insertBefore(dim, note);
      const labels = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;pointer-events:none");
      stage.insertBefore(labels, note);
      const tip = el("div", "position:absolute;display:none;padding:6px 10px;background:rgba(17,15,11,0.94);border:1px solid #6B5842;font-size:0.85rem;color:#E5DCC3;pointer-events:none;white-space:nowrap");
      stage.appendChild(tip);
      const buttons = {}, rankNow = () => "top" === colouring() ? RANKS.find(m => m.id === memory.rank) || RANKS[0] : null, paint = (b, lit) => {
        b.style.background = lit ? "#4A3B26" : "transparent", b.style.color = lit ? "#FFD98A" : "#8A7F63";
      }, paintBar = () => {
        for (const t of keyed) paint(buttons[t.id], COLOURINGS.indexOf(t) >= 0 ? colouring() === t.id : on(t.id));
        const m = rankNow();
        for (const r of RANKS) {
          const b = rankChips[r.id];
          b.style.display = m ? "flex" : "none", paint(b, !!m && m.id === r.id);
        }
        dim.style.display = m ? "block" : "none", terrainDim.style.display = "religion" === colouring() || "relations" === colouring() ? "block" : "none", 
        relLabel.style.display = "relations" === colouring() ? "flex" : "none";
      }, relLabel = el("div", "display:none;flex-direction:row;align-items:center;flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap;font-size:0.8rem;margin-left:4px"), relName = el("div", "flex-shrink:0;margin-right:10px;font-weight:bold;" + NAME_OUTLINE), relHint = el("div", "flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#8A7F63");
      relLabel.appendChild(relName), relLabel.appendChild(relHint);
      const spacer = el("div", "flex:1 1 auto"), rankChips = {};
      keyed.forEach((t, k) => {
        const b = el("div", (t === COLOURINGS[0] || t === REVEAL ? "margin-left:12px;" : "") + "padding:5px 12px;margin-right:6px;font-size:0.8rem;cursor:pointer;border:1px solid #6B5842", `${k + 1} ${T(t.loc)}`);
        if (b.className = "font-title uppercase tracking-150", b.addEventListener("click", () => {
          api.toggleLayer(k);
        }), buttons[t.id] = b, t === REVEAL && bar.appendChild(spacer), bar.appendChild(b), 
        "top" === t.id) for (const r of RANKS) {
          const c = el("div", "padding:5px 10px;margin-right:4px;font-size:0.8rem;cursor:pointer;border:1px solid #6B5842", T(r.loc));
          c.className = "font-title uppercase tracking-150", c.addEventListener("click", () => {
            memory.colour = "top", memory.rank = r.id, paintBar(), queueDraw();
          }), rankChips[r.id] = c, bar.appendChild(c);
        }
        "relations" === t.id && bar.appendChild(relLabel);
      }), spacer.parentNode || bar.appendChild(spacer), paintBar();
      const ageOf = k => k.slice(0, k.lastIndexOf(":")), turnOf = k => Number(k.slice(k.lastIndexOf(":") + 1)), ciOf = ak => {
        const a = store.ages && store.ages[ak];
        return a && null != a.ci ? a.ci : null;
      }, framePos = mp.f.map(k => ({
        ci: ciOf(ageOf(k)),
        t: turnOf(k)
      })), positions = opts.timeline && opts.timeline.positions || [], frameAt = positions.map(p => {
        let best = -1;
        return framePos.forEach((fp, fi) => {
          null != fp.ci && (fp.ci < p.ci || fp.ci === p.ci && fp.t <= p.t) && (best = fi);
        }), best;
      }), label = fi => opts.turnLabel ? opts.turnLabel(ageOf(mp.f[fi]), turnOf(mp.f[fi])) : mp.f[fi], firstMapped = frameAt.findIndex(fi => fi >= 0);
      api.firstIndex = firstMapped < 0 ? positions.length : firstMapped;
      let geo = null;
      const cx = i => {
        const x = i % W, y = (i - x) / W;
        return geo.ox + geo.hw * (x + .5 + (1 & y ? .5 : 0));
      }, cy = i => {
        const y = Math.floor(i / W);
        return geo.oy + geo.r + 1.5 * geo.r * (H - 1 - y);
      }, CORNER = [ -30, 30, 90, 150, 210, 270 ].map(a => [ Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180) ]);
      function neighbour(i, e) {
        const x = i % W, y = (i - x) / W, odd = 1 & y;
        let nx = x, ny = y;
        return 0 === e ? nx = x + 1 : 3 === e ? nx = x - 1 : (ny = 1 === e || 2 === e ? y - 1 : y + 1, 
        nx = 1 === e || 5 === e ? odd ? x + 1 : x : odd ? x : x - 1), ny < 0 || ny >= H ? -1 : ny * W + (nx % W + W) % W;
      }
      function layout() {
        let rect = null;
        try {
          rect = stage.getBoundingClientRect();
        } catch (e) {}
        const cw = rect ? Math.floor(rect.width) : 0, ch = rect ? Math.floor(rect.height) : 0;
        if (!cw || !ch) return !1;
        const r = Math.min(cw / (Math.sqrt(3) * (W + .5)), ch / (1.5 * H + .5)), hw = Math.sqrt(3) * r;
        geo = {
          r: r,
          hw: hw,
          cw: cw,
          ch: ch,
          ox: (cw - hw * (W + .5)) / 2,
          oy: (ch - r * (1.5 * H + .5)) / 2
        };
        for (const c of [ baseCanvas, tintCanvas, canvas ]) c.width = cw, c.height = ch, 
        c.style.width = cw + "px", c.style.height = ch + "px";
        return baseKey = null, !0;
      }
      function hexPath(ctx, i, inset) {
        const x0 = cx(i), y0 = cy(i), r = geo.r - (inset || 0);
        ctx.moveTo(x0 + r * CORNER[0][0], y0 + r * CORNER[0][1]);
        for (let k = 1; k < 6; k++) ctx.lineTo(x0 + r * CORNER[k][0], y0 + r * CORNER[k][1]);
        ctx.closePath();
      }
      const hexClass = i => {
        const x = i % W, y = (i - x) / W;
        return ((x - (y - (1 & y) >> 1) - y) % 3 + 3) % 3;
      };
      function fillGroups(ctx, groups) {
        const ordered = [ ...groups ].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
        for (const [colour, list] of ordered) {
          ctx.fillStyle = colour;
          const parts = [ [], [], [] ];
          for (const i of list) parts[hexClass(i)].push(i);
          for (const part of parts) for (let a = 0; a < part.length; a += 64) {
            ctx.beginPath();
            for (let k = a, e = Math.min(part.length, a + 64); k < e; k++) hexPath(ctx, part[k], -.75);
            ctx.fill();
          }
        }
      }
      const pushTo = (groups, key, i) => {
        let a = groups.get(key);
        a || groups.set(key, a = []), a.push(i);
      }, cursor = mapLogState();
      let curFi = -1;
      const valIn = (st, id, i) => {
        const cur = st.L[id];
        if (!cur) return null;
        const c = cur instanceof Map ? cur.get(i) : cur[i], v = c ? mp.l[id].v[c - 1] : null;
        return "owner" === id && v === WORLD_PLAYER ? null : v;
      }, at = (id, i) => valIn(cursor, id, i);
      let areaArr = null, areaFi = -1;
      function settlementAreas() {
        if (areaArr && areaFi === curFi) return areaArr;
        areaArr = mapGuessAreas(W, H, i => at("owner", i), [ ...(cursor.L.sName || new Map).keys() ]);
        for (const [i] of cursor.L.sArea || []) areaArr[i] = at("sArea", i);
        return areaFi = curFi, areaArr;
      }
      let ipArr = null, ipFi = -1, ipGeo = null;
      function ipCentres() {
        if (ipArr && ipFi === curFi && ipGeo === geo) return ipArr;
        const plots = new Map;
        for (let i = 0; i < N; i++) {
          const o = at("owner", i);
          null != o && at("ipName", o) && (plots.get(o) || (plots.set(o, []), plots.get(o))).push(i);
        }
        const span = W * geo.hw;
        ipArr = new Map;
        for (const [o, list] of plots) {
          const x0 = cx(list[0]), ux = i => {
            const d = cx(i) - x0;
            return d - span * Math.round(d / span);
          };
          let sx = 0, sy = 0;
          for (const i of list) sx += ux(i), sy += cy(i);
          const mx = sx / list.length, my = sy / list.length;
          let c = list[0], best = 1 / 0;
          for (const i of list) {
            const d = (ux(i) - mx) ** 2 + (cy(i) - my) ** 2;
            d < best && (best = d, c = i);
          }
          ipArr.set(o, c);
        }
        return ipFi = curFi, ipGeo = geo, ipArr;
      }
      const ownerCache = new Map, vassalCache = new Map;
      let suzNow = null;
      function ownerStyle(pid) {
        const suz = suzNow ? suzNow[pid] : null;
        if (null != suz && suz !== pid && !suzNow[suz]) return function(suz) {
          let st = vassalCache.get(suz);
          if (st) return st;
          const sst = ownerStyle(suz), fill = sst.fill.map((v, n) => Math.round(v + .5 * (OTHER_OWNER[n] - v))), [h, s, l] = toHsl(fill);
          return st = {
            fill: fill,
            border: sst.border,
            split: [ rgba(sst.fill, 1), sst.border ],
            text: rgba(fromHsl([ h, s, Math.max(l, .8) ]), 1)
          }, vassalCache.set(suz, st), st;
        }(suz);
        let st = ownerCache.get(pid);
        if (st) return st;
        const pair = opts.coloursOf ? opts.coloursOf(pid) : null, fill = pair ? function(pri, sec) {
          const c = parseRgb(pri) || parseRgb(sec);
          if (!c) return null;
          const [h, s, l] = toHsl(c);
          return fromHsl([ h, s, Math.min(.8, Math.max(.35, l)) ]);
        }(pair[0], pair[1]) || parseRgb(FALLBACK_OWNER[(pid % FALLBACK_OWNER.length + FALLBACK_OWNER.length) % FALLBACK_OWNER.length]) : OTHER_OWNER, [h, s, l] = toHsl(fill);
        return st = {
          fill: fill,
          border: rgba(pair ? fromHsl([ h, s, .55 * l ]) : fill, 1),
          text: rgba(fromHsl([ h, s, Math.max(l, .74) ]), 1)
        }, ownerCache.set(pid, st), st;
      }
      const relCache = new Map;
      function relStyle(type) {
        let st = relCache.get(type);
        if (st) return st;
        const pid = type && opts.religionFounder ? opts.religionFounder(type) : null;
        if (null != pid) st = ownerStyle(pid); else {
          const order = Object.keys(mp.ic || {}).filter(t => 0 === t.indexOf("RELIGION_")), fill = type ? ((type, order) => RELIGION_PALETTE[Math.max(0, order.indexOf(type)) % RELIGION_PALETTE.length])(type, order) : NO_RELIGION, [h, s, l] = toHsl(fill);
          st = {
            fill: fill,
            border: rgba(fromHsl([ h, s, .55 * l ]), 1),
            text: rgba(fill, 1)
          };
        }
        return relCache.set(type, st), st;
      }
      const ownerNameIn = (st, pid) => {
        if (null == pid) return "";
        const n = opts.nameOf ? opts.nameOf(pid) : null;
        if (n) return n;
        const ip = valIn(st, "ipName", pid);
        if (ip) return ip;
        for (const [i] of st.L.sCap || []) if (valIn(st, "owner", i) === pid && 1 & valIn(st, "sCap", i)) return valIn(st, "sName", i);
        return "";
      }, ownerName = pid => ownerNameIn(cursor, pid), rel = opts.relations || null, relPids = rel && rel.pids || [], relChosen = () => {
        const m = rel && rel.memory ? rel.memory.pid : null;
        return null != m && relPids.indexOf(m) >= 0 ? m : rel && relPids.indexOf(rel.viewer) >= 0 ? rel.viewer : relPids.length ? relPids[0] : null;
      };
      let relSnap = null, relSnapFi = -2;
      function relSnapNow() {
        return relSnapFi !== curFi && (relSnapFi = curFi, relSnap = rel && curFi >= 0 ? rel.stateAt(ageOf(mp.f[curFi]), turnOf(mp.f[curFi])) : null), 
        relSnap;
      }
      function relStateOf(pid) {
        const me = relChosen(), snap = relSnapNow();
        if (null == pid || null == me || pid === me || !snap || relPids.indexOf(pid) < 0) return null;
        const p = positions[lastPi];
        return p && p.living && p.living.has(pid) && p.living.has(me) ? rel.pairShown && !rel.pairShown(me, pid) ? null : snap[rel.pairKey(me, pid)] || "n" : null;
      }
      const relCacheS = new Map;
      let relFirstFi = null;
      function paintRelLabel() {
        if ("relations" !== colouring()) return;
        const me = relChosen();
        relName.textContent = null != me ? ownerName(me) || "?" : "", relName.style.color = null != me ? ownerStyle(me).text : "#E5DCC3";
        let hint = T("LOC_CHRONICLE_MAP_REL_HINT");
        if (!relSnapNow()) {
          const f = function() {
            if (null == relFirstFi) {
              relFirstFi = -1;
              for (let fi = 0; rel && fi < mp.f.length; fi++) if (rel.stateAt(ageOf(mp.f[fi]), turnOf(mp.f[fi]))) {
                relFirstFi = fi;
                break;
              }
            }
            return relFirstFi;
          }();
          hint = f < 0 ? T("LOC_CHRONICLE_REL_NONE") : T("LOC_CHRONICLE_REL_FROM", label(f));
        }
        relHint.textContent = hint;
      }
      const isOpenWater = i => {
        const t = at("terrain", i);
        return "TERRAIN_COAST" === t || "TERRAIN_OCEAN" === t;
      };
      let rivers = null, riversKey = null;
      function riverShape() {
        const key = layerVersion("river") + "|" + layerVersion("terrain") + "|" + (geo ? geo.hw : 0);
        if (rivers && riversKey === key) return rivers;
        riversKey = key;
        const isRiver = new Uint8Array(N);
        for (let i = 0; i < N; i++) at("river", i) && (isRiver[i] = 1);
        const nb = i => {
          const out = [];
          for (let e = 0; e < 6; e++) {
            const j = neighbour(i, e);
            j >= 0 && isRiver[j] && out.push(j);
          }
          return out;
        }, waterNb = i => {
          const out = [];
          for (let e = 0; e < 6; e++) {
            const j = neighbour(i, e);
            j >= 0 && isOpenWater(j) && out.push(j);
          }
          return out;
        }, body = new Int32Array(N).fill(-1);
        for (let s = 0, n = 0; s < N; s++) {
          if (body[s] >= 0 || !isOpenWater(s)) continue;
          const q = [ s ];
          for (body[s] = n; q.length; ) {
            const i = q.pop();
            for (let e = 0; e < 6; e++) {
              const j = neighbour(i, e);
              j >= 0 && body[j] < 0 && isOpenWater(j) && (body[j] = n, q.push(j));
            }
          }
          n++;
        }
        const seen = new Uint8Array(N), groups = [];
        for (let s = 0; s < N; s++) {
          if (!isRiver[s] || seen[s]) continue;
          const members = [], q = [ s ];
          for (seen[s] = 1; q.length; ) {
            const i = q.pop();
            members.push(i);
            for (const j of nb(i)) seen[j] || (seen[j] = 1, q.push(j));
          }
          const mouths = members.filter(i => waterNb(i).length);
          groups.push(mouths.length ? riverTree(members, mouths, nb, waterNb, body) : riverChains(members, nb));
        }
        return rivers = groups, rivers;
      }
      function pickWater(m, cands, dx, dy) {
        let best = -1, bd = -1 / 0;
        for (const j of cands) {
          const d = (cx(j) - cx(m)) * dx + (cy(j) - cy(m)) * dy;
          (!geo || Math.abs(cx(j) - cx(m)) <= 2 * geo.hw) && d > bd && (bd = d, best = j);
        }
        return best;
      }
      function riverTree(members, mouths, nb, waterNb, body) {
        const parent = new Map, dist = new Map, children = new Map, root = new Map, q = mouths.slice();
        for (const m of mouths) dist.set(m, 0), parent.set(m, -1), root.set(m, m);
        for (let h = 0; h < q.length; h++) {
          const i = q[h];
          for (const j of nb(i)) dist.has(j) || (dist.set(j, dist.get(i) + 1), parent.set(j, i), 
          root.set(j, root.get(i)), q.push(j));
        }
        for (const i of members) children.set(i, []);
        for (const i of members) {
          const p = parent.get(i);
          p >= 0 && children.get(p).push(i);
        }
        const up = new Map;
        for (let h = q.length - 1; h >= 0; h--) {
          const i = q[h];
          let n = 1;
          for (const c of children.get(i)) n += up.get(c);
          up.set(i, n);
        }
        const paths = [], todo = mouths.map(m => [ m, -1 ]);
        for (;todo.length; ) {
          const [top, junction] = todo.pop(), down = [ top ];
          let cur = top;
          for (;;) {
            const cs = children.get(cur).slice().sort((a, b) => up.get(b) - up.get(a));
            if (!cs.length) break;
            for (let k = 1; k < cs.length; k++) todo.push([ cs[k], cur ]);
            cur = cs[0], down.push(cur);
          }
          const plots = down.reverse();
          let water = -1, waterA = -1;
          if (junction < 0) {
            const from = plots.length > 1 ? plots[plots.length - 2] : null, m = top, ws = waterNb(m);
            water = null == from ? pickWater(m, ws, 0, 0) : pickWater(m, ws, cx(m) - cx(from), cy(m) - cy(from));
            const bodies = new Set(water >= 0 ? [ body[water] ] : []);
            for (const j of ws) {
              if (bodies.has(body[j])) continue;
              bodies.add(body[j]);
              const other = pickWater(m, ws.filter(k => body[k] === body[j]), water >= 0 ? cx(m) - cx(water) : 0, water >= 0 ? cy(m) - cy(water) : 0);
              other < 0 || (1 === plots.length && waterA < 0 ? waterA = other : paths.push({
                plots: [ m ],
                water: other,
                waterA: -1,
                join: !1,
                joinedStart: !0
              }));
            }
          } else plots.push(junction);
          paths.push({
            plots: plots,
            water: water,
            waterA: waterA,
            join: junction >= 0,
            joinedStart: waterA >= 0
          });
        }
        const linked = new Set;
        for (const path of paths) {
          const s = path.plots[0];
          if (path.waterA >= 0 || path.joinedStart) continue;
          const j = nb(s).find(k => root.get(k) !== root.get(s) && !linked.has(Math.min(s, k) + "|" + Math.max(s, k)));
          if (null != j && (linked.add(Math.min(s, j) + "|" + Math.max(s, j)), path.plots.unshift(j), 
          path.joinedStart = !0, path.water >= 0 && 2 === path.plots.length)) {
            const m = path.plots[1];
            path.water = pickWater(m, waterNb(m).filter(k => body[k] === body[path.water]), cx(m) - cx(j), cy(m) - cy(j));
          }
        }
        return {
          members: members,
          paths: paths,
          up: up
        };
      }
      function riverChains(members, nb) {
        let start = members[0], deg = 7;
        for (const i of members) {
          const d = nb(i).length;
          d < deg && (deg = d, start = i);
        }
        const visited = new Set([ start ]), paths = [], stack = [ [ start ] ];
        let first = !0;
        for (;stack.length; ) {
          const chain = stack.pop();
          let cur = chain[chain.length - 1];
          for (;;) {
            const next = nb(cur).filter(j => !visited.has(j));
            if (!next.length) break;
            next.sort((a, b) => nb(a).filter(j => !visited.has(j)).length - nb(b).filter(j => !visited.has(j)).length), 
            visited.add(next[0]), chain.push(next[0]);
            for (let k = 1; k < next.length; k++) stack.push([ cur ]);
            cur = next[0];
          }
          (chain.length > 1 || first) && paths.push({
            plots: chain,
            water: -1,
            join: !1,
            joinedStart: !first
          }), first = !1;
        }
        return {
          members: members,
          paths: paths,
          up: null
        };
      }
      function layerVersion(id) {
        const lay = mp.l[id];
        if (!lay || curFi < (lay.s || 0)) return "-";
        let v = lay.s || 0;
        for (const k in lay.d) {
          const n = Number(k);
          n <= curFi && n > v && (v = n);
        }
        return String(v);
      }
      const hash01 = n => (2654435761 * n >>> 0) % 10007 / 10007, riverWidth = (i, up) => {
        const base = up ? Math.min(.36, .15 + .045 * Math.log2(up)) : .24;
        return 2 === at("river", i) ? Math.max(.52, base) : base;
      };
      let ribbons = null, ribbonsKey = null;
      function drawRibbon(ctx, rb) {
        const P = rb.pts, S = [];
        for (let k = 0; k < P.length - 1; k++) {
          const p0 = P[k - 1] || P[k], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2] || P[k + 1], c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6, c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
          for (let j = 0; j < 8; j++) {
            const t = j / 8, u = 1 - t, e = t * t * (3 - 2 * t);
            S.push({
              x: u * u * u * p1.x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * p2.x,
              y: u * u * u * p1.y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p2.y,
              w: p1.w + (p2.w - p1.w) * e
            });
          }
        }
        S.push({
          x: P[P.length - 1].x,
          y: P[P.length - 1].y,
          w: P[P.length - 1].w
        });
        const n = S.length, L = [], R = [];
        for (let k = 0; k < n; k++) {
          const a = S[Math.max(0, k - 1)], b = S[Math.min(n - 1, k + 1)], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          let w = S[k].w * (.86 + .28 * (.5 + .5 * Math.sin(.37 * k + rb.seed)));
          rb.taperA && k < 8 && (w *= k / 8), rb.taperB && k > n - 1 - 8 && (w *= (n - 1 - k) / 8);
          const hw = Math.max(.4, w / 2);
          L.push([ S[k].x - dy / len * hw, S[k].y + dx / len * hw ]), R.push([ S[k].x + dy / len * hw, S[k].y - dx / len * hw ]);
        }
        ctx.beginPath(), ctx.moveTo(L[0][0], L[0][1]);
        for (let k = 1; k < n; k++) ctx.lineTo(L[k][0], L[k][1]);
        for (let k = n - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]);
        ctx.closePath(), ctx.fill();
        for (const [k, tap] of [ [ 0, rb.taperA ], [ n - 1, rb.taperB ] ]) tap || (ctx.beginPath(), 
        ctx.arc(S[k].x, S[k].y, .45 * S[k].w, 0, 2 * Math.PI), ctx.fill());
      }
      function drawRivers(ctx) {
        ctx.fillStyle = WATER.TERRAIN_COAST;
        for (const rb of function() {
          const shape = riverShape(), key = riversKey + "|" + geo.r + "|" + geo.ox + "|" + geo.oy;
          if (ribbons && ribbonsKey === key) return ribbons;
          ribbonsKey = key, ribbons = [];
          const r = geo.r, node = (i, w) => ({
            x: cx(i) + .34 * (hash01(i) - .5) * r,
            y: cy(i) + .34 * (hash01(i + 7919) - .5) * r,
            w: w
          });
          for (const g of shape) {
            const wOf = i => riverWidth(i, g.up ? g.up.get(i) : 0) * r;
            for (const path of g.paths) {
              const plots = path.plots, runs = [ [ plots[0] ] ];
              for (let k = 1; k < plots.length; k++) Math.abs(cx(plots[k]) - cx(plots[k - 1])) > 2 * geo.hw && runs.push([]), 
              runs[runs.length - 1].push(plots[k]);
              runs.forEach((run, ri) => {
                const first = 0 === ri, last = ri === runs.length - 1, pts = run.map(i => node(i, wOf(i)));
                last && path.join && pts.length > 1 && (pts[pts.length - 1].w = pts[pts.length - 2].w);
                let taperB = !1;
                const into = (m, j, w) => ({
                  x: cx(m) + .75 * (cx(j) - cx(m)),
                  y: cy(m) + .75 * (cy(j) - cy(m)),
                  w: w
                });
                if (first && path.waterA >= 0 && pts.unshift(into(run[0], path.waterA, pts[0].w)), 
                last && path.water >= 0) pts.push(into(run[run.length - 1], path.water, pts[pts.length - 1].w)); else if (last && null === g.up) {
                  const e = run[run.length - 1];
                  let d = 0;
                  for (let k = 0; k < 6; k++) {
                    const j = neighbour(e, k);
                    j >= 0 && at("river", j) && d++;
                  }
                  taperB = d <= 1;
                }
                const taperA = first && !path.joinedStart;
                if (1 === pts.length) {
                  const p = pts[0];
                  pts.splice(0, 1, {
                    x: p.x - .45 * r,
                    y: p.y,
                    w: p.w
                  }, p, {
                    x: p.x + .45 * r,
                    y: p.y,
                    w: p.w
                  }), taperB = !0;
                }
                ribbons.push({
                  pts: pts,
                  taperA: taperA,
                  taperB: taperB,
                  seed: 6.28 * hash01(run[0])
                });
              });
            }
          }
          return ribbons;
        }()) drawRibbon(ctx, rb);
      }
      let history = null, events = null;
      function eventsNow(seen) {
        return events || function() {
          events = new Map;
          const st = mapLogState(), val = (id, i) => valIn(st, id, i), found = new Set;
          let prev = null;
          for (let fi = 0; fi < mp.f.length; fi++) {
            mapLogAdvance(mp, st, fi);
            const ak = ageOf(mp.f[fi]), cur = {
              ak: ak,
              s: new Map,
              cap: new Map,
              wonders: new Set,
              holy: new Set
            };
            for (const [i] of st.L.sName || []) {
              const rec = {
                name: val("sName", i),
                owner: val("owner", i),
                town: val("sTown", i),
                cap: val("sCap", i) || 0
              };
              cur.s.set(i, rec), 1 & rec.cap && cur.cap.set(rec.owner, i);
            }
            for (const [i] of st.L.wonder || []) cur.wonders.add(i);
            for (const [i] of st.L.sHoly || []) cur.holy.add(i);
            const list = [], add = (i, text, colour, age) => {
              text && list.push({
                i: i,
                text: text,
                colour: colour,
                age: !!age
              });
            }, civColour = o => null != o ? ownerStyle(o).text : "#E5DCC3", nwNew = new Map;
            for (const [i] of st.L.nwonder || []) {
              const t = val("nwonder", i);
              found.has(t) || 1 !== val("revealed", i) || nwNew.has(t) || nwNew.set(t, i);
            }
            for (const [t, i] of nwNew) found.add(t), prev && add(i, T("LOC_CHRONICLE_MAP_EV_NWONDER", typeName("Features", t)), "#FFE7A8");
            if (prev && prev.ak !== ak) {
              const civs = store.ages && store.ages[ak] && store.ages[ak].civ || {};
              for (const pid in civs) {
                const i = cur.cap.get(Number(pid)), civ = opts.civOf ? opts.civOf(Number(pid), ak) : "";
                null != i && civ && add(i, T("LOC_CHRONICLE_MAP_EV_AGE", ownerNameIn(st, Number(pid)), civ), civColour(Number(pid)), !0);
              }
            } else if (prev) {
              for (const [i, rec] of cur.s) {
                const was = prev.s.get(i);
                if (!was) {
                  add(i, T("LOC_CHRONICLE_MAP_EV_FOUNDED", rec.name), civColour(rec.owner));
                  continue;
                }
                if (was.owner !== rec.owner) {
                  add(i, T("LOC_CHRONICLE_MAP_EV_TAKEN", rec.name, ownerNameIn(st, rec.owner) || "?"), civColour(rec.owner));
                  continue;
                }
                1 === was.town && 2 === rec.town && add(i, T("LOC_CHRONICLE_MAP_EV_CITY", rec.name), civColour(rec.owner));
                const from = prev.cap.get(rec.owner);
                1 & rec.cap && !(1 & was.cap) && null != from && from !== i && add(i, T("LOC_CHRONICLE_MAP_EV_CAPITAL", rec.name), civColour(rec.owner));
              }
              for (const [i, was] of prev.s) cur.s.has(i) || add(i, T("LOC_CHRONICLE_MAP_EV_RAZED", was.name), "#F08A70");
              for (const i of cur.wonders) prev.wonders.has(i) || add(i, T("LOC_CHRONICLE_MAP_EV_WONDER", typeName("Constructibles", val("wonder", i))), "#FFD98A");
              for (const i of cur.holy) {
                if (prev.holy.has(i)) continue;
                const rel = val("sRel", i);
                rel && add(i, T("LOC_CHRONICLE_MAP_EV_RELIGION", typeName("Religions", rel)), "#F4F0FF");
              }
            }
            if (prev) for (const [i] of st.L.rand || []) {
              const k = disasterKind(val("rand", i));
              k && add(i, T(k[1]), k[2]);
            }
            list.length && events.set(fi, list), prev = cur;
          }
        }(), (events.get(curFi) || []).filter(ev => seen(ev.i));
      }
      const evLayer = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;pointer-events:none");
      stage.insertBefore(evLayer, note);
      let evState = {
        exact: !1,
        playing: !1,
        spawn: !1
      }, evStatic = [], floats = [], floatRaf = 0;
      const evLabel = (ev, y) => {
        const lab = el("div", "position:absolute;width:260px;text-align:center;white-space:nowrap;font-size:0.78rem;" + NAME_OUTLINE + ";color:" + ev.colour + ";left:" + Math.round(cx(ev.i) - 130) + "px;top:" + Math.round(y) + "px", ev.text);
        return evLayer.appendChild(lab), lab;
      }, removeEl = e => {
        e.parentNode && e.parentNode.removeChild(e);
      };
      function stopFloats() {
        for (const f of floats) removeEl(f.el);
        floats = [], floatRaf && (cancelAnimationFrame(floatRaf), floatRaf = 0);
      }
      function tickFloats() {
        floatRaf = 0;
        const now = Date.now(), rise = geo ? 2 * geo.r + 22 : 30;
        floats = floats.filter(f => {
          const p = (now - f.t0) / 1400;
          return p >= 1 ? (removeEl(f.el), !1) : (f.el.style.top = Math.round(f.y - rise * p) + "px", 
          f.el.style.opacity = String(p < .35 ? 1 : 1 - (p - .35) / .65), !0);
        }), floats.length && (floatRaf = requestAnimationFrame(tickFloats));
      }
      function renderEvents(seen) {
        for (const e of evStatic) removeEl(e);
        if (evStatic = [], !on("events") || curFi < 0 || !geo) return void stopFloats();
        if (evState.playing || stopFloats(), !evState.exact) return;
        const list = eventsNow(seen), tops = function(list) {
          const placed = [];
          return list.map(ev => {
            const x = cx(ev.i);
            let y = cy(ev.i) - (at("sName", ev.i) ? settlementSize(ev.i) / 2 : geo.r) - 18;
            for (let k = 0; k < 40 && placed.some(p => Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 15); k++) y -= 15;
            return placed.push({
              x: x,
              y: y
            }), y;
          });
        }(list);
        if (!evState.playing) return void list.forEach((ev, k) => {
          evStatic.push(evLabel(ev, tops[k]));
        });
        if (!evState.spawn) return;
        evState.spawn = !1;
        const t0 = Date.now();
        list.forEach((ev, k) => {
          floats.push({
            el: evLabel(ev, tops[k]),
            y: tops[k],
            t0: t0
          });
        }), floatRaf || (floatRaf = requestAnimationFrame(tickFloats));
      }
      let labelEls = [];
      const clearLabels = () => {
        for (const e of labelEls) e.parentNode && e.parentNode.removeChild(e);
        labelEls = [];
      }, addLabel = (text, x, y, colour, size) => {
        const lab = el("div", "position:absolute;width:200px;text-align:center;white-space:nowrap;font-size:" + (size || .7) + "rem;" + NAME_OUTLINE + ";color:" + colour + ";left:" + Math.round(x - 100) + "px;top:" + Math.round(y) + "px", text);
        labels.appendChild(lab), labelEls.push(lab);
      }, settlementSize = i => {
        const band = at("sPop", i) || 1, city = 2 === at("sTown", i);
        return Math.max(10, geo.r * (city ? 1.25 + .088 * band : 1 + .096 * band));
      };
      let baseKey = null;
      function drawBase(bctx, seen, reveal) {
        bctx.fillStyle = BG, bctx.fillRect(0, 0, geo.cw, geo.ch);
        const groups = new Map, wash = on("geography");
        for (let i = 0; i < N; i++) seen(i) && pushTo(groups, terrainColour(i, wash && at("distant", i)), i);
        if (fillGroups(bctx, groups), function(ctx, seen) {
          const peak = (dx, top, half, split) => {
            const apex = [ dx, top ], fr = [ dx + half, .45 ];
            return [ [ [ dx - half, .45 ], apex, ...split.map(([x, y]) => [ dx + x, y ]), [ dx + split[split.length - 1][0], .45 ] ], [ apex, fr, [ dx + split[split.length - 1][0], .45 ], ...split.slice().reverse().map(([x, y]) => [ dx + x, y ]) ] ];
          }, passes = [ [ "#8A7E71", [] ], [ "#4A413A", [] ], [ "#A99B8B", [] ], [ "#5C5148", [] ], [ "#EFECE5", [] ] ], r = geo.r;
          for (let i = 0; i < N; i++) {
            if (!seen(i) || "TERRAIN_MOUNTAIN" !== at("terrain", i) || null != at("volcano", i)) continue;
            const x0 = cx(i), y0 = cy(i), side = hash01(i) < .5 ? -.36 : .38, place = poly => poly.map(([x, y]) => [ x0 + x * r, y0 + y * r ]), [sl, ss] = peak(side, -.16, .4, [ [ .05, .1 ] ]), [ml, ms] = peak(.04, -.6, .58, [ [ .1, -.22 ], [ -.02, .08 ], [ .08, .45 ] ]);
            passes[0][1].push(place(sl)), passes[1][1].push(place(ss)), passes[2][1].push(place(ml)), 
            passes[3][1].push(place(ms)), passes[4][1].push(place([ [ .04, -.6 ], [ .16, -.38 ], [ .09, -.41 ], [ .03, -.33 ], [ -.05, -.4 ], [ -.09, -.37 ] ]));
          }
          for (const [colour, polys] of passes) {
            ctx.fillStyle = colour;
            for (let a = 0; a < polys.length; a += 64) {
              ctx.beginPath();
              for (let k = a, e = Math.min(polys.length, a + 64); k < e; k++) {
                const p = polys[k];
                ctx.moveTo(p[0][0], p[0][1]);
                for (let n = 1; n < p.length; n++) ctx.lineTo(p[n][0], p[n][1]);
                ctx.closePath();
              }
              ctx.fill();
            }
          }
        }(bctx, seen), drawRivers(bctx), reveal) return;
        const fog = [];
        for (let i = 0; i < N; i++) {
          if (seen(i)) continue;
          let near = !!at("river", i);
          for (let e = 0; e < 6 && !near; e++) {
            const j = neighbour(i, e);
            near = j >= 0 && !!at("river", j);
          }
          near && fog.push(i);
        }
        fillGroups(bctx, new Map([ [ BG, fog ] ]));
      }
      const terrainCache = new Map;
      function terrainColour(i, wash) {
        const t = at("terrain", i), b = at("biome", i), f = at("feature", i), k = t + "|" + b + "|" + f + "|" + (wash ? 1 : 0);
        let c = terrainCache.get(k);
        return c || (c = plotColour(t, b, f), wash && (c = mixRgb(parseRgb(c), DISTANT_WASH, .22)), 
        terrainCache.set(k, c)), c;
      }
      const DISTANT_WASH = [ 190, 205, 255 ], mixRgb = (a, b, k) => a ? `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * k)).join(",")})` : rgba(b, 1);
      let dead = !1, drawnFi = -1;
      const relDrawKey = () => "relations" === colouring() ? relChosen() : null;
      let drawnRel = null;
      const shown = () => !dead && "none" !== root.style.display;
      function draw() {
        if (curFi < 0 || !shown()) return;
        if (!geo && !layout()) return void requestAnimationFrame(draw);
        const ctx = canvas.getContext("2d"), bctx = baseCanvas.getContext("2d"), tctx = tintCanvas.getContext("2d");
        if (!ctx || !bctx || !tctx) return;
        cursor.fi !== curFi && (ipArr = null, areaArr = null), mapLogAdvance(mp, cursor, curFi), 
        suzNow = opts.suzerainsAt ? opts.suzerainsAt(ageOf(mp.f[curFi]), turnOf(mp.f[curFi])) : null;
        const reveal = on("reveal"), wash = on("geography"), seen = i => reveal || 1 === at("revealed", i), r = geo.r, key = [ reveal ? "all" : layerVersion("revealed"), layerVersion("terrain"), layerVersion("biome"), layerVersion("feature"), layerVersion("river"), wash ? layerVersion("distant") : "off", geo.cw, geo.ch ].join("|");
        key !== baseKey && (drawBase(bctx, seen, reveal), baseKey = key), tctx.clearRect(0, 0, geo.cw, geo.ch), 
        ctx.clearRect(0, 0, geo.cw, geo.ch);
        const relOn = on("religion"), area = settlementAreas(), styleAt = (i, o) => relOn && area[i] >= 0 ? relStyle(at("sRel", area[i])) : ownerStyle(o), dipOn = "relations" === colouring() && !!rel, dipStyles = new Map, fillAt = dipOn ? (i, o) => {
          let st = dipStyles.get(o);
          return st || dipStyles.set(o, st = function(pid) {
            if (null != pid && pid === relChosen()) return ownerStyle(pid);
            const s = relStateOf(pid) || "n";
            let st = relCacheS.get(s);
            if (!st) {
              const fill = "n" === s ? NO_RELIGION : parseRgb(rel.states[s].colour);
              st = {
                fill: fill,
                border: rgba(fill, 1),
                text: rgba(fill, 1)
              }, relCacheS.set(s, st);
            }
            return st;
          }(o)), st;
        } : styleAt;
        "relations" === colouring() && paintRelLabel();
        const tint = new Map, urban = new Map, urbanColour = new Map;
        for (let i = 0; i < N; i++) {
          if (!seen(i)) continue;
          const o = at("owner", i);
          if (null == o) continue;
          const st = fillAt(i, o);
          if (null != at("district", i) || at("sName", i)) {
            const t = terrainColour(i, wash && at("distant", i)), k = t + "|" + st.fill;
            let c = urbanColour.get(k);
            c || urbanColour.set(k, c = mixRgb(parseRgb(t), st.fill, .82)), pushTo(urban, st, [ i, c ]);
          } else pushTo(tint, rgba(st.fill, 1), i);
        }
        fillGroups(tctx, tint);
        for (const [st, items] of urban) {
          const rgb = st.fill, fills = new Map, list = items.map(([i]) => i);
          for (const [i, c] of items) pushTo(fills, c, i);
          fillGroups(ctx, fills), ctx.lineWidth = Math.max(1, .2 * r), ctx.strokeStyle = rgba(rgb.map(v => Math.round(.5 * v)), .82);
          for (let a = 0; a < list.length; a += 64) {
            ctx.beginPath();
            for (let k = a, e = Math.min(list.length, a + 64); k < e; k++) hexPath(ctx, list[k], .12 * r);
            ctx.stroke();
          }
        }
        if (on("events")) {
          const dis = new Map;
          for (const [i] of cursor.L.disaster || []) {
            if (!seen(i)) continue;
            const hit = DISASTER.find(([re]) => re.test(String(at("disaster", i))));
            hit && pushTo(dis, hit[1], i);
          }
          !function(ctx, groups) {
            for (const [colour, list] of groups) {
              ctx.beginPath();
              for (const i of list) hexPath(ctx, i);
              ctx.fillStyle = colour, ctx.fill();
            }
          }(ctx, dis);
        }
        function edgeRuns(isEdge) {
          const runs = new Map;
          runs.halves = new Map;
          for (let i = 0; i < N; i++) {
            if (!seen(i)) continue;
            const o = at("owner", i);
            if (null == o) continue;
            let mask = 0;
            for (let e = 0; e < 6; e++) isEdge(i, o, neighbour(i, e)) && (mask |= 1 << e);
            if (!mask) continue;
            const st = styleAt(i, o), colour = st.border;
            if (st.split) for (let e = 0; e < 6; e++) mask & 1 << e && pushTo(runs.halves, st.split, [ i, e ]); else if (63 !== mask) for (let e = 0; e < 6; e++) {
              if (!(mask & 1 << e) || mask & 1 << (e + 5) % 6) continue;
              let n = 0;
              for (;n < 6 && mask & 1 << (e + n) % 6; ) n++;
              pushTo(runs, colour, [ i, e, n ]);
            } else pushTo(runs, colour, [ i, 0, 6 ]);
          }
          return runs;
        }
        function strokeRuns(runs, width) {
          ctx.lineWidth = width;
          const ri = r - width / 2;
          for (const [colour, list] of runs) {
            ctx.strokeStyle = colour;
            for (let a = 0; a < list.length; a += 64) {
              ctx.beginPath();
              for (let q = a, z = Math.min(list.length, a + 64); q < z; q++) {
                const [i, e0, n] = list[q], x0 = cx(i), y0 = cy(i);
                ctx.moveTo(x0 + ri * CORNER[e0][0], y0 + ri * CORNER[e0][1]);
                for (let k = 1; k <= n; k++) {
                  const c = CORNER[(e0 + k) % 6];
                  ctx.lineTo(x0 + ri * c[0], y0 + ri * c[1]);
                }
                6 === n && ctx.closePath();
              }
              ctx.stroke();
            }
          }
          for (const [pair, list] of runs.halves || []) for (let h = 0; h < 2; h++) {
            ctx.strokeStyle = pair[h];
            for (let a = 0; a < list.length; a += 64) {
              ctx.beginPath();
              for (let q = a, z = Math.min(list.length, a + 64); q < z; q++) {
                const [i, e] = list[q], x0 = cx(i), y0 = cy(i), c0 = CORNER[e], c1 = CORNER[(e + 1) % 6], ax = x0 + ri * c0[0], ay = y0 + ri * c0[1], bx = x0 + ri * c1[0], by = y0 + ri * c1[1], mx = (ax + bx) / 2, my = (ay + by) / 2;
                0 === h ? (ctx.moveTo(ax, ay), ctx.lineTo(mx, my)) : (ctx.moveTo(mx, my), ctx.lineTo(bx, by));
              }
              ctx.stroke();
            }
          }
        }
        ctx.lineCap = "round", ctx.lineJoin = "round";
        const innerW = Math.max(.8, .07 * r), between = (i, o, j) => j >= 0 && area[i] >= 0 && area[j] >= 0 && area[j] !== area[i] && at("owner", j) === o && seen(j);
        if (relOn) strokeRuns(edgeRuns(between), innerW); else {
          const inner = new Map;
          for (let i = 0; i < N; i++) {
            const o = area[i] >= 0 && seen(i) ? at("owner", i) : null;
            if (null != o) for (let e = 0; e < 3; e++) between(i, o, neighbour(i, e)) && pushTo(inner, ownerStyle(o).border, [ i, e ]);
          }
          ctx.lineWidth = innerW;
          for (const [colour, list] of inner) {
            ctx.strokeStyle = colour;
            for (let a = 0; a < list.length; a += 64) {
              ctx.beginPath();
              for (let q = a, z = Math.min(list.length, a + 64); q < z; q++) {
                const [i, e] = list[q], x0 = cx(i), y0 = cy(i), c0 = CORNER[e], c1 = CORNER[(e + 1) % 6];
                ctx.moveTo(x0 + r * c0[0], y0 + r * c0[1]), ctx.lineTo(x0 + r * c1[0], y0 + r * c1[1]);
              }
              ctx.stroke();
            }
          }
        }
        strokeRuns(edgeRuns((i, o, j) => j < 0 || at("owner", j) !== o), Math.max(1.2, .24 * r));
        const poly = (x0, y0, pts, fill) => {
          ctx.beginPath(), ctx.moveTo(x0 + pts[0][0] * r, y0 + pts[0][1] * r);
          for (let k = 1; k < pts.length; k++) ctx.lineTo(x0 + pts[k][0] * r, y0 + pts[k][1] * r);
          ctx.closePath(), ctx.fillStyle = fill, ctx.fill();
        }, crater = (x0, y0, rx, fill) => {
          ctx.save(), ctx.translate(x0, y0 - .4 * r), ctx.scale(1, .35), ctx.beginPath(), 
          ctx.arc(0, 0, rx * r, 0, 2 * Math.PI), ctx.fillStyle = fill, ctx.fill(), ctx.restore();
        };
        for (const [i] of cursor.L.volcano || []) {
          if (!seen(i)) continue;
          const x0 = cx(i), y0 = cy(i), active = "a" === at("volcano", i);
          poly(x0, y0, [ [ -.64, .45 ], [ -.21, -.4 ], [ .02, -.4 ], [ .06, .45 ] ], "#5E3F33"), 
          poly(x0, y0, [ [ .02, -.4 ], [ .21, -.4 ], [ .64, .45 ], [ .06, .45 ] ], "#30221D"), 
          active && crater(x0, y0, .32, "rgba(255,110,40,0.35)"), crater(x0, y0, .2, active ? "#FF6A24" : "#160F0C"), 
          active && poly(x0, y0, [ [ -.06, -.4 ], [ -.13, -.12 ], [ -.07, .04 ], [ -.18, .32 ], [ -.1, .32 ], [ 0, .03 ], [ -.05, -.12 ], [ .03, -.4 ] ], "#FF6A24");
        }
        const put = (url, x, y, s) => {
          const ic = function(url) {
            if (!url) return null;
            let ic = icons.get(url);
            if (ic) return ic;
            ic = {
              url: url,
              ready: !1,
              w: 0,
              h: 0,
              src: null
            }, icons.set(url, ic);
            try {
              iconHost && iconHost.parentNode || (iconHost = el("div", "position:absolute;left:0px;top:0px;width:1px;height:1px;overflow:visible;opacity:0.01;pointer-events:none"), 
              document.body.appendChild(iconHost));
              const src = el("img", "position:absolute;left:0px;top:0px;width:32px;height:32px"), probe = el("img", "position:absolute;left:0px;top:0px;visibility:hidden");
              iconHost.appendChild(src), iconHost.appendChild(probe);
              let loaded = 0;
              const done = () => {
                if (++loaded < 2) return;
                let tries = 0;
                const measure = () => {
                  let r = null;
                  try {
                    r = probe.getBoundingClientRect();
                  } catch (e) {}
                  if (r && r.width || !(++tries < 30)) {
                    ic.w = r && r.width ? Math.round(r.width) : 256, ic.h = r && r.height ? Math.round(r.height) : 256, 
                    ic.src = src, ic.ready = !0;
                    for (const f of iconWaiters) try {
                      f();
                    } catch (e) {}
                  } else requestAnimationFrame(measure);
                };
                requestAnimationFrame(measure);
              };
              src.onload = done, probe.onload = done, src.onerror = () => {
                ic.failed = !0, console.error(`[chronicle-map-view] icon did not load: ${url}`);
              }, src.src = url, probe.src = url;
            } catch (e) {
              ic.failed = !0;
            }
            return ic;
          }(url);
          if (!ic || !ic.ready) return;
          const pat = ctx.createPattern(ic.src, "no-repeat");
          pat && (ctx.save(), ctx.translate(x - s / 2, y - s / 2), ctx.scale(s / ic.w, s / ic.h), 
          ctx.fillStyle = pat, ctx.fillRect(0, 0, ic.w, ic.h), ctx.restore());
        }, disc = (x, y, s, fill) => {
          ctx.beginPath(), ctx.arc(x, y, s / 2, 0, 2 * Math.PI), ctx.fillStyle = fill, ctx.fill();
        };
        if (on("geography")) for (let i = 0; i < N; i++) {
          const res = seen(i) && at("resource", i);
          if (!res) continue;
          const s = Math.max(9, 1.15 * r);
          disc(cx(i), cy(i), 1.05 * s, RES_CLASS[mp.rc && mp.rc[res]] || "rgba(90,90,80,0.85)"), 
          put(iconUrl(res), cx(i), cy(i), s);
        }
        if (on("events")) for (const [i] of cursor.L.disaster || []) {
          if (!seen(i)) continue;
          const hit = DISASTER.find(([re]) => re.test(String(at("disaster", i))));
          hit && put(hit[2], cx(i) + .45 * r, cy(i) - .45 * r, Math.max(8, .8 * r));
        }
        for (const [i] of cursor.L.district || []) {
          const d = at("district", i);
          seen(i) && "string" == typeof d && put("blp:city_uniquequarter", cx(i), cy(i), Math.max(9, 1.1 * r));
        }
        for (const [i] of cursor.L.nwonder || []) seen(i) && put("blp:ntf_discover_natural", cx(i), cy(i), Math.max(11, 1.5 * r));
        for (const [i] of cursor.L.wonder || []) seen(i) && put(typeIcon(at("wonder", i)), cx(i), cy(i), Math.max(11, 1.6 * r));
        const rm = rankNow(), ranked = rm ? function(m, seen) {
          const vals = mapAmounts(mp, cursor.L, m.id), order = mapAmountOrder(vals.keys(), i => vals.get(i)), out = new Map;
          for (let k = 1; k <= order.length; k++) {
            const i = order[k - 1][0];
            if (!seen(i)) continue;
            const shown = !1 === opts.canReveal ? out.size + 1 : k;
            if (shown > 10) break;
            out.set(i, shown);
          }
          return out;
        }(rm, seen) : new Map, names = cursor.L.sName || new Map;
        for (const [i] of names) {
          if (!seen(i)) continue;
          const s = settlementSize(i), x0 = cx(i), y0 = cy(i), cap = 3 & (at("sCap", i) || 0), city = 2 === at("sTown", i), badge = Math.max(7, .62 * r), off = .46 * r, rel = on("religion") ? at("sRel", i) : null;
          ranked.has(i) || (rel ? put(typeIcon(rel), x0, y0, s) : 1 & cap ? put(CAPITAL_BADGE[cap], x0, y0, s) : 2 === cap && city ? put(CAPITAL_BADGE[2], x0, y0, s) : (put(iconUrl(city ? "YIELD_CITIES" : "YIELD_TOWNS"), x0, y0, s), 
          2 === cap && put(CAPITAL_BADGE[2], x0 - off, y0 - off, badge))), at("sRaze", i) && put("blp:icon_razed.png", x0 + off, y0 - off, badge), 
          on("religion") && at("sHoly", i) && put("blp:city_holy", x0 - off, y0 + off, badge);
        }
        clearLabels();
        for (const [i, k] of ranked) {
          const px = Math.max(10, Math.round(r * (1.9 - .09 * (k - 1)))), lab = el("div", "position:absolute;width:80px;text-align:center;white-space:nowrap;font-weight:bold;font-size:" + px + "px;line-height:" + px + "px;" + NAME_OUTLINE + ";color:" + RANK_COLOUR(k) + ";left:" + Math.round(cx(i) - 40) + "px;top:" + Math.round(cy(i) - px / 2) + "px", String(k));
          labels.appendChild(lab), labelEls.push(lab);
        }
        const nameRgb = o => null != o ? ownerStyle(o).text : "#E5DCC3";
        if (on("names")) {
          for (const [i] of names) seen(i) && addLabel(at("sName", i), cx(i), cy(i) + settlementSize(i) / 2, nameRgb(at("owner", i)));
          for (const [o, c] of ipCentres()) seen(c) && addLabel(at("ipName", o), cx(c), cy(c) - .5 * r, nameRgb(o), .65);
        }
        if (on("geography")) {
          const rv = riverShape(), keys = [ ...(cursor.L.riverName || new Map).keys() ];
          for (const k of keys) {
            const g = rv.find(x => x.members.indexOf(k) >= 0), main = g && 1 === keys.filter(j => g.members.indexOf(j) >= 0).length && g.paths.map(x => x.plots).sort((a, b) => b.length - a.length)[0], p = main ? main[Math.floor(main.length / 2)] : k;
            seen(p) && addLabel(at("riverName", k), cx(p), cy(p) + .3 * r, "#A9D8FF", .62);
          }
          for (const [k] of cursor.L.volcanoName || []) seen(k) && addLabel(at("volcanoName", k), cx(k), cy(k) + .6 * r, "#FFB08A", .62);
        }
        renderEvents(seen), drawnFi = curFi, drawnRel = relDrawKey(), stage.style.visibility = "";
      }
      const keepAlive = makeCanvasKeepAlive([ [ baseCanvas, BG ], [ tintCanvas, null ], [ canvas, null ] ], shown);
      let drawQueued = !1;
      const queueDraw = () => {
        drawQueued || (drawQueued = !0, requestAnimationFrame(() => {
          drawQueued = !1, draw();
        }));
      };
      function plotAt(px, py) {
        if (!geo) return -1;
        const row = Math.round((py - geo.oy - geo.r) / (1.5 * geo.r));
        let best = -1, bd = 1 / 0;
        for (const yr of [ row - 1, row, row + 1 ]) {
          const y = H - 1 - yr;
          if (y < 0 || y >= H) continue;
          const xf = (px - geo.ox) / geo.hw - .5 - (1 & y ? .5 : 0);
          for (const x of [ Math.floor(xf), Math.ceil(xf) ]) {
            if (x < 0 || x >= W) continue;
            const i = y * W + x, d = (cx(i) - px) ** 2 + (cy(i) - py) ** 2;
            d < bd && (bd = d, best = i);
          }
        }
        return bd <= geo.r * geo.r ? best : -1;
      }
      function plotLines(i) {
        const out = [], add = (text, colour) => {
          text && out.push([ text, colour ]);
        }, o = at("owner", i), sname = at("sName", i);
        if (sname) {
          add(sname, "#FFD98A");
          const bits = [ T(2 === at("sTown", i) ? "LOC_CHRONICLE_MAP_CITY" : "LOC_CHRONICLE_MAP_TOWN") ], pop = mapAmounts(mp, cursor.L, "pop").get(i), band = at("sPop", i);
          (null != pop || band) && bits.push(T("LOC_CHRONICLE_MAP_POP", null != pop ? String(pop) : sizeBandLabel(band))), 
          add(bits.join(" · "));
          const cap = at("sCap", i) || 0;
          1 & cap && add(T("LOC_CHRONICLE_MAP_CAPITAL")), 2 & cap && add(T("LOC_CHRONICLE_MAP_OG_CAPITAL")), 
          at("sRaze", i) && add(T("LOC_CHRONICLE_MAP_RAZING"), "#F08A70");
          const rel = at("sRel", i);
          rel && add(typeName("Religions", rel)), at("sHoly", i) && add(T("LOC_CHRONICLE_MAP_HOLY")), 
          history || function() {
            history = new Map;
            const st = mapLogState(), last = new Map;
            for (let fi = 0; fi < mp.f.length; fi++) {
              mapLogAdvance(mp, st, fi);
              const names = st.L.sName;
              if (!names) continue;
              const ownerAt = i => valIn(st, "owner", i);
              for (const i of names.keys()) {
                const o = ownerAt(i);
                history.has(i) || history.set(i, []), last.has(i) ? last.get(i) !== o && history.get(i).push({
                  fi: fi,
                  kind: "take",
                  owner: o
                }) : history.get(i).push({
                  fi: fi,
                  kind: "found",
                  owner: o
                }), last.set(i, o);
              }
              for (const i of [ ...last.keys() ]) names.has(i) || last.delete(i);
            }
          }();
          for (const ev of history.get(i) || []) {
            if (ev.fi > curFi) break;
            const when = label(ev.fi);
            add("found" === ev.kind ? 0 === ev.fi ? T("LOC_CHRONICLE_MAP_SINCE", when) : T("LOC_CHRONICLE_MAP_FOUNDED", when) : T("LOC_CHRONICLE_MAP_TAKEN", when, ownerName(ev.owner) || "?"), "#B7A987");
          }
        } else if (null != o) {
          const c = settlementAreas()[i], cn = c >= 0 && (on("reveal") || 1 === at("revealed", c)) ? at("sName", c) : null;
          if (cn) {
            add(cn, "#FFD98A");
            const rel = on("religion") ? at("sRel", c) : null;
            rel && add(typeName("Religions", rel));
          }
        }
        const ipc = null != o && at("ipName", o) ? ipCentres().get(o) : null, hidden = null != ipc && !on("reveal") && 1 !== at("revealed", ipc);
        null == o || hidden || add(ownerName(o) || "?", ownerStyle(o).text);
        const suz = null != o && suzNow ? suzNow[o] : null;
        null != suz && suz !== o && add(T("LOC_CHRONICLE_MAP_SUZERAIN", ownerName(suz) || "?"), ownerStyle(suz).text);
        const rs = "relations" === colouring() ? relStateOf(o) : null;
        rs && add(T("LOC_CHRONICLE_MAP_REL_TOWARD", ownerName(relChosen()) || "?", T(rel.states[rs].loc)), "n" === rs ? "#B7A987" : rel.states[rs].colour);
        const d = at("district", i);
        null != d && add("string" == typeof d ? typeName("UniqueQuarters", d) : typeName("Districts", "DISTRICT_URBAN"));
        const w = at("wonder", i);
        w && add(typeName("Constructibles", w)), at("nwonder", i) && add(typeName("Features", at("nwonder", i)));
        const res = at("resource", i);
        if (res) {
          const cls = mp.rc && mp.rc[res], cn = cls ? typeName("ResourceClasses", cls) : "";
          add(typeName("Resources", res) + (cn ? " · " + cn : ""));
        }
        const ev = curFi > 0 ? disasterKind(at("rand", i)) : null;
        ev && add(T(ev[1]), ev[2]);
        const dis = at("disaster", i);
        dis && add(String(dis).split("+").map(x => typeName("PlotEffects", x)).join(", "), "#F0B070");
        const vol = at("volcano", i);
        if (vol) {
          let vn = null;
          for (const [k] of cursor.L.volcanoName || []) k === i && (vn = at("volcanoName", k));
          add((vn ? vn + " · " : "") + T("a" === vol ? "LOC_CHRONICLE_MAP_VOLCANO_ACTIVE" : "LOC_CHRONICLE_MAP_VOLCANO_DORMANT"));
        }
        const rv = at("river", i);
        if (rv) {
          const g = riverShape().find(x => x.members.indexOf(i) >= 0);
          let rn = null, bd = 1 / 0;
          for (const [k] of cursor.L.riverName || []) {
            if (!g || g.members.indexOf(k) < 0) continue;
            const d = (cx(k) - cx(i)) ** 2 + (cy(k) - cy(i)) ** 2;
            d < bd && (bd = d, rn = at("riverName", k));
          }
          add(rn || T(2 === rv ? "LOC_CHRONICLE_MAP_RIVER_NAV" : "LOC_CHRONICLE_MAP_RIVER"), "#A9D8FF");
        }
        return at("distant", i) && add(T("LOC_CHRONICLE_MAP_DISTANT")), out;
      }
      iconWaiters.add(queueDraw), stage.addEventListener("mousemove", e => {
        let rect = null;
        try {
          rect = stage.getBoundingClientRect();
        } catch (x) {}
        if (!rect || curFi < 0) return void (tip.style.display = "none");
        const px = e.clientX - rect.left, py = e.clientY - rect.top, i = plotAt(px, py);
        if (i < 0 || !on("reveal") && 1 !== at("revealed", i)) return void (tip.style.display = "none");
        const lines = plotLines(i);
        lines.length ? (tip.textContent = "", lines.forEach(([text, colour], k) => {
          tip.appendChild(el("div", (0 === k ? "font-size:0.95rem;" : "") + (colour ? "color:" + colour : ""), text));
        }), tip.style.left = Math.min(px + 16, Math.max(0, geo.cw - 280)) + "px", tip.style.top = Math.min(py + 16, Math.max(0, geo.ch - 24 * lines.length - 16)) + "px", 
        tip.style.display = "block") : tip.style.display = "none";
      }), stage.addEventListener("mouseleave", () => {
        tip.style.display = "none";
      }), stage.addEventListener("click", e => {
        if ("relations" !== colouring() || !rel || !rel.memory || curFi < 0) return;
        let rect = null;
        try {
          rect = stage.getBoundingClientRect();
        } catch (x) {}
        if (!rect) return;
        const i = plotAt(e.clientX - rect.left, e.clientY - rect.top);
        if (i < 0 || !on("reveal") && 1 !== at("revealed", i)) return;
        const o = at("owner", i);
        null == o || relPids.indexOf(o) < 0 || o === relChosen() || (rel.memory.pid = o, 
        queueDraw());
      });
      let lastPi = -1;
      return api.setIndex = (i, playing) => {
        const fi = null == i ? mp.f.length - 1 : null != frameAt[i] ? frameAt[i] : -1, pi = null == i ? positions.length - 1 : i, p = positions[pi], fp = fi >= 0 ? framePos[fi] : null;
        if (evState = {
          exact: !(!p || !fp || fp.ci !== p.ci || fp.t !== p.t),
          playing: !!playing,
          spawn: !!playing && pi !== lastPi
        }, lastPi = pi, fi < 0) {
          stopFloats(), curFi = -1;
          const ctx = geo || layout() ? canvas.getContext("2d") : null;
          return ctx && (ctx.fillStyle = BG, ctx.fillRect(0, 0, geo.cw, geo.ch)), clearLabels(), 
          tip.style.display = "none", showNote(T("LOC_CHRONICLE_MAP_FROM", label(0))), void (stage.style.visibility = "");
        }
        showNote(""), fi !== curFi ? (curFi = fi, queueDraw()) : !drawQueued && geo && renderEvents(k => on("reveal") || 1 === at("revealed", k));
      }, api.toggleLayer = k => {
        const t = keyed[k];
        return !!t && (COLOURINGS.indexOf(t) >= 0 ? ((id => {
          if ("top" === id && "top" === colouring()) {
            const k = RANKS.findIndex(m => m.id === rankNow().id);
            k + 1 < RANKS.length ? memory.rank = RANKS[k + 1].id : (memory.colour = "owners", 
            memory.rank = null);
          } else memory.colour = id;
          paintBar(), queueDraw();
        })(t.id), !0) : (memory.layers[t.id] = !on(t.id), paintBar(), queueDraw(), !0));
      }, api.render = () => {
        geo = null, queueDraw();
      }, api.show = i => {
        root.style.display = "flex", keepAlive.start(), api.render(), api.setIndex(i);
        const repicked = relDrawKey() !== drawnRel;
        curFi >= 0 && (curFi !== drawnFi || repicked) && (stage.style.visibility = "hidden"), 
        curFi >= 0 && repicked && paintRelLabel();
      }, api.destroy = () => {
        dead = !0, iconWaiters.delete(queueDraw), stopFloats(), keepAlive.stop();
      }, api;
    }
  };
} catch (e) {}

export { };