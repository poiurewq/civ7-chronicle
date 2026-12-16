/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-i18n.js";

import "/ozq-chronicle/scripts/chronicle-dlc-names-data.js";

import { deflateSync, inflateSync, strToU8, strFromU8 } from "/ozq-chronicle/scripts/fflate-lite.js";

import { MAP_DICTS, MAP_DICT_VERSION } from "/ozq-chronicle/scripts/chronicle-map-dict-data.js";

const LOG = "[chronicle-common]";

function err(msg) {
  try {
    console.error(`${LOG} ${msg}`);
  } catch (e) {}
}

function dbg(log, msg) {
  false;
}

function chronicleI18n() {
  try {
    return "undefined" != typeof globalThis && globalThis.ozqChronicleI18n || "undefined" != typeof window && window.ozqChronicleI18n || null;
  } catch (e) {
    return null;
  }
}

function L() {
  const api = chronicleI18n();
  return api && api.L ? api.L.apply(api, arguments) : "";
}

const DLC_NAME_TABLES = {
  Leaders: "leaders",
  Civilizations: "civs"
};

function isResolvedLoc(n, key) {
  if (null == n) return !1;
  const s = String(n).trim();
  return !!s && ((null == key || s !== String(key)) && !/^LOC_[A-Z0-9_]+$/i.test(s));
}

const PANEL_BOX = [ "position:fixed", "left:4%", "top:5%", "width:92%", "height:90%", "box-sizing:border-box", "z-index:999999", "pointer-events:auto", "background:#16130E", "border:2px solid #6B5842", "display:flex", "flex-direction:column", "padding:24px 36px", "overflow-x:hidden", "overflow-y:hidden" ].join(";");

let audioApi = null;

try {
  import("/core/ui/audio-base/audio-support.js").then(m => {
    audioApi = m && m.Audio || null;
  }).catch(() => {});
} catch (e) {}

function playButtonSound(id) {
  try {
    audioApi && audioApi.playSound(id);
  } catch (e) {}
}

function makeNativeButton(label, onClick, opts) {
  opts = opts || {};
  const button = document.createElement("div");
  opts.id && (button.id = opts.id);
  const sizing = opts.secondary ? "font-body text-sm tracking-100 px-4 py-1.5 " : "font-title text-base uppercase tracking-150 px-5 py-2 ";
  return button.className = "pointer-events-auto fxs-button relative flex items-center justify-center text-accent-1 text-shadow-subtle leading-none text-center cursor-pointer " + sizing + (opts.extraClass || ""), 
  button.setAttribute("data-name", "Button"), button.setAttribute("activatable", "true"), 
  button.setAttribute("data-audio-press-ref", "data-audio-primary-button-press"), 
  button.setAttribute("data-audio-focus-ref", "data-audio-primary-button-focus"), 
  button.innerHTML = '<div class="absolute inset-0"><div class="absolute inset-0 fxs-button__bg fxs-button__bg--base"></div><div class="absolute inset-0 opacity-0 fxs-button__bg fxs-button__bg--focus"></div><div class="absolute inset-0 opacity-0 fxs-button__bg fxs-button__bg--active"></div></div><div class="ozq-btn-label relative flex flex-auto items-center justify-center"></div>', 
  button.querySelector(".ozq-btn-label").textContent = label, button.addEventListener("mouseenter", () => playButtonSound("data-audio-primary-button-focus")), 
  button.addEventListener("click", ev => {
    playButtonSound("data-audio-primary-button-press"), onClick(ev);
  }), button;
}

function isPressFinished(e) {
  return !("engine-input" !== e.type || !e.detail) && ("undefined" == typeof InputActionStatuses || e.detail.status === InputActionStatuses.FINISH);
}

let actionHandler = null;

try {
  import("/core/ui/input/action-handler.js").then(m => {
    actionHandler = m && m.default || null;
  }).catch(() => {});
} catch (e) {}

function recheckCursorCamera(block) {
  try {
    if (!actionHandler || actionHandler.isGamepadActive || "function" != typeof actionHandler.forceCursorCheck) return;
    block && "undefined" != typeof Camera && "function" == typeof Camera.setPreventMouseCameraMovement && Camera.setPreventMouseCameraMovement(!0), 
    actionHandler.forceCursorCheck();
  } catch (e) {}
}

const wantedHandlers = new Set, registeredAdapters = new Map;

let contextManager = null, inputHandlerState = null;

try {
  Promise.all([ import("/core/ui/context-manager/context-manager.js"), import("/core/ui/input/input-support.js") ]).then(([cmMod, isMod]) => {
    const cm = cmMod && cmMod.default, ihs = isMod && isMod.InputHandlerState;
    cm && "function" == typeof cm.registerEngineInputHandler && Array.isArray(cm.engineInputEventHandlers) ? ihs && "number" == typeof ihs.Active && "number" == typeof ihs.Handled ? (contextManager = cm, 
    inputHandlerState = ihs, syncFrontInputHandlers()) : console.error(LOG + " InputHandlerState missing; Escape/hotkeys disabled") : console.error(LOG + " ContextManager input chain missing; Escape/hotkeys disabled");
  }).catch(e => {
    console.error(LOG + " input modules failed to load: " + e);
  });
} catch (e) {
  console.error(LOG + " input modules import: " + e);
}

function syncFrontInputHandlers() {
  const cm = contextManager, ihs = inputHandlerState;
  if (!cm || !ihs) return;
  const arr = cm.engineInputEventHandlers;
  registeredAdapters.forEach((adapter, handler) => {
    if (wantedHandlers.has(handler)) return;
    const i = arr.indexOf(adapter);
    i >= 0 && arr.splice(i, 1), registeredAdapters.delete(handler);
  }), wantedHandlers.forEach(handler => {
    if (registeredAdapters.has(handler)) return;
    const adapter = {
      handleInput: e => function(e) {
        const n = e && e.detail && e.detail.name;
        return "string" == typeof n && 0 === n.indexOf("mousewheel-");
      }(e) ? ihs.Handled : handler.handleInput(e) ? ihs.Active : ihs.Handled,
      handleNavigation: e => handler.handleNavigation(e) ? ihs.Active : ihs.Handled
    };
    registeredAdapters.set(handler, adapter), cm.registerEngineInputHandler(adapter);
    const i = arr.indexOf(adapter);
    i > 0 && (arr.splice(i, 1), arr.unshift(adapter));
  });
}

const overlayOpenSeq = new Map;

let overlayCounter = 0;

function noteOverlayOpened(id) {
  overlayOpenSeq.set(id, ++overlayCounter);
}

function isSyntheticReligionLabel(s) {
  if (null == s) return !0;
  const t = String(s).trim();
  return !t || (0 === t.indexOf("LOC_") || (!!/^custom\s+\d+$/i.test(t) || !!/^religion[\s_-]?-?\d+$/i.test(t)));
}

function extractUgcPayload(s) {
  const m = String(s).match(/:\s*ugc\s+\d+;([^;}]*)/i);
  return m && m[1] && m[1].trim() ? m[1].trim() : null;
}

const COLORBLIND_MODE = (() => {
  try {
    const m = Number(Configuration.getUser().colorblindAdaptation);
    return m >= 1 && m <= 3 ? m : 0;
  } catch (e) {
    return 0;
  }
})();

const SUB_KEY = "ozq-chronicle", LEGACY_KEYS = [ "!chronicle", "chronicle" ];

function freshContainer() {
  return {
    v: 3,
    updated: 0,
    games: {}
  };
}

function migrateContainer(c) {
  return c && "object" == typeof c && c.games ? (c.v = 3, c) : {
    v: 3,
    updated: 0,
    games: {}
  };
}

function mergeContainers(base, add) {
  for (const gid in add.games) {
    const a = add.games[gid], b = base.games[gid];
    (!b || (a.updated || 0) >= (b.updated || 0)) && (base.games[gid] = a);
  }
  return base;
}

function foldSchema1(row0) {
  const gid = row0.fp && row0.fp.setup && null != row0.fp.seed ? `${row0.fp.setup}_${row0.fp.seed}` : row0.guid || "legacy", c = {
    v: 3,
    updated: 0,
    games: {}
  };
  return c.games[gid] = {
    fp: row0.fp || null,
    created: row0.created || Date.now(),
    updated: row0.updated || 0,
    ages: row0.ages
  }, c;
}

const TABLE_KEYS = [ "ss" ], MAP_KEYS = [ "kbt", "lbt", "obt" ], SAFE = Math.pow(2, 50);

function isFiniteNum(v) {
  return "number" == typeof v && isFinite(v);
}

function packColumn(col) {
  const d = function(col) {
    for (let d = 0; d <= 4; d++) {
      const m = Math.pow(10, d);
      let ok = !0;
      for (let i = 0; i < col.length && ok; i++) {
        const v = col[i];
        if (null == v) continue;
        const x = Math.round(v * m);
        ok = x / m === v && Math.abs(x) < SAFE;
      }
      if (ok) return d;
    }
    return -1;
  }(col), m = Math.pow(10, d), items = [];
  let prev = 0;
  for (let i = 0; i < col.length; i++) {
    const v = col[i];
    if (null == v) {
      items.push(null);
      continue;
    }
    if (d < 0) {
      items.push(v);
      continue;
    }
    const x = Math.round(v * m);
    items.push(x - prev), prev = x;
  }
  for (;items.length && null === items[items.length - 1]; ) items.pop();
  const parts = [];
  for (let i = 0; i < items.length; ) {
    const v = items[i];
    let j = i + 1;
    for (;j < items.length && items[j] === v; ) j++;
    j - i > 1 ? parts.push((null === v ? "_" : 0 === v ? "" : String(v)) + "*" + (j - i)) : parts.push(null === v ? "" : String(v)), 
    i = j;
  }
  return d + "|" + parts.join(",");
}

function unpackColumn(s) {
  const bar = s.indexOf("|"), d = Number(s.slice(0, bar)), body = s.slice(bar + 1), items = [];
  if (body.length) for (const it of body.split(",")) {
    const star = it.indexOf("*");
    if (star < 0) {
      items.push("" === it ? null : Number(it));
      continue;
    }
    const h = it.slice(0, star), v = "" === h ? 0 : "_" === h ? null : Number(h);
    for (let k = Number(it.slice(star + 1)); k > 0; k--) items.push(v);
  }
  if (d < 0) return items;
  const m = Math.pow(10, d);
  let acc = 0;
  for (let i = 0; i < items.length; i++) null !== items[i] && (acc += items[i], items[i] = d ? acc / m : acc);
  return items;
}

function encodeMap(m) {
  if (!m || "object" != typeof m || Array.isArray(m)) return m;
  const k = [], ix = {};
  for (const pid in m) {
    const o = m[pid];
    if (!o || "object" != typeof o || Array.isArray(o)) return m;
    for (const t in o) {
      if (!isFiniteNum(o[t])) return m;
      t in ix || (ix[t] = k.length, k.push(t));
    }
  }
  const p = {};
  for (const pid in m) {
    const row = k.map(() => null);
    for (const t in m[pid]) row[ix[t]] = m[pid][t];
    for (;row.length && null === row[row.length - 1]; ) row.pop();
    p[pid] = row;
  }
  return {
    k: k,
    p: p
  };
}

function decodeMap(e) {
  if (!e || !Array.isArray(e.k) || !e.p || "object" != typeof e.p) return e;
  const m = {};
  for (const pid in e.p) {
    const o = {};
    e.p[pid].forEach((v, j) => {
      null !== v && (o[e.k[j]] = v);
    }), m[pid] = o;
  }
  return m;
}

function encodeBt(bt) {
  if (!bt || "object" != typeof bt || Array.isArray(bt)) return bt;
  const out = {};
  for (const dp in bt) out[dp] = encodeMap(bt[dp]);
  return out;
}

function decodeBt(bt) {
  if (!bt || "object" != typeof bt) return bt;
  const out = {};
  for (const dp in bt) out[dp] = decodeMap(bt[dp]);
  return out;
}

function encodeTable(a) {
  if (!Array.isArray(a)) return a;
  const k = [], ix = {};
  for (const o of a) {
    if (!o || "object" != typeof o || Array.isArray(o)) return a;
    for (const key in o) {
      const v = o[key];
      if (null === v || "object" == typeof v || "number" == typeof v && !isFinite(v) || void 0 === v) return a;
      key in ix || (ix[key] = k.length, k.push(key));
    }
  }
  const r = a.map(o => {
    const row = k.map(key => key in o ? o[key] : null);
    for (;row.length && null === row[row.length - 1]; ) row.pop();
    return row;
  });
  return {
    k: k,
    r: r
  };
}

function decodeTable(e) {
  return e && Array.isArray(e.k) && Array.isArray(e.r) ? e.r.map(row => {
    const o = {};
    return row.forEach((v, j) => {
      null !== v && (o[e.k[j]] = v);
    }), o;
  }) : e;
}

const AGE_CODEC_KEYS = {
  n: 1,
  k: 1,
  p: 1,
  np: 1,
  r: 1,
  nr: 1,
  fs: 1,
  bk: 1,
  bp: 1
}, isCount = v => Number.isInteger(v) && v > 0;

function encodeBd(bd) {
  if (!bd || "object" != typeof bd) return null;
  const ts = Object.keys(bd).map(Number);
  if (ts.some(t => !(t >= 0 && Number.isInteger(t)))) return null;
  ts.sort((x, y) => x - y);
  const k = [], kix = {}, p = {}, last = {};
  for (const t of ts) {
    const d = bd[t];
    if (!d || "object" != typeof d) return null;
    for (const field in d) {
      if (!d[field] || "object" != typeof d[field]) return null;
      for (const pid in d[field]) {
        const m = d[field][pid];
        if (!m || "object" != typeof m) return null;
        for (const type in m) {
          if (!isCount(m[type])) return null;
          type in kix || (kix[type] = k.length, k.push(type));
          const f = p[field] || (p[field] = {}), key = field + " " + pid, item = t - (last[key] || 0) + "." + kix[type] + (m[type] > 1 ? "*" + m[type] : "");
          f[pid] = null == f[pid] ? item : f[pid] + "," + item, last[key] = t;
        }
      }
    }
  }
  return {
    bk: k,
    bp: p
  };
}

const TURN_LOG_KEYS = {
  dp: 1,
  sz: 1
}, RELATIONS_LOG = {
  apply(state, entry) {
    for (let i = 0; i + 2 < entry.length; i += 3) {
      const k = entry.substr(i, 2), s = entry[i + 2];
      "n" === s ? delete state[k] : state[k] = s;
    }
  },
  diff: (prev, now) => Object.keys(Object.assign({}, prev, now)).sort().filter(k => (now[k] || "n") !== (prev[k] || "n")).map(k => k + (now[k] || "n")).join("")
}, SUZERAIN_LOG = {
  apply(state, entry) {
    for (const part of entry.split(",")) {
      if (!part) continue;
      const [c, s] = part.split(".");
      s ? state[parseInt(c, 36)] = parseInt(s, 36) : delete state[parseInt(c, 36)];
    }
  },
  diff: (prev, now) => Object.keys(Object.assign({}, prev, now)).map(Number).sort((x, y) => x - y).filter(k => now[k] !== prev[k]).map(k => b36(k) + "." + (null != now[k] ? b36(now[k]) : "")).join(",")
};

function turnLogState(log, upto, kind) {
  const state = {}, ts = Object.keys(log || {}).map(Number).filter(t => t <= upto).sort((x, y) => x - y);
  for (const t of ts) kind.apply(state, log[t]);
  return state;
}

function encodeTurnLog(log) {
  if (!log || "object" != typeof log) return log;
  const ts = Object.keys(log);
  return ts.some(k => String(Number(k)) !== k || !(Number(k) >= 0) || "string" != typeof log[k] || /[;:]/.test(log[k])) ? log : ts.map(Number).sort((x, y) => x - y).map(t => t + ":" + log[t]).join(";");
}

function decodeTurnLog(str) {
  if ("string" != typeof str) return str;
  const log = {};
  for (const part of str.split(";")) {
    const i = part.indexOf(":");
    i > 0 && (log[Number(part.slice(0, i))] = part.slice(i + 1));
  }
  return log;
}

const isFp = v => "string" == typeof v && /^[0-9a-f]{6}$/.test(v);

