/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
import "/ozq-chronicle/scripts/chronicle-common.js";

const {L: T, RELATIONS_LOG: RELATIONS_LOG, relPairKey: relPairKey, forColorblind: forColorblind, makeCanvasKeepAlive: makeCanvasKeepAlive} = globalThis.ozqChronicleCommon;

function el(tag, style, text) {
  const e = document.createElement(tag);
  return style && e.setAttribute("style", style), null != text && (e.textContent = text), 
  e;
}

const STATES = [ {
  s: "w",
  loc: "LOC_CHRONICLE_REL_WAR",
  colour: "#C4161C",
  width: 4
}, {
  s: "h",
  loc: "LOC_CHRONICLE_REL_HOSTILE",
  colour: "#F26B21",
  width: 2.5
}, {
  s: "u",
  loc: "LOC_CHRONICLE_REL_UNFRIENDLY",
  colour: "#F5C842",
  width: 2
}, {
  s: "n",
  loc: "LOC_CHRONICLE_REL_NEUTRAL",
  colour: "#4E473A",
  width: 0
}, {
  s: "f",
  loc: "LOC_CHRONICLE_REL_FRIENDLY",
  colour: "#9ED14B",
  width: 2
}, {
  s: "p",
  loc: "LOC_CHRONICLE_REL_HELPFUL",
  colour: "#23A86A",
  width: 2.5
}, {
  s: "a",
  loc: "LOC_CHRONICLE_REL_ALLIANCE",
  colour: "#2F86D6",
  width: 4
} ], cvdStates = forColorblind({}, {
  1: {
    w: "#9D5A01",
    h: "#F99456",
    u: "#FFFF3E",
    f: "#A8E6FD",
    p: "#0D9FF6",
    a: "#084E9A"
  },
  2: {
    w: "#A45301",
    h: "#E79556",
    u: "#FFFF00",
    f: "#AEFEFF",
    p: "#72BEFF",
    a: "#1261C1"
  },
  3: {
    w: "#C10000",
    h: "#FF76A3",
    u: "#FED8F0",
    f: "#D8FECC",
    p: "#04B081",
    a: "#41627C"
  }
});

STATES.forEach(x => {
  cvdStates[x.s] && (x.colour = cvdStates[x.s]);
});

const STATE = {};

