/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ce = globalThis, Ee = ce.ShadowRoot && (ce.ShadyCSS === void 0 || ce.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Oe = Symbol(), Xe = /* @__PURE__ */ new WeakMap();
let gt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Oe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ee && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Xe.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Xe.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Mt = (n) => new gt(typeof n == "string" ? n : n + "", void 0, Oe), mt = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, r) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[r + 1], n[0]);
  return new gt(t, n, Oe);
}, Lt = (n, e) => {
  if (Ee) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = ce.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, Ye = Ee ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Mt(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Dt, defineProperty: Rt, getOwnPropertyDescriptor: Gt, getOwnPropertyNames: Ut, getOwnPropertySymbols: It, getPrototypeOf: Bt } = Object, j = globalThis, Qe = j.trustedTypes, Vt = Qe ? Qe.emptyScript : "", $e = j.reactiveElementPolyfillSupport, Q = (n, e) => n, Ae = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Vt : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, bt = (n, e) => !Dt(n, e), et = { attribute: !0, type: String, converter: Ae, reflect: !1, useDefault: !1, hasChanged: bt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), j.litPropertyMetadata ?? (j.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let G = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = et) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && Rt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: r } = Gt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: s, set(a) {
      const c = s == null ? void 0 : s.call(this);
      r == null || r.call(this, a), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? et;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Q("elementProperties"))) return;
    const e = Bt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Q("properties"))) {
      const t = this.properties, i = [...Ut(t), ...It(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift(Ye(s));
    } else e !== void 0 && t.push(Ye(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Lt(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostConnected) == null ? void 0 : i.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostDisconnected) == null ? void 0 : i.call(t);
    });
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    var r;
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const a = (((r = i.converter) == null ? void 0 : r.toAttribute) !== void 0 ? i.converter : Ae).toAttribute(t, i.type);
      this._$Em = e, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, a;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = i.getPropertyOptions(s), l = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((r = c.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? c.converter : Ae;
      this._$Em = s;
      const g = l.fromAttribute(t, c.type);
      this[s] = g ?? ((a = this._$Ej) == null ? void 0 : a.get(s)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, r) {
    var a;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (r = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? bt)(r, t) || i.useDefault && i.reflect && r === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: r }, a) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), r !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [r, a] of this._$Ep) this[r] = a;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [r, a] of s) {
        const { wrapped: c } = a, l = this[r];
        c !== !0 || this._$AL.has(r) || l === void 0 || this.C(r, void 0, a, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((s) => {
        var r;
        return (r = s.hostUpdate) == null ? void 0 : r.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
G.elementStyles = [], G.shadowRootOptions = { mode: "open" }, G[Q("elementProperties")] = /* @__PURE__ */ new Map(), G[Q("finalized")] = /* @__PURE__ */ new Map(), $e == null || $e({ ReactiveElement: G }), (j.reactiveElementVersions ?? (j.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ee = globalThis, tt = (n) => n, he = ee.trustedTypes, it = he ? he.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ft = "$lit$", P = `lit$${Math.random().toFixed(9).slice(2)}$`, yt = "?" + P, Kt = `<${yt}>`, D = document, ie = () => D.createComment(""), se = (n) => n === null || typeof n != "object" && typeof n != "function", Te = Array.isArray, Ft = (n) => Te(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", we = `[ 	
\f\r]`, Z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, st = /-->/g, nt = />/g, z = RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ot = /'/g, rt = /"/g, _t = /^(?:script|style|textarea|title)$/i, vt = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), d = vt(1), di = vt(2), I = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), at = /* @__PURE__ */ new WeakMap(), M = D.createTreeWalker(D, 129);
function $t(n, e) {
  if (!Te(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return it !== void 0 ? it.createHTML(e) : e;
}
const Wt = (n, e) => {
  const t = n.length - 1, i = [];
  let s, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = Z;
  for (let c = 0; c < t; c++) {
    const l = n[c];
    let g, p, u = -1, v = 0;
    for (; v < l.length && (a.lastIndex = v, p = a.exec(l), p !== null); ) v = a.lastIndex, a === Z ? p[1] === "!--" ? a = st : p[1] !== void 0 ? a = nt : p[2] !== void 0 ? (_t.test(p[2]) && (s = RegExp("</" + p[2], "g")), a = z) : p[3] !== void 0 && (a = z) : a === z ? p[0] === ">" ? (a = s ?? Z, u = -1) : p[1] === void 0 ? u = -2 : (u = a.lastIndex - p[2].length, g = p[1], a = p[3] === void 0 ? z : p[3] === '"' ? rt : ot) : a === rt || a === ot ? a = z : a === st || a === nt ? a = Z : (a = z, s = void 0);
    const w = a === z && n[c + 1].startsWith("/>") ? " " : "";
    r += a === Z ? l + Kt : u >= 0 ? (i.push(g), l.slice(0, u) + ft + l.slice(u) + P + w) : l + P + (u === -2 ? c : w);
  }
  return [$t(n, r + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ne {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let r = 0, a = 0;
    const c = e.length - 1, l = this.parts, [g, p] = Wt(e, t);
    if (this.el = ne.createElement(g, i), M.currentNode = this.el.content, t === 2 || t === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = M.nextNode()) !== null && l.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(ft)) {
          const v = p[a++], w = s.getAttribute(u).split(P), _ = /([.?@])?(.*)/.exec(v);
          l.push({ type: 1, index: r, name: _[2], strings: w, ctor: _[1] === "." ? qt : _[1] === "?" ? Zt : _[1] === "@" ? Xt : ue }), s.removeAttribute(u);
        } else u.startsWith(P) && (l.push({ type: 6, index: r }), s.removeAttribute(u));
        if (_t.test(s.tagName)) {
          const u = s.textContent.split(P), v = u.length - 1;
          if (v > 0) {
            s.textContent = he ? he.emptyScript : "";
            for (let w = 0; w < v; w++) s.append(u[w], ie()), M.nextNode(), l.push({ type: 2, index: ++r });
            s.append(u[v], ie());
          }
        }
      } else if (s.nodeType === 8) if (s.data === yt) l.push({ type: 2, index: r });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(P, u + 1)) !== -1; ) l.push({ type: 7, index: r }), u += P.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const i = D.createElement("template");
    return i.innerHTML = e, i;
  }
}
function B(n, e, t = n, i) {
  var a, c;
  if (e === I) return e;
  let s = i !== void 0 ? (a = t._$Co) == null ? void 0 : a[i] : t._$Cl;
  const r = se(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== r && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), r === void 0 ? s = void 0 : (s = new r(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = B(n, s._$AS(n, e.values), s, i)), e;
}
class Jt {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? D).importNode(t, !0);
    M.currentNode = s;
    let r = M.nextNode(), a = 0, c = 0, l = i[0];
    for (; l !== void 0; ) {
      if (a === l.index) {
        let g;
        l.type === 2 ? g = new oe(r, r.nextSibling, this, e) : l.type === 1 ? g = new l.ctor(r, l.name, l.strings, this, e) : l.type === 6 && (g = new Yt(r, this, e)), this._$AV.push(g), l = i[++c];
      }
      a !== (l == null ? void 0 : l.index) && (r = M.nextNode(), a++);
    }
    return M.currentNode = D, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class oe {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = B(this, e, t), se(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== I && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ft(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(D.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ne.createElement($t(i.h, i.h[0]), this.options)), i);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === s) this._$AH.p(t);
    else {
      const a = new Jt(s, this), c = a.u(this.options);
      a.p(t), this.T(c), this._$AH = a;
    }
  }
  _$AC(e) {
    let t = at.get(e.strings);
    return t === void 0 && at.set(e.strings, t = new ne(e)), t;
  }
  k(e) {
    Te(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const r of e) s === t.length ? t.push(i = new oe(this.O(ie()), this.O(ie()), this, this.options)) : i = t[s], i._$AI(r), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = tt(e).nextSibling;
      tt(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ue {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, r) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = h;
  }
  _$AI(e, t = this, i, s) {
    const r = this.strings;
    let a = !1;
    if (r === void 0) e = B(this, e, t, 0), a = !se(e) || e !== this._$AH && e !== I, a && (this._$AH = e);
    else {
      const c = e;
      let l, g;
      for (e = r[0], l = 0; l < r.length - 1; l++) g = B(this, c[i + l], t, l), g === I && (g = this._$AH[l]), a || (a = !se(g) || g !== this._$AH[l]), g === h ? e = h : e !== h && (e += (g ?? "") + r[l + 1]), this._$AH[l] = g;
    }
    a && !s && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class qt extends ue {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Zt extends ue {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class Xt extends ue {
  constructor(e, t, i, s, r) {
    super(e, t, i, s, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = B(this, e, t, 0) ?? h) === I) return;
    const i = this._$AH, s = e === h && i !== h || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, r = e !== h && (i === h || s);
    s && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Yt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    B(this, e);
  }
}
const Se = ee.litHtmlPolyfillSupport;
Se == null || Se(ne, oe), (ee.litHtmlVersions ?? (ee.litHtmlVersions = [])).push("3.3.3");
const Qt = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new oe(e.insertBefore(ie(), r), r, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const L = globalThis;
class te extends G {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Qt(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return I;
  }
}
var pt;
te._$litElement$ = !0, te.finalized = !0, (pt = L.litElementHydrateSupport) == null || pt.call(L, { LitElement: te });
const ke = L.litElementPolyfillSupport;
ke == null || ke({ LitElement: te });
(L.litElementVersions ?? (L.litElementVersions = [])).push("4.2.2");
const ei = mt`
  :host {
    display:block; color:var(--primary-text-color);
    --sl-bg:var(--primary-background-color);
    --sl-surface:var(--card-background-color,var(--ha-card-background));
    --sl-text:var(--primary-text-color); --sl-text-2:var(--secondary-text-color);
    --sl-accent:var(--primary-color); --sl-divider:var(--divider-color);
    --sl-spacing:var(--mush-spacing,12px);
    --sl-radius:var(--mush-card-border-radius,var(--ha-card-border-radius,12px));
    --sl-icon-size:var(--mush-icon-size,40px); --sl-shape-radius:var(--mush-icon-border-radius,50%);
    --sl-control-h:var(--mush-control-height,42px); --sl-control-r:var(--mush-control-border-radius,12px);
    --sl-chip-h:var(--mush-chip-height,36px); --sl-chip-r:var(--mush-chip-border-radius,19px);
    --sl-title-size:var(--mush-card-primary-font-size,14px);
    --sl-sub-size:var(--mush-card-secondary-font-size,12px);
    --sl-tile:rgba(0,0,0,.04); --sl-active:rgba(0,0,0,.09); --sl-scrim:rgba(0,0,0,.25);
    font-family:var(--paper-font-body1_-_font-family,system-ui);
  }
  :host([dark]) { --sl-tile:rgba(255,255,255,.08); --sl-active:rgba(255,255,255,.16); --sl-scrim:rgba(0,0,0,.55); }
  * { box-sizing:border-box }
  button,input,select { font:inherit; color:inherit }
  button { border:1px solid var(--sl-divider); background:var(--sl-tile); border-radius:var(--sl-control-r); padding:10px; cursor:pointer; transition:transform 180ms ease-out,background 180ms ease-out }
  button:active { transform:scale(.97) }
  button:focus-visible,input:focus-visible,select:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
  button[aria-pressed=true] { background:var(--sl-active); border-color:var(--sl-accent) }
  input,select { background:var(--sl-surface); border:1px solid var(--sl-divider); padding:10px; border-radius:var(--sl-control-r) }
  input[type=range] { accent-color:var(--sl-accent); width:100%; min-height:var(--sl-control-h) }
  nav,.row { display:flex; gap:8px; align-items:center; overflow-x:auto }
  h2 { font-size:20px } h3 { font-size:16px }
  .error { color:var(--error-color,#b00020); padding:12px }
  .muted { color:var(--sl-text-2) }
  @media(prefers-reduced-motion:reduce) { * { transition:none!important; animation:none!important } }
`;
class ti {
  constructor(e) {
    this.hass = e, this.listeners = /* @__PURE__ */ new Set();
  }
  update(e) {
    this.hass = e;
  }
  async subscribe(e) {
    this.listeners.add(e), this.snapshot && e(this.snapshot);
    try {
      this.pending ?? (this.pending = this.hass.connection.subscribeMessage((t) => {
        this.snapshot = t, this.listeners.forEach((i) => i(t));
      }, { type: "scene_library/subscribe" })), await this.pending;
    } catch (t) {
      throw this.listeners.delete(e), this.pending = void 0, t;
    }
    return () => this.listeners.delete(e);
  }
  call(e, t = {}) {
    return this.hass.callWS({ ...t, type: `scene_library/${e}` });
  }
}
const lt = /* @__PURE__ */ new WeakMap();
function C(n) {
  let e = lt.get(n.connection);
  return e || (e = new ti(n), lt.set(n.connection, e)), e.update(n), e;
}
const ii = {
  scenes: "Scenes",
  gallery: "Gallery",
  lights: "Lights",
  daylight: "Daylight",
  effects: "Effects",
  create: "Create",
  settings: "Settings",
  save: "Save",
  cancel: "Cancel",
  delete: "Delete",
  search: "Search",
  play: "Play",
  stop: "Stop",
  playing: "Playing",
  idle: "Idle",
  lights_on: "lights on",
  preview: "Preview",
  add: "Add",
  favourites: "Favourites",
  credits: "Credits",
  brightness: "Brightness",
  speed: "Speed",
  target: "Room",
  resume: "Resume",
  sleep: "Sleep",
  variants: "Variants",
  recipes: "Light recipes",
  recommended: "For this room",
  seasons: "In season",
  all: "All",
  only_on: "Already on",
  copy: "Copy action",
  photo: "Photo",
  name: "Name",
  colour: "Colour",
  owner: "Owner",
  temperature: "Colour temperature",
  fan_favourites: "Fan favourites",
  moods: "Moods",
  occasions: "Occasions",
  styles: "Styles",
  rooms: "Rooms",
  selected: "Selected",
  undo: "Undo",
  up: "Up",
  down: "Down",
  power: "Power",
  crop_horizontal: "Horizontal crop",
  crop_vertical: "Vertical crop",
  height: "Height",
  canvas_unavailable: "Image editing is unavailable",
  webp_unavailable: "WebP conversion is unavailable",
  confirm_action: "Confirm action",
  unsupported_url: "Unsupported URL protocol",
  domain_service: "Enter domain.service",
  unsupported_action: "Unsupported action",
  no_scenes: "No scenes available",
  unsupported_sl_action: "Unsupported Scene Library action",
  target_unavailable: "Selected room is unavailable",
  migration_partial: "Partial brightness and colour control is not equivalent yet.",
  migration_compatibility: "Compatibility, sun, daylight saving time and polar cases still need testing.",
  migration_rewrite: "Automations and scripts are not rewritten until compatibility is verified.",
  blueprint_mimic: "Mimic presence",
  blueprint_arrive: "Arrive and leave",
  blueprint_sun: "Sun routine",
  spatial_spread: "Spatial colour spread"
}, si = {
  scenes: "Scènes",
  gallery: "Galerij",
  lights: "Lampen",
  daylight: "Daglicht",
  effects: "Effecten",
  create: "Maken",
  settings: "Instellingen",
  save: "Opslaan",
  cancel: "Annuleren",
  delete: "Verwijderen",
  search: "Zoeken",
  play: "Afspelen",
  stop: "Stoppen",
  playing: "Bezig",
  idle: "Inactief",
  lights_on: "lampen aan",
  preview: "Voorbeeld",
  add: "Toevoegen",
  favourites: "Favorieten",
  credits: "Bronnen",
  brightness: "Helderheid",
  speed: "Snelheid",
  target: "Kamer",
  resume: "Hervatten",
  sleep: "Slapen",
  variants: "Varianten",
  recipes: "Lichtrecepten",
  recommended: "Voor deze kamer",
  seasons: "In het seizoen",
  all: "Alles",
  only_on: "Al aan",
  copy: "Actie kopiëren",
  photo: "Foto",
  name: "Naam",
  colour: "Kleur",
  owner: "Eigenaar",
  temperature: "Kleurtemperatuur",
  fan_favourites: "Publieksfavorieten",
  moods: "Stemmingen",
  occasions: "Gelegenheden",
  styles: "Stijlen",
  rooms: "Kamers",
  selected: "Geselecteerd",
  undo: "Ongedaan maken",
  up: "Omhoog",
  down: "Omlaag",
  power: "Aan/uit",
  crop_horizontal: "Horizontaal bijsnijden",
  crop_vertical: "Verticaal bijsnijden",
  height: "Hoogte",
  canvas_unavailable: "Afbeeldingen bewerken is niet beschikbaar",
  webp_unavailable: "WebP-conversie is niet beschikbaar",
  confirm_action: "Actie bevestigen",
  unsupported_url: "Niet-ondersteund URL-protocol",
  domain_service: "Vul domein.actie in",
  unsupported_action: "Niet-ondersteunde actie",
  no_scenes: "Geen scènes beschikbaar",
  unsupported_sl_action: "Niet-ondersteunde actie van Scenebibliotheek",
  target_unavailable: "Geselecteerde kamer is niet beschikbaar",
  migration_partial: "Gedeeltelijke helderheids- en kleurregeling werkt nog niet hetzelfde.",
  migration_compatibility: "Compatibiliteit, zon, zomer- en wintertijd en poolgebieden moeten nog worden getest.",
  migration_rewrite: "Automatiseringen en scripts worden niet aangepast totdat compatibiliteit is gecontroleerd.",
  blueprint_mimic: "Aanwezigheid nabootsen",
  blueprint_arrive: "Aankomst en vertrek",
  blueprint_sun: "Zonroutine",
  spatial_spread: "Ruimtelijke kleurverdeling"
};
function S(n, e) {
  return (n != null && n.startsWith("nl") ? si : ii)[e];
}
const ni = {
  everyday: ["Everyday", "Dagelijks"],
  daylight: ["Daylight", "Daglicht"],
  effects: ["Effects", "Effecten"],
  sunsets: ["Sunsets", "Zonsondergangen"],
  ocean: ["Ocean", "Oceaan"],
  forest: ["Forest", "Bos"],
  mountains: ["Mountains", "Bergen"],
  cities: ["Cities", "Steden"],
  space: ["Space", "Ruimte"],
  seasons: ["Seasons", "Seizoenen"],
  holidays: ["Holidays", "Feestdagen"],
  flowers: ["Flowers", "Bloemen"],
  relax: ["Relax", "Ontspanning"],
  party: ["Party", "Feest"],
  art: ["Art", "Kunst"],
  food: ["Food", "Eten"],
  travel: ["Travel", "Reizen"],
  kids: ["Kids", "Kinderen"],
  cozy: ["Cozy", "Gezellig"],
  calm: ["Calm", "Rustig"],
  energize: ["Energize", "Energiek"],
  focus: ["Focus", "Focus"],
  romantic: ["Romantic", "Romantisch"],
  playful: ["Playful", "Speels"],
  dreamy: ["Dreamy", "Dromerig"],
  nature: ["Nature", "Natuur"],
  city: ["City", "Stad"],
  pastel: ["Pastel", "Pastel"],
  vivid: ["Vivid", "Levendig"],
  white: ["White", "Wit"]
};
function ui(n, e) {
  var t;
  return ((t = ni[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const oi = {
  min_brightness: ["Minimum brightness", "Minimumhelderheid"],
  max_brightness: ["Maximum brightness", "Maximumhelderheid"],
  min_color_temp: ["Minimum temperature", "Minimumkleurtemperatuur"],
  max_color_temp: ["Maximum temperature", "Maximumkleurtemperatuur"],
  prefer_rgb_color: ["Prefer RGB", "RGB gebruiken"],
  use_xy_for_color_temp: ["Use xy for temperature", "Xy voor kleurtemperatuur"],
  brightness_mode: ["Brightness curve", "Helderheidscurve"],
  brightness_mode_time_dark: ["Brightness dark time", "Helderheid donkere tijd"],
  brightness_mode_time_light: ["Brightness light time", "Helderheid lichte tijd"],
  color_temp_mode: ["Temperature curve", "Kleurtemperatuurcurve"],
  color_temp_mode_time_dark: ["Temperature dark time", "Kleurtemperatuur donkere tijd"],
  color_temp_mode_time_light: ["Temperature light time", "Kleurtemperatuur lichte tijd"],
  curve_source: ["Curve source", "Curvebron"],
  auto_adjust_sunset: ["Adjust to sunset", "Aanpassen aan zonsondergang"],
  sunrise_time: ["Sunrise time", "Tijd zonsopkomst"],
  min_sunrise_time: ["Earliest sunrise", "Vroegste zonsopkomst"],
  max_sunrise_time: ["Latest sunrise", "Laatste zonsopkomst"],
  sunrise_offset: ["Sunrise offset", "Verschuiving zonsopkomst"],
  sunset_time: ["Sunset time", "Tijd zonsondergang"],
  min_sunset_time: ["Earliest sunset", "Vroegste zonsondergang"],
  max_sunset_time: ["Latest sunset", "Laatste zonsondergang"],
  sunset_offset: ["Sunset offset", "Verschuiving zonsondergang"],
  sleep_brightness: ["Sleep brightness", "Slaaphelderheid"],
  sleep_rgb_or_color_temp: ["Sleep colour type", "Slaapkleurtype"],
  sleep_color_temp: ["Sleep temperature", "Slaapkleurtemperatuur"],
  sleep_transition: ["Sleep transition", "Slaapovergang"],
  transition_until_sleep: ["Transition to sleep", "Overgang naar slaap"],
  intensity_floor: ["Intensity floor", "Intensiteitsminimum"],
  interval: ["Interval", "Interval"],
  transition: ["Transition", "Overgang"],
  initial_transition: ["Initial transition", "Eerste overgang"],
  adapt_delay: ["Adapt delay", "Aanpassingsvertraging"],
  only_once: ["Only once", "Eenmalig"],
  take_over_control: ["Detect manual control", "Handmatige bediening detecteren"],
  take_over_control_mode: ["Manual control mode", "Handmatige bedieningsmodus"],
  detect_non_ha_changes: ["Detect device changes", "Apparaatwijzigingen detecteren"],
  detect_color_mode_changes: ["Detect colour mode changes", "Kleurmoduswijzigingen detecteren"],
  autoreset_control_seconds: ["Manual reset delay", "Hersteltijd handmatige bediening"],
  adapt_only_on_bare_turn_on: ["Adapt bare turn-on only", "Alleen zonder extra instellingen"],
  manual_control_on_external_turn_on: ["Manual on external turn-on", "Handmatig bij extern inschakelen"],
  reset_manual_control_on_sleep_mode_change: ["Reset on sleep change", "Herstellen bij slaapwijziging"],
  intercept: ["Intercept turn-on", "Inschakelen onderscheppen"],
  multi_light_intercept: ["Intercept multiple lights", "Meerdere lampen onderscheppen"],
  separate_turn_on_commands: ["Separate commands", "Afzonderlijke opdrachten"],
  send_split_delay: ["Split command delay", "Pauze tussen opdrachten"],
  skip_redundant_commands: ["Skip redundant commands", "Dubbele opdrachten overslaan"],
  include_config_in_attributes: ["Show configuration", "Configuratie tonen"],
  expand_light_groups: ["Expand light groups", "Lampgroepen uitvouwen"],
  lux_sensor: ["Lux sensor", "Luxsensor"],
  low_lux: ["Low lux", "Lage luxwaarde"],
  high_lux: ["High lux", "Hoge luxwaarde"],
  daylight_max_brightness: ["Daylight brightness cap", "Daglichthelderheidslimiet"],
  weather_entity: ["Weather entity", "Weerentiteit"],
  cloudy_boost: ["Cloudy boost", "Extra bij bewolking"],
  brightness_offset: ["Brightness offset", "Helderheidscorrectie"],
  kelvin_offset: ["Temperature offset", "Kleurtemperatuurcorrectie"],
  schedule_entity: ["Schedule entity", "Schema-entiteit"],
  turn_off_at_minimum: ["Off at minimum", "Uit op minimum"],
  wake_up: ["Wake up", "Wakker worden"],
  wind_down: ["Wind down", "Tot rust komen"]
}, ri = {
  default: ["Default", "Standaard"],
  linear: ["Linear", "Lineair"],
  tanh: ["Smooth", "Geleidelijk"],
  sun: ["Sun", "Zon"],
  timeslots: ["Time slots", "Tijdvakken"],
  color_temp: ["Temperature", "Kleurtemperatuur"],
  rgb_color: ["RGB colour", "RGB-kleur"],
  sleep: ["Sleep", "Slaap"],
  minimum: ["Minimum", "Minimum"],
  pause_all: ["Pause all", "Alles pauzeren"],
  pause_changed: ["Pause changed", "Wijzigingen pauzeren"]
};
function pi(n, e) {
  var t;
  return ((t = oi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function gi(n, e) {
  var t;
  return ((t = ri[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function le(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function ct(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function mi(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const wt = [];
function A(n, e, t, i, s, r, a, c) {
  wt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: r,
    min: a,
    max: c
  });
}
const m = (n, e, t, i, s) => A(n, e, "select", i, s, t), y = (n, e, t, i) => A(n, e, "toggle", t, i), T = (n, e, t, i, s) => A(n, e, "list", t, i, s), pe = (n, e, t, i = "") => A(n, i, "text", e, t), xe = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
A("target", {}, "target", "Target", "Doel");
m("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
m("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
m("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
m("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
y("fill_container", !1, "Fill container", "Container vullen");
m("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
y("side_by_side", !1, "Side by side", "Naast elkaar");
y("header.show", !0, "Show header", "Kop tonen");
pe("header.name", "Name", "Naam");
pe("header.icon", "Icon", "Pictogram");
m("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
pe("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
m("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
m("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
m("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) y(`header.${n}`, !0, e, t);
A("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
A("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
A("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
y("chips.show", !0, "Show chips", "Chips tonen");
m("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
T("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
y("tabs.show", !0, "Show tabs", "Tabbladen tonen");
m("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
m("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
m("tabs.default", "scenes", xe, "Default tab", "Starttabblad");
T("tabs.items", xe, "Tabs", "Tabbladen", xe);
m("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
A("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) y(`scenes.${n}`, !0, e, t);
m("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
m("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
A("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
A("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
m("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
m("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
m("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
m("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [n, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) y(`daylight.${n}`, !0, e, t);
m("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
T("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) y(`effects.${n}`, !0, e, t);
T("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
T("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) y(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) y(`create.${n}`, !0, e, t);
y("lights.show", !0, "Show lights", "Lampen tonen");
m("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
T("lights.include", [], "Include lights", "Lampen opnemen");
T("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) y(`lights.${n}`, !0, e, t);
m("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
m("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
y("controls.show", !0, "Show controls", "Bediening tonen");
y("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
T("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
m("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
m("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
y("now_playing.show_stop", !0, "Stop button", "Stopknop");
y("timer.show_button", !0, "Timer button", "Timerknop");
T("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
m("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
m("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
pe("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
m("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
y("appearance.animate", !0, "Animation", "Animatie");
m("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
y("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
y("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
y("access.read_only", !1, "Read only", "Alleen lezen");
A("scene", "", "scene", "Scene", "Scene");
y("show_play", !0, "Play button", "Afspeelknop");
y("dynamic", !1, "Dynamic", "Dynamisch");
A("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
A("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
m("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
m("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
y("show_header", !0, "Show header", "Kop tonen");
y("show_lights", !0, "Show lights", "Lampen tonen");
const ge = wt, bi = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function U(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function Y(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let r = s;
  for (const a of i.slice(0, -1)) {
    const c = r[a];
    (!c || typeof c != "object" || Array.isArray(c)) && (r[a] = {}), r = r[a];
  }
  return r[i.at(-1)] = t, s;
}
function St(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = Y(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = U(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = Y(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return U(e, "scenes.columns") === "auto" && (e = Y(e, "scenes.columns", 0)), U(e, "scenes.rows") === "auto" && (e = Y(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function fi(n) {
  let e = St(n);
  for (const t of ge) U(e, t.path) === void 0 && (e = Y(e, t.path, structuredClone(t.default)));
  return e;
}
function yi(n) {
  const e = St(n);
  function t(i, s = "") {
    const r = {};
    for (const [a, c] of Object.entries(i)) {
      const l = s ? `${s}.${a}` : a, g = ge.find((p) => p.path === l);
      if (!(g && JSON.stringify(c) === JSON.stringify(g.default)))
        if (!g && c && typeof c == "object" && !Array.isArray(c)) {
          const p = t(c, l);
          Object.keys(p).length && (r[a] = p);
        } else r[a] = c;
    }
    return r;
  }
  return t(e);
}
function ai(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || ge.some((r) => r.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? ai(i, s) : [s];
  });
}
function _i(n) {
  return ge.flatMap((e) => {
    var i;
    const t = U(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const vi = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function li(n, e) {
  var g;
  const { hass: t, target: i, host: s } = e, r = (g = t.locale) == null ? void 0 : g.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : S(r, "confirm_action"))) return;
  const a = n.action;
  if (a === "none" || a === void 0) return;
  if (a === "more-info") {
    s.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (a === "navigate") {
    history.pushState(null, "", String(n.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (a === "url") {
    const p = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(S(r, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
    return;
  }
  if (a === "assist") {
    s.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (a === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: n.entity ?? e.entity });
    return;
  }
  if (a === "perform-action") {
    const [p, u] = String(n.perform_action ?? "").split(".");
    if (!p || !u) throw new Error(S(r, "domain_service"));
    await t.callService(p, u, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (a !== "scene-library") throw new Error(S(r, "unsupported_action"));
  const c = n.sl_action, l = String(n.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: i, scene: l, ...n.data ?? {} });
    return;
  }
  if (c === "stop") {
    await t.callService("scene_library", "stop", { target: i });
    return;
  }
  if (c === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: i });
    return;
  }
  if (c === "timer") {
    await t.callService("scene_library", "light_timer", { target: i, minutes: n.minutes ?? 15, end_action: n.end_action ?? "off" });
    return;
  }
  if (c === "toggle-daylight" || c === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: i, control: c === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (c === "open-panel") {
    history.pushState(null, "", String(n.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (c === "random-scene") {
    const p = e.scenes ?? [];
    if (!p.length) throw new Error(S(r, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : n.sheet, scene: l, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(S(r, "unsupported_sl_action"));
}
const ht = {
  action: ["Action", "Actie"],
  activate: ["Activate", "Activeren"],
  admin: ["Administrators", "Beheerders"],
  always: ["Always", "Altijd"],
  auto: ["Automatic", "Automatisch"],
  avatars: ["Avatars", "Avatars"],
  bottom: ["Bottom", "Onder"],
  brightness: ["Brightness", "Helderheid"],
  card: ["Card", "Kaart"],
  cards: ["Cards", "Kaarten"],
  categories: ["Categories", "Categorieën"],
  center: ["Center", "Midden"],
  chips: ["Chips", "Chips"],
  circle: ["Circle", "Cirkel"],
  color: ["Colour", "Kleur"],
  color_temp: ["Colour temperature", "Kleurtemperatuur"],
  comfortable: ["Comfortable", "Comfortabel"],
  compact: ["Compact", "Compact"],
  create: ["Create", "Maken"],
  daylight: ["Daylight", "Daglicht"],
  default: ["Default", "Standaard"],
  dropdown: ["Dropdown", "Keuzelijst"],
  edit: ["Edit", "Bewerken"],
  effect: ["Effect", "Effect"],
  effects: ["Effects", "Effecten"],
  end: ["End", "Einde"],
  everyone: ["Everyone", "Iedereen"],
  fan_favourites: ["Fan favourites", "Publieksfavorieten"],
  favourites: ["Favourites", "Favorieten"],
  flash: ["Flash", "Knipperen"],
  for_this_room: ["For this room", "Voor deze kamer"],
  full: ["Full", "Volledig"],
  gallery: ["Gallery", "Galerij"],
  gradient: ["Gradient", "Kleurverloop"],
  ha: ["Home Assistant", "Home Assistant"],
  home: ["Home", "Hele huis"],
  horizontal: ["Horizontal", "Horizontaal"],
  hue: ["Hue style", "Hue-stijl"],
  icon: ["Icon", "Pictogram"],
  icons: ["Icons", "Pictogrammen"],
  icons_label_active: ["Active label", "Actief label"],
  icons_labels: ["Icons and labels", "Pictogrammen en labels"],
  in_season: ["In season", "In het seizoen"],
  justify: ["Justified", "Uitgevuld"],
  keep: ["Keep brightness", "Helderheid behouden"],
  kelvin: ["Kelvin", "Kelvin"],
  large: ["Large", "Groot"],
  "light-sheet": ["Light controls", "Lampbediening"],
  lights: ["Lights", "Lampen"],
  lights_on: ["Lights on", "Lampen aan"],
  lux: ["Illuminance", "Lichtsterkte"],
  manual: ["Manual", "Handmatig"],
  medium: ["Medium", "Gemiddeld"],
  mode: ["Mode", "Modus"],
  moods: ["Moods", "Stemmingen"],
  mushroom: ["Mushroom style", "Mushroom-stijl"],
  my_scenes: ["My scenes", "Mijn scènes"],
  name: ["Name", "Naam"],
  never: ["Never", "Nooit"],
  none: ["None", "Geen"],
  now_playing: ["Now playing", "Nu actief"],
  occasions: ["Occasions", "Gelegenheden"],
  off: ["Off", "Uit"],
  only_on: ["Only lights on", "Alleen lampen die aan zijn"],
  owner: ["Owner", "Eigenaar"],
  photo: ["Photo", "Foto"],
  picture: ["Picture", "Afbeelding"],
  pill: ["Pill", "Pil"],
  pills: ["Pills", "Pillen"],
  pinned: ["Pinned", "Vastgezet"],
  play: ["Play", "Afspelen"],
  recipes: ["Light recipes", "Lichtrecepten"],
  recommended: ["Recommended", "Aanbevolen"],
  room: ["Room", "Kamer"],
  round: ["Round", "Rond"],
  rounded_square: ["Rounded square", "Afgerond vierkant"],
  scene: ["Scene", "Scène"],
  scene_state: ["Scene status", "Scènestatus"],
  scenes: ["Scenes", "Scènes"],
  segmented: ["Segmented", "Segmenten"],
  sleep: ["Sleep", "Slapen"],
  small: ["Small", "Klein"],
  spacious: ["Spacious", "Ruim"],
  speed: ["Speed", "Snelheid"],
  square: ["Square", "Vierkant"],
  start: ["Start", "Begin"],
  styles: ["Styles", "Stijlen"],
  target: ["Target", "Doel"],
  template: ["Template", "Sjabloon"],
  thumb: ["Thumbnail", "Miniatuur"],
  timer: ["Timer", "Timer"],
  tint: ["Tint", "Tint"],
  toggle: ["Toggle", "Omschakelen"],
  top: ["Top", "Boven"],
  vertical: ["Vertical", "Verticaal"],
  candle: ["Candle", "Kaars"],
  fireplace: ["Fireplace", "Open haard"],
  sparkle: ["Sparkle", "Fonkel"],
  prism: ["Prism", "Prisma"],
  opal: ["Opal", "Opaal"],
  underwater: ["Underwater", "Onderwater"],
  cosmos: ["Cosmos", "Kosmos"],
  thunderstorm: ["Thunderstorm", "Onweer"],
  breathe: ["Breathe", "Ademen"],
  "party-pulse": ["Party Pulse", "Feestpuls"],
  glisten: ["Glisten", "Glinsteren"],
  enchant: ["Enchant", "Betovering"],
  sunbeam: ["Sunbeam", "Zonnestraal"],
  "colour-loop": ["Colour loop", "Kleurencyclus"],
  random: ["Random", "Willekeurig"],
  "scene-library": ["Scene Library", "Scenebibliotheek"],
  "more-info": ["More info", "Meer informatie"],
  navigate: ["Navigate", "Navigeren"],
  url: ["URL", "URL"],
  "perform-action": ["Perform action", "Actie uitvoeren"],
  assist: ["Assist", "Assist"],
  stop: ["Stop", "Stoppen"],
  "toggle-daylight": ["Toggle Daylight", "Daglicht omschakelen"],
  "toggle-sleep": ["Toggle sleep", "Slaapstand omschakelen"],
  resume: ["Resume", "Hervatten"],
  "open-panel": ["Open panel", "Paneel openen"],
  "open-sheet": ["Open sheet", "Venster openen"],
  "random-scene": ["Random scene", "Willekeurige scène"],
  wall: ["Wall panel", "Wandpaneel"],
  classic: ["Classic", "Klassiek"],
  rose: ["Rose", "Roos"],
  ocean: ["Ocean", "Oceaan"],
  forest: ["Forest", "Bos"],
  "blue-flame": ["Blue flame", "Blauwe vlam"],
  emerald: ["Emerald", "Smaragd"]
}, dt = {
  layout: ["Layout", "Indeling"],
  header: ["Header", "Kop"],
  chips: ["Chips", "Chips"],
  tabs: ["Tabs", "Tabbladen"],
  scenes: ["Scenes", "Scènes"],
  daylight: ["Daylight", "Daglicht"],
  effects: ["Effects", "Effecten"],
  gallery: ["Gallery", "Galerij"],
  create: ["Create", "Maken"],
  lights: ["Lights", "Lampen"],
  controls: ["Controls", "Bediening"],
  now_playing: ["Now playing", "Nu actief"],
  timer: ["Timer", "Timer"],
  appearance: ["Appearance", "Uiterlijk"],
  access: ["Access", "Toegang"]
}, ut = {
  entity: ["Entity", "Entiteit"],
  scene: ["Scene", "Scène"],
  navigation_path: ["Navigation path", "Navigatiepad"],
  url_path: ["URL", "URL"],
  perform_action: ["Action", "Actie"],
  path: ["Panel path", "Paneelpad"],
  sheet: ["Sheet", "Venster"],
  minutes: ["Minutes", "Minuten"],
  end_action: ["End action", "Eindactie"],
  confirmation: ["Confirmation", "Bevestiging"]
};
function Ne(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function X(n, e) {
  return ht[e] ? Ne(n, ht[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function $i(n, e) {
  return dt[e] ? Ne(n, dt[e]) : e;
}
function wi(n, e) {
  return ut[e] ? Ne(n, ut[e]) : e;
}
const de = class de extends te {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.recommended = [], this.recommendationTarget = "", this.recommendationVersion = 0, this.gestureClicks = /* @__PURE__ */ new Map(), this.suppressedGesture = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "";
  }
  get target() {
    var t, i, s;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((r) => JSON.stringify(r.target) === JSON.stringify(e)) : ((i = this.snapshot) == null ? void 0 : i.targets.find((r) => r.id === this.selected)) ?? ((s = this.snapshot) == null ? void 0 : s.targets[0]);
  }
  option(e, t) {
    return U(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t, i, s, r, a, c;
    if (this.hass && e.has("snapshot"))
      for (const l of Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {})) {
        const g = ((i = l.uploads) == null ? void 0 : i.thumb) ?? ((r = (s = l.custom) == null ? void 0 : s.uploads) == null ? void 0 : r.thumb);
        !g || this.signingImages.has(g) || (((a = this.images[g]) == null ? void 0 : a.expires) ?? 0) > Date.now() || (this.signingImages.add(g), this.run(async () => {
          try {
            const p = await C(this.hass).call("upload/sign", { image: g });
            this.images = { ...this.images, [g]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(g);
          }
        }));
      }
    if (e.has("config")) {
      const l = this.option("view", "full");
      this.tab = ["full", "room"].includes(l) ? this.option("tabs.default", "scenes") : l, this.toggleAttribute("fill-container", this.option("fill_container", !1));
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-DElvxJ_P.js"), this.tab === "daylight" && import("./daylight-view-D3GhCu6J.js"), this.tab === "create" && import("./create-view-CVYPsPHp.js"), this.tab === "settings" && import("./settings-view-B2RnBme0.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const l = await fetch("/scene_library/catalog/effects.json");
      if (!l.ok) throw new Error(`HTTP ${l.status}`);
      this.effects = await l.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (c = this.unsubscribe) == null || c.call(this), this.subscription = this.hass.connection, C(this.hass).subscribe((l) => {
      this.snapshot = l;
    }).then((l) => {
      this.isConnected ? this.unsubscribe = l : l();
    }).catch((l) => {
      this.error = String(l), this.subscription = void 0;
    }), this.run(async () => {
      const l = await C(this.hass).call("catalog/search");
      this.catalog = new Map(l.map((g) => [g.id, g])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const l = this.target.id, g = ++this.recommendationVersion;
      this.recommendationTarget = l, this.recommended = [], this.run(async () => {
        var u;
        const p = await C(this.hass).call("catalog/recommend", { target_id: l });
        g === this.recommendationVersion && ((u = this.target) == null ? void 0 : u.id) === l && (this.recommended = p);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => C(this.hass).call("target/use", { target: this.target.target })));
  }
  connectedCallback() {
    super.connectedCallback(), this.hass && this.requestUpdate("hass");
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.unsubscribe) == null || e.call(this), this.subscription = void 0, this.cancelHold(), this.cancelGestureHold();
    for (const t of this.gestureClicks.values()) clearTimeout(t);
    this.gestureClicks.clear(), this.recommendationTarget = "", this.recommendationVersion++;
  }
  async run(e) {
    try {
      await e(), this.error = "";
    } catch (t) {
      this.error = String(t);
    }
  }
  async control(e) {
    this.readOnly || await this.run(e);
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var i;
      return li(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((i = this.snapshot) == null ? void 0 : i.savedScenes) ?? {}).map((s) => s.id)
      });
    });
  }
  chipsTemplate(e, t, i) {
    var v, w;
    if (!this.option("chips.show", !0)) return h;
    const s = e.locale.language, r = t.lights.map((_) => {
      var k, b;
      return (b = (k = this.snapshot) == null ? void 0 : k.lightOwner[_]) == null ? void 0 : b.kind;
    }).filter((_) => !!_), a = r.reduce((_, k) => r.filter((b) => b === k).length > r.filter((b) => b === _).length ? k : _, ""), c = r.filter((_) => _ === "manual").length, l = Object.values(((v = this.snapshot) == null ? void 0 : v.daylightProfiles) ?? {}).find((_) => JSON.stringify(_.target) === JSON.stringify(t.target)), g = Object.values(((w = this.snapshot) == null ? void 0 : w.timers) ?? {}).filter((_) => JSON.stringify(_.target) === JSON.stringify(t.target)), p = (_, k, b, V) => this.readOnly ? d`<span class="chip"><ha-icon icon=${k}></ha-icon>${_}</span>` : d`<button class="chip" aria-pressed=${V === void 0 ? h : String(V)} @click=${b}><ha-icon icon=${k}></ha-icon>${_}</button>`, u = this.option("chips.items", ["mode", "now_playing"]).map((_) => {
      var k;
      switch (_) {
        case "mode":
          return d`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${a ? X(s, a) : S(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((k = this.snapshot) == null ? void 0 : k.runningState) ?? {}).filter((b) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(b.target) === JSON.stringify(t.target)).map((b) => this.option("now_playing.show_stop", !0) && !this.readOnly ? d`
            <button aria-label=${`${S(s, "stop")} ${b.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: b.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${b.scene}</button>` : d`<span class="chip">${b.scene}</span>`);
        case "manual":
          return c ? p(`${X(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : h;
        case "scene":
          return i ? d`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : h;
        case "target":
          return d`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return p(S(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), l == null ? void 0 : l.enabled);
        case "sleep":
          return p(S(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), l == null ? void 0 : l.sleep);
        case "effect":
          return p(S(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "timer":
          return g.map((b) => d`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${X(s, "timer")}: <time datetime=${b.ends_at}>${new Date(b.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const b = (l == null ? void 0 : l.lux_sensor) && e.states[l.lux_sensor];
          return b ? d`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${b.state} ${String(b.attributes.unit_of_measurement ?? "lx")}</span>` : h;
        }
        default:
          return h;
      }
    });
    return d`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${u}</div>`;
  }
  async openGallery() {
    await import("./gallery-DElvxJ_P.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-D3GhCu6J.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-CVYPsPHp.js"), this.tab = "create", this.editScene = "";
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => C(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-BQwqbjBV.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return h;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), r = t.lights.map((u) => e.states[u]).filter((u) => u), a = Math.max(...r.map((u) => Number(u.attributes.min_color_temp_kelvin ?? 2e3)).filter((u) => Number.isFinite(u)), 2e3), c = Math.min(...r.map((u) => Number(u.attributes.max_color_temp_kelvin ?? 6500)).filter((u) => Number.isFinite(u)), 6500), l = r.map((u) => Number(u.attributes.color_temp_kelvin)).find((u) => Number.isFinite(u)) ?? 3e3, g = d`${i.includes("brightness") ? d`<label>${S(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${S(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(u) => {
      this.brightness = Number(u.target.value), this.control(() => C(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : h}
      ${i.includes("color_temp") ? d`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${a} max=${c} aria-label="Kelvin" .value=${String(l)}
        @change=${(u) => {
      const v = Number(u.target.value);
      this.control(() => C(e).call("light/control", { target: t.target, kelvin: v }));
    }}></label>` : h}
      ${i.includes("color") ? d`<label>${S(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${S(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(u) => {
      const v = u.target.value;
      this.baseColour = v, this.control(() => C(e).call("light/control", { target: t.target, colour: v }));
    }}></label>` : h}
      ${i.includes("speed") ? d`<label>${S(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${S(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(u) => {
      this.speed = Number(u.target.value), this.control(() => C(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : h}`, p = d`<section class=${`controls controls-${s}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? d`<details class="collapsible-controls"><summary>Controls</summary>${p}</details>` : p;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
  }
  cancelGestureHold() {
    clearTimeout(this.gestureHold), this.gestureHold = void 0, this.gestureStart = void 0;
  }
  startGesture(e, t, i) {
    var r;
    if (this.readOnly || t.button !== 0) return;
    this.cancelGestureHold(), this.suppressedGesture = "", this.gestureStart = { x: t.clientX, y: t.clientY };
    const s = (r = this.target) == null ? void 0 : r.id;
    this.gestureHold = setTimeout(() => {
      var a;
      this.suppressedGesture = e, this.cancelGestureClick(e), ((a = this.target) == null ? void 0 : a.id) === s && i(), this.gestureHold = void 0;
    }, 600);
  }
  moveGesture(e) {
    this.gestureStart && Math.hypot(e.clientX - this.gestureStart.x, e.clientY - this.gestureStart.y) > 10 && this.cancelGestureHold();
  }
  cancelGestureClick(e) {
    clearTimeout(this.gestureClicks.get(e)), this.gestureClicks.delete(e);
  }
  clickGesture(e, t, i, s) {
    var a;
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    if (t.detail > 1) return;
    if (this.cancelGestureClick(e), !s) {
      i();
      return;
    }
    const r = (a = this.target) == null ? void 0 : a.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var c;
      this.gestureClicks.delete(e), ((c = this.target) == null ? void 0 : c.id) === r && i();
    }, 300));
  }
  doubleGesture(e, t) {
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    this.cancelGestureClick(e), t();
  }
  startHold(e, t) {
    if (this.readOnly || t.button !== 0) return;
    this.cancelHold(), this.heldLight = "", this.pointerStart = { x: t.clientX, y: t.clientY };
    const i = t.currentTarget;
    this.holdTimer = setTimeout(() => {
      this.heldLight = e, this.lightAction(e, i, this.option("lights.hold_action", "light-sheet")), this.holdTimer = void 0;
    }, 600);
  }
  render() {
    var Re, Ge, Ue, Ie, Be, Ve, Ke, Fe, We, Je, qe, Ze;
    const e = this.hass, t = this.target;
    if (!e) return h;
    const i = (o) => S(e.locale.language, o), s = this.option("view", "full"), r = s === "chips", a = ["scenes", "full", "room", "scene"].includes(s) && ["scenes", "scene", "room"].includes(this.tab), c = Object.values(((Re = this.snapshot) == null ? void 0 : Re.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), l = c && Object.values(((Ge = this.snapshot) == null ? void 0 : Ge.savedScenes) ?? {}).find((o) => o.id === c.scene || o.scene === c.scene), g = l == null ? void 0 : l.custom, p = c && (g ?? ((Ue = this.catalog) == null ? void 0 : Ue.get((l == null ? void 0 : l.scene) ?? c.scene))), u = c && ((l == null ? void 0 : l.name) ?? (p == null ? void 0 : p.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), v = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), w = this.option("header.secondary_info", "scene_state"), _ = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var f, $;
      return ($ = (f = this.snapshot) == null ? void 0 : f.lightOwner[o]) == null ? void 0 : $.kind;
    }).filter((o) => !!o))], k = v.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), b = v.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), V = w === "scene_state" ? i(c ? "playing" : "idle") : w === "owner" ? _.join(", ") : w === "brightness" && k.length ? `${Math.round(k.reduce((o, f) => o + f, 0) / k.length / 255 * 100)}%` : w === "kelvin" && b.length ? `${Math.round(b.reduce((o, f) => o + f, 0) / b.length)} K` : w === "lights_on" ? `${v.filter((o) => o.state === "on").length}/${v.length} ${i("lights_on")}` : "", K = this.option("header.background", "gradient"), F = (Ie = v.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : Ie.attributes.rgb_color, kt = (F == null ? void 0 : F.length) === 3 && F.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${F.join(",")},0.24)` : "var(--sl-tile)", At = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", xt = (p == null ? void 0 : p.palette) ?? (p != null && p.kelvin && p.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Ct = K === "gradient" && p ? `background:linear-gradient(140deg,${xt.join(",")});` : K === "tint" ? `background:linear-gradient(140deg,${kt},var(--sl-tile));` : K === "photo" ? At : K === "none" ? "background:none;" : "", Et = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Ot = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), me = this.option("tabs.style", "icons"), Pe = this.option("lights.include", []), Tt = this.option("lights.exclude", []), R = this.option("scenes.source", "my_scenes"), be = this.option("scenes.pinned", []), je = R === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((o) => ({ id: o.id, scene: o.id, target: t.target })) : Object.values(((Be = this.snapshot) == null ? void 0 : Be.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).filter((o) => {
      var f, $;
      return R === "favourites" ? ((f = this.snapshot) == null ? void 0 : f.favourites.includes(o.scene)) || (($ = this.snapshot) == null ? void 0 : $.favourites.includes(o.id)) : R === "pinned" ? be.includes(o.scene) || be.includes(o.id) : !0;
    }).filter((o) => {
      var f;
      return !!(o.custom || (f = this.catalog) != null && f.has(o.scene));
    }), fe = R === "recommended" ? new Map(this.recommended.map((o) => [o.id, o])) : this.catalog;
    R === "pinned" && je.sort((o, f) => {
      const $ = (N) => Math.min(...[N.id, N.scene].map((H) => {
        const O = be.indexOf(H);
        return O < 0 ? 1 / 0 : O;
      }));
      return $(o) - $(f);
    });
    const re = this.option("scenes.columns", 4), He = this.option("scenes.rows", 2), ze = re > 0 && He > 0 ? re * He : 1 / 0, ye = !this.readOnly && this.option("scenes.show_daylight_tile", !0), Me = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(ye) < ze, Nt = je.slice(0, Math.max(0, ze - Number(ye) - Number(Me))), Le = this.option("header.icon_type", "photo"), _e = this.option("header.icon_color", "auto"), Pt = _e !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(_e) ? `--header-icon-rgb:var(--rgb-${_e}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", ve = Le === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", De = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), jt = () => this.action(this.option("header.hold_action", { action: "more-info" })), Ht = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), zt = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none";
    return d`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? d`
      <nav aria-label=${i("target")}>${(Ve = this.snapshot) == null ? void 0 : Ve.targets.map((o) => d`
        <button aria-pressed=${o.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = o.id;
    }}>${o.name}</button>`)}</nav>
      ` : h}
      ${this.error ? d`<div class="error" role="alert">${this.error}</div>` : h}
      ${t ? d`${this.option("header.show", !0) && this.option("show_header", !0) ? d`<header class=${`room-header ${K}`} style=${Ct}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(o) => this.startGesture("header", o, jt)}
          @pointermove=${(o) => this.moveGesture(o)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(o) => o.preventDefault()}
          @click=${(o) => this.clickGesture("header", o, De, zt)}
          @dblclick=${() => this.doubleGesture("header", Ht)}
          @keydown=${(o) => {
      (o.key === "Enter" || o.key === " ") && (o.preventDefault(), De());
    }}>
        ${Le !== "none" ? d`<span class=${`header-shape ${ve ? "has-photo" : ""}`} style=${Pt + ve}>${ve ? h : d`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : h}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? d`<h2>${this.option("header.primary_info", "name") === "scene" ? u ?? "" : this.option("header.name", "") || t.name}</h2>` : h}
        ${w !== "none" && V ? d`<span class="header-secondary" data-info=${w}>${V}</span>` : h}
        </div></div><div class="row">
        ${!this.readOnly && this.option("header.show_play", !0) ? d`<button aria-label=${`${i("play")} ${u ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? d`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_power", !0) ? d`<button aria-label=${i("power")} @click=${() => void this.control(() => C(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : h}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? d`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => C(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : h}
        </header>` : h}
        ${this.chipsTemplate(e, t, u)}
        ${!r && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? d`<nav class=${`tabs ${me} ${this.option("tabs.position", "top")}`}>
          ${Ot.map((o) => Et.find((f) => f.id === o)).filter((o) => o && (!this.readOnly || o.id !== "create")).map((o) => d`<button aria-label=${i(o.id)} aria-pressed=${this.tab === o.id}
              @click=${() => {
      this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${me === "icons" ? h : d`<span>${i(o.id)}</span>`}</button>`)}
          ${this.readOnly ? h : d`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${me === "icons" ? h : d`<span>${i("settings")}</span>`}</button>`}</nav>` : h}
        ${!this.readOnly && !r && this.option("create.allow_custom", !0) && ["full", "room"].includes(s) ? d`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : h}
        ${a ? d`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${re ? `repeat(${re},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${ye ? d`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? d`<span>${i("daylight")}</span>` : h}</button>` : h}
          ${Nt.map((o) => {
      var O, W, ae, J, q, x;
      const $ = o.custom ?? (fe == null ? void 0 : fe.get(o.scene));
      if (!$) return h;
      const N = ((O = o.uploads) == null ? void 0 : O.thumb) ?? ((ae = (W = o.custom) == null ? void 0 : W.uploads) == null ? void 0 : ae.thumb), H = N && this.images[N] ? `url(${JSON.stringify(this.images[N].url)}) center/cover` : ct($);
      return d`<div class="scene-tile"><button class="scene" ?disabled=${this.readOnly} aria-label=${o.name ?? le($, e.locale.language)}
            aria-pressed=${Object.values(((J = this.snapshot) == null ? void 0 : J.runningState) ?? {}).some((E) => (E.scene === $.id || E.scene === o.id) && JSON.stringify(E.target) === JSON.stringify(t.target))}
            @pointerdown=${(E) => this.startGesture(`scene:${o.id}`, E, () => this.action({ action: "scene-library", sl_action: this.option("scenes.hold_action", "edit") }, o.id))}
            @pointermove=${(E) => this.moveGesture(E)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(E) => E.preventDefault()}
            @click=${(E) => this.clickGesture(`scene:${o.id}`, E, () => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, o.id), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${o.id}`, () => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, o.id))}>
            <span class="scene-picture" style=${`background:${H}`}><ha-icon icon=${$.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? d`<span>${o.name ?? le($, e.locale.language)}</span>` : h}
          </button>${(q = $.palette) != null && q.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? d`
            <button class="play-overlay" aria-label=${`${i("play")} ${o.name ?? le($, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
            ${(x = this.snapshot) != null && x.favourites.includes($.id) && this.option("scenes.show_favourite_badge", !0) ? d`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : h}
            ${!this.readOnly && R !== "recommended" ? d`<button aria-label=${i("photo")} @click=${() => void this.run(async () => {
        await import("./create-view-CVYPsPHp.js"), this.editScene = o.id, this.tab = "create";
      })}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : h}</div>`;
    })}${Me ? d`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? d`<span>${i("add")}</span>` : h}</button>` : h}</div>` : h}
        ${s === "scene" && ((Ke = this.catalog) != null && Ke.get(this.option("scene", ""))) ? d`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${ct(this.catalog.get(this.option("scene", "")))}`}></span>
          ${le(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : h}
        ${this.tab === "gallery" ? d`<scene-library-gallery .hass=${e} .target=${t} .targets=${(Fe = this.snapshot) == null ? void 0 : Fe.targets} .savedScenes=${(We = this.snapshot) == null ? void 0 : We.savedScenes} .readOnly=${this.readOnly} .favourites=${(Je = this.snapshot) == null ? void 0 : Je.favourites} .config=${this.config}></scene-library-gallery>` : h}
        ${this.tab === "daylight" ? d`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : h}
        ${this.tab === "create" && !this.readOnly ? d`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene} @scene-saved=${() => {
      this.tab = "scenes", this.editScene = "";
    }}></scene-library-create-view>` : h}
        ${this.tab === "settings" && !this.readOnly ? d`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(qe = this.snapshot) == null ? void 0 : qe.savedScenes}></scene-library-settings-view>` : h}
        ${this.tab === "effects" ? d`<div class="row">${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => d`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${o.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && o.variants.length ? d`<details><summary>${i("variants")}</summary>${o.variants.map((f) => d`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      variant: f,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${X(e.locale.language, f)}</button>`)}</details>` : h}</div>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? d`<input type="color" aria-label=${i("colour")} .value=${this.baseColour} @input=${(o) => {
      this.baseColour = o.target.value;
    }}>` : h}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? d`<label>${i("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(o) => {
      this.speed = Number(o.target.value);
    }}></label>` : h}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? d`<label>${i("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(o) => {
      this.brightness = Number(o.target.value);
    }}></label>` : h}` : h}
        ${(this.tab === "lights" || s === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? d`
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((o) => (!Pe.length || Pe.includes(o)) && !Tt.includes(o)).map((o) => {
      var J, q;
      const f = e.states[o];
      if (!f) return h;
      const $ = f.attributes.rgb_color, N = $ ? `rgb(${$.join(",")})` : "var(--sl-accent)", H = (q = (J = this.snapshot) == null ? void 0 : J.lightOwner[o]) == null ? void 0 : q.kind, O = f.attributes.supported_color_modes ?? [], W = O.some((x) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(x)) ? "colour" : O.includes("color_temp") ? "temperature" : O.includes("brightness") ? "brightness" : "power", ae = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[W];
      return d`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${N}`}
            @pointerdown=${(x) => this.startHold(o, x)}
            @pointermove=${(x) => {
        this.pointerStart && Math.hypot(x.clientX - this.pointerStart.x, x.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(x) => x.preventDefault()}
            @click=${(x) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, x.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${f.attributes.friendly_name ?? o}</span><span class="muted">${f.state}</span>
            ${H && this.option("lights.show_owner_badge", !0) ? d`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${X(e.locale.language, H)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[H] ?? "mdi:information-outline"}></ha-icon></span>` : h}
            ${this.option("lights.show_capability_badge", !0) ? d`<span class="light-badge capability" role="img" aria-label=${i(W)}><ha-icon icon=${ae}></ha-icon></span>` : h}</button>`;
    })}</div>` : h}` : d`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : h}
      ${this.lightSheet && !this.readOnly ? d`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((Ze = this.snapshot) == null ? void 0 : Ze.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}></scene-library-light-sheet>` : h}
    </main>`;
  }
};
de.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, de.styles = [ei, mt`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    header.room-header.photo { background-position:center; background-size:cover }
    .header-content { display:flex; align-items:center; gap:12px }
    .header-content.vertical { flex-direction:column; align-items:center; text-align:center }
    .header-info { flex:1; min-width:0 }
    .header-identity { display:flex; align-items:center; gap:12px; flex:1; min-width:0; cursor:pointer }
    .header-identity:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .header-content.vertical .header-identity { flex-direction:column }
    .header-info h2 { margin:0 }
    .header-shape { flex:none; width:var(--sl-icon-size); height:var(--sl-icon-size); border-radius:var(--sl-shape-radius); display:grid; place-items:center; color:var(--header-icon-color,var(--sl-accent)); background:rgba(var(--header-icon-rgb,var(--rgb-primary-color, 3, 169, 244)),.2); background-position:center; background-size:cover }
    .header-shape.has-photo { border:2px solid var(--sl-accent) }
    :host([fill-container]) { height:100% }
    :host([fill-container]) main { min-height:100% }
    .header-secondary { color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { position:relative; min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .lights.avatars .light { min-width:72px; min-height:72px; border-radius:50% }
    .lights.mushroom .light { min-width:160px; min-height:64px; display:flex; gap:8px; border-radius:var(--sl-radius) }
    .light-badge { position:absolute; display:grid; place-items:center; background:var(--sl-surface); border-radius:50%; width:24px; height:24px }
    .light-badge.owner { top:2px; right:2px } .light-badge.capability { bottom:2px; left:2px }
    .light-badge ha-icon { --mdc-icon-size:16px }
    .controls { display:flex; gap:12px; align-items:end; padding:12px 0 }
    .controls label { flex:1; min-width:120px; display:grid; gap:6px; color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .controls input[type=range] { height:var(--sl-control-h); border-radius:var(--sl-control-r) }
    .controls input.control-colour { width:100%; height:var(--sl-control-h); padding:4px; border-radius:var(--sl-control-r) }
    .controls-mushroom input.control-range { border-radius:999px }
    .controls-hue input.control-kelvin { accent-color:#ffb35c }
    .collapsible-controls { margin-top:8px }
    .collapsible-controls summary { height:var(--sl-control-h); display:flex; align-items:center; border-radius:var(--sl-control-r); background:var(--sl-tile); padding:0 12px; cursor:pointer }
    @container(max-width:499px) { .controls { flex-wrap:wrap } .controls label { flex-basis:140px } }
    .scenes { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0 }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:var(--scene-tile-size,56px);height:var(--scene-tile-size,56px);border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scenes.square .scene-picture { border-radius:var(--sl-radius) }
    .scenes.mushroom .scene-tile { justify-items:stretch }
    .scenes.mushroom .scene { display:flex; justify-items:initial; align-items:center; text-align:start; width:100%; padding:8px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .scenes.mushroom .scene-picture { flex:none }
    .scenes.mushroom .play-overlay { top:0; left:auto; right:0; transform:none }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
    .chip { display:inline-flex; align-items:center; gap:6px; min-height:var(--sl-chip-h); border-radius:var(--sl-chip-r); padding:0 10px; background:var(--sl-tile) }
    .chips.center { justify-content:center }
    .chips.end { justify-content:flex-end }
    .chips.justify { justify-content:space-between }
    nav.tabs.bottom { order:10 }
    nav.tabs.icons_label_active button:not([aria-pressed=true]) span { display:none }
    nav.tabs.icons_labels button,nav.tabs.segmented button { display:flex; align-items:center; justify-content:center; gap:6px }
    nav.tabs.segmented { padding:4px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    nav.tabs.segmented button[aria-pressed=true] { border-radius:var(--sl-radius); background:var(--sl-surface) }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
let Ce = de;
customElements.define("scene-library-room-view", Ce);
export {
  h as A,
  ge as C,
  bi as P,
  vi as S,
  mt as a,
  d as b,
  C as c,
  X as d,
  S as e,
  $i as f,
  U as g,
  le as h,
  te as i,
  wi as j,
  ct as k,
  mi as l,
  ui as m,
  yi as n,
  pi as o,
  gi as p,
  fi as r,
  Y as s,
  ei as t,
  ai as u,
  _i as v,
  di as w
};