function encodeAge(a) {
  if (!a || "object" != typeof a) return a;
  const out = {};
  for (const key in a) if ("turns" !== key) {
    if (key in AGE_CODEC_KEYS) return a;
    if ("bd" === key) {
      const e = encodeBd(a.bd);
      if (e) {
        Object.assign(out, e);
        continue;
      }
    }
    out[key] = "bt" === key ? encodeBt(a[key]) : key in TURN_LOG_KEYS ? encodeTurnLog(a[key]) : a[key];
  }
  const turns = a.turns;
  if (!turns || "object" != typeof turns) return Object.assign(out, {
    turns: turns
  });
  const raw = () => Object.assign(out, {
    turns: turns
  }), tks = Object.keys(turns), ts = [];
  for (const tk of tks) {
    const t = Number(tk), row = turns[tk];
    if (!(t >= 0 && String(t) === tk && row && "object" == typeof row && row.t === t)) return raw();
    for (const key in row) if ("t" !== key && "p" !== key && "rel" !== key) return raw();
    ts.push(t);
  }
  ts.sort((x, y) => x - y);
  const rows = ts.map(t => turns[t]), n = ts.length, k = [], kix = {}, pids = [], rels = [], seenPid = {}, seenRel = {};
  for (const row of rows) {
    if (null != row.p) {
      if ("object" != typeof row.p) return raw();
      for (const pid in row.p) {
        const pr = row.p[pid];
        if (!pr || "object" != typeof pr) return raw();
        let any = !1;
        for (const f in pr) {
          if (!isFiniteNum(pr[f])) return raw();
          any = !0, f in kix || (kix[f] = k.length, k.push(f));
        }
        if (!any) return raw();
        seenPid[pid] || (seenPid[pid] = 1, pids.push(pid));
      }
    }
    if (null != row.rel) {
      if ("object" != typeof row.rel) return raw();
      for (const h in row.rel) {
        const e = row.rel[h];
        if (!e || "object" != typeof e) return raw();
        let any = !1;
        for (const f in e) {
          if ("s" !== f && "p" !== f || !isFiniteNum(e[f])) return raw();
          any = !0;
        }
        if (!any) return raw();
        seenRel[h] || (seenRel[h] = 1, rels.push(h));
      }
    }
  }
  out.n = packColumn(ts);
  const tf = a.tf;
  if (tf && "object" == typeof tf && ts.some(t => isFp(tf[t]))) {
    out.fs = ts.map(t => isFp(tf[t]) ? tf[t] : "------").join("");
    const rest = {};
    for (const tk in tf) (!isFp(tf[tk]) || ts.indexOf(Number(tk)) < 0 || String(Number(tk)) !== tk) && (rest[tk] = tf[tk]);
    Object.keys(rest).length ? out.tf = rest : delete out.tf;
  }
  out.k = k, out.p = {};
  for (const pid of pids) {
    const cols = k.map(() => new Array(n).fill(null));
    rows.forEach((row, i) => {
      const pr = row.p && row.p[pid];
      if (pr) for (const f in pr) cols[kix[f]][i] = pr[f];
    });
    const enc = [], first = {};
    for (let j = 0; j < cols.length; j++) {
      const s = packColumn(cols[j]);
      s in first && s.length > 3 ? enc.push(first[s]) : (s in first || (first[s] = j), 
      enc.push(s));
    }
    for (;enc.length && "string" == typeof enc[enc.length - 1] && "|" === enc[enc.length - 1].slice(-1); ) enc.pop();
    out.p[pid] = enc;
  }
  if (rows.some(row => null == row.p) && (out.np = packColumn(rows.map(row => null == row.p ? 0 : 1))), 
  rows.some(row => null != row.rel)) {
    out.nr = packColumn(rows.map(row => null == row.rel ? 0 : 1)), out.r = {};
    for (const h of rels) {
      const s = new Array(n).fill(null), p = new Array(n).fill(null);
      rows.forEach((row, i) => {
        const e = row.rel && row.rel[h];
        e && (null != e.s && (s[i] = e.s), null != e.p && (p[i] = e.p));
      }), out.r[h] = [ packColumn(s), packColumn(p) ];
    }
  }
  return out;
}

function decodeAge(e, only) {
  if (!e || "object" != typeof e) return e;
  const a = {};
  for (const key in e) key in AGE_CODEC_KEYS || ("bt" !== key ? (!only || "tf" !== key && "bd" !== key && "sv" !== key) && (key in TURN_LOG_KEYS ? only || (a[key] = decodeTurnLog(e[key])) : a[key] = e[key]) : only || (a.bt = decodeBt(e.bt)));
  if (!only && Array.isArray(e.bk) && (a.bd = function(k, p) {
    const bd = {};
    for (const field in p || {}) for (const pid in p[field]) {
      let t = 0;
      for (const item of String(p[field][pid]).split(",")) {
        const m = /^(\d+)\.(\d+)(?:\*(\d+))?$/.exec(item);
        if (!m) continue;
        t += Number(m[1]);
        const d = bd[t] || (bd[t] = {}), f = d[field] || (d[field] = {});
        (f[pid] || (f[pid] = {}))[k[Number(m[2])]] = m[3] ? Number(m[3]) : 1;
      }
    }
    return bd;
  }(e.bk, e.bp)), "string" != typeof e.n) return only ? Object.assign(a, {
    turns: e.turns
  }) : a;
  const ts = unpackColumn(e.n), n = ts.length;
  if (!only && "string" == typeof e.fs) {
    const tf = a.tf = Object.assign({}, e.tf);
    ts.forEach((t, i) => {
      const f = e.fs.substr(6 * i, 6);
      "------" !== f && (tf[t] = f);
    });
  }
  const np = e.np ? unpackColumn(e.np) : null, nr = e.nr && !only ? unpackColumn(e.nr) : null, rows = ts.map((t, i) => {
    const row = {
      t: t
    };
    return np && !np[i] || (row.p = {}), nr && nr[i] && (row.rel = {}), row;
  }), k = e.k || [];
  for (const pid in e.p || {}) {
    if (only && pid !== String(only.pid)) continue;
    const enc = e.p[pid], cols = [], col = j => void 0 !== cols[j] ? cols[j] : cols[j] = "number" == typeof enc[j] ? col(enc[j]) : unpackColumn(enc[j]), js = [];
    for (let j = 0; j < enc.length; j++) (!only || only.fields.indexOf(k[j]) >= 0) && js.push(j);
    for (const j of js) col(j);
    for (let i = 0; i < n; i++) {
      let pr = null;
      for (const j of js) {
        const v = cols[j][i];
        null != v && ((pr || (pr = {}))[k[j]] = v);
      }
      pr && (rows[i].p[pid] = pr);
    }
  }
  for (const h in (only ? null : e.r) || {}) {
    const s = unpackColumn(e.r[h][0]), p = unpackColumn(e.r[h][1]);
    for (let i = 0; i < n; i++) {
      if (null == s[i] && null == p[i]) continue;
      const x = {};
      null != s[i] && (x.s = s[i]), null != p[i] && (x.p = p[i]), rows[i].rel[h] = x;
    }
  }
  return a.turns = {}, rows.forEach(row => {
    a.turns[row.t] = row;
  }), a;
}

const encodedAges = new WeakMap;

function forgetEncodedAge(a) {
  a && "object" == typeof a && encodedAges.delete(a);
}

function encodeAges(ages) {
  let last = null;
  for (const ak in ages) {
    const a = ages[ak];
    a && isFiniteNum(a.ci) && (null === last || a.ci > last) && (last = a.ci);
  }
  const out = {};
  for (const ak in ages) {
    const a = ages[ak];
    if (!a || "object" != typeof a || !isFiniteNum(a.ci) || a.ci >= last) {
      out[ak] = encodeAge(a);
      continue;
    }
    let e = encodedAges.get(a);
    void 0 === e && (e = encodeAge(a), e !== a && encodedAges.set(a, e)), out[ak] = e;
  }
  return out;
}

function encodeGame(g) {
  if (!g || "object" != typeof g || null != g.f || !g.ages || "object" != typeof g.ages) return g;
  const out = {
    f: 2
  };
  for (const key in g) {
    const v = g[key];
    "ages" === key ? out.ages = encodeAges(v) : TABLE_KEYS.indexOf(key) >= 0 ? out[key] = encodeTable(v) : MAP_KEYS.indexOf(key) >= 0 ? out[key] = encodeMap(v) : "mp" === key ? out.mp = mapLogStored(v) : out[key] = v;
  }
  return out;
}

function decodeGame(e) {
  if (e && "object" == typeof e && e.f === PACKED_FORMAT && (e = unpackGame(e)), !e || "object" != typeof e || 2 !== e.f) return e;
  const g = {};
  for (const key in e) {
    const v = e[key];
    if ("f" !== key) if ("ages" === key) {
      g.ages = {};
      for (const ak in v) g.ages[ak] = decodeAge(v[ak]);
    } else TABLE_KEYS.indexOf(key) >= 0 ? g[key] = decodeTable(v) : MAP_KEYS.indexOf(key) >= 0 ? g[key] = decodeMap(v) : g[key] = v;
  }
  return g;
}

function gameSummaryView(e, pid, fields) {
  if (e && "object" == typeof e && e.f === PACKED_FORMAT) return packedSummaryView(e, packedHead(e), pid, fields);
  if (!e || "object" != typeof e || 2 !== e.f) return e;
  const g = {};
  for (const key in e) {
    const v = e[key];
    if (!("f" === key || "mp" === key || TABLE_KEYS.indexOf(key) >= 0 || MAP_KEYS.indexOf(key) >= 0)) if ("ages" === key) {
      g.ages = {};
      for (const ak in v) g.ages[ak] = decodeAge(v[ak], {
        pid: pid,
        fields: fields
      });
    } else g[key] = v;
  }
  return g;
}

const PACKED_FORMAT = 3, PLAIN_KEYS = [ "fp", "created", "updated" ], SUMMARY_FIELDS = [ "score", "set", "uKill" ];

function metaLocalPid(meta) {
  if (meta && null != meta.local) return meta.local;
  if (meta && meta.players) {
    const ids = Object.keys(meta.players);
    if (ids.length) return Number(ids[0]);
  }
  return null;
}

const B15 = 4096;

function bytesToB15(u8) {
  const n = u8.length, out = new Uint16Array(2 + Math.ceil(8 * n / 15));
  out[0] = B15 + (n >>> 15), out[1] = B15 + (32767 & n);
  let o = 2, acc = 0, bits = 0;
  for (let i = 0; i < n; i++) acc = acc << 8 | u8[i], bits += 8, bits >= 15 && (bits -= 15, 
  out[o++] = B15 + (acc >>> bits & 32767), acc &= (1 << bits) - 1);
  bits > 0 && (out[o++] = B15 + (acc << 15 - bits & 32767));
  let s = "";
  for (let k = 0; k < o; k += 8192) s += String.fromCharCode.apply(null, out.subarray(k, Math.min(o, k + 8192)));
  return s;
}

function b15ToBytes(s) {
  const n = s.charCodeAt(0) - B15 << 15 | s.charCodeAt(1) - B15, out = new Uint8Array(n);
  let o = 0, acc = 0, bits = 0;
  for (let i = 2; i < s.length && o < n; i++) {
    for (acc = acc << 15 | s.charCodeAt(i) - B15, bits += 15; bits >= 8 && o < n; ) bits -= 8, 
    out[o++] = acc >>> bits & 255;
    acc &= (1 << bits) - 1;
  }
  return out;
}

const isHeavyKey = key => "ages" === key || TABLE_KEYS.indexOf(key) >= 0 || MAP_KEYS.indexOf(key) >= 0;

function packBlock(obj) {
  return bytesToB15(deflateSync(strToU8(JSON.stringify(obj))));
}

function unpackBlock(str) {
  return JSON.parse(strFromU8(inflateSync(b15ToBytes(str))));
}

function packGame(g) {
  if (!g || "object" != typeof g || g.f === PACKED_FORMAT) return g;
  const e = encodeGame(g);
  if (!e || 2 !== e.f) return e;
  const out = {
    f: PACKED_FORMAT
  }, heavy = {}, summary = {};
  for (const key in e) "f" !== key && ("mp" === key ? out.m = mapLogBlock(null == g.f ? g.mp : e.mp) : isHeavyKey(key) ? heavy[key] = e[key] : PLAIN_KEYS.indexOf(key) >= 0 ? out[key] = e[key] : summary[key] = e[key]);
  const pid = metaLocalPid(e.meta);
  if (null != pid) try {
    const v = gameSummaryView(e, pid, SUMMARY_FIELDS), sa = {};
    for (const ak in v.ages) sa[ak] = encodeAge(v.ages[ak]);
    summary.sp = pid, summary.sf = SUMMARY_FIELDS.slice(), summary.sa = sa;
  } catch (x) {
    return e;
  }
  return out.s = packBlock(summary), out.z = packBlock(heavy), out;
}

const isSummaryOnly = key => "sp" === key || "sf" === key || "sa" === key;

function packedHead(e) {
  const out = {};
  for (const key in e) "f" !== key && "s" !== key && "z" !== key && "m" !== key && (out[key] = e[key]);
  return Object.assign(out, unpackBlock(e.s));
}

function unpackGame(e) {
  const head = packedHead(e), out = {
    f: 2
  };
  for (const key in head) isSummaryOnly(key) || (out[key] = head[key]);
  return null != e.m && (out.mp = e.m), Object.assign(out, unpackBlock(e.z));
}

const b36 = x => x.toString(36), mapValueKey = v => typeof v + ":" + v;

function mapPairsText(pairs) {
  let prev = 0;
  const out = [];
  for (const [key, code] of pairs) out.push(b36(key - prev) + "." + b36(code)), prev = key;
  return out.join(",");
}

function mapPairsEach(text, fn) {
  if (!text) return;
  let key = 0;
  for (const it of text.split(",")) {
    const dot = it.indexOf(".");
    key += parseInt(it.slice(0, dot), 36), fn(key, parseInt(it.slice(dot + 1), 36));
  }
}

function mapRleText(codes) {
  const out = [];
  for (let i = 0; i < codes.length; ) {
    let j = i + 1;
    for (;j < codes.length && codes[j] === codes[i]; ) j++;
    out.push(j - i > 1 ? b36(codes[i]) + "*" + b36(j - i) : b36(codes[i])), i = j;
  }
  return out.join(",");
}

function mapRleDecode(text, n) {
  const out = new Int32Array(n);
  let i = 0;
  for (const it of text.split(",")) {
    const star = it.indexOf("*"), code = parseInt(star < 0 ? it : it.slice(0, star), 36), run = star < 0 ? 1 : parseInt(it.slice(star + 1), 36);
    for (let j = 0; j < run && i < n; j++) out[i++] = code;
  }
  return out;
}

function mapLogOf(g) {
  if (!g || null == g.mp) return null;
  if ("string" == typeof g.mp || "string" == typeof g.mp.m) try {
    g.mp = "string" == typeof g.mp ? mapLogUnpacked(g.mp) : mapLogJoin(g.mp);
  } catch (e) {
    return err(`map log unreadable: ${e && e.message}`), null;
  }
  return g.mp && Array.isArray(g.mp.f) && g.mp.f.length ? g.mp : null;
}

function mapLogState() {
  return {
    fi: -1,
    L: {}
  };
}

function mapLogAdvance(mp, st, fi) {
  fi < st.fi && (st.fi = -1, st.L = {});
  const n = mp.w * mp.h;
  for (let j = st.fi + 1; j <= fi; j++) for (const id in mp.l) {
    const lay = mp.l[id];
    if (j === (lay.s || 0)) if (lay.r) st.L[id] = mapRleDecode(lay.k, n); else {
      const m = new Map;
      mapPairsEach(lay.k, (k, c) => {
        c && m.set(k, c);
      }), st.L[id] = m;
    } else if (lay.d[j] && st.L[id]) {
      const cur = st.L[id];
      lay.r ? mapPairsEach(lay.d[j], (k, c) => {
        cur[k] = c;
      }) : mapPairsEach(lay.d[j], (k, c) => {
        c ? cur.set(k, c) : cur.delete(k);
      });
    }
  }
  return st.fi = Math.max(st.fi, fi), st;
}

const mapEnc = new WeakMap;

function mapLogPut(mp, key, frame) {
  const at = mp.f.lastIndexOf(key);
  at >= 0 && at < mp.f.length - 1 && mapLogCut(mp, at + 1);
  const e = function(mp) {
    let e = mapEnc.get(mp);
    if (e && e.n === mp.f.length) return e;
    const last = mp.f.length - 1;
    e = {
      n: mp.f.length,
      before: mapLogAdvance(mp, {
        fi: -1,
        L: {}
      }, last - 1),
      after: mapLogAdvance(mp, {
        fi: -1,
        L: {}
      }, last),
      idx: {}
    };
    for (const id in mp.l) {
      const m = new Map;
      mp.l[id].v.forEach((v, i) => m.set(mapValueKey(v), i + 1)), e.idx[id] = m;
    }
    return mapEnc.set(mp, e), e;
  }(mp);
  let fi = mp.f.length - 1;
  (fi < 0 || mp.f[fi] !== key) && (fi = mp.f.length, mp.f.push(key), e.before = e.after, 
  e.after = function(st) {
    const L = {};
    for (const id in st.L) L[id] = st.L[id] instanceof Map ? new Map(st.L[id]) : st.L[id].slice();
    return {
      fi: st.fi,
      L: L
    };
  }(e.before)), e.after.fi = fi, e.before.fi = fi - 1, e.n = mp.f.length;
  const sealed = mapSealed.get(mp), was = sealed && fi < sealed.c ? {} : null;
  if (was) for (const id in frame.values) {
    const l = mp.l[id];
    was[id] = l ? [ l.d[fi], l.k, l.s, l.v.length ] : null;
  }
  if (frame.rc) for (const r in frame.rc) (mp.rc || (mp.rc = {}))[r] = frame.rc[r];
  if (frame.ic) for (const t in frame.ic) frame.ic[t] && ((mp.ic || (mp.ic = {}))[t] = frame.ic[t]);
  for (const id in frame.values) {
    const vals = frame.values[id], dense = Array.isArray(vals), lay = mp.l[id] || (mp.l[id] = dense ? {
      v: [],
      r: 1,
      d: {}
    } : {
      v: [],
      d: {}
    }), idx = e.idx[id] || (e.idx[id] = new Map), code = v => {
      if (null == v) return 0;
      const k = mapValueKey(v);
      let c = idx.get(k);
      return null == c && (lay.v.push(v), c = lay.v.length, idx.set(k, c)), c;
    }, base = e.before.L[id];
    let cur;
    const pairs = [];
    if (dense) {
      cur = new Int32Array(vals.length);
      for (let i = 0; i < vals.length; i++) cur[i] = code(vals[i]), base && cur[i] !== base[i] && pairs.push([ i, cur[i] ]);
    } else {
      cur = new Map;
      for (const [k, v] of vals) {
        const c = code(v);
        c && cur.set(k, c);
      }
      if (base) {
        for (const [k, c] of cur) base.get(k) !== c && pairs.push([ k, c ]);
        for (const k of base.keys()) cur.has(k) || pairs.push([ k, 0 ]);
        pairs.sort((a, b) => a[0] - b[0]);
      }
    }
    base ? pairs.length ? lay.d[fi] = mapPairsText(pairs) : delete lay.d[fi] : (sealed && null != sealed.vl[id] && mapSealed.delete(mp), 
    lay.k = dense ? mapRleText(cur) : mapPairsText([ ...cur.entries() ].sort((a, b) => a[0] - b[0])), 
    fi ? lay.s = fi : delete lay.s, delete lay.d[fi]), e.after.L[id] = cur;
  }
  if (was) for (const id in was) {
    const l = mp.l[id], w = was[id];
    if (!w || l.d[fi] !== w[0] || l.k !== w[1] || l.s !== w[2] || l.v.length !== w[3]) {
      mapSealed.delete(mp);
      break;
    }
  }
}