function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${n >> 8 & 255},${255 & n},${a})`;
}

STATES.forEach((x, i) => {
  STATE[x.s] = Object.assign({
    order: i
  }, x);
});

try {
  globalThis.ozqChronicleRelationsView = {
    makeRelationsView: function(opts) {
      const store = opts.store || {}, memory = opts.memory || {}, positions = opts.timeline && opts.timeline.positions || [], pids = opts.pids || [], akOfCi = {};
      for (const ak in store.ages || {}) {
        const a = store.ages[ak];
        a && null != a.ci && (akOfCi[a.ci] = ak);
      }
      const snaps = [];
      let ageCi = null, state = null, ts = [], ti = 0, log = null;
      for (const p of positions) {
        if (p.ci !== ageCi) {
          ageCi = p.ci;
          const a = store.ages && store.ages[akOfCi[p.ci]];
          log = a && a.dp && "object" == typeof a.dp ? a.dp : null, ts = Object.keys(log || {}).map(Number).sort((x, y) => x - y), 
          ti = 0, state = {};
        }
        for (;ti < ts.length && ts[ti] <= p.t; ) RELATIONS_LOG.apply(state, log[ts[ti]]), 
        ti++;
        snaps.push(log && ts.length && ts[0] <= p.t ? Object.assign({}, state) : null);
      }
      const firstRecorded = snaps.findIndex(s => s), firstLiving = new Map;
      positions.forEach((p, i) => {
        for (const pid of p.living || []) firstLiving.has(pid) || firstLiving.set(pid, i);
      });
      const root = el("div", "display:none;position:relative;flex-direction:column;flex:1 1 auto;width:100%;min-height:0;overflow:hidden"), api = {
        el: root,
        hasData: firstRecorded >= 0,
        firstIndex: firstRecorded < 0 ? positions.length : firstRecorded,
        setIndex() {},
        thumb() {},
        render() {},
        show() {
          root.style.display = "flex";
        },
        destroy() {}
      }, last = positions.length - 1, span = Math.max(1, opts.timeline && opts.timeline.end || 0), xs = positions.map(p => p.x), legend = el("div", "display:flex;flex-direction:row;align-items:center;flex-shrink:0;margin-bottom:8px");
      for (const x of STATES) {
        if (!x.width) continue;
        const item = el("div", "display:flex;flex-direction:row;align-items:center;margin-right:18px");
        item.appendChild(el("div", `width:26px;height:${Math.max(3, Math.round(x.width))}px;background:${x.colour};margin-right:7px`)), 
        item.appendChild(el("div", "font-size:0.8rem;color:#B7A987", T(x.loc))), legend.appendChild(item);
      }
      const pickHint = el("div", "flex:1 1 auto;text-align:right;font-size:0.8rem;color:#8A7F63");
      legend.appendChild(pickHint), root.appendChild(legend);
      const stage = el("div", "position:relative;flex:1 1 auto;min-height:0;width:100%;overflow:hidden"), canvas = el("canvas", "position:absolute;left:0px;top:0px"), ring = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%"), note = el("div", "position:absolute;left:0px;top:0px;width:100%;height:100%;display:none;align-items:center;justify-content:center;text-align:center;font-size:1rem;color:#B7A987;pointer-events:none");
      stage.appendChild(canvas), stage.appendChild(ring), stage.appendChild(note), root.appendChild(stage);
      const bands = el("div", "display:none;flex-direction:column;flex-shrink:0;height:0px;overflow:hidden"), bandsTitle = el("div", "flex-shrink:0;height:24px;font-size:0.85rem;color:#E5DCC3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"), bandsScroll = el("div", "flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden"), bandsBody = el("div", "position:relative;width:100%;overflow:hidden;cursor:pointer"), bandCanvas = el("canvas", "position:absolute;left:0px;top:0px"), bandNames = el("div", "position:absolute;top:0px;display:flex;flex-direction:column"), cursor = el("div", "position:absolute;top:0px;width:4px;margin-left:-2px;background:#FFD98A;pointer-events:none");
      bandsBody.appendChild(bandCanvas), bandsBody.appendChild(bandNames), bandsBody.appendChild(cursor), 
      bandsScroll.appendChild(bandsBody), bands.appendChild(bandsTitle), bands.appendChild(bandsScroll), 
      root.appendChild(bands);
      const tip = el("div", "position:absolute;display:none;padding:4px 9px;background:rgba(17,15,11,0.94);border:1px solid #6B5842;font-size:0.85rem;color:#E5DCC3;pointer-events:none;white-space:nowrap");
      function showTip(st, e) {
        let r = null;
        try {
          r = root.getBoundingClientRect();
        } catch (x) {}
        st && r ? (tip.textContent = T(STATE[st].loc), tip.style.color = "n" === st ? "#B7A987" : STATE[st].colour, 
        tip.style.left = Math.min(e.clientX - r.left + 14, Math.max(0, r.width - 160)) + "px", 
        tip.style.top = Math.max(0, e.clientY - r.top - 30) + "px", tip.style.display = "block") : tip.style.display = "none";
      }
      root.appendChild(tip);
      const idents = new Map, ident = pid => (idents.has(pid) || idents.set(pid, opts.ident(pid)), 
      idents.get(pid)), seats = new Map, smallPortraits = new Map;
      let drawnPick, cur = last, size = 0, geo = null, drawn = [], bandsKey = "", band = null, thumbX = null, bandsH = 0, bandsAnim = 0, settleRaf = 0, easing = !1, dead = !1, drawQueued = !1, drawnAt = null;
      const shown = () => !dead && "none" !== root.style.display, keepAlive = makeCanvasKeepAlive([ [ canvas, null ], [ bandCanvas, null ] ], shown), picked = () => null != memory.pid && pids.indexOf(memory.pid) >= 0 ? memory.pid : null;
      function seatState(pid, i) {
        const p = positions[i];
        return p && p.living && p.living.has(pid) ? "on" : firstLiving.has(pid) && firstLiving.get(pid) < i ? "gone" : "off";
      }
      const bandState = (i, a, b) => "on" === seatState(a, i) && "on" === seatState(b, i) ? ((i, a, b) => {
        const snap = snaps[i];
        return snap ? snap[relPairKey(a, b)] || "n" : null;
      })(i, a, b) : null;
      function seat(pid) {
        let s = seats.get(pid);
        if (s) return s;
        const id = ident(pid), wrap = el("div", "position:absolute;display:flex;flex-direction:column;align-items:center;cursor:pointer;width:160px"), frame = el("div", "border:5px solid transparent;border-radius:50%;padding:3px");
        wrap.appendChild(frame);
        const name = el("div", "margin-top:2px;font-size:0.75rem;color:#E5DCC3;white-space:nowrap;text-shadow:1px 1px 0px #000000, -1px -1px 0px #000000, 1px -1px 0px #000000, -1px 1px 0px #000000", id.name || "");
        return wrap.appendChild(name), wrap.addEventListener("click", () => {
          memory.pid = picked() === pid ? null : pid, bandsKey = "", paintSeats(), geo && drawLines(), 
          queueDraw(), animateBands();
        }), ring.appendChild(wrap), s = {
          wrap: wrap,
          frame: frame,
          name: name,
          size: 0
        }, seats.set(pid, s), s;
      }
      function layout() {
        let r = null, rr = null;
        try {
          r = stage.getBoundingClientRect(), rr = root.getBoundingClientRect();
        } catch (e) {}
        if (!r || !rr || r.width < 50 || r.height < 50) return !1;
        size = function(r, rr) {
          const want = Math.max(68, Math.min(120, .2 * Math.min(rr.width, rr.height))), n = pids.length, maxBands = n > 1 ? Math.min(24 + 26 * (n - 1) + 4, .4 * rr.height) : 0, m = Math.min(r.width, rr.bottom - r.top - maxBands - 12) / 2 - 8 - 22;
          let cap = 2 * (m - 30);
          if (n > 1) {
            const s = Math.sin(Math.PI / n);
            cap = Math.min(cap, (2 * m * s - 16 - 18) / (1 + s));
          }
          return Math.round(Math.max(24, Math.min(want, cap)));
        }(r, rr);
        const closedH = rr.bottom - r.top, w = Math.round(r.width), h = Math.round(closedH - bandsH), ch = h + bandsH, bw = Math.round(rr.width), bh = Math.max(1, 26 * pids.length);
        if (!easing && (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - ch) > 2) && (canvas.width = w, 
        canvas.height = ch, canvas.style.width = w + "px", canvas.style.height = ch + "px"), 
        easing || bandCanvas.width === bw && bandCanvas.height === bh || (bandCanvas.width = bw, 
        bandCanvas.height = bh, bandCanvas.style.width = bw + "px", bandCanvas.style.height = bh + "px", 
        bandsKey = ""), geo && geo.w === w && geo.h === h && geo.size === size) return !0;
        const hr = h - 12, rad = Math.max(30, Math.min(w, hr) / 2 - size / 2 - 8 - 22);
        return geo = {
          w: w,
          h: h,
          cx: w / 2,
          cy: hr / 2 - 8,
          r: rad,
          size: size,
          at: new Map
        }, pids.forEach((pid, k) => {
          const ang = -Math.PI / 2 + 2 * Math.PI * k / Math.max(1, pids.length), x = geo.cx + rad * Math.cos(ang), y = geo.cy + rad * Math.sin(ang);
          geo.at.set(pid, [ x, y ]);
          const s = seat(pid);
          if (s.size !== size) {
            for (;s.frame.firstChild; ) s.frame.removeChild(s.frame.firstChild);
            s.frame.appendChild(opts.portrait(ident(pid), size)), s.size = size;
          }
          s.wrap.style.left = Math.round(x - 80) + "px", s.wrap.style.top = Math.round(y - size / 2 - 8) + "px";
        }), !0;
      }
      function drawLines() {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height), drawn = [];
        const snap = snaps[cur];
        if (!snap) return;
        const sel = picked(), pairs = [];
        for (const k in snap) {
          const [a, b] = [ parseInt(k[0], 36), parseInt(k[1], 36) ];
          if (!geo.at.has(a) || !geo.at.has(b)) continue;
          if ("on" !== seatState(a, cur) || "on" !== seatState(b, cur)) continue;
          if (opts.pairShown && !opts.pairShown(a, b)) continue;
          const x = STATE[snap[k]];
          x && x.width && pairs.push({
            a: a,
            b: b,
            x: x,
            lit: null == sel || a === sel || b === sel
          });
        }
        const weight = q => (q.lit ? 10 : 0) + ("w" === q.x.s || "a" === q.x.s ? 1 : 0);
        pairs.sort((p, q) => weight(p) - weight(q));
        const gap = geo.size / 2 + 5 + 3;
        for (const q of pairs) {
          const [x1, y1] = geo.at.get(q.a), [x2, y2] = geo.at.get(q.b), len = Math.hypot(x2 - x1, y2 - y1);
          if (len <= 2 * gap) continue;
          const ux = (x2 - x1) / len, uy = (y2 - y1) / len, w = q.x.width + (null != sel && q.lit ? 1 : 0);
          ctx.strokeStyle = q.lit ? q.x.colour : alpha(q.x.colour, .12), ctx.lineWidth = w, 
          ctx.beginPath();
          const l = {
            x1: x1 + ux * gap,
            y1: y1 + uy * gap,
            x2: x2 - ux * gap,
            y2: y2 - uy * gap,
            s: q.x.s,
            lit: q.lit,
            w: w
          };
          ctx.moveTo(l.x1, l.y1), ctx.lineTo(l.x2, l.y2), ctx.stroke(), drawn.push(l);
        }
      }
      function paintSeats() {
        const sel = picked();
        for (const pid of pids) {
          const s = seat(pid), st = seatState(pid, cur), on = pid === sel;
          s.wrap.style.display = "off" === st ? "none" : "flex", s.wrap.style.opacity = "gone" === st ? "0.3" : "1", 
          s.frame.style.borderColor = on ? "#FFD98A" : "transparent", s.frame.style.background = on ? "rgba(255,217,138,0.45)" : "transparent", 
          s.name.style.color = on ? "#FFD98A" : "#E5DCC3", s.name.style.fontWeight = on ? "bold" : "normal", 
          s.name.style.fontSize = on ? "0.85rem" : "0.75rem";
        }
      }
      function paintNote() {
        let text = "";
        if (api.hasData) {
          if (!snaps[cur]) {
            const p = positions[firstRecorded];
            text = T("LOC_CHRONICLE_REL_FROM", opts.turnLabel ? opts.turnLabel(akOfCi[p.ci], p.t) : String(p.t));
          }
        } else text = T("LOC_CHRONICLE_REL_NONE");
        note.textContent = text, note.style.display = text ? "flex" : "none", pickHint.textContent = api.hasData && null == picked() ? T("LOC_CHRONICLE_REL_PICK") : "";
      }
      function bandRivals(sel) {
        return pids.filter(pid => pid !== sel && firstLiving.has(pid) && (!opts.pairShown || opts.pairShown(sel, pid)));
      }
      function bandsTarget() {
        const sel = picked();
        if (null == sel || !api.hasData) return 0;
        let rh = 0;
        try {
          rh = root.getBoundingClientRect().height;
        } catch (e) {}
        const want = 24 + 26 * bandRivals(sel).length + 4;
        return Math.round(rh ? Math.min(want, .4 * rh) : want);
      }
      function animateBands() {
        bandsAnim && (cancelAnimationFrame(bandsAnim), bandsAnim = 0), settleRaf && (cancelAnimationFrame(settleRaf), 
        settleRaf = 0);
        const from = bandsH, to = bandsTarget();
        if (to === from) return void (easing = !1);
        bands.style.display = "flex", easing = !0;
        const t0 = Date.now(), step = () => {
          if (bandsAnim = 0, dead) return void (easing = !1);
          const k = Math.min(1, (Date.now() - t0) / 240);
          bandsH = Math.round(from + (to - from) * (k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k))(k)), 
          bands.style.height = bandsH + "px", k >= 1 && 0 === to && (bands.style.display = "none"), 
          draw(!0), k < 1 ? bandsAnim = requestAnimationFrame(step) : (easing = !1, settle(3));
        };
        bandsAnim = requestAnimationFrame(step);
      }
      function settle(frames) {
        settleRaf = 0, shown() && (frames > 0 ? settleRaf = requestAnimationFrame(() => settle(frames - 1)) : draw(!0));
      }
      const pxOf = x => band.off + x / span * band.tw;
      function drawBands() {
        const sel = picked();
        if (null == sel || !api.hasData) return bandsKey = "", void (band = null);
        const rivals = bandRivals(sel);
        let bw = 0;
        try {
          bw = Math.round(bandsBody.getBoundingClientRect().width);
        } catch (e) {}
        if (!bw) return bandsKey = "", void requestAnimationFrame(() => queueDraw());
        const {off: off, tw: tw} = function(bodyW) {
          let tr = null, br = null;
          try {
            const t = opts.track && opts.track();
            tr = t ? t.getBoundingClientRect() : null, br = bandsBody.getBoundingClientRect();
          } catch (e) {}
          return tr && br && tr.width > 0 ? {
            off: Math.round(tr.left - br.left),
            tw: Math.round(tr.width)
          } : {
            off: 0,
            tw: Math.max(0, bodyW - 200)
          };
        }(bw), h = 26 * rivals.length, key = [ sel, bw, off, tw, rivals.join(",") ].join("|");
        if (key !== bandsKey) {
          bandsKey = key, band = {
            off: off,
            tw: tw,
            rivals: rivals
          }, bandsTitle.textContent = T("LOC_CHRONICLE_REL_BANDS", ident(sel).name || ""), 
          bandsTitle.style.paddingLeft = Math.max(0, off) + "px", bandsBody.style.height = h + "px";
          const nl = off + tw + 12;
          for (bandNames.style.left = nl + "px", bandNames.style.width = Math.max(0, bw - nl) + "px"; bandNames.firstChild; ) bandNames.removeChild(bandNames.firstChild);
          for (const pid of rivals) {
            const row = el("div", "display:flex;flex-direction:row;align-items:center;height:26px;width:100%;min-width:0");
            let sp = smallPortraits.get(pid);
            sp || (sp = opts.portrait(ident(pid), 20), smallPortraits.set(pid, sp)), row.appendChild(sp), 
            row.appendChild(el("div", "flex:1 1 auto;min-width:0;margin-left:8px;font-size:0.8rem;color:#E5DCC3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis", ident(pid).name || "")), 
            bandNames.appendChild(row);
          }
          const ctx = bandCanvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, bandCanvas.width, bandCanvas.height);
            const edge = i => i <= 0 ? 0 : i > last ? span : (xs[i - 1] + xs[i]) / 2;
            rivals.forEach((pid, k) => {
              const y = 26 * k + 4;
              let runStart = 0, runColour = null;
              const flush = end => {
                if (!runColour) return;
                const x0 = pxOf(edge(runStart)), x1 = pxOf(end);
                ctx.fillStyle = runColour, ctx.fillRect(x0, y, Math.max(1, x1 - x0), 18);
              };
              for (let i = 0; i <= last; i++) {
                const st = bandState(i, sel, pid), c = st ? STATE[st].colour : null;
                c !== runColour && (flush(edge(i)), runStart = i, runColour = c);
              }
              flush(span);
            });
          }
        }
        cursor.style.height = h + "px", placeCursor();
      }
      function placeCursor() {
        if (!band) return;
        const x = null != thumbX ? thumbX : opts.thumbX && null != opts.thumbX() ? opts.thumbX() : xs[cur] || 0;
        cursor.style.left = Math.round(pxOf(x)) + "px";
      }
      function bandHit(e) {
        if (!band) return null;
        let r = null;
        try {
          r = bandsBody.getBoundingClientRect();
        } catch (x) {
          return null;
        }
        const px = e.clientX - r.left, py = e.clientY - r.top;
        if (px < band.off - 4 || px > band.off + band.tw + 4) return null;
        const x = Math.max(0, Math.min(span, (px - band.off) / Math.max(1, band.tw) * span));
        let best = 0, bd = 1 / 0;
        for (let i = 0; i <= last; i++) {
          const d = Math.abs(xs[i] - x);
          d < bd && (bd = d, best = i);
        }
        const row = Math.floor(py / 26);
        return {
          i: best,
          row: row >= 0 && row < band.rivals.length ? row : -1
        };
      }
      let dragging = !1;
      const onDragMove = e => {
        const hit = bandHit(e);
        hit && opts.onPick && opts.onPick(hit.i);
      }, onDragUp = () => {
        dragging = !1, window.removeEventListener("mousemove", onDragMove), window.removeEventListener("mouseup", onDragUp);
      };
      function draw(keepBands) {
        drawQueued = !1, shown() && (layout() ? (paintSeats(), paintNote(), drawLines(), 
        drawnAt = cur, drawnPick = picked(), stage.style.visibility = "", keepBands || drawBands(), 
        bands.style.visibility = "", easing || bandsH === bandsTarget() || animateBands()) : requestAnimationFrame(() => draw()));
      }
      function queueDraw() {
        drawQueued || (drawQueued = !0, requestAnimationFrame(() => draw()));
      }
      return bandsBody.addEventListener("mousedown", e => {
        if (null != e.button && 0 !== e.button) return;
        const hit = bandHit(e);
        hit && (opts.onPick && opts.onPick(hit.i), dragging = !0, window.addEventListener("mousemove", onDragMove), 
        window.addEventListener("mouseup", onDragUp), e.preventDefault && e.preventDefault());
      }), bandsBody.addEventListener("mousemove", e => {
        const hit = bandHit(e), sel = picked();
        showTip(hit && hit.row >= 0 && null != sel ? bandState(hit.i, sel, band.rivals[hit.row]) : null, e);
      }), bandsBody.addEventListener("mouseleave", () => {
        tip.style.display = "none";
      }), stage.addEventListener("mousemove", e => {
        let r = null;
        try {
          r = stage.getBoundingClientRect();
        } catch (x) {}
        if (!r || !drawn.length) return void (tip.style.display = "none");
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        let best = null, bd = 1 / 0;
        for (const l of drawn) {
          const dx = l.x2 - l.x1, dy = l.y2 - l.y1, len2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((mx - l.x1) * dx + (my - l.y1) * dy) / len2)), d = Math.hypot(mx - (l.x1 + k * dx), my - (l.y1 + k * dy));
          if (d > 30) continue;
          const score = d + (l.lit ? 0 : 30);
          score < bd && (bd = score, best = l);
        }
        showTip(best ? best.s : null, e);
      }), stage.addEventListener("mouseleave", () => {
        tip.style.display = "none";
      }), api.setIndex = i => {
        cur = null == i ? last : Math.max(0, Math.min(last, i)), queueDraw();
      }, api.thumb = x => {
        thumbX = x, placeCursor();
      }, api.render = () => {
        queueDraw();
      }, api.show = i => {
        root.style.display = "flex", keepAlive.start(), api.setIndex(i);
        const repicked = picked() !== drawnPick;
        (cur !== drawnAt || repicked) && (stage.style.visibility = "hidden"), repicked && (bands.style.visibility = "hidden", 
        paintNote());
      }, api.destroy = () => {
        dead = !0, keepAlive.stop(), bandsAnim && (cancelAnimationFrame(bandsAnim), bandsAnim = 0), 
        settleRaf && (cancelAnimationFrame(settleRaf), settleRaf = 0), easing = !1, dragging && onDragUp();
      }, api;
    },
    RELATION_STATES: STATE
  };
} catch (e) {
  console.error(`[chronicle-relations-view] publish failed: ${e && e.message}`);
}

export { };