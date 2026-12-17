/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, ae = K.ShadowRoot && (K.ShadyCSS === void 0 || K.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, le = Symbol(), be = /* @__PURE__ */ new WeakMap();
let Me = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== le) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ae && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = be.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && be.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ve = (i) => new Me(typeof i == "string" ? i : i + "", void 0, le), ze = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, n, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + i[r + 1], i[0]);
  return new Me(t, i, le);
}, Fe = (i, e) => {
  if (ae) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), n = K.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = t.cssText, i.appendChild(s);
  }
}, $e = ae ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Ve(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ke, defineProperty: Ge, getOwnPropertyDescriptor: qe, getOwnPropertyNames: Je, getOwnPropertySymbols: Ze, getPrototypeOf: Xe } = Object, S = globalThis, ve = S.trustedTypes, Qe = ve ? ve.emptyScript : "", Y = S.reactiveElementPolyfillSupport, D = (i, e) => i, ne = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? Qe : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, He = (i, e) => !Ke(i, e), we = { attribute: !0, type: String, converter: ne, reflect: !1, useDefault: !1, hasChanged: He };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), S.litPropertyMetadata ?? (S.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = we) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(e, s, t);
      n !== void 0 && Ge(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: n, set: r } = qe(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: n, set(o) {
      const c = n == null ? void 0 : n.call(this);
      r == null || r.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? we;
  }
  static _$Ei() {
    if (this.hasOwnProperty(D("elementProperties"))) return;
    const e = Xe(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(D("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(D("properties"))) {
      const t = this.properties, s = [...Je(t), ...Ze(t)];
      for (const n of s) this.createProperty(n, t[n]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, n] of t) this.elementProperties.set(s, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const n = this._$Eu(t, s);
      n !== void 0 && this._$Eh.set(n, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const n of s) t.unshift($e(n));
    } else e !== void 0 && t.push($e(e));
    return t;
  }
  static _$Eu(e, t) {
    const s = t.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Fe(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostConnected) == null ? void 0 : s.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostDisconnected) == null ? void 0 : s.call(t);
    });
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    var r;
    const s = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, s);
    if (n !== void 0 && s.reflect === !0) {
      const o = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : ne).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(n) : this.setAttribute(n, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, o;
    const s = this.constructor, n = s._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const c = s.getPropertyOptions(n), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((r = c.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? c.converter : ne;
      this._$Em = n;
      const d = a.fromAttribute(t, c.type);
      this[n] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(n)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, n = !1, r) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (n === !1 && (r = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? He)(r, t) || s.useDefault && s.reflect && r === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: n, wrapped: r }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), r !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [r, o] of this._$Ep) this[r] = o;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [r, o] of n) {
        const { wrapped: c } = o, a = this[r];
        c !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, o, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((n) => {
        var r;
        return (r = n.hostUpdate) == null ? void 0 : r.call(n);
      }), this.update(t)) : this._$EM();
    } catch (n) {
      throw e = !1, this._$EM(), n;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var n;
      return (n = s.hostUpdated) == null ? void 0 : n.call(s);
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
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[D("elementProperties")] = /* @__PURE__ */ new Map(), T[D("finalized")] = /* @__PURE__ */ new Map(), Y == null || Y({ ReactiveElement: T }), (S.reactiveElementVersions ?? (S.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const U = globalThis, Se = (i) => i, G = U.trustedTypes, Ae = G ? G.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Ne = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, Re = "?" + w, Ye = `<${Re}>`, O = document, I = () => O.createComment(""), B = (i) => i === null || typeof i != "object" && typeof i != "function", ce = Array.isArray, et = (i) => ce(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", ee = `[ 	
\f\r]`, N = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ke = /-->/g, xe = />/g, x = RegExp(`>|${ee}(?:([^\\s"'>=/]+)(${ee}*=${ee}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ee = /'/g, Ce = /"/g, De = /^(?:script|style|textarea|title)$/i, Ue = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), u = Ue(1), $t = Ue(2), M = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), Oe = /* @__PURE__ */ new WeakMap(), E = O.createTreeWalker(O, 129);
function Le(i, e) {
  if (!ce(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ae !== void 0 ? Ae.createHTML(e) : e;
}
const tt = (i, e) => {
  const t = i.length - 1, s = [];
  let n, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = N;
  for (let c = 0; c < t; c++) {
    const a = i[c];
    let d, m, g = -1, _ = 0;
    for (; _ < a.length && (o.lastIndex = _, m = o.exec(a), m !== null); ) _ = o.lastIndex, o === N ? m[1] === "!--" ? o = ke : m[1] !== void 0 ? o = xe : m[2] !== void 0 ? (De.test(m[2]) && (n = RegExp("</" + m[2], "g")), o = x) : m[3] !== void 0 && (o = x) : o === x ? m[0] === ">" ? (o = n ?? N, g = -1) : m[1] === void 0 ? g = -2 : (g = o.lastIndex - m[2].length, d = m[1], o = m[3] === void 0 ? x : m[3] === '"' ? Ce : Ee) : o === Ce || o === Ee ? o = x : o === ke || o === xe ? o = N : (o = x, n = void 0);
    const b = o === x && i[c + 1].startsWith("/>") ? " " : "";
    r += o === N ? a + Ye : g >= 0 ? (s.push(d), a.slice(0, g) + Ne + a.slice(g) + w + b) : a + w + (g === -2 ? c : b);
  }
  return [Le(i, r + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class W {
  constructor({ strings: e, _$litType$: t }, s) {
    let n;
    this.parts = [];
    let r = 0, o = 0;
    const c = e.length - 1, a = this.parts, [d, m] = tt(e, t);
    if (this.el = W.createElement(d, s), E.currentNode = this.el.content, t === 2 || t === 3) {
      const g = this.el.content.firstChild;
      g.replaceWith(...g.childNodes);
    }
    for (; (n = E.nextNode()) !== null && a.length < c; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const g of n.getAttributeNames()) if (g.endsWith(Ne)) {
          const _ = m[o++], b = n.getAttribute(g).split(w), A = /([.?@])?(.*)/.exec(_);
          a.push({ type: 1, index: r, name: A[2], strings: b, ctor: A[1] === "." ? it : A[1] === "?" ? nt : A[1] === "@" ? rt : J }), n.removeAttribute(g);
        } else g.startsWith(w) && (a.push({ type: 6, index: r }), n.removeAttribute(g));
        if (De.test(n.tagName)) {
          const g = n.textContent.split(w), _ = g.length - 1;
          if (_ > 0) {
            n.textContent = G ? G.emptyScript : "";
            for (let b = 0; b < _; b++) n.append(g[b], I()), E.nextNode(), a.push({ type: 2, index: ++r });
            n.append(g[_], I());
          }
        }
      } else if (n.nodeType === 8) if (n.data === Re) a.push({ type: 2, index: r });
      else {
        let g = -1;
        for (; (g = n.data.indexOf(w, g + 1)) !== -1; ) a.push({ type: 7, index: r }), g += w.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = O.createElement("template");
    return s.innerHTML = e, s;
  }
}
function z(i, e, t = i, s) {
  var o, c;
  if (e === M) return e;
  let n = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const r = B(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== r && ((c = n == null ? void 0 : n._$AO) == null || c.call(n, !1), r === void 0 ? n = void 0 : (n = new r(i), n._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = n : t._$Cl = n), n !== void 0 && (e = z(i, n._$AS(i, e.values), n, s)), e;
}
class st {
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
    const { el: { content: t }, parts: s } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? O).importNode(t, !0);
    E.currentNode = n;
    let r = E.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let d;
        a.type === 2 ? d = new V(r, r.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(r, a.name, a.strings, this, e) : a.type === 6 && (d = new ot(r, this, e)), this._$AV.push(d), a = s[++c];
      }
      o !== (a == null ? void 0 : a.index) && (r = E.nextNode(), o++);
    }
    return E.currentNode = O, n;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class V {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, n) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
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
    e = z(this, e, t), B(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : et(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && B(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: s } = e, n = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = W.createElement(Le(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === n) this._$AH.p(t);
    else {
      const o = new st(n, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Oe.get(e.strings);
    return t === void 0 && Oe.set(e.strings, t = new W(e)), t;
  }
  k(e) {
    ce(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, n = 0;
    for (const r of e) n === t.length ? t.push(s = new V(this.O(I()), this.O(I()), this, this.options)) : s = t[n], s._$AI(r), n++;
    n < t.length && (this._$AR(s && s._$AB.nextSibling, n), t.length = n);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const n = Se(e).nextSibling;
      Se(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class J {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, n, r) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = n, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = h;
  }
  _$AI(e, t = this, s, n) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) e = z(this, e, t, 0), o = !B(e) || e !== this._$AH && e !== M, o && (this._$AH = e);
    else {
      const c = e;
      let a, d;
      for (e = r[0], a = 0; a < r.length - 1; a++) d = z(this, c[s + a], t, a), d === M && (d = this._$AH[a]), o || (o = !B(d) || d !== this._$AH[a]), d === h ? e = h : e !== h && (e += (d ?? "") + r[a + 1]), this._$AH[a] = d;
    }
    o && !n && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class it extends J {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class nt extends J {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class rt extends J {
  constructor(e, t, s, n, r) {
    super(e, t, s, n, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = z(this, e, t, 0) ?? h) === M) return;
    const s = this._$AH, n = e === h && s !== h || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== h && (s === h || n);
    n && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ot {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    z(this, e);
  }
}
const te = U.litHtmlPolyfillSupport;
te == null || te(W, V), (U.litHtmlVersions ?? (U.litHtmlVersions = [])).push("3.3.3");
const at = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let n = s._$litPart$;
  if (n === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = n = new V(e.insertBefore(I(), r), r, void 0, t ?? {});
  }
  return n._$AI(i), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const C = globalThis;
class L extends T {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = at(t, this.renderRoot, this.renderOptions);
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
    return M;
  }
}
var je;
L._$litElement$ = !0, L.finalized = !0, (je = C.litElementHydrateSupport) == null || je.call(C, { LitElement: L });
const se = C.litElementPolyfillSupport;
se == null || se({ LitElement: L });
(C.litElementVersions ?? (C.litElementVersions = [])).push("4.2.2");
const lt = ze`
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
class ct {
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
        this.snapshot = t, this.listeners.forEach((s) => s(t));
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
const Pe = /* @__PURE__ */ new WeakMap();
function P(i) {
  let e = Pe.get(i.connection);
  return e || (e = new ct(i), Pe.set(i.connection, e)), e.update(i), e;
}
const ht = {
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
  preview: "Preview",
  add: "Add",
  favourites: "Favourites",
  credits: "Credits",
  brightness: "Brightness",
  speed: "Speed",
  target: "Room",
  resume: "Resume",
  sleep: "Sleep",
  recipes: "Light recipes",
  recommended: "For this room",
  seasons: "In season",
  all: "All",
  only_on: "Already on",
  copy: "Copy action",
  photo: "Photo",
  name: "Name",
  colour: "Colour",
  fan_favourites: "Fan favourites",
  moods: "Moods",
  occasions: "Occasions",
  styles: "Styles",
  rooms: "Rooms",
  selected: "Selected"
}, dt = {
  scenes: "Scenes",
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
  preview: "Voorbeeld",
  add: "Toevoegen",
  favourites: "Favorieten",
  credits: "Bronnen",
  brightness: "Helderheid",
  speed: "Snelheid",
  target: "Kamer",
  resume: "Hervatten",
  sleep: "Slapen",
  recipes: "Lichtrecepten",
  recommended: "Voor deze kamer",
  seasons: "In het seizoen",
  all: "Alles",
  only_on: "Al aan",
  copy: "Actie kopieren",
  photo: "Foto",
  name: "Naam",
  colour: "Kleur",
  fan_favourites: "Publieksfavorieten",
  moods: "Stemmingen",
  occasions: "Gelegenheden",
  styles: "Stijlen",
  rooms: "Kamers",
  selected: "Geselecteerd"
};
function ut(i, e) {
  return (i != null && i.startsWith("nl") ? dt : ht)[e];
}
const pt = {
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
function vt(i, e) {
  var t;
  return ((t = pt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
const gt = {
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
}, mt = {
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
function wt(i, e) {
  var t;
  return ((t = gt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function St(i, e) {
  var t;
  return ((t = mt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
function ie(i, e) {
  return e.startsWith("nl") ? i.name.nl : i.name.en;
}
function Te(i) {
  return i.image.files.thumb ? `url("/scene_library/catalog/${i.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(i.palette ?? (i.kelvin && i.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function At(i, e = /* @__PURE__ */ new Date()) {
  if (!i.season) return !1;
  const [t, s] = i.season.split("/"), n = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= s ? t <= n && n <= s : n >= t || n <= s;
}
const Ie = [];
function y(i, e, t, s, n, r, o, c) {
  Ie.push({
    path: i,
    section: i.includes(".") ? i.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: s, nl: n },
    options: r,
    min: o,
    max: c
  });
}
const p = (i, e, t, s, n) => y(i, e, "select", s, n, t), f = (i, e, t, s) => y(i, e, "toggle", t, s), v = (i, e, t, s, n) => y(i, e, "list", t, s, n), Z = (i, e, t, s = "") => y(i, s, "text", e, t), re = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
y("target", {}, "target", "Target", "Doel");
p("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
p("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
p("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
p("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
p("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
Z("header.name", "Name", "Naam");
Z("header.icon", "Icon", "Pictogram");
p("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
Z("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
p("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
p("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
p("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [i, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${i}`, !0, e, t);
y("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
y("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
y("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
p("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
v("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
p("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
p("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
p("tabs.default", "scenes", re, "Default tab", "Starttabblad");
v("tabs.items", re, "Tabs", "Tabbladen", re);
p("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
y("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scenes");
for (const [i, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) f(`scenes.${i}`, !0, e, t);
p("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
p("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
y("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
y("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
p("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
p("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
p("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
p("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [i, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) f(`daylight.${i}`, !0, e, t);
p("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
v("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [i, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${i}`, !0, e, t);
v("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
v("gallery.categories", [], "Categories (empty = all)", "Categorieen (leeg = alle)");
for (const [i, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scenes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) f(`gallery.${i}`, !0, e, t);
for (const [i, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scenes"],
  ["allow_photo", "Photo scenes", "Fotoscenes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) f(`create.${i}`, !0, e, t);
f("lights.show", !0, "Show lights", "Lampen tonen");
p("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
v("lights.include", [], "Include lights", "Lampen opnemen");
v("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [i, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${i}`, !0, e, t);
p("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
p("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
v("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
p("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
p("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
v("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
p("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
p("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
Z("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
p("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
f("appearance.animate", !0, "Animation", "Animatie");
p("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
f("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
f("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
f("access.read_only", !1, "Read only", "Alleen lezen");
y("scene", "", "scene", "Scene", "Scene");
f("show_play", !0, "Play button", "Afspeelknop");
f("dynamic", !1, "Dynamic", "Dynamisch");
y("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
y("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
p("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
p("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
f("show_header", !0, "Show header", "Kop tonen");
f("show_lights", !0, "Show lights", "Lampen tonen");
const X = Ie, kt = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function j(i, e) {
  let t = i;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function R(i, e, t) {
  const s = e.split("."), n = structuredClone(i);
  let r = n;
  for (const o of s.slice(0, -1)) {
    const c = r[o];
    (!c || typeof c != "object" || Array.isArray(c)) && (r[o] = {}), r = r[o];
  }
  return r[s.at(-1)] = t, n;
}
function Be(i) {
  let e = structuredClone(i);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = R(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = j(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = R(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((n) => n !== "now_playing")), delete e.show_now_playing;
  }
  return j(e, "scenes.columns") === "auto" && (e = R(e, "scenes.columns", 0)), j(e, "scenes.rows") === "auto" && (e = R(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function xt(i) {
  let e = Be(i);
  for (const t of X) j(e, t.path) === void 0 && (e = R(e, t.path, structuredClone(t.default)));
  return e;
}
function Et(i) {
  const e = Be(i);
  function t(s, n = "") {
    const r = {};
    for (const [o, c] of Object.entries(s)) {
      const a = n ? `${n}.${o}` : o, d = X.find((m) => m.path === a);
      if (!(d && JSON.stringify(c) === JSON.stringify(d.default)))
        if (!d && c && typeof c == "object" && !Array.isArray(c)) {
          const m = t(c, a);
          Object.keys(m).length && (r[o] = m);
        } else r[o] = c;
    }
    return r;
  }
  return t(e);
}
function ft(i, e = "") {
  return Object.entries(i).flatMap(([t, s]) => {
    const n = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(n) || X.some((r) => r.path === n) ? [] : s && typeof s == "object" && !Array.isArray(s) ? ft(s, n) : [n];
  });
}
function Ct(i) {
  return X.flatMap((e) => {
    var s;
    const t = j(i, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const Ot = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function yt(i, e) {
  const { hass: t, target: s, host: n } = e;
  if (i.confirmation && !window.confirm(typeof i.confirmation == "string" ? i.confirmation : "Confirm / Bevestigen")) return;
  const r = i.action;
  if (r === "none" || r === void 0) return;
  if (r === "more-info") {
    n.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "navigate") {
    history.pushState(null, "", String(i.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (r === "url") {
    const a = new URL(String(i.url_path), location.href);
    if (!["https:", "http:"].includes(a.protocol)) throw new Error("Unsupported URL protocol");
    window.open(a, "_blank", "noopener,noreferrer");
    return;
  }
  if (r === "assist") {
    n.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: i.entity ?? e.entity });
    return;
  }
  if (r === "perform-action") {
    const [a, d] = String(i.perform_action ?? "").split(".");
    if (!a || !d) throw new Error("Expected domain.service");
    await t.callService(a, d, { ...i.data ?? {}, ...i.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error("Unsupported action");
  const o = i.sl_action, c = String(i.scene ?? e.scene ?? "");
  if (o === "activate" || o === "play") {
    await t.callService("scene_library", String(o), { target: s, scene: c, ...i.data ?? {} });
    return;
  }
  if (o === "stop") {
    await t.callService("scene_library", "stop", { target: s });
    return;
  }
  if (o === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: s });
    return;
  }
  if (o === "timer") {
    await t.callService("scene_library", "light_timer", { target: s, minutes: i.minutes ?? 15, end_action: i.end_action ?? "off" });
    return;
  }
  if (o === "toggle-daylight" || o === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: s, control: o === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (o === "open-panel") {
    history.pushState(null, "", String(i.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (o === "random-scene") {
    const a = e.scenes ?? [];
    if (!a.length) throw new Error("No scenes available");
    await t.callService("scene_library", "activate", { target: s, scene: a[Math.floor(Math.random() * a.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(o))) {
    n.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: o === "edit" ? "scene" : o === "light-sheet" ? "light" : i.sheet, scene: c, entity: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error("Unsupported Scene Library action");
}
const q = class q extends L {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.lightSheet = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "";
  }
  get target() {
    var t, s, n;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((r) => JSON.stringify(r.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((r) => r.id === this.selected)) ?? ((n = this.snapshot) == null ? void 0 : n.targets[0]);
  }
  option(e, t) {
    return j(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t, s, n, r, o, c;
    if (this.hass && e.has("snapshot"))
      for (const a of Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {})) {
        const d = ((s = a.uploads) == null ? void 0 : s.thumb) ?? ((r = (n = a.custom) == null ? void 0 : n.uploads) == null ? void 0 : r.thumb);
        !d || this.signingImages.has(d) || (((o = this.images[d]) == null ? void 0 : o.expires) ?? 0) > Date.now() || (this.signingImages.add(d), this.run(async () => {
          try {
            const m = await P(this.hass).call("upload/sign", { image: d });
            this.images = { ...this.images, [d]: { url: m.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(d);
          }
        }));
      }
    if (e.has("config")) {
      const a = this.option("view", "full");
      this.tab = ["full", "room"].includes(a) ? this.option("tabs.default", "scenes") : a;
    }
    e.has("tab") && (this.tab === "gallery" && import("./gallery-Ct1p38me.js"), this.tab === "daylight" && import("./daylight-view-DXWGAAM-.js"), this.tab === "create" && import("./create-view-H38Meabb.js"), this.tab === "settings" && import("./settings-view-nwU38-F2.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const a = await fetch("/scene_library/catalog/effects.json");
      if (!a.ok) throw new Error(`HTTP ${a.status}`);
      this.effects = await a.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && ((c = this.unsubscribe) == null || c.call(this), this.subscription = this.hass.connection, P(this.hass).subscribe((a) => {
      this.snapshot = a;
    }).then((a) => {
      this.isConnected ? this.unsubscribe = a : a();
    }).catch((a) => {
      this.error = String(a), this.subscription = void 0;
    }), this.run(async () => {
      const a = await P(this.hass).call("catalog/search");
      this.catalog = new Map(a.map((d) => [d.id, d])), this.requestUpdate();
    }))), this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => P(this.hass).call("target/use", { target: this.target.target })));
  }
  connectedCallback() {
    super.connectedCallback(), this.hass && this.requestUpdate("hass");
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.unsubscribe) == null || e.call(this), this.subscription = void 0;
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
      var s;
      return yt(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((n) => n.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-Ct1p38me.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-DXWGAAM-.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-H38Meabb.js"), this.tab = "create", this.editScene = "";
  }
  render() {
    var g, _, b, A, he, de, ue, pe, ge;
    const e = this.hass, t = this.target;
    if (!e) return h;
    const s = (l) => ut(e.locale.language, l), n = this.option("view", "full"), r = n === "chips", o = ["scenes", "full", "room", "scene"].includes(n) && ["scenes", "scene", "room"].includes(this.tab), c = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], a = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), d = this.option("lights.include", []), m = this.option("lights.exclude", []);
    return u`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? u`
      <nav aria-label=${s("target")}>${(g = this.snapshot) == null ? void 0 : g.targets.map((l) => u`
        <button aria-pressed=${l.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = l.id;
    }}>${l.name}</button>`)}</nav>
      ` : h}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : h}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header>
        <div class="row"><ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>
        <h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.name", "") || t.name}</h2>
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label="Power / Aan-uit" @click=${() => void this.control(() => P(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : h}
        </div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(l) => {
      this.brightness = Number(l.target.value), this.control(() => P(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : h}
        </header>` : h}
        <div class="row">${Object.values(((_ = this.snapshot) == null ? void 0 : _.runningState) ?? {}).filter((l) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(l.target) === JSON.stringify(t.target)).map((l) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
          <button aria-label=${`${s("stop")} ${l.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: l.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${l.scene}</button>` : u`<span>${l.scene}</span>`)}</div>
        ${!r && this.option("tabs.show", !0) && ["full", "room"].includes(n) ? u`<nav class=${`tabs ${this.option("tabs.position", "top")}`}>
          ${a.map((l) => c.find((k) => k.id === l)).filter((l) => l && (!this.readOnly || l.id !== "create")).map((l) => u`<button aria-label=${s(l.id)} aria-pressed=${this.tab === l.id}
              @click=${() => {
      this.tab = l.id;
    }}><ha-icon icon=${l.icon}></ha-icon></button>`)}
          ${this.readOnly ? h : u`<button aria-label=${s("settings")} @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon></button>`}</nav>` : h}
        ${!this.readOnly && !r && this.option("create.allow_custom", !0) && ["full", "room"].includes(n) ? u`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : h}
        ${o ? u`<div class="scenes" style=${`grid-template-columns:repeat(${this.option("scenes.columns", 4) || 4},minmax(0,1fr))`}>${!this.readOnly && this.option("scenes.show_daylight_tile", !0) ? u`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${s("daylight")}</button>` : h}
          ${Object.values(((b = this.snapshot) == null ? void 0 : b.savedScenes) ?? {}).filter((l) => JSON.stringify(l.target) === JSON.stringify(t.target)).map((l) => {
      var F, me, fe, ye, _e;
      const $ = l.custom ?? ((F = this.catalog) == null ? void 0 : F.get(l.scene));
      if (!$) return h;
      const H = ((me = l.uploads) == null ? void 0 : me.thumb) ?? ((ye = (fe = l.custom) == null ? void 0 : fe.uploads) == null ? void 0 : ye.thumb), Q = H && this.images[H] ? `url(${JSON.stringify(this.images[H].url)}) center/cover` : Te($);
      return u`<div><button class="scene" ?disabled=${this.readOnly} aria-label=${l.name ?? ie($, e.locale.language)}
            aria-pressed=${Object.values(((_e = this.snapshot) == null ? void 0 : _e.runningState) ?? {}).some((We) => We.scene === $.id)}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, l.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, l.id)}>
            <span class="scene-picture" style=${`background:${Q}`}><ha-icon icon=${$.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${l.name ?? ie($, e.locale.language)}</span>` : h}
          </button>${this.readOnly ? h : u`<button aria-label=${s("photo")} @click=${() => void this.run(async () => {
        await import("./create-view-H38Meabb.js"), this.editScene = l.id, this.tab = "create";
      })}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>`}</div>`;
    })}</div>` : h}
        ${n === "scene" && ((A = this.catalog) != null && A.get(this.option("scene", ""))) ? u`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${Te(this.catalog.get(this.option("scene", "")))}`}></span>
          ${ie(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : h}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(he = this.snapshot) == null ? void 0 : he.targets} .savedScenes=${(de = this.snapshot) == null ? void 0 : de.savedScenes} .readOnly=${this.readOnly} .favourites=${(ue = this.snapshot) == null ? void 0 : ue.favourites}></scene-library-gallery>` : h}
        ${this.tab === "daylight" ? u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : h}
        ${this.tab === "create" && !this.readOnly ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene} @scene-saved=${() => {
      this.tab = "scenes", this.editScene = "";
    }}></scene-library-create-view>` : h}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(pe = this.snapshot) == null ? void 0 : pe.savedScenes}></scene-library-settings-view>` : h}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((l) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(l.id)).map((l) => u`<button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: l.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${l.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? u`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(l) => {
      this.baseColour = l.target.value;
    }}>` : h}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? u`<label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(l) => {
      this.speed = Number(l.target.value);
    }}></label>` : h}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? u`<label>${s("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(l) => {
      this.brightness = Number(l.target.value);
    }}></label>` : h}` : h}
        ${(this.tab === "lights" || n === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? u`
        <h3>${s("lights")}</h3><div class="lights">${t.lights.filter((l) => (!d.length || d.includes(l)) && !m.includes(l)).map((l) => {
      const k = e.states[l];
      if (!k) return h;
      const $ = k.attributes.rgb_color, H = $ ? `rgb(${$.join(",")})` : "var(--sl-accent)";
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${H}`}
            @click=${(Q) => {
        const F = Q.currentTarget;
        this.run(async () => {
          await import("./light-sheet-WNcLFVcX.js"), this.sheetFocus = F, this.lightSheet = l;
        });
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${k.attributes.friendly_name ?? l}</span><span class="muted">${k.state}</span></button>`;
    })}</div>` : h}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
      ${this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${((ge = this.snapshot) == null ? void 0 : ge.recentColours) ?? []} @sheet-close=${() => {
      var l;
      this.lightSheet = "", (l = this.sheetFocus) == null || l.focus();
    }}></scene-library-light-sheet>` : h}
    </main>`;
  }
};
q.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 } }, q.styles = [lt, ze`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .scenes { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0 }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:56px;height:56px;border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    main { display:flex; flex-direction:column } nav.tabs.bottom { order:10 }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
let oe = q;
customElements.define("scene-library-room-view", oe);
export {
  h as A,
  X as C,
  kt as P,
  Ot as S,
  ze as a,
  u as b,
  P as c,
  ie as d,
  Te as e,
  ut as f,
  j as g,
  At as h,
  L as i,
  vt as j,
  wt as k,
  St as l,
  Et as n,
  xt as r,
  R as s,
  lt as t,
  ft as u,
  Ct as v,
  $t as w
};