const MAP_BLOCK = 36864, mapDictBytes = {};

function mapDict(v) {
  return v in mapDictBytes || (mapDictBytes[v] = null == MAP_DICTS[v] ? null : strToU8(MAP_DICTS[v])), 
  mapDictBytes[v];
}

function packMapBlock(mp) {
  const o = Object.assign({}, mp, {
    l: Object.assign({}, mp.l)
  }), runs = function(f) {
    const runs = [];
    for (const key of f) {
      const sep = key.lastIndexOf(":"), a = key.slice(0, sep), t = Number(key.slice(sep + 1));
      if (sep < 0 || !Number.isInteger(t) || a + ":" + t !== key) return null;
      const r = runs[runs.length - 1];
      r && r[0] === a && r[1] + r[2] === t ? r[2]++ : runs.push([ a, t, 1 ]);
    }
    return runs;
  }(mp.f);
  runs && (delete o.f, o.fr = runs);
  const rv = function(lay, n) {
    if (!lay || !lay.r || 1 !== lay.v.length || 1 !== lay.v[0] || null == lay.k) return null;
    const first = new Int32Array(n), s = lay.s || 0, base = mapRleDecode(lay.k, n);
    for (let i = 0; i < n; i++) if (1 === base[i]) first[i] = s + 1; else if (0 !== base[i]) return null;
    const js = Object.keys(lay.d).map(Number).sort((a, b) => a - b);
    let ok = !0;
    for (const j of js) mapPairsEach(lay.d[j], (k, c) => {
      1 !== c || first[k] ? ok = !1 : first[k] = j + 1;
    });
    if (!ok) return null;
    const out = {
      v: lay.v,
      r: 1,
      fr: mapRleText(first)
    };
    return lay.s && (out.s = lay.s), out;
  }(mp.l.revealed, mp.w * mp.h);
  rv && (o.l.revealed = rv);
  const v = MAP_DICT_VERSION;
  return String.fromCharCode(MAP_BLOCK + v) + bytesToB15(deflateSync(strToU8(JSON.stringify(o)), {
    dictionary: mapDict(v)
  }));
}

function unpackMapBlock(str) {
  const v = str.charCodeAt(0) - MAP_BLOCK, dict = v > 0 && v < 4096 ? mapDict(v) : null;
  if (!dict) throw new Error(`not a map block this version reads (dictionary ${v})`);
  const o = JSON.parse(strFromU8(inflateSync(b15ToBytes(str.slice(1)), {
    dictionary: dict
  })));
  o.fr && (o.f = function(runs) {
    const f = [];
    for (const [a, t, n] of runs) for (let i = 0; i < n; i++) f.push(a + ":" + (t + i));
    return f;
  }(o.fr), delete o.fr);
  const rv = o.l && o.l.revealed;
  return rv && null != rv.fr && (o.l.revealed = function(p, n) {
    const first = mapRleDecode(p.fr, n), s = p.s || 0, k = new Int32Array(n), byFrame = new Map;
    for (let i = 0; i < n; i++) {
      const j = first[i] - 1;
      j < 0 || (j === s ? k[i] = 1 : (byFrame.get(j) || byFrame.set(j, []).get(j)).push([ i, 1 ]));
    }
    const out = {
      v: p.v,
      r: 1
    };
    p.s && (out.s = p.s), out.k = mapRleText(k), out.d = {};
    for (const j of [ ...byFrame.keys() ].sort((a, b) => a - b)) out.d[j] = mapPairsText(byFrame.get(j));
    return out;
  }(rv, o.w * o.h)), o;
}

const mapSealed = new WeakMap;

function mapLogStored(mp) {
  const sealed = mp && "object" == typeof mp ? mapSealed.get(mp) : null;
  if (!sealed) return mp;
  const out = {
    w: mp.w,
    h: mp.h,
    c: sealed.c,
    m: sealed.m,
    f: mp.f.slice(sealed.c),
    l: {}
  };
  mp.rc && (out.rc = mp.rc), mp.ic && (out.ic = mp.ic);
  for (const id in mp.l) {
    const lay = mp.l[id], vl = sealed.vl[id];
    if (null == vl) {
      out.l[id] = lay;
      continue;
    }
    const t = {}, d = {};
    let any = !1;
    for (const j in lay.d) Number(j) >= sealed.c && (d[j] = lay.d[j], any = !0);
    lay.v.length > vl && (t.v = lay.v.slice(vl)), any && (t.d = d), (t.v || any) && (out.l[id] = t);
  }
  return out;
}

function mapLogJoin(x) {
  const mp = unpackMapBlock(x.m), vl = {};
  for (const id in mp.l) vl[id] = mp.l[id].v.length;
  mp.f = mp.f.concat(x.f || []);
  for (const id in x.l || {}) {
    const t = x.l[id], lay = mp.l[id];
    lay ? (t.v && (lay.v = lay.v.concat(t.v)), t.d && Object.assign(lay.d, t.d)) : mp.l[id] = t;
  }
  return x.rc && (mp.rc = x.rc), x.ic && (mp.ic = x.ic), mapSealed.set(mp, {
    c: x.c,
    m: x.m,
    vl: vl
  }), mp;
}

function mapLogUnpacked(str) {
  const mp = unpackMapBlock(str), vl = {};
  for (const id in mp.l) vl[id] = mp.l[id].v.length;
  return mapSealed.set(mp, {
    c: mp.f.length,
    m: str,
    vl: vl
  }), mp;
}

function mapLogBlock(x) {
  return "string" == typeof x ? x : packMapBlock(x && "string" == typeof x.m ? mapLogJoin(x) : x);
}

function mapLogCut(mp, keep) {
  if (keep >= mp.f.length) return;
  const sealed = mapSealed.get(mp);
  sealed && keep < sealed.c && mapSealed.delete(mp), mp.f.length = keep;
  for (const id in mp.l) {
    const lay = mp.l[id];
    if ((lay.s || 0) >= keep) delete mp.l[id]; else for (const k in lay.d) Number(k) >= keep && delete lay.d[k];
  }
  mapEnc.delete(mp);
}

function mapLogFrameAfter(g, mp, ci, t) {
  for (let i = 0; i < mp.f.length; i++) {
    const k = mp.f[i], sep = k.lastIndexOf(":"), a = g.ages && g.ages[k.slice(0, sep)], aci = a && null != a.ci ? a.ci : null;
    if (null == aci || aci > ci || aci === ci && Number(k.slice(sep + 1)) > t) return i;
  }
  return mp.f.length;
}

function mapNearestSettlement(w, h, ownerOf, centres) {
  const by = new Map, shifts = [ -w, 0, w ], qOf = i => {
    const x = i % w, y = (i - x) / w;
    return x - (y - (1 & y) >> 1);
  };
  for (const c of centres) {
    const o = ownerOf(c);
    if (null == o) continue;
    let a = by.get(o);
    a || by.set(o, a = []), a.push([ c, qOf(c), Math.floor(c / w) ]);
  }
  for (const a of by.values()) a.sort((p, q) => p[0] - q[0]);
  return i => {
    const o = ownerOf(i), a = null == o ? null : by.get(o);
    if (!a) return -1;
    const q = qOf(i), r = Math.floor(i / w);
    let best = -1, bd = 1 / 0;
    for (const [c, cq, cr] of a) {
      const dr = cr - r;
      let d = 1 / 0;
      for (const s of shifts) {
        const dq = cq + s - q;
        d = Math.min(d, (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2);
      }
      d < bd && (bd = d, best = c);
    }
    return best;
  };
}

const SIZE_BANDS = [ null, {
  lo: 1,
  hi: 4
}, {
  lo: 5,
  hi: 9
}, {
  lo: 10,
  hi: 14
}, {
  lo: 15,
  hi: 19
}, {
  lo: 20,
  hi: 1 / 0
} ], SIZE_BAND_CODES = [ 1, 2, 3, 4, 5 ];

const SETTLEMENT_AMOUNTS = [ {
  id: "pop"
}, {
  id: "urb",
  retired: !0
}, {
  id: "prod"
}, {
  id: "gold"
}, {
  id: "sci"
}, {
  id: "cul"
}, {
  id: "hap"
}, {
  id: "food"
} ];

function mapLayerValue(mp, L, id, i) {
  const cur = L && L[id], c = cur ? cur instanceof Map ? cur.get(i) : cur[i] : 0;
  return c ? mp.l[id].v[c - 1] : null;
}

function mapUrbanCounts(mp, L) {
  const out = new Map, d = L && L.district, names = L && L.sName;
  if (!d || !names || !mp.l.district) return out;
  const centres = [ ...names.keys() ], isCentre = new Set(centres), near = mapNearestSettlement(mp.w, mp.h, i => mapLayerValue(mp, L, "owner", i), centres);
  for (const [i, c] of d) {
    if (!c || isCentre.has(i)) continue;
    const fix = mapLayerValue(mp, L, "sArea", i), at = null != fix ? fix : near(i);
    at >= 0 && isCentre.has(at) && out.set(at, (out.get(at) || 0) + 1);
  }
  return out;
}

function campaignBranchIds(c, rootId) {
  const out = [];
  if (!c || !c.games) return out;
  void 0 !== c.games[rootId] && out.push(rootId);
  const pre = rootId + "~";
  for (const gid in c.games) 0 === gid.indexOf(pre) && void 0 !== c.games[gid] && out.push(gid);
  return out;
}

function posCmp(a, b) {
  return a.ci - b.ci || a.t - b.t;
}

function lastRowPos(g) {
  let best = null;
  for (const ak in g && g.ages || {}) {
    const a = g.ages[ak];
    if (!a || !a.turns) continue;
    const ci = null != a.ci ? a.ci : -1;
    for (const tk in a.turns) {
      const pos = {
        ci: ci,
        t: Number(tk)
      };
      (!best || posCmp(pos, best) > 0) && (best = pos);
    }
  }
  return best;
}

function tfAt(g, ageKey, turn) {
  const a = g && g.ages && g.ages[ageKey];
  return a && a.tf ? a.tf[turn] : void 0;
}

function svAt(g, ageKey, turn) {
  const a = g && g.ages && g.ages[ageKey];
  return a && a.sv && a.sv[turn] || {};
}

function latestOf(list) {
  const none = {
    ci: -2,
    t: -1
  };
  return list.slice().sort((x, y) => posCmp(y.last || none, x.last || none) || (y.g.updated || 0) - (x.g.updated || 0))[0];
}

function recentOf(list) {
  return list.slice().sort((x, y) => (y.g.updated || 0) - (x.g.updated || 0))[0];
}

function decidedAtEnd(g, last) {
  const r = g && g.meta && g.meta.result, a = r && g.ages && g.ages[r.ageKey];
  return !!(a && last && null != r.turn && posCmp({
    ci: null != a.ci ? a.ci : -1,
    t: r.turn
  }, last) >= 0);
}

const isDecodedGame = g => !!g && "object" == typeof g && null == g.f && !!g.ages && "object" == typeof g.ages;

function prevRowP(g, ak, t) {
  const lastP = (b, below) => {
    let bt = -1, bp = null;
    for (const tk in b && b.turns || {}) {
      const n = Number(tk);
      n < below && n > bt && b.turns[tk].p && (bt = n, bp = b.turns[tk].p);
    }
    return bp;
  }, a = g.ages[ak], here = lastP(a, t);
  if (here) return here;
  const ci = a && null != a.ci ? a.ci : -1;
  let pa = null, pc = -1 / 0;
  for (const k in g.ages) {
    const b = g.ages[k], bc = b && null != b.ci ? b.ci : -1;
    k !== ak && bc < ci && bc > pc && (pa = b, pc = bc);
  }
  return pa ? lastP(pa, 1 / 0) : null;
}

function typedSum(d, field, pid) {
  let n = 0;
  const m = field && d && d[field] && d[field][pid];
  for (const type in m || {}) n += m[type];
  return n;
}

function hasGameData(g) {
  return !!g && "object" == typeof g && !!(g.ages || g.f === PACKED_FORMAT && g.z);
}

function packedSummaryView(e, head, pid, fields) {
  if (!head.sa || String(head.sp) !== String(pid) || fields.some(f => head.sf.indexOf(f) < 0)) return gameSummaryView(unpackGame(e), pid, fields);
  const g = {};
  for (const key in head) isSummaryOnly(key) || (g[key] = head[key]);
  g.ages = {};
  for (const ak in head.sa) g.ages[ak] = decodeAge(head.sa[ak], {
    pid: pid,
    fields: fields
  });
  return g;
}

let lastWrite = null, unchangedShared = null, readRowBytes = 0;

function isLastWrite(raw) {
  const w = lastWrite;
  return !(!w || "string" != typeof raw || raw.length !== w.len) && (raw.startsWith(w.head) && raw.startsWith(w.past, w.head.length) && raw.startsWith(w.rest, w.head.length + w.past.length));
}

let writtenSinceOurs = !0;

const writeWatch = function() {
  try {
    const ls = localStorage, w = {};
    for (const n of [ "setItem", "removeItem", "clear" ]) {
      const orig = ls[n];
      if ("function" != typeof orig) return null;
      w[n] = function() {
        return writtenSinceOurs = !0, orig.apply(ls, arguments);
      }, Object.defineProperty(ls, n, {
        value: w[n],
        writable: !0,
        configurable: !0,
        enumerable: !1
      });
    }
    return w;
  } catch (e) {
    return err(`write watch not installed: ${e}`), null;
  }
}();

function loadShared() {
  readRowBytes = 0, readTimes.get = readTimes.cmp = readTimes.parse = -1;
  const r = function() {
    let folded = null;
    const notes = [], fin = shared => ({
      shared: shared,
      container: folded || {
        v: 3,
        updated: 0,
        games: {}
      },
      notes: notes
    });
    unchangedShared = null;
    const unchanged = note => {
      const shared = Object.assign({}, lastWrite.shared);
      return delete shared[SUB_KEY], unchangedShared = shared, notes.push(note), {
        shared: shared,
        container: lastWrite.container,
        notes: notes
      };
    };
    if (lastWrite && function() {
      if (!writeWatch || writtenSinceOurs || settingsKeeper()) return !1;
      try {
        return localStorage.setItem === writeWatch.setItem && localStorage.removeItem === writeWatch.removeItem && localStorage.clear === writeWatch.clear;
      } catch (e) {
        return !1;
      }
    }()) return readRowBytes = lastWrite.len, unchanged("steady (nothing written since our last write)");
    for (let hop = 0; hop < 4; hop++) {
      let raw = null;
      try {
        raw = localStorage.getItem("modSettings");
      } catch (e) {}
      if (0 === hop && (readRowBytes = raw ? raw.length : 0), 0 === hop && isLastWrite(raw)) return writtenSinceOurs = !1, 
      unchanged("steady (unchanged since our last write)");
      if (!raw) return notes.push("row0 empty"), fin({});
      let row0 = null;
      try {
        row0 = JSON.parse(raw);
      } catch (e) {}
      if (!row0 || "object" != typeof row0) return notes.push("row0 not JSON (foreign)"), 
      fin({});
      const sub = row0[SUB_KEY];
      if (sub && sub.games) {
        const c = migrateContainer(sub);
        return 0 !== hop || folded ? notes.push("reached modSettings after fold") : notes.push("steady"), 
        delete row0[SUB_KEY], folded = folded ? mergeContainers(c, folded) : c, fin(row0);
      }
      if (row0.games) {
        folded = folded ? mergeContainers(migrateContainer(row0), folded) : migrateContainer(row0), 
        notes.push("folded pre-0.31 container");
        let removed = !1;
        for (const k of LEGACY_KEYS) try {
          localStorage.removeItem(k), removed = !0;
        } catch (e) {}
        if (!removed) return fin({});
        continue;
      }
      return row0.ages && !row0.games ? (folded = folded ? mergeContainers(foldSchema1(row0), folded) : foldSchema1(row0), 
      notes.push("folded <=0.24 store (write-verify will clean)"), fin({})) : (notes.push(0 === hop ? "adopted row0 object" : "adopted object after fold"), 
      fin(row0));
    }
    return notes.push("hop limit"), fin({});
  }();
  return r.rowBytes = readRowBytes, r;
}

const readTimes = {
  get: -1,
  cmp: -1,
  parse: -1
};

function saveShared(shared, c) {
  return writeShared(shared, serialiseShared(shared, c));
}

let liveGameId = null, pastText = null;

const storedLen = new WeakMap;

function encodeGameJson(g) {
  return JSON.stringify(encodeGame(g));
}

function pastGameJson(g) {
  return g && "object" == typeof g ? JSON.stringify(packGame(g)) : JSON.stringify(g);
}

function pastGamesText(c) {
  const ids = [];
  for (const gid in c.games) gid !== liveGameId && void 0 !== c.games[gid] && ids.push(gid);
  const old = pastText;
  if (old && old.list.length === ids.length && ids.every((gid, i) => {
    const e = old.list[i], g = c.games[gid];
    return e.gid === gid && e.g === g && e.u === (g && g.updated);
  })) return old.text;
  const prev = new Map;
  if (old) for (const e of old.list) prev.set(e.gid, e);
  const parts = [], list = [];
  let at = 0;
  for (const gid of ids) {
    const g = c.games[gid], u = g && g.updated, e = prev.get(gid), part = e && e.g === g && e.u === u ? old.text.slice(e.at, e.at + e.len) : JSON.stringify(gid) + ":" + pastGameJson(g);
    at && at++, list.push({
      gid: gid,
      g: g,
      u: u,
      at: at,
      len: part.length
    }), g && "object" == typeof g && storedLen.set(g, {
      u: u,
      len: part.length - JSON.stringify(gid).length - 1
    }), parts.push(part), at += part.length;
  }
  return pastText = {
    text: parts.join(","),
    list: list
  }, pastText.text;
}

let lastSerial = null;

function serialiseShared(shared, c, liveGid) {
  if (null != liveGid && (liveGameId = liveGid), lastSerial = null, shared[SUB_KEY] = c, 
  !c || !c.games || "object" != typeof c.games) return JSON.stringify(shared);
  const past = pastGamesText(c);
  let live = "", liveSaved = null;
  const lg = null != liveGameId ? c.games[liveGameId] : void 0;
  if (void 0 !== lg && Object.prototype.hasOwnProperty.call(c.games, liveGameId)) {
    const json = lg && "object" == typeof lg ? encodeGameJson(lg) : JSON.stringify(lg);
    live = JSON.stringify(liveGameId) + ":" + json, liveSaved = {
      gid: liveGameId,
      u: String(lg && lg.updated),
      text: json
    };
  }
  const mark = "\0ozq-games-" + Date.now() + "-" + Math.random();
  let frame;
  shared[SUB_KEY] = Object.assign({}, c, {
    games: mark
  });
  try {
    frame = JSON.stringify(shared);
  } finally {
    shared[SUB_KEY] = c;
  }
  const tok = JSON.stringify(mark), at = frame.lastIndexOf(tok), head = frame.slice(0, at) + "{", rest = (past && live ? "," : "") + live + "}" + frame.slice(at + tok.length), str = head + past + rest;
  return lastSerial = {
    str: str,
    head: head,
    past: past,
    rest: rest,
    liveSaved: liveSaved
  }, str;
}

function settingsKeeper() {
  try {
    const k = localStorage.__settingsKeeper;
    return k && "object" == typeof k ? k : null;
  } catch (e) {
    return null;
  }
}

function keeperStatus() {
  const k = settingsKeeper();
  if (!k || "function" != typeof k.status) return null;
  try {
    return k.status() || null;
  } catch (e) {
    return null;
  }
}

let keeperMismatchLogged = 0, savedLive = null;

function noteLastWrite(p, shared, str) {
  p && p.str === str && p.liveSaved && (savedLive = p.liveSaved), lastWrite = p && p.str === str ? {
    len: str.length,
    head: p.head,
    past: p.past,
    rest: p.rest,
    shared: shared,
    container: shared[SUB_KEY]
  } : null, writtenSinceOurs = !lastWrite;
}

function writeShared(shared, str) {
  const trusted = shared === unchangedShared, pieces = lastSerial;
  if (lastSerial = null, unchangedShared = null, lastWrite = null, localStorage.setItem("modSettings", str), 
  trusted) return noteLastWrite(pieces, shared, str), !0;
  let back = null;
  try {
    back = localStorage.getItem("modSettings");
  } catch (e) {}
  if (back === str) return back = null, noteLastWrite(pieces, shared, str), !0;
  if (settingsKeeper()) {
    const st = keeperStatus() || {}, ok = !st.foreign;
    return keeperMismatchLogged++ < 3 && err(`keeper read-back mismatch: wrote ${str.length}, read ${null == back ? "null" : back.length}; keeper v${st.version} foreign=${!!st.foreign} blocked=${!!st.blocked} rowBytes=${st.rowBytes} limitBytes=${st.limitBytes} refused=${JSON.stringify(st.refused || null)} -> ` + (ok ? "taken as written" : "taken as refused")), 
    ok;
  }
  try {
    null != back && (shared._ozqRescued = {
      t: Date.now(),
      data: String(back).slice(0, 131072)
    }), localStorage.clear();
    const str2 = serialiseShared(shared, shared[SUB_KEY]);
    return localStorage.setItem("modSettings", str2), err("origin reads were blocked by an unknown first-sorting key; cleared as last resort (row-0 bytes kept in modSettings._ozqRescued)"), 
    localStorage.getItem("modSettings") === str2;
  } catch (e) {
    return !1;
  }
}

let backupName = 1, backupOff = !1;

function backupFileName(n) {
  return `chronicle-backup-${n}.sqlite`;
}

function bkNow() {
  try {
    return performance.now();
  } catch (e) {
    return Date.now();
  }
}

function dbAvailable() {
  return "undefined" != typeof Database && !!Database && "function" == typeof Database.query;
}

function backupAvailable() {
  return !backupOff && dbAvailable();
}

function bkQuery(sql, ...args) {
  try {
    const rows = Database.query("config", sql, ...args);
    return Array.isArray(rows) ? rows : null;
  } catch (e) {
    return null;
  }
}

function bkFile() {
  const rows = bkQuery("PRAGMA database_list"), r = rows && rows.find(x => "ozqbk" === x.name);
  return r ? String(r.file || "") : null;
}

function bkDetach() {
  null !== bkFile() && bkQuery("DETACH DATABASE ozqbk");
}

let fileDir;

const fileDirWaiters = [];

function modUserDataDir(savePath) {
  const p = String(savePath || "").replace(/\\/g, "/");
  if (/^[A-Za-z]:/.test(p)) {
    const m = /^([A-Za-z]:\/Users\/[^/]+)\//i.exec(p);
    return m ? m[1] + "/AppData/Local/Firaxis Games/Sid Meier's Civilization VII/ModUserData/" : null;
  }
  const parts = p.split("/"), i = parts.findIndex(c => "saves" === c.toLowerCase());
  return i > 0 && p.startsWith("/") ? parts.slice(0, i).join("/") + "/ModUserData/" : null;
}

function fileDirKnown() {
  return void 0 !== fileDir;
}

function writeDir() {
  return fileDir || "";
}

function readDirs() {
  return fileDir ? [ fileDir, "" ] : [ "" ];
}

function settleFileDir(dir, why) {
  if (!fileDirKnown()) for (fileDir = dir; fileDirWaiters.length; ) {
    const fn = fileDirWaiters.shift();
    try {
      fn();
    } catch (e) {
      err(`files folder waiter threw: ${e && e.message}`);
    }
  }
}

function discoverFileDir(tries, retried) {
  if (tries = tries || 0, fileDirKnown()) return;
  let gss = null, eng = null;
  try {
    gss = GameStateStorage, eng = engine;
  } catch (e) {}
  if (!dbAvailable() || !gss || "function" != typeof gss.querySaveGameList || !eng || "function" != typeof eng.on) return void (tries < 20 ? setTimeout(() => discoverFileDir(tries + 1, retried), 500) : settleFileDir("", dbAvailable()));
  const en = (o, k, d) => {
    try {
      return o && null != o[k] ? o[k] : d;
    } catch (e) {
      return d;
    }
  };
  let loc, typ, cat, ct;
  try {
    loc = SaveLocations;
  } catch (e) {
    loc = null;
  }
  try {
    typ = SaveTypes;
  } catch (e) {
    typ = null;
  }
  try {
    cat = SaveLocationCategories;
  } catch (e) {
    cat = null;
  }
  try {
    ct = SaveFileTypes;
  } catch (e) {
    ct = null;
  }
  const params = {
    Location: en(loc, "LOCAL_STORAGE", 1),
    Type: en(typ, "SINGLE_PLAYER", 1),
    LocationOptions: en(cat, "NORMAL", 1) | en(cat, "AUTOSAVE", 2) | en(cat, "QUICKSAVE", 4),
    ContentType: en(ct, "GAME_STATE", 0)
  };
  let id = null, timer = null;
  const onResults = (queryId, fileList) => {
    null == id || queryId !== id || fileDirKnown() || done(fileList);
  }, stop = () => {
    if (clearTimeout(timer), null != id) try {
      gss.closeFileListQuery(id);
    } catch (e) {}
    id = null;
    try {
      eng.off("FileListQueryResults", onResults);
    } catch (e) {}
  }, done = fileList => {
    stop();
    const withPath = (fileList || []).find(e => e && e.path);
    if (!withPath) return void settleFileDir("");
    const dir = modUserDataDir(withPath.path);
    dir ? !function(dir) {
      if (!bkAttach(dir + backupFileName(1), "rwc")) return !1;
      try {
        return bkQuery("CREATE TABLE IF NOT EXISTS ozqbk.games (gid TEXT PRIMARY KEY, updated TEXT, json TEXT)"), 
        null !== bkIndex();
      } finally {
        bkDetach();
      }
    }(dir) ? settleFileDir("") : settleFileDir(dir) : settleFileDir("", withPath.path);
  };
  try {
    eng.on("FileListQueryResults", onResults), id = gss.querySaveGameList(params);
  } catch (e) {
    return stop(), void settleFileDir("", e && e.message);
  }
  timer = setTimeout(() => {
    stop(), fileDirKnown() || (retried ? settleFileDir("") : discoverFileDir(tries, !0));
  }, 5e3);
}

function bkAttach(n, mode) {
  bkDetach(), "ro" !== mode && listings.clear();
  return bkQuery("ATTACH DATABASE ? AS ozqbk", function(name, mode) {
    const p = String(name).replace(/\\/g, "/").replace(/%/g, "%25").replace(/\?/g, "%3f").replace(/#/g, "%23");
    return `${/^[A-Za-z]:/.test(p) ? "file:///" : p.startsWith("/") ? "file://" : "file:"}${p}?mode=${mode}`;
  }("number" == typeof n ? writeDir() + backupFileName(n) : n, mode)), null !== bkFile();
}

function chunks(a) {
  const out = [];
  for (let i = 0; i < a.length; i += 50) out.push(a.slice(i, i + 50));
  return out;
}

setTimeout(() => discoverFileDir(0), 0);

const marks = (n, m) => new Array(n).fill(m).join(",");

function bkIndex() {
  const rows = bkQuery("SELECT gid, updated FROM ozqbk.games");
  if (!rows) return null;
  const m = new Map;
  for (const r of rows) m.set(String(r.gid), String(r.updated));
  return m;
}

function bkDelete(ids) {
  for (const part of chunks(ids)) bkQuery(`DELETE FROM ozqbk.games WHERE gid IN (${marks(part.length, "?")})`, ...part);
  const idx = bkIndex();
  return !!idx && !ids.some(id => idx.has(id));
}

function syncBackupFile(n, entries, drop) {
  if (!bkAttach(n, "rwc")) return {
    ok: !1,
    why: "attach failed"
  };
  try {
    bkQuery("CREATE TABLE IF NOT EXISTS ozqbk.games (gid TEXT PRIMARY KEY, updated TEXT, json TEXT)");
    const idx = bkIndex();
    if (!idx) return {
      ok: !1,
      why: "no games table"
    };
    const put = entries.filter(e => idx.get(e.gid) !== e.u), texts = new Map;
    for (const part of chunks(put)) {
      const args = [];
      for (const e of part) {
        const t = e.text();
        null != t && (texts.set(e.gid, {
          u: e.u,
          t: t
        }), args.push(e.gid, e.u, t));
      }
      args.length && bkQuery(`INSERT OR REPLACE INTO ozqbk.games (gid, updated, json) VALUES ${marks(args.length / 3, "(?,?,?)")}`, ...args);
    }
    for (const part of chunks(Array.from(texts.keys()))) {
      const rows = bkQuery(`SELECT gid, updated, json FROM ozqbk.games WHERE gid IN (${marks(part.length, "?")})`, ...part) || [];
      let same = 0;
      for (const r of rows) {
        const w = texts.get(String(r.gid));
        w && String(r.updated) === w.u && r.json === w.t && same++;
      }
      if (same !== part.length) return {
        ok: !1,
        why: `read-back: ${same}/${part.length} identical`
      };
    }
    const gone = drop.filter(id => idx.has(id));
    if (gone.length && !bkDelete(gone)) return {
      ok: !1,
      why: "delete did not hold"
    };
    let chars = 0;
    for (const w of texts.values()) chars += w.t.length;
    return {
      ok: !0,
      wrote: texts.size,
      chars: chars,
      removed: gone.length,
      file: bkFile()
    };
  } finally {
    bkDetach();
  }
}

const listings = new Map;

function filesListing(what, fileName, names) {
  const key = what + "|" + readDirs().join("|"), hit = listings.get(key);
  if (hit) return hit;
  const out = function(what, fileName, names) {
    const t0 = 0, out = new Map;
    for (let k = 0, dirs = readDirs(); k < dirs.length * names; k++) {
      const file = dirs[Math.floor(k / names)] + fileName(k % names + 1);
      if (bkAttach(file, "ro")) {
        0;
        try {
          const rows = bkQuery("SELECT gid, updated, length(json) AS len FROM ozqbk.games") || [];
          for (const r of rows) {
            const gid = String(r.gid), u = String(r.updated), had = out.get(gid);
            (!had || Number(u) > Number(had.u)) && out.set(gid, {
              u: u,
              file: file,
              len: Number(r.len) || 0
            });
          }
        } finally {
          bkDetach();
        }
      }
    }
    return out.size, Math.round(bkNow() - t0), out;
  }(0, fileName, names);
  return listings.set(key, out), out;
}

function backupListing() {
  return backupAvailable() ? filesListing("backup", backupFileName, 20) : null;
}

function entryReadable(e) {
  if (!hasGameData(e)) return !1;
  try {
    const g = decodeGame(e);
    return !(!g || "object" != typeof g || null != g.f || !g.ages) && ("string" == typeof g.mp ? mapLogUnpacked(g.mp) : g.mp && "object" == typeof g.mp && "string" == typeof g.mp.m && mapLogJoin(Object.assign({}, g.mp)), 
    !0);
  } catch (x) {
    return !1;
  }
}

function missingFrom(list, c, pendingIds, withDeleted) {
  const games = c && c.games || {}, del = c && c.del || {}, ign = c && c.bkIgn || {}, pending = new Set(pendingIds || []), out = [];
  for (const [gid, e] of list) games[gid] || pending.has(gid) || !withDeleted && null != del[gid] || out.push(Object.assign({
    gid: gid,
    ignored: !!ign[gid]
  }, e));
  return out.sort((a, b) => Number(b.u) - Number(a.u)), out;
}

function backupMissing(c, pendingIds) {
  const list = backupListing();
  return list ? missingFrom(list, c, pendingIds, !1) : null;
}

function exportFileName(n) {
  return `chronicle-export-${n}.sqlite`;
}

function exportAvailable() {
  return dbAvailable();
}

function writeExportFile(file, entries) {
  if (!bkAttach(file, "rwc")) return {
    ok: !1,
    why: "attach failed"
  };
  try {
    const t = bkQuery("SELECT count(*) AS n FROM ozqbk.sqlite_master");
    if (!t || 0 !== Number(t[0] && t[0].n)) return {
      ok: !1,
      why: "not empty"
    };
    bkQuery("CREATE TABLE ozqbk.games (gid TEXT PRIMARY KEY, updated TEXT, json TEXT)");
    for (const part of chunks(entries)) {
      const args = [];
      for (const e of part) args.push(e.gid, e.u, e.text);
      bkQuery(`INSERT INTO ozqbk.games (gid, updated, json) VALUES ${marks(part.length, "(?,?,?)")}`, ...args);
    }
    const rows = bkQuery("SELECT gid, updated, json FROM ozqbk.games") || [], want = new Map(entries.map(e => [ e.gid, e ]));
    let same = 0;
    for (const r of rows) {
      const w = want.get(String(r.gid));
      w && String(r.updated) === w.u && r.json === w.text && same++;
    }
    if (rows.length !== entries.length || same !== entries.length) return bkQuery("DROP TABLE IF EXISTS ozqbk.games"), 
    {
      ok: !1,
      why: `read-back: ${same}/${entries.length} identical`
    };
    let chars = 0;
    for (const e of entries) chars += e.text.length;
    return {
      ok: !0,
      chars: chars,
      path: bkFile()
    };
  } finally {
    bkDetach();
  }
}

const DEFAULT_HOTKEYS = {
  catPrev: "Minus",
  catNext: "Equals",
  chartPrev: "BracketLeft",
  chartNext: "BracketRight",
  pagePrev: "Comma",
  pageNext: "Period",
  openHof: "KeyH",
  openOptions: "KeyO",
  chartsMode: "KeyC",
  leadersMode: "KeyL",
  mapMode: "KeyM",
  relationsMode: "KeyR",
  leadersCompare: "KeyV",
  leadersGrouped: "KeyG",
  leadersSelectAll: "KeyA",
  leadersStatGroups: "KeyS",
  turnPrev: "SemiColon",
  turnNext: "Quote",
  playPause: "Slash",
  playSlower: "KeyJ",
  playFaster: "KeyK"
}, HOTKEY_SLOT_KEYS = [ "catPrev", "catNext", "chartPrev", "chartNext", "pagePrev", "pageNext", "openHof", "openOptions", "chartsMode", "leadersMode", "relationsMode", "mapMode", "leadersCompare", "leadersGrouped", "leadersSelectAll", "leadersStatGroups", "turnPrev", "turnNext", "playPause", "playSlower", "playFaster" ], ENGINE_WATCHED_ACTIONS = [ "unit-heal", "unit-fortify", "unit-sleep", "unit-alert", "unit-auto-explore", "unit-move", "unit-ranged-attack", "unit-skip-turn", "open-greatworks", "open-techs", "open-civics", "open-traditions", "open-rankings", "open-attributes", "open-civilopedia", "open-advisors", "open-legacies", "open-religion", "open-trade", "open-ozq-chronicle", "quick-save", "quick-load", "toggle-grid-layer", "toggle-yields-layer", "toggle-resources-layer", "toggle-frame-stats", "next-action", "keyboard-enter", "text-to-speech-keyboard", "keyboard-inspect-tooltip" ], ENGINE_NO_SKIP_KEYDOWN = {
  "toggle-grid-layer": !0,
  "toggle-yields-layer": !0,
  "toggle-resources-layer": !0,
  "toggle-frame-stats": !0,
  "next-action": !0,
  "keyboard-inspect-tooltip": !0
}, ENGINE_GESTURE_FALLBACK = {
  "unit-heal": [ "KeyH" ],
  "open-greatworks": [ "KeyO" ],
  "open-ozq-chronicle": [ "F2" ]
}, KEY_ID_TO_CODE = {
  KEY_A: "KeyA",
  KEY_B: "KeyB",
  KEY_C: "KeyC",
  KEY_D: "KeyD",
  KEY_E: "KeyE",
  KEY_F: "KeyF",
  KEY_G: "KeyG",
  KEY_H: "KeyH",
  KEY_I: "KeyI",
  KEY_J: "KeyJ",
  KEY_K: "KeyK",
  KEY_L: "KeyL",
  KEY_M: "KeyM",
  KEY_N: "KeyN",
  KEY_O: "KeyO",
  KEY_P: "KeyP",
  KEY_Q: "KeyQ",
  KEY_R: "KeyR",
  KEY_S: "KeyS",
  KEY_T: "KeyT",
  KEY_U: "KeyU",
  KEY_V: "KeyV",
  KEY_W: "KeyW",
  KEY_X: "KeyX",
  KEY_Y: "KeyY",
  KEY_Z: "KeyZ",
  KEY_0: "Digit0",
  KEY_1: "Digit1",
  KEY_2: "Digit2",
  KEY_3: "Digit3",
  KEY_4: "Digit4",
  KEY_5: "Digit5",
  KEY_6: "Digit6",
  KEY_7: "Digit7",
  KEY_8: "Digit8",
  KEY_9: "Digit9",
  KEY_NP_0: "NumPad0",
  KEY_NP_1: "NumPad1",
  KEY_NP_2: "NumPad2",
  KEY_NP_3: "NumPad3",
  KEY_NP_4: "NumPad4",
  KEY_NP_5: "NumPad5",
  KEY_NP_6: "NumPad6",
  KEY_NP_7: "NumPad7",
  KEY_NP_8: "NumPad8",
  KEY_NP_9: "NumPad9",
  KEY_NP_MULTIPLY: "NumpadMultiply",
  KEY_NP_PLUS: "NumpadAdd",
  KEY_NP_MINUS: "NumpadSubtract",
  KEY_NP_DECIMAL: "NumpadDecimal",
  KEY_NP_DIVIDE: "NumpadDivide",
  KEY_LEFT: "ArrowLeft",
  KEY_RIGHT: "ArrowRight",
  KEY_UP: "ArrowUp",
  KEY_DOWN: "ArrowDown",
  KEY_COMMA: "Comma",
  KEY_PERIOD: "Period",
  KEY_LBRACKET: "BracketLeft",
  KEY_RBRACKET: "BracketRight",
  KEY_SLASH: "Slash",
  KEY_SEMICOLON: "SemiColon",
  KEY_MINUS: "Minus",
  KEY_PLUS: "Equals",
  KEY_TILDE: "Backquote",
  KEY_BACKSLASH: "Backslash",
  KEY_QUOTE: "Quote",
  KEY_SPACE: "Space",
  KEY_TAB: "Tab",
  KEY_ESCAPE: "Escape",
  KEY_RETURN: "Enter",
  KEY_BACKSPACE: "Backspace",
  KEY_DELETE: "Delete",
  KEY_INSERT: "Insert",
  KEY_HOME: "Home",
  KEY_END: "End",
  KEY_PAGEUP: "PageUp",
  KEY_PAGEDOWN: "PageDown",
  KEY_F1: "F1",
  KEY_F2: "F2",
  KEY_F3: "F3",
  KEY_F4: "F4",
  KEY_F5: "F5",
  KEY_F6: "F6",
  KEY_F7: "F7",
  KEY_F8: "F8",
  KEY_F9: "F9",
  KEY_F10: "F10",
  KEY_F11: "F11",
  KEY_F12: "F12"
}, W3C_TO_GAMEFACE_CODE = {
  Equal: "Equals",
  Semicolon: "SemiColon",
  Numpad0: "NumPad0",
  Numpad1: "NumPad1",
  Numpad2: "NumPad2",
  Numpad3: "NumPad3",
  Numpad4: "NumPad4",
  Numpad5: "NumPad5",
  Numpad6: "NumPad6",
  Numpad7: "NumPad7",
  Numpad8: "NumPad8",
  Numpad9: "NumPad9"
};

function toGamefaceCode(code) {
  return code ? W3C_TO_GAMEFACE_CODE[code] || code : "";
}

let engineMap = {
  actionToCodes: Object.create(null),
  actionToLabels: Object.create(null),
  codeToActions: Object.create(null),
  boundCodes: Object.create(null),
  updated: 0,
  source: "init"
}, cachedHotkeys = null, inputBindedListenerInstalled = !1, inputActionBindedTimer = null;

function invalidateHotkeysCache() {
  cachedHotkeys = null;
}

function actionMarksKeydownSkip(actionName) {
  return !(!actionName || ENGINE_NO_SKIP_KEYDOWN[actionName]);
}

function keyIdToCode(keyId) {
  if (null == keyId || "" === keyId || 0 === keyId || -1 === keyId) return "";
  if ("string" == typeof keyId) {
    if (KEY_ID_TO_CODE[keyId]) return KEY_ID_TO_CODE[keyId];
    if (0 === keyId.indexOf("KEY_") && KEY_ID_TO_CODE[keyId]) return KEY_ID_TO_CODE[keyId];
    if (0 === keyId.indexOf("Key") || 0 === keyId.indexOf("Digit") || 0 === keyId.indexOf("Arrow") || 0 === keyId.indexOf("Numpad") || 0 === keyId.indexOf("NumPad") || keyId.length >= 2 && "F" === keyId.charAt(0) && keyId.charAt(1) >= "1" && keyId.charAt(1) <= "9") return toGamefaceCode(keyId);
    if (1 === keyId.length) {
      const u = keyId.toUpperCase();
      if (u >= "A" && u <= "Z") return "Key" + u;
      if (u >= "0" && u <= "9") return "Digit" + u;
      if ("`" === u || "~" === u) return "Backquote";
    }
    return KEY_ID_TO_CODE["KEY_" + keyId] || "";
  }
  if ("number" == typeof keyId) try {
    if ("undefined" != typeof InputKeys && InputKeys) {
      const rev = InputKeys[keyId];
      if ("string" == typeof rev && rev) {
        if (KEY_ID_TO_CODE[rev]) return KEY_ID_TO_CODE[rev];
        if (0 === rev.indexOf("KEY_")) return KEY_ID_TO_CODE[rev] || "";
      }
      const names = Object.keys(InputKeys);
      for (let i = 0; i < names.length; i++) {
        const n = names[i];
        if (!(n.charAt(0) >= "0" && n.charAt(0) <= "9") && InputKeys[n] === keyId) {
          if (KEY_ID_TO_CODE[n]) return KEY_ID_TO_CODE[n];
          if (0 === n.indexOf("KEY_")) return KEY_ID_TO_CODE[n] || "";
        }
      }
    }
  } catch (e) {}
  return "";
}

function gestureDisplayToCode(disp) {
  if (null == disp || "string" != typeof disp) return "";
  let s = disp.trim();
  if (!s) return "";
  if (s.indexOf("+") >= 0) {
    const parts = s.split("+");
    if (s = (parts[parts.length - 1] || "").trim(), !s) return "";
  }
  const fm = /^F([1-9]|1[0-2])$/i.exec(s);
  if (fm) return "F" + fm[1];
  if ("~" === s || "`" === s) return "Backquote";
  if (1 === s.length) return keyIdToCode(s);
  const named = {
    Space: "Space",
    Tab: "Tab",
    Esc: "Escape",
    Escape: "Escape",
    Enter: "Enter",
    Return: "Enter",
    Backspace: "Backspace",
    Delete: "Delete",
    Insert: "Insert",
    Home: "Home",
    End: "End",
    PageUp: "PageUp",
    PageDown: "PageDown",
    Left: "ArrowLeft",
    Right: "ArrowRight",
    Up: "ArrowUp",
    Down: "ArrowDown"
  };
  return named[s] ? named[s] : KEY_ID_TO_CODE[s] ? KEY_ID_TO_CODE[s] : KEY_ID_TO_CODE["KEY_" + s] ? KEY_ID_TO_CODE["KEY_" + s] : keyIdToCode(s);
}

function engineCodesForAction(name) {
  if (!name) return [];
  const live = engineMap.actionToCodes[name];
  if (live && live.length) return live.slice();
  const fb = ENGINE_GESTURE_FALLBACK[name];
  return fb ? fb.slice() : [];
}

const keydownPresses = Object.create(null);

const EAT_WORLD_ENGINE_ACTIONS = [ "keyboard-nav-left", "keyboard-nav-right", "keyboard-nav-up", "keyboard-nav-down", "cycle-prev", "cycle-next" ];

const UNMET_LEVELS = [ "show", "anon", "hide", "strict" ], DEFAULT_SETTINGS = {
  unmet: "hide",
  unitFog: !0,
  milRivals: !0,
  gameLog: !1,
  dock: !0,
  pauseMenu: !0,
  storageWarnings: !0,
  hotkeys: Object.assign({}, DEFAULT_HOTKEYS)
};

function normalizeHotkeys(raw) {
  const out = Object.assign({}, DEFAULT_HOTKEYS);
  if (!raw || "object" != typeof raw) return out;
  "chartsMode" in raw || "KeyC" !== raw.leadersCompare || (raw = Object.assign({}, raw, {
    leadersCompare: ""
  }));
  const stored = Object.create(null);
  for (let i = 0; i < HOTKEY_SLOT_KEYS.length; i++) {
    const k = HOTKEY_SLOT_KEYS[i], v = raw[k];
    "string" == typeof v && v && (out[k] = toGamefaceCode(v), stored[out[k]] = !0);
  }
  for (let i = 0; i < HOTKEY_SLOT_KEYS.length; i++) {
    const k = HOTKEY_SLOT_KEYS[i], v = raw[k];
    "string" == typeof v && v || !stored[out[k]] || (out[k] = "");
  }
  return out;
}

function formatHotkeyCode(code) {
  if (!code) return "?";
  const pretty = {
    BracketLeft: "[",
    BracketRight: "]",
    Comma: ",",
    Period: ".",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
    Space: "Space",
    Tab: "Tab",
    Escape: "Esc",
    Minus: "-",
    Equals: "=",
    Equal: "=",
    SemiColon: ";",
    Semicolon: ";",
    Quote: "'",
    Backslash: "\\",
    Slash: "/",
    Backquote: "`",
    IntlBackslash: "\\",
    InternationalBackslash: "\\"
  };
  if (code in pretty) return pretty[code];
  if (0 === code.indexOf("Key") && 4 === code.length) return code.charAt(3);
  if (0 === code.indexOf("Digit")) return code.slice(5);
  const np = /^Num[Pp]ad(.+)$/.exec(code);
  if (np) {
    const rest = np[1];
    if (1 === rest.length && rest >= "0" && rest <= "9") return "Num" + rest;
    return {
      Add: "Num+",
      Subtract: "Num-",
      Multiply: "Num*",
      Divide: "Num/",
      Decimal: "Num.",
      Enter: "NumEnter",
      Backspace: "NumBksp"
    }[rest] || "Num" + rest;
  }
  return code;
}

let cachedSettings = null, pendingSettingsObj = null;

function settingsSaved() {
  pendingSettingsObj && (err("pending settings saved"), pendingSettingsObj = null);
}

function unmetLevel(raw) {
  return raw && UNMET_LEVELS.indexOf(raw.unmet) >= 0 ? raw.unmet : raw && !1 === raw.fog ? "show" : DEFAULT_SETTINGS.unmet;
}

function readSettings() {
  if (!cachedSettings) try {
    const raw = pendingSettingsObj || (loadShared().container || {}).settings || {}, s = Object.assign({}, DEFAULT_SETTINGS, raw);
    s.unmet = unmetLevel(raw), delete s.fog, s.hotkeys = normalizeHotkeys(raw.hotkeys), 
    cachedSettings = s;
  } catch (e) {
    return Object.assign({}, DEFAULT_SETTINGS, {
      hotkeys: Object.assign({}, DEFAULT_HOTKEYS)
    });
  }
  return Object.assign({}, cachedSettings, {
    hotkeys: Object.assign({}, cachedSettings.hotkeys)
  });
}

function uiIconCss(id, context) {
  if (null == id || "" === id) return "";
  try {
    if ("undefined" != typeof UI) {
      if ("function" == typeof UI.getIconCSS) {
        const css = null != context && "" !== context ? UI.getIconCSS(id, context) : UI.getIconCSS(id);
        if (css && "url('')" !== css && 'url("")' !== css && "none" !== css) return css;
      }
      if ("function" == typeof UI.getIconURL) {
        const url = null != context && "" !== context ? UI.getIconURL(id, context) : UI.getIconURL(id);
        if (url && String(url).indexOf("unknown") < 0) return "url('" + url + "')";
      }
    }
  } catch (e) {}
  return "";
}

const MB = 1048576;

function storageLimit(keeperLimitBytes) {
  return keeperLimitBytes > 0 ? keeperLimitBytes : 12582912;
}

function storageLineBytes(level, keeperLimitBytes) {
  const limit = storageLimit(keeperLimitBytes);
  return level >= 3 ? limit : level >= 2 ? limit - .1 * MB : limit - .2 * MB;
}

function storageClearBytes(level, bytes, keeperLimitBytes) {
  return Math.max(0, bytes - storageLineBytes(level, keeperLimitBytes) + (level < 3 ? 1 : 0));
}

function storagePrecise(bytes, keeperLimitBytes) {
  const limit = storageLimit(keeperLimitBytes);
  return bytes >= limit - 524288 && bytes <= limit + .3 * MB;
}

function fmtStoredSize(bytes, precise, up) {
  if (precise) {
    return L("LOC_CHRONICLE_HOF_SIZE_MB", ((up ? Math.ceil(bytes / MB * 100 - 1e-9) : Math.round(bytes / MB * 100)) / 100).toFixed(2));
  }
  const kb = Math.max(1, up ? Math.ceil(bytes / 1024) : Math.round(bytes / 1024));
  if (kb < 1024) return L("LOC_CHRONICLE_HOF_SIZE_KB", kb);
  return L("LOC_CHRONICLE_HOF_SIZE_MB", (up ? Math.ceil(bytes / MB * 10 - 1e-9) / 10 : bytes / MB).toFixed(1));
}

function storedLine(bytes, keeperLimitBytes) {
  const p = storagePrecise(bytes, keeperLimitBytes);
  return keeperLimitBytes > 0 ? L("LOC_CHRONICLE_HOF_STORED_KEEPER", fmtStoredSize(bytes, p), fmtStoredSize(keeperLimitBytes, p)) : L("LOC_CHRONICLE_HOF_STORED", fmtStoredSize(bytes, p));
}

function deleteNeedText(key, level, bytes, keeperLimitBytes) {
  const p = storagePrecise(bytes, keeperLimitBytes);
  return L(key, fmtStoredSize(storageClearBytes(level, bytes, keeperLimitBytes), p, !0));
}

function keeperLimitLine(keeperLimitBytes, bytes) {
  return L("LOC_CHRONICLE_STORAGE_KEEPER_LIMIT", fmtStoredSize(keeperLimitBytes, storagePrecise(bytes, keeperLimitBytes)));
}

function storageWarningLine(level, bytes, keeperLimitBytes) {
  const why = keeperLimitBytes > 0 ? keeperLimitLine(keeperLimitBytes, bytes) : L("LOC_CHRONICLE_STORAGE_OWN_LIMIT", fmtStoredSize(12582912, storagePrecise(bytes, 0))), clear = deleteNeedText("LOC_CHRONICLE_STORAGE_CLEAR_NEED", 1, bytes, keeperLimitBytes);
  return why + "[N]" + (level >= 2 ? clear : L("LOC_CHRONICLE_STORAGE_SOFT_SUGGEST") + "[N]" + clear);
}

let storageDialogKind = null;

function showStorageDialog(title, body, manage, what) {
  if (storageDialogKind) return;
  storageDialogKind = title === L("LOC_CHRONICLE_SAVE_REFUSED_TITLE") ? "stopped" : "warning";
  const manageLabel = L("LOC_CHRONICLE_SAVE_REFUSED_MANAGE");
  import("/core/ui/dialog-box/manager-dialog-box.js").then(m => {
    m.DialogBoxManager.createDialog_MultiOption({
      title: title,
      body: body,
      canClose: !0,
      options: manage ? [ {
        actions: [ "accept" ],
        label: manageLabel,
        callback: openHistoryManage
      } ] : []
    }), whenStorageDialogBuilt(manage ? manageLabel : null, what);
  }).catch(e => {
    storageDialogKind = null, err(`${what} failed: ${e && e.message}`);
  });
}

const STORAGE_DIALOG_ID = "ozq-chronicle-storage-dialog", LIFT_Z = "1000000";

let liftedHost = null;

function isBody(node) {
  return !!node && "body" === String(node.tagName).toLowerCase();
}

function inDocument(node) {
  for (let p = node; p; p = p.parentElement) if (isBody(p)) return !0;
  return !1;
}

function restoreDialogHost() {
  liftedHost && (liftedHost.el.style.zIndex = liftedHost.z, liftedHost.el.style.position = liftedHost.pos, 
  liftedHost = null);
}

function whenStorageDialogBuilt(caption, what) {
  let frames = 0;
  const tick = () => {
    let btn = null, dlg = null;
    try {
      const all = document.querySelectorAll("screen-dialog-box");
      if (caption) {
        for (const b of document.querySelectorAll("screen-dialog-box fxs-button")) b.getAttribute("caption") === caption && (btn = b);
        for (let p = btn; p; p = p.parentElement) if ("screen-dialog-box" === String(p.tagName).toLowerCase()) {
          dlg = p;
          break;
        }
      } else all.length && (dlg = all[all.length - 1]);
    } catch (e) {}
    if (!dlg) return void (frames++ < 120 ? requestAnimationFrame(tick) : (storageDialogKind = null, 
    err(`${what}: dialog not found to lift`)));
    const gone = () => {
      inDocument(dlg) ? setTimeout(gone, 250) : storageDialogKind = null;
    };
    setTimeout(gone, 250);
    try {
      dlg.getAttribute("id") || dlg.setAttribute("id", STORAGE_DIALOG_ID), noteOverlayOpened(dlg.getAttribute("id")), 
      function(dlg, what) {
        let host = dlg;
        for (;host.parentElement && !isBody(host.parentElement); ) host = host.parentElement;
        if (!isBody(host.parentElement)) return void err(`${what}: dialog host not under body; not lifted`);
        if (liftedHost && liftedHost.el !== host && restoreDialogHost(), !liftedHost) {
          liftedHost = {
            el: host,
            z: host.style.zIndex,
            pos: host.style.position,
            dialogs: new Set
          };
          let pos = "";
          try {
            pos = getComputedStyle(host).position;
          } catch (e) {}
          pos && "static" !== pos || (host.style.position = "relative"), host.style.zIndex = LIFT_Z;
        }
        const lifted = liftedHost;
        lifted.dialogs.add(dlg);
        const watch = () => {
          liftedHost === lifted && (inDocument(dlg) ? setTimeout(watch, 250) : (lifted.dialogs.delete(dlg), 
          lifted.dialogs.size || restoreDialogHost()));
        };
        setTimeout(watch, 250);
      }(dlg, what);
    } catch (e) {
      err(`${what}: lift threw ${e && e.message}`);
    }
    btn && (btn.style.width = "auto", btn.style.minWidth = "26rem", btn.style.paddingLeft = "2.5rem", 
    btn.style.paddingRight = "2.5rem", btn.style.justifyContent = "center", btn.style.textAlign = "center");
  };
  requestAnimationFrame(tick);
}

function openHistoryManage() {
  try {
    const hof = globalThis.ozqChronicleHof;
    if (hof && "function" == typeof hof.open) return void hof.open({
      tab: "history",
      manage: !0
    });
    err("open History > Manage: ozqChronicleHof missing");
  } catch (e) {
    err(`open History > Manage threw: ${e && e.message}`);
  }
}

function openHistoryRestore() {
  try {
    const hof = globalThis.ozqChronicleHof;
    if (hof && "function" == typeof hof.open) return void hof.open({
      tab: "history",
      restore: !0
    });
    err("open History > Restore: ozqChronicleHof missing");
  } catch (e) {
    err(`open History > Restore threw: ${e && e.message}`);
  }
}

globalThis.ozqChronicleCommon ? err("evaluated twice — keeping the first published copy") : globalThis.ozqChronicleCommon = {
  chronicleI18n: chronicleI18n,
  L: L,
  metricKeyLabel: function(id) {
    const api = chronicleI18n();
    return api && api.metricLabel && api.metricLabel(id) || "";
  },
  typeDisplayName: function(t) {
    const api = chronicleI18n();
    if (api && "function" == typeof api.typeDisplayName) {
      const n = api.typeDisplayName(t);
      if (n) return n;
    }
    return "";
  },
  prettifyTypeEnglish: function(type) {
    return null == type ? "" : String(type).replace(/^[A-Z]+_/, "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  },
  isResolvedLoc: isResolvedLoc,
  resolveTypeNameOrNull: function(table, type) {
    if (null == type || "" === type) return null;
    const t = String(type);
    try {
      if ("undefined" != typeof GameInfo && GameInfo[table]) {
        const def = GameInfo[table].lookup(t);
        if (def && def.Name) {
          const n = Locale.compose(def.Name);
          if (isResolvedLoc(n, def.Name)) return n;
        }
      }
    } catch (e) {}
    try {
      if ("undefined" != typeof Locale && "function" == typeof Locale.compose) {
        const key = "LOC_" + t + "_NAME", n = Locale.compose(key);
        if (isResolvedLoc(n, key)) return n;
      }
    } catch (e) {}
    return function(table, type) {
      const key = DLC_NAME_TABLES[table], data = "undefined" != typeof globalThis ? globalThis.ozqChronicleDlcNames : null, names = key && data && data[key] && data[key][type];
      if (!names) return null;
      const api = chronicleI18n();
      return (api && "function" == typeof api.pickPair ? api.pickPair(names) : names.en) || null;
    }(table, t);
  },
  PANEL_PAD_X: 36,
  PANEL_BOX: PANEL_BOX,
  HEADER_BOX: "display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:16px;flex-shrink:0;width:100%;min-width:0;box-sizing:border-box",
  TITLE_COL_ROW: "display:flex;flex-direction:row;align-items:flex-end;min-width:0;overflow:hidden;flex:1 1 auto",
  TITLE_TEXT: "font-size:1.8rem;color:#F0E6D2;flex-shrink:0;line-height:1.2;margin-right:20px",
  HEADER_ACTIONS: "display:flex;align-items:center;flex-shrink:0;margin-left:16px",
  CHART_SRC: "fs://game/core/ui/external/chart-js/chart.js",
  makeNativeButton: makeNativeButton,
  highlightButton: function(button, active) {
    const label = button.querySelector(".ozq-btn-label");
    label && (label.style.color = active ? "#FFD98A" : "#E8E2D0"), button.style.opacity = active ? "1" : "0.72";
  },
  makeSettingsButton: function(opts) {
    opts = opts || {};
    const button = makeNativeButton(L("LOC_CHRONICLE_OPT_BUTTON"), () => {
      try {
        const api = "undefined" != typeof globalThis && globalThis.ozqChronicleOptions || "undefined" != typeof window && window.ozqChronicleOptions;
        api && "function" == typeof api.open && api.open({
          onClose: opts.onClose || null
        });
      } catch (e) {}
    }, {
      id: opts.id
    });
    button.style.opacity = "0.72";
    const label = button.querySelector(".ozq-btn-label");
    return label && (label.style.color = "#E8E2D0"), button;
  },
  uiIconCss: uiIconCss,
  leaderIconCss: function(leaderType) {
    return leaderType && (uiIconCss(leaderType, "CIRCLE_MASK") || uiIconCss(leaderType)) || "";
  },
  CANCEL_ACTIONS: [ "cancel", "keyboard-escape", "mousebutton-right", "sys-menu" ],
  isPressFinished: isPressFinished,
  installFrontInputHandler: function(handler) {
    handler && !wantedHandlers.has(handler) && (0 === wantedHandlers.size && recheckCursorCamera(!0), 
    wantedHandlers.add(handler), syncFrontInputHandlers());
  },
  removeFrontInputHandler: function(handler) {
    handler && wantedHandlers.has(handler) && (wantedHandlers.delete(handler), syncFrontInputHandlers(), 
    0 === wantedHandlers.size && recheckCursorCamera(!1));
  },
  scheduleInstall: function(install) {
    const tick = () => {
      document.body ? install() : "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", install, {
        once: !0
      }) : requestAnimationFrame(tick);
    };
    tick();
  },
  noteOverlayOpened: noteOverlayOpened,
  isTopOverlay: function(id) {
    if (!document.getElementById(id)) return !1;
    let topId = null, topSeq = -1;
    return overlayOpenSeq.forEach((seq, otherId) => {
      seq > topSeq && document.getElementById(otherId) && (topSeq = seq, topId = otherId);
    }), topId === id;
  },
  forgetOverlay: function(id) {
    overlayOpenSeq.delete(id);
  },
  observeBody: function(callback) {
    const observer = new MutationObserver(callback);
    return observer.observe(document.body, {
      childList: !0,
      subtree: !0
    }), observer;
  },
  forColorblind: function(base, variants) {
    return variants && variants[COLORBLIND_MODE] || base;
  },
  makeCanvasKeepAlive: function(touches, isShown) {
    let raf = 0;
    const tick = () => {
      if (raf = 0, isShown()) {
        for (const [c, fill] of touches) {
          if (!(c.width >= 1 && c.height >= 1)) continue;
          const ctx = c.getContext("2d");
          ctx && (fill ? (ctx.fillStyle = fill, ctx.fillRect(0, 0, 1, 1)) : ctx.clearRect(0, 0, 1, 1));
        }
        raf = requestAnimationFrame(tick);
      }
    };
    return {
      start() {
        raf || (raf = requestAnimationFrame(tick));
      },
      stop() {
        raf && (cancelAnimationFrame(raf), raf = 0);
      }
    };
  },
  isSyntheticReligionLabel: isSyntheticReligionLabel,
  extractUgcPayload: extractUgcPayload,
  resolvePlayerReligionName: function(playerRel) {
    if (!playerRel || "function" != typeof playerRel.getReligionName) return null;
    let raw = null;
    try {
      raw = playerRel.getReligionName();
    } catch (e) {
      return null;
    }
    if (null == raw) return null;
    const s = String(raw).trim();
    if (!s) return null;
    const ugc = extractUgcPayload(s);
    return ugc && !isSyntheticReligionLabel(ugc) ? ugc : isSyntheticReligionLabel(s) ? null : s;
  },
  makeIsMajorPid: function(getStore, isLive = () => !0) {
    return function(pid) {
      const n = Number(pid);
      try {
        if (isLive() && "undefined" != typeof Players && "function" == typeof Players.get) {
          const p = Players.get(n);
          if (p && null != p.isMajor) return !!p.isMajor;
        }
      } catch (e) {}
      try {
        const store = getStore();
        if (store && store.meta && store.meta.players) {
          const m = store.meta.players[n] || store.meta.players[String(n)];
          if (m && null != m.isMajor) return !!m.isMajor;
          if (m) return !0;
        }
      } catch (e) {}
      return !1;
    };
  },
  localPlayerId: function() {
    try {
      const id = GameContext.localPlayerID;
      if (null != id && id >= 0) return Number(id);
      const obs = GameContext.localObserverID, pure = "undefined" != typeof PlayerIds ? PlayerIds.OBSERVER_ID : null;
      if (null != obs && obs >= 0 && obs !== pure) return Number(obs);
    } catch (e) {}
    return -1;
  },
  cityYields: function(c) {
    const out = {}, y = c && c.Yields;
    if (!y) return out;
    const put = (key, read) => {
      try {
        const v = read();
        null == v || isNaN(v) || (out[key] = Math.round(10 * v) / 10);
      } catch (e) {}
    };
    return "function" == typeof y.getNetYield && (put("pr", () => y.getNetYield(YieldTypes.YIELD_PRODUCTION)), 
    put("g", () => y.getNetYield(YieldTypes.YIELD_GOLD)), put("sc", () => y.getNetYield(YieldTypes.YIELD_SCIENCE)), 
    put("cu", () => y.getNetYield(YieldTypes.YIELD_CULTURE)), put("fd", () => y.getNetYield(YieldTypes.YIELD_FOOD))), 
    "function" == typeof y.getYield && put("hp", () => y.getYield(YieldTypes.YIELD_HAPPINESS)), 
    out;
  },
  cityUrbanDistricts: function(c) {
    try {
      const ids = c && c.Districts && c.Districts.getIdsOfType(DistrictTypes.URBAN);
      return ids ? ids.length : null;
    } catch (e) {
      return null;
    }
  },
  SHARED_KEY: "modSettings",
  SUB_KEY: SUB_KEY,
  SCHEMA: 3,
  LEGACY_KEYS: LEGACY_KEYS,
  RESCUE_CAP: 131072,
  freshContainer: freshContainer,
  migrateContainer: migrateContainer,
  mergeContainers: mergeContainers,
  foldSchema1: foldSchema1,
  loadShared: loadShared,
  saveShared: saveShared,
  serialiseShared: serialiseShared,
  writeShared: writeShared,
  settingsKeeper: settingsKeeper,
  keeperStatus: keeperStatus,
  isQuotaError: function(e) {
    return !!e && ("QuotaExceededError" === e.name || 22 === e.code);
  },
  GAME_FORMAT: 2,
  encodeGame: encodeGame,
  decodeGame: decodeGame,
  forgetEncodedAge: forgetEncodedAge,
  gameSummaryView: gameSummaryView,
  storedGameBytes: function(g, gid) {
    try {
      if (!g || "object" != typeof g) return 0;
      if (null != gid && gid === liveGameId) return encodeGameJson(g).length;
      const hit = storedLen.get(g);
      if (hit && hit.u === g.updated) return hit.len;
      const len = pastGameJson(g).length;
      return storedLen.set(g, {
        u: g.updated,
        len: len
      }), len;
    } catch (e) {
      return 0;
    }
  },
  PACKED_FORMAT: PACKED_FORMAT,
  SUMMARY_FIELDS: SUMMARY_FIELDS,
  metaLocalPid: metaLocalPid,
  packGame: packGame,
  hasGameData: hasGameData,
  mapLogOf: mapLogOf,
  mapLogState: mapLogState,
  mapLogAdvance: mapLogAdvance,
  mapLogPut: mapLogPut,
  mapLogGraft: function(dst, src, ci, t) {
    const from = mapLogOf(src);
    if (!from) return;
    const j = mapLogFrameAfter(src, from, ci, t);
    if (j >= from.f.length) return;
    const to = mapLogOf(dst) || (dst.mp = {
      w: from.w,
      h: from.h,
      f: [],
      l: {}
    }), st = {
      fi: -1,
      L: {}
    };
    for (let i = j; i < from.f.length; i++) {
      mapLogAdvance(from, st, i);
      const values = {};
      for (const id in st.L) {
        const v = from.l[id].v, cur = st.L[id];
        if (cur instanceof Map) {
          const m = new Map;
          for (const [k, c] of cur) m.set(k, v[c - 1]);
          values[id] = m;
        } else values[id] = Array.from(cur, c => c ? v[c - 1] : null);
      }
      mapLogPut(to, from.f[i], {
        values: values,
        rc: from.rc,
        ic: from.ic
      });
    }
  },
  mapLogSeal: function(mp) {
    if (!mp || "object" != typeof mp || "string" == typeof mp.m || !Array.isArray(mp.f)) return !1;
    const n = mp.f.length, prev = mapSealed.get(mp);
    if (n - 1 - (prev ? prev.c : 0) < 10) return !1;
    const c = n - 1, head = {
      w: mp.w,
      h: mp.h,
      f: mp.f.slice(0, c),
      l: {}
    }, vl = {};
    for (const id in mp.l) {
      const lay = mp.l[id];
      if ((lay.s || 0) >= c) continue;
      const d = {};
      for (const j in lay.d) Number(j) < c && (d[j] = lay.d[j]);
      head.l[id] = Object.assign({}, lay, {
        d: d
      }), vl[id] = lay.v.length;
    }
    return mapSealed.set(mp, {
      c: c,
      m: packMapBlock(head),
      vl: vl
    }), !0;
  },
  mapLogStored: mapLogStored,
  mapGuessAreas: function(w, h, ownerOf, centres) {
    const n = w * h, out = new Int32Array(n).fill(-1), near = mapNearestSettlement(w, h, ownerOf, centres);
    for (let i = 0; i < n; i++) out[i] = near(i);
    return out;
  },
  SIZE_BANDS: SIZE_BANDS,
  SIZE_BAND_CODES: SIZE_BAND_CODES,
  popBand: function(p) {
    return null == p ? null : SIZE_BAND_CODES.find(c => p <= SIZE_BANDS[c].hi);
  },
  sizeBandLabel: function(code) {
    const b = SIZE_BANDS[code];
    return b ? b.hi === 1 / 0 ? `${b.lo}+` : `${b.lo}–${b.hi}` : "";
  },
  AMOUNT_DEPTH: 10,
  AMOUNT_LAYER: "amt",
  AMOUNT_STRIDE: 8,
  SETTLEMENT_AMOUNTS: SETTLEMENT_AMOUNTS,
  mapAmounts: function(mp, L, id) {
    if ("urb" === id) return mapUrbanCounts(mp, L);
    const out = new Map, cur = L && L.amt, lay = mp && mp.l.amt, k = SETTLEMENT_AMOUNTS.findIndex(m => m.id === id);
    if (!cur || !lay || k < 0) return out;
    for (const [key, c] of cur) c && key % 8 === k && out.set((key - k) / 8, lay.v[c - 1]);
    return out;
  },
  mapUrbanCounts: mapUrbanCounts,
  mapLayerValue: mapLayerValue,
  mapRoundAmount: function(v) {
    return null != v && isFinite(v) ? Math.round(v) : null;
  },
  mapAmountOrder: function(keys, valueOf) {
    return [ ...keys ].map(i => [ i, valueOf(i) ]).filter(([, v]) => null != v).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  },
  hofSummaryView: function(e) {
    if (e && "object" == typeof e && e.f === PACKED_FORMAT) {
      const head = packedHead(e), pid = metaLocalPid(head.meta);
      return null != pid ? packedSummaryView(e, head, pid, SUMMARY_FIELDS) : decodeGame(e);
    }
    const pid = metaLocalPid(e && e.meta);
    return null != pid ? gameSummaryView(e, pid, SUMMARY_FIELDS) : decodeGame(e);
  },
  relPairKey: (a, b) => a < b ? b36(a) + b36(b) : b36(b) + b36(a),
  relPairPids: k => [ parseInt(k[0], 36), parseInt(k[1], 36) ],
  RELATIONS_LOG: RELATIONS_LOG,
  SUZERAIN_LOG: SUZERAIN_LOG,
  turnLogState: turnLogState,
  turnLogPut: function(log, turn, now, kind) {
    log = log || {};
    const entry = kind.diff(turnLogState(log, turn - 1, kind), now), first = !Object.keys(log).some(k => Number(k) < turn);
    return entry || first ? log[turn] = entry : delete log[turn], log;
  },
  FORK_SEP: "~",
  campaignBranchIds: campaignBranchIds,
  nextForkId: function(c, rootId) {
    const pre = rootId + "~";
    let n = c && c.fk && Number(c.fk[rootId]) > 0 ? Number(c.fk[rootId]) : 0;
    for (const gid in c && c.games || {}) if (0 === gid.indexOf(pre)) {
      const k = Number(gid.slice(pre.length));
      k > n && (n = k);
    }
    return c && (c.fk = Object.assign({}, c.fk, {
      [rootId]: n + 1
    })), pre + (n + 1);
  },
  forkNumber: function(gid) {
    const at = String(gid).lastIndexOf("~"), n = at >= 0 ? Number(String(gid).slice(at + 1)) : NaN;
    return Number.isInteger(n) && n > 0 ? n : null;
  },
  tfAt: tfAt,
  svAt: svAt,
  pickPath: function(c, rootId, rootStore, P, fpNow) {
    if (!isDecodedGame(rootStore)) throw new Error(`path ${rootId} cannot be read`);
    const ids = campaignBranchIds(c, rootId);
    if (ids.length <= 1 && !lastRowPos(rootStore)) return {
      kind: "none"
    };
    const info = ids.map(id => {
      const g = id === rootId ? rootStore : decodeGame(c.games[id]);
      if (!isDecodedGame(g)) throw new Error(`path ${id} cannot be read`);
      const sv = void 0 !== svAt(g, P.a, P.t)[fpNow], last = lastRowPos(g);
      return {
        id: id,
        g: g,
        last: last,
        sv: sv,
        match: sv || fpNow === tfAt(g, P.a, P.t),
        held: decidedAtEnd(g, last)
      };
    }), behind = info.filter(x => !x.last || posCmp(x.last, P) <= 0), past = info.filter(x => behind.indexOf(x) < 0), endsHere = behind.filter(x => x.last && 0 === posCmp(x.last, P)), matched = info.filter(x => x.match), matchedBehind = matched.filter(x => behind.indexOf(x) >= 0), pick = matchedBehind.length ? latestOf(matchedBehind) : matched.length ? null : endsHere.length && !past.length ? latestOf(endsHere) : endsHere.length || past.length || !behind.length ? null : latestOf(behind), resume = pick && !pick.held ? pick : null;
    if (resume) return {
      kind: "resume",
      id: resume.id,
      g: resume.g,
      sv: resume.sv
    };
    const cands = matched.length ? matched : endsHere.length || past.length ? endsHere.concat(past) : [ pick ];
    return {
      kind: "replay",
      cands: cands,
      tent: !matched.length && endsHere.length ? latestOf(endsHere) : recentOf(cands)
    };
  },
  replayStep: function(c, cands, guid, P, fpNow, rootId) {
    const live = Object.keys(cands).filter(id => void 0 !== c.games[id]).map(id => ({
      id: id,
      g: cands[id],
      last: lastRowPos(cands[id])
    })), same = live.filter(x => tfAt(x.g, P.a, P.t) === fpNow);
    if (same.length) return {
      kind: "narrow",
      ids: same.map(x => x.id),
      rebase: same.some(x => x.id === guid) ? null : recentOf(same)
    };
    const ended = live.filter(x => !decidedAtEnd(x.g, x.last) && (!x.last || posCmp(x.last, P) < 0 || 0 === posCmp(x.last, P) && !tfAt(x.g, P.a, P.t)));
    if (ended.length) {
      const end = latestOf(ended);
      return {
        kind: "attach",
        rebase: end.id !== guid ? end : null,
        id: end.id,
        parentId: null
      };
    }
    let parent = live.find(x => x.id === guid), rebase = null;
    return !parent && live.length && (parent = rebase = recentOf(live)), {
      kind: "attach",
      rebase: rebase,
      id: null,
      parentId: parent ? parent.id : rootId
    };
  },
  settleStep: function(c, cands, guid, P, rootId) {
    if (Object.keys(cands).some(id => {
      const g = cands[id], r = g && g.meta && g.meta.result, a = r && g.ages && g.ages[r.ageKey];
      return a && null != r.turn && posCmp({
        ci: null != a.ci ? a.ci : -1,
        t: r.turn
      }, P) < 0;
    })) return null;
    const same = Object.keys(cands).filter(id => void 0 !== c.games[id]).map(id => ({
      id: id,
      g: cands[id],
      last: lastRowPos(cands[id])
    })).filter(x => x.last && 0 === posCmp(x.last, P) && decidedAtEnd(x.g, x.last));
    if (same.length) {
      const end = latestOf(same);
      return {
        kind: "attach",
        rebase: end.id !== guid ? end : null,
        id: end.id,
        parentId: null
      };
    }
    const on = cands[guid] && void 0 !== c.games[guid] ? cands[guid] : null, last = on && lastRowPos(on);
    return on && (!last || posCmp(last, P) <= 0) ? {
      kind: "attach",
      rebase: null,
      id: guid,
      parentId: null
    } : {
      kind: "attach",
      rebase: null,
      id: null,
      parentId: on ? guid : rootId
    };
  },
  posCmp: posCmp,
  lastRowPos: lastRowPos,
  truncateGameAt: function(g, ci, t) {
    const out = JSON.parse(JSON.stringify(g && g.mp && "object" == typeof g.mp ? Object.assign({}, g, {
      mp: mapLogStored(g.mp)
    }) : g)), dropped = [];
    for (const ak in out.ages || {}) {
      const a = out.ages[ak], aci = a && null != a.ci ? a.ci : -1;
      if (aci > ci) {
        if (a && a.bd) for (const tk in a.bd) dropped.push(a.bd[tk]);
        delete out.ages[ak];
      } else if (aci === ci && a) for (const key of [ "turns", "tf", "bd", "sv", "dp", "sz" ]) for (const tk in a[key] || {}) Number(tk) > t && ("bd" === key && dropped.push(a.bd[tk]), 
      delete a[key][tk]);
    }
    for (const d of dropped) for (const field in d || {}) {
      const tot = out[field];
      if (tot) for (const pid in d[field]) {
        const row = tot[pid];
        if (row) for (const type in d[field][pid]) {
          const v = (row[type] || 0) - d[field][pid][type];
          v > 0 ? row[type] = v : delete row[type];
        }
      }
    }
    for (const key of [ "tri", "met" ]) for (const k in out[key] || {}) {
      const e = out[key][k], a = e && out.ages && out.ages[e.a];
      (!a || a.ci === ci && null != e.t && e.t > t) && delete out[key][k];
    }
    out.meta && out.meta.result && delete out.meta.result;
    const mp = mapLogOf(out);
    return mp && mapLogCut(mp, mapLogFrameAfter(out, mp, ci, t)), out;
  },
  applySaveCounts: function(g, ak, t, rec, keys, fields) {
    const a = g && g.ages && g.ages[ak];
    if (!a || !rec) return;
    forgetEncodedAge(a);
    const old = a.bd && a.bd[t] || {}, now = rec.d || {};
    for (const [d, sign] of [ [ old, -1 ], [ now, 1 ] ]) for (const field in d) {
      const tot = g[field] || (g[field] = {});
      for (const pid in d[field]) {
        const row = tot[pid] || (tot[pid] = {});
        for (const type in d[field][pid]) {
          const v = (row[type] || 0) + sign * d[field][pid][type];
          v > 0 ? row[type] = v : delete row[type];
        }
      }
    }
    Object.keys(now).length ? (a.bd || (a.bd = {}))[t] = JSON.parse(JSON.stringify(now)) : a.bd && delete a.bd[t];
    const p = a.turns && a.turns[t] && a.turns[t].p;
    if (!p) return;
    const prev = prevRowP(g, ak, t) || {}, n = rec.n || {};
    for (const pid in p) keys.forEach((k, i) => {
      const base = prev[pid] && null != prev[pid][k] ? prev[pid][k] : null, add = typedSum(now, fields[i], pid) + (n[pid] && n[pid][i] || 0);
      null != base || add ? p[pid][k] = (base || 0) + add : delete p[pid][k];
    });
  },
  prevRowP: prevRowP,
  typedSum: typedSum,
  storageLevel: function(bytes, keeperLimitBytes) {
    return bytes > 0 ? keeperLimitBytes > 0 && bytes > storageLineBytes(3, keeperLimitBytes) ? 3 : bytes >= storageLineBytes(2, keeperLimitBytes) ? 2 : bytes >= storageLineBytes(1, keeperLimitBytes) ? 1 : 0 : 0;
  },
  showStorageWarning: function(level, bytes, keeperLimitBytes, why) {
    const name = [ "", "soft", "hard", "over-limit" ][level] || "hard";
    if (level < 3 && !readSettings().storageWarnings) return;
    const title = level >= 3 ? "LOC_CHRONICLE_SAVE_REFUSED_TITLE" : level >= 2 ? "LOC_CHRONICLE_STORAGE_HARD_TITLE" : "LOC_CHRONICLE_STORAGE_SOFT_TITLE", line = level >= 3 ? keeperLimitLine(keeperLimitBytes, bytes) + "[N]" + deleteNeedText("LOC_CHRONICLE_HOF_DELETE_NEED", 3, bytes, keeperLimitBytes) : storageWarningLine(level, bytes, keeperLimitBytes);
    showStorageDialog(L(title), storedLine(bytes, keeperLimitBytes) + "[N][N]" + line, !0, `storage ${name} warning (${why}; ${bytes} B, keeper limit ${keeperLimitBytes || "none"})`);
  },
  showStorageDialog: showStorageDialog,
  storageDialogUp: function() {
    return storageDialogKind;
  },
  storageWarningLine: storageWarningLine,
  fmtStoredSize: fmtStoredSize,
  storageLineBytes: storageLineBytes,
  storageClearBytes: storageClearBytes,
  storagePrecise: storagePrecise,
  storedLine: storedLine,
  deleteNeedText: deleteNeedText,
  keeperLimitLine: keeperLimitLine,
  OWN_LIMIT_BYTES: 12582912,
  storageLimit: storageLimit,
  lastSavedLive: function() {
    return savedLive;
  },
  syncBackup: function(entries, drop, why) {
    if (!backupAvailable()) return null;
    const t0 = bkNow(), fails = [];
    let r = null;
    for (let n = backupName; n <= 20; n++) {
      try {
        r = syncBackupFile(n, entries, drop);
      } catch (e) {
        r = {
          ok: !1,
          why: String(e)
        };
      }
      if (r.ok) {
        backupName = n;
        break;
      }
      fails.push(`${writeDir()}${backupFileName(n)}: ${r.why}`);
    }
    if (!r || !r.ok) return backupOff = !0, err(`backup off for this session (${why}): every name failed; ${fails.slice(0, 3).join("; ")}`), 
    {
      ok: !1,
      gone: []
    };
    let gone = drop.slice();
    if (gone.length) for (const dir of readDirs()) for (let n = 1; n <= 20 && gone.length; n++) if ((dir !== writeDir() || n !== backupName) && bkAttach(dir + backupFileName(n), "rw")) try {
      const idx = bkIndex(), left = idx ? gone.filter(id => idx.has(id)) : [];
      left.length && !bkDelete(left) && (gone = gone.filter(id => left.indexOf(id) < 0));
    } finally {
      bkDetach();
    }
    const line = `backup ${why}: ${writeDir()}${backupFileName(backupName)} wrote ${r.wrote} game(s) (${r.chars} chars), removed ${r.removed}${fails.length ? `; stepped past ${fails.join("; ")}` : ""} in ${Math.round(bkNow() - t0)}ms`;
    return fails.length ? err(`${line}${r.wrote ? ` → ${r.file}` : ""}`) : (r.wrote || r.removed || "turn" !== why) && r.wrote && r.file, 
    {
      ok: !0,
      gone: gone,
      line: line
    };
  },
  backupEntries: function(c, withLive) {
    const out = [];
    pastGamesText(c);
    const pt = pastText;
    for (const e of pt.list) {
      if (!e.g || "object" != typeof e.g || !hasGameData(e.g)) continue;
      const skip = JSON.stringify(e.gid).length + 1;
      out.push({
        gid: e.gid,
        u: String(e.u),
        text: () => entryReadable(e.g) ? pt.text.slice(e.at + skip, e.at + e.len) : null
      });
    }
    const live = withLive ? savedLive : null;
    return live && c.games[live.gid] && out.push({
      gid: live.gid,
      u: live.u,
      text: () => live.text
    }), out;
  },
  backupDropIds: function(c) {
    if (c.readd) {
      for (const id in c.readd) c.games[id] || delete c.readd[id];
      Object.keys(c.readd).length || delete c.readd;
    }
    if (!c.del || "object" != typeof c.del) return [];
    for (const id in c.del) c.games[id] && delete c.del[id];
    const ids = Object.keys(c.del);
    return ids.length || delete c.del, ids;
  },
  backupConfirmed: function(c, gone) {
    if (!c.del || !gone || !gone.length) return !1;
    let n = 0;
    for (const id of gone) null != c.del[id] && (delete c.del[id], n++);
    return Object.keys(c.del).length || delete c.del, n > 0;
  },
  noteGamesDeleted: function(c, ids) {
    if (!ids || !ids.length) return;
    const del = c.del && "object" == typeof c.del ? c.del : {}, now = Date.now();
    for (const id of ids) del[id] = now, c.readd && delete c.readd[id];
    c.readd && !Object.keys(c.readd).length && delete c.readd, c.del = del;
  },
  noteStoreDoubt: function() {
    writtenSinceOurs = !0, listings.clear();
  },
  backupListing: backupListing,
  backupGameText: function(n, gid) {
    if (!dbAvailable() || !bkAttach(n, "ro")) return null;
    try {
      const rows = bkQuery("SELECT json FROM ozqbk.games WHERE gid = ?", String(gid));
      return rows && rows.length && "string" == typeof rows[0].json ? rows[0].json : null;
    } finally {
      bkDetach();
    }
  },
  backupNewestGame: function(gid) {
    if (!backupAvailable()) return null;
    let best = null;
    for (const dir of readDirs()) for (let n = 1; n <= 20; n++) {
      const file = dir + backupFileName(n);
      if (bkAttach(file, "ro")) try {
        const rows = bkQuery("SELECT updated, json FROM ozqbk.games WHERE gid = ?", String(gid)), r = rows && rows[0];
        r && "string" == typeof r.json && (!best || Number(r.updated) > Number(best.u)) && (best = {
          text: r.json,
          file: file,
          u: String(r.updated)
        });
      } finally {
        bkDetach();
      }
    }
    return best;
  },
  backupMissing: backupMissing,
  entryReadable: entryReadable,
  repairEntry: function(c, gid, newest) {
    const e = c && c.games ? c.games[gid] : void 0;
    if (void 0 === e || entryReadable(e)) return !1;
    let b = null, g = null;
    try {
      b = newest(gid), g = b ? JSON.parse(b.text) : null;
    } catch (x) {
      g = null;
    }
    if (!b) return err(`game ${gid} cannot be read; the backup holds no copy of it`), 
    !1;
    const was = e && "object" == typeof e ? Number(e.updated) : NaN;
    if (!entryReadable(g) || isFiniteNum(was) && !(Number(b.u) >= was)) return err(`game ${gid} cannot be read; the backup's copy (updated ${b.u}) ${entryReadable(g) ? "is older" : "cannot be read either"}`), 
    !1;
    const made = e && "object" == typeof e ? Number(e.created) : NaN;
    if (isFiniteNum(made) && Number(g.created) !== made) return err(`game ${gid} cannot be read; the backup's copy is of another game`), 
    !1;
    const back = c.readd ? Number(c.readd[gid]) : NaN;
    return isFiniteNum(back) && Number(b.u) < back && Number(b.u) !== was ? (err(`game ${gid} cannot be read; the backup's copy is of the version deleted before it came back`), 
    !1) : (c.games[gid] = g, err(`game ${gid} could not be read: replaced from the backup's copy (${b.file || "backup"}, updated ${b.u})`), 
    !0);
  },
  backupTextSteps: function*(entries, have) {
    for (const e of entries) {
      if (have && have.get(e.gid) === e.u) continue;
      let t = null;
      try {
        t = e.text();
      } catch (x) {
        err(`backup ${e.gid}: ${x && x.message}`), t = null;
      }
      e.text = () => t, yield;
    }
    return entries;
  },
  backupIndexNow: function() {
    if (!backupAvailable()) return null;
    try {
      return bkAttach(backupName, "ro") ? bkIndex() : null;
    } catch (e) {
      return null;
    } finally {
      bkDetach();
    }
  },
  runAcross: function(it, done, name) {
    let stopped = !1, longest = 0, slowest = 0, worked = 0, waited = -1;
    const t00 = Date.now(), later = fn => "function" == typeof requestAnimationFrame ? requestAnimationFrame(fn) : setTimeout(fn, 0), step = () => {
      if (stopped) return;
      const t0 = Date.now();
      waited < 0 && (waited = t0 - t00);
      let r = null;
      try {
        do {
          const t1 = Date.now();
          r = it.next(), slowest = Math.max(slowest, Date.now() - t1);
        } while (!r.done && Date.now() - t0 < 8);
      } catch (e) {
        return err(`${name || "steps"} threw: ${e && e.message}`), void done(void 0);
      }
      worked += Date.now() - t0, longest = Math.max(longest, Date.now() - t0), r.done ? (name && Date.now(), 
      done(r.value)) : later(step);
    };
    return later(step), {
      stop() {
        stopped = !0;
      }
    };
  },
  restoreOfferCount: function(c, pendingIds) {
    const later = c && Number(c.bkLater);
    if (later > 0 && Date.now() - later < 864e5) return 0;
    const missing = backupMissing(c, pendingIds);
    return missing ? missing.filter(m => !m.ignored).length : 0;
  },
  noteBackupIgnored: function(c, ids) {
    if (ids && ids.length) {
      c.bkIgn = c.bkIgn && "object" == typeof c.bkIgn ? c.bkIgn : {};
      for (const id of ids) c.bkIgn[id] = 1;
    }
  },
  addRestoredGames: function(c, games) {
    const added = [];
    for (const gid in games) !c.games[gid] && hasGameData(games[gid]) && (c.games[gid] = games[gid], 
    added.push(gid), (c.readd || (c.readd = {}))[gid] = Date.now(), c.bkIgn && delete c.bkIgn[gid]);
    return c.bkIgn && !Object.keys(c.bkIgn).length && delete c.bkIgn, added;
  },
  showRestoreDialog: function(count, what, onLater) {
    if (storageDialogKind) return !1;
    storageDialogKind = "restore";
    const label = L("LOC_CHRONICLE_RESTORE_OPEN");
    return import("/core/ui/dialog-box/manager-dialog-box.js").then(m => {
      m.DialogBoxManager.createDialog_MultiOption({
        title: L("LOC_CHRONICLE_RESTORE_TITLE"),
        body: 1 === count ? L("LOC_CHRONICLE_RESTORE_BODY_ONE") : L("LOC_CHRONICLE_RESTORE_BODY_N", count),
        canClose: !0,
        options: [ {
          actions: [ "accept" ],
          label: label,
          callback: openHistoryRestore
        }, {
          actions: [ "cancel", "keyboard-escape" ],
          label: L("LOC_CHRONICLE_RESTORE_NOT_NOW"),
          callback: () => {
            try {
              onLater && onLater();
            } catch (e) {
              err(`${what}: not now threw ${e && e.message}`);
            }
          }
        } ]
      }), whenStorageDialogBuilt(label, what);
    }).catch(e => {
      storageDialogKind = null, err(`${what} failed: ${e && e.message}`);
    }), !0;
  },
  exportAvailable: exportAvailable,
  exportGames: function(list, start) {
    if (!exportAvailable() || !list || !list.length) return {
      ok: !1
    };
    if (!fileDirKnown()) return err("export: files folder not chosen yet"), {
      ok: !1
    };
    const dir = writeDir(), t0 = bkNow(), fails = [], entries = list.map(x => ({
      gid: x.gid,
      u: String(x.g && x.g.updated),
      text: pastGameJson(x.g)
    })), first = Math.min(99, Math.max(1, Math.floor(Number(start)) || 1));
    for (let i = 0; i < 99; i++) {
      const n = (first - 1 + i) % 99 + 1, file = dir + exportFileName(n);
      if (bkAttach(file, "ro")) {
        bkDetach();
        continue;
      }
      let r;
      try {
        r = writeExportFile(file, entries);
      } catch (e) {
        r = {
          ok: !1,
          why: String(e)
        };
      }
      if (r.ok) {
        const line = `export: ${entries.length} game(s) (${r.chars} chars) → ${r.path}${fails.length ? `; stepped past ${fails.join("; ")}` : ""} in ${Math.round(bkNow() - t0)}ms`;
        return fails.length && err(line), {
          ok: !0,
          n: n,
          next: n % 99 + 1,
          path: r.path,
          install: !dir,
          games: entries.length,
          chars: r.chars
        };
      }
      fails.push(`${file}: ${r.why}`);
    }
    return err(`export of ${entries.length} game(s) failed: no name free and writable; ${fails.slice(0, 3).join("; ")}`), 
    {
      ok: !1
    };
  },
  restoreCandidates: function(c, pendingIds) {
    const bk = backupListing(), ex = exportAvailable() ? filesListing("export", exportFileName, 99) : null;
    if (!bk && !ex) return null;
    const fromBk = bk ? missingFrom(bk, c, pendingIds, !1) : [], best = new Map;
    for (const m of fromBk.concat(ex ? missingFrom(ex, c, pendingIds, !0) : [])) {
      const had = best.get(m.gid);
      (!had || Number(m.u) > Number(had.u)) && best.set(m.gid, m);
    }
    const inBk = new Set(fromBk.map(m => m.gid)), list = Array.from(best.values()).sort((a, b) => Number(b.u) - Number(a.u));
    for (const m of list) m.bk = inBk.has(m.gid);
    return {
      list: list,
      fresh: list.filter(m => m.bk && !m.ignored).length
    };
  },
  whenFileDir: function(fn) {
    fileDirKnown() ? fn() : fileDirWaiters.push(fn);
  },
  fileDirKnown: fileDirKnown,
  modUserDataDir: modUserDataDir,
  DEFAULT_SETTINGS: DEFAULT_SETTINGS,
  UNMET_LEVELS: UNMET_LEVELS,
  DEFAULT_HOTKEYS: DEFAULT_HOTKEYS,
  HOTKEY_SLOT_KEYS: HOTKEY_SLOT_KEYS,
  ENGINE_WATCHED_ACTIONS: ENGINE_WATCHED_ACTIONS,
  ENGINE_NO_SKIP_KEYDOWN: ENGINE_NO_SKIP_KEYDOWN,
  ENGINE_GESTURE_FALLBACK: ENGINE_GESTURE_FALLBACK,
  isWatchedEngineAction: function(name) {
    return !!(name && ENGINE_WATCHED_ACTIONS.indexOf(name) >= 0);
  },
  engineCodesForAction: engineCodesForAction,
  engineLabelsForAction: function(name) {
    if (!name) return [];
    const labs = engineMap.actionToLabels[name];
    if (labs && labs.length) return labs.slice();
    const codes = engineCodesForAction(name), out = [];
    for (let i = 0; i < codes.length; i++) {
      const lab = formatHotkeyCode(codes[i]);
      lab && "?" !== lab && out.indexOf(lab) < 0 && out.push(lab);
    }
    return out;
  },
  nativeActionsForCode: function(code) {
    if (!code) return [];
    const list = engineMap.codeToActions[code];
    return list ? list.slice() : [];
  },
  isEngineBoundHotkeyCode: function(code) {
    return !(!code || !engineMap.boundCodes[code]);
  },
  refreshEngineKeyMap: function refreshEngineKeyMap() {
    const actionToCodes = Object.create(null), actionToLabels = Object.create(null), codeToActions = Object.create(null), boundCodes = Object.create(null), actionHadLive = Object.create(null);
    let source = "fallback";
    const pushCode = (actionName, codes, code) => {
      if (!code || codes.indexOf(code) >= 0) return;
      codes.push(code);
      actionMarksKeydownSkip(actionName) && (boundCodes[code] = !0), codeToActions[code] || (codeToActions[code] = []), 
      codeToActions[code].indexOf(actionName) < 0 && codeToActions[code].push(actionName);
    }, pushLabel = (labels, lab) => {
      if (!lab || "string" != typeof lab) return;
      const s = lab.trim();
      !s || labels.indexOf(s) >= 0 || labels.push(s);
    };
    try {
      if ("undefined" != typeof Input && Input && "function" == typeof Input.getActionIdByName) {
        source = "live";
        const dev = "undefined" != typeof InputDeviceType && InputDeviceType ? InputDeviceType.Keyboard : 0, ctxAll = "undefined" != typeof InputContext && InputContext ? InputContext.ALL : 0;
        for (let i = 0; i < ENGINE_WATCHED_ACTIONS.length; i++) {
          const actionName = ENGINE_WATCHED_ACTIONS[i];
          let actionId = null;
          try {
            actionId = Input.getActionIdByName(actionName);
          } catch (e) {
            actionId = null;
          }
          if (null == actionId || 0 === actionId || !1 === actionId) continue;
          const codes = [], labels = [];
          let sawLive = !1;
          for (let g = 0; g < 2; g++) {
            let raw = null;
            try {
              "function" == typeof Input.getGestureKey && (raw = Input.getGestureKey(actionId, g, dev, ctxAll));
            } catch (e) {
              raw = null;
            }
            let disp = null;
            try {
              "function" == typeof Input.getGestureDisplayString && (disp = Input.getGestureDisplayString(actionId, g, dev, ctxAll));
            } catch (e) {
              disp = null;
            }
            !(null == raw || "" === raw || 0 === raw || -1 === raw || !1 === raw) && (sawLive = !0), 
            disp && "string" == typeof disp && disp.trim() && (sawLive = !0, pushLabel(labels, disp));
            let code = keyIdToCode(raw);
            !code && disp && (code = gestureDisplayToCode(disp)), code && pushCode(actionName, codes, code);
          }
          if (sawLive && (actionHadLive[actionName] = !0), codes.length || sawLive) {
            if (!labels.length && codes.length) for (let c = 0; c < codes.length; c++) pushLabel(labels, formatHotkeyCode(codes[c]));
          } else {
            const fb = ENGINE_GESTURE_FALLBACK[actionName];
            if (fb) {
              for (let f = 0; f < fb.length; f++) pushCode(actionName, codes, fb[f]), pushLabel(labels, formatHotkeyCode(fb[f]));
              "live" === source && (source = "live+fallback");
            }
          }
          codes.length && (actionToCodes[actionName] = codes), labels.length && (actionToLabels[actionName] = labels);
        }
      } else source = "no-Input";
    } catch (e) {
      source = "error:" + e, err("refreshEngineKeyMap failed: " + e);
    }
    const fbNames = Object.keys(ENGINE_GESTURE_FALLBACK);
    for (let i = 0; i < fbNames.length; i++) {
      const n = fbNames[i];
      if (!actionHadLive[n] && (!actionToCodes[n] || !actionToCodes[n].length)) {
        actionToCodes[n] = ENGINE_GESTURE_FALLBACK[n].slice();
        const codes = actionToCodes[n], markSkip = actionMarksKeydownSkip(n);
        for (let c = 0; c < codes.length; c++) markSkip && (boundCodes[codes[c]] = !0), 
        codeToActions[codes[c]] || (codeToActions[codes[c]] = []), codeToActions[codes[c]].indexOf(n) < 0 && codeToActions[codes[c]].push(n);
        if (!actionToLabels[n] || !actionToLabels[n].length) {
          const labs = [];
          for (let c = 0; c < codes.length; c++) pushLabel(labs, formatHotkeyCode(codes[c]));
          labs.length && (actionToLabels[n] = labs);
        }
        "live" === source && (source = "live+fallback");
      }
    }
    if (engineMap = {
      actionToCodes: actionToCodes,
      actionToLabels: actionToLabels,
      codeToActions: codeToActions,
      boundCodes: boundCodes,
      updated: Date.now(),
      source: source
    }, !inputBindedListenerInstalled) {
      inputBindedListenerInstalled = !0;
      try {
        "undefined" != typeof engine && engine && "function" == typeof engine.on && engine.on("InputActionBinded", () => {
          try {
            null != inputActionBindedTimer && clearTimeout(inputActionBindedTimer), inputActionBindedTimer = setTimeout(() => {
              inputActionBindedTimer = null;
              try {
                refreshEngineKeyMap();
              } catch (e2) {}
            }, 150);
          } catch (e) {
            try {
              refreshEngineKeyMap();
            } catch (e2) {}
          }
        });
      } catch (e) {}
    }
    return engineMap;
  },
  hotkeySlotForCode: function(hk, code) {
    if (!hk || !code) return null;
    for (let i = 0; i < HOTKEY_SLOT_KEYS.length; i++) {
      const k = HOTKEY_SLOT_KEYS[i];
      if (hk[k] === code) return k;
    }
    return null;
  },
  noteKeydownPress: function(code) {
    code && (keydownPresses[code] = Date.now());
  },
  isKeydownPress: function(e, codes) {
    const now = Date.now();
    for (let i = 0; i < codes.length; i++) {
      const t = keydownPresses[codes[i]];
      if (null != t) {
        if (!(now - t > 5e3)) return isPressFinished(e) && delete keydownPresses[codes[i]], 
        !0;
        delete keydownPresses[codes[i]];
      }
    }
    return !1;
  },
  EAT_WORLD_ENGINE_ACTIONS: EAT_WORLD_ENGINE_ACTIONS,
  isEatableWorldAction: function(name) {
    return !("string" != typeof name || !name) && (EAT_WORLD_ENGINE_ACTIONS.indexOf(name) >= 0 || (0 === name.indexOf("open-") || 0 === name.indexOf("toggle-") || /-lens$/.test(name) || /-layer$/.test(name)));
  },
  stopKeydownPeers: function(e) {
    if (e) {
      try {
        e.preventDefault();
      } catch (err) {}
      try {
        e.stopPropagation();
      } catch (err) {}
      try {
        e.stopImmediatePropagation();
      } catch (err) {}
    }
  },
  readHotkeys: function() {
    if (cachedHotkeys) return cachedHotkeys;
    try {
      const s = readSettings();
      cachedHotkeys = s && s.hotkeys || Object.assign({}, DEFAULT_HOTKEYS);
    } catch (e) {
      cachedHotkeys = Object.assign({}, DEFAULT_HOTKEYS);
    }
    return cachedHotkeys;
  },
  invalidateHotkeysCache: invalidateHotkeysCache,
  normalizeHotkeys: normalizeHotkeys,
  formatHotkeyCode: formatHotkeyCode,
  resolveHotkeyCode: function(e) {
    if (!e) return "";
    if (e.code) return toGamefaceCode(e.code);
    const k = e.key;
    if ("[" === k) return "BracketLeft";
    if ("]" === k) return "BracketRight";
    if ("," === k) return "Comma";
    if ("." === k) return "Period";
    if ("-" === k) return "Minus";
    if ("=" === k) return "Equals";
    const kc = e.keyCode || e.which || 0;
    switch (kc) {
     case 9:
      return "Tab";

     case 27:
      return "Escape";

     case 37:
      return "ArrowLeft";

     case 38:
      return "ArrowUp";

     case 39:
      return "ArrowRight";

     case 40:
      return "ArrowDown";

     case 187:
      return "Equals";

     case 189:
      return "Minus";

     case 188:
      return "Comma";

     case 190:
      return "Period";

     case 219:
      return "BracketLeft";

     case 221:
      return "BracketRight";

     case 49:
     case 50:
     case 51:
     case 52:
     case 53:
     case 54:
     case 55:
      return "Digit" + (kc - 48);

     case 96:
     case 97:
     case 98:
     case 99:
     case 100:
     case 101:
     case 102:
     case 103:
     case 104:
     case 105:
      return "NumPad" + (kc - 96);

     default:
      return kc >= 65 && kc <= 90 ? "Key" + String.fromCharCode(kc) : "";
    }
  },
  readSettings: readSettings,
  writeSettings: function(patch) {
    let next = null;
    try {
      const {shared: shared, container: container} = loadShared(), prev = pendingSettingsObj || container.settings || {};
      next = Object.assign({}, DEFAULT_SETTINGS, prev, patch || {}), next.unmet = unmetLevel(patch && patch.unmet ? patch : prev), 
      delete next.fog;
      const prevHk = normalizeHotkeys(prev.hotkeys);
      if (patch && patch.hotkeys && "object" == typeof patch.hotkeys ? next.hotkeys = normalizeHotkeys(Object.assign({}, prevHk, patch.hotkeys)) : next.hotkeys = prevHk, 
      container.settings = next, container.updated = Date.now(), !1 === saveShared(shared, container)) throw new Error("write not kept");
      return settingsSaved(), invalidateHotkeysCache(), cachedSettings = null, readSettings();
    } catch (e) {
      return next ? (pendingSettingsObj = next, cachedSettings = null, err("settings write refused, kept pending until a save fits: " + e)) : err("settings write failed: " + e), 
      invalidateHotkeysCache(), readSettings();
    }
  },
  pendingSettings: function() {
    return pendingSettingsObj;
  },
  settingsSaved: settingsSaved,
  openHistoryManage: openHistoryManage,
  DEBUG: false,
  dbg: dbg
};

export { };