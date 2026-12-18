/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const pe = globalThis, Le = pe.ShadowRoot && (pe.ShadyCSS === void 0 || pe.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, De = Symbol(), mt = /* @__PURE__ */ new WeakMap();
let Pt = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== De) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Le && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = mt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && mt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const rs = (n) => new Pt(typeof n == "string" ? n : n + "", void 0, De), Ht = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((s, i, a) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[a + 1], n[0]);
  return new Pt(t, n, De);
}, ls = (n, e) => {
  if (Le) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = pe.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, n.appendChild(s);
  }
}, ft = Le ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return rs(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: cs, defineProperty: hs, getOwnPropertyDescriptor: ds, getOwnPropertyNames: us, getOwnPropertySymbols: ps, getPrototypeOf: gs } = Object, D = globalThis, bt = D.trustedTypes, ms = bt ? bt.emptyScript : "", je = D.reactiveElementPolyfillSupport, ne = (n, e) => n, He = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? ms : null;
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
} }, Mt = (n, e) => !cs(n, e), _t = { attribute: !0, type: String, converter: He, reflect: !1, useDefault: !1, hasChanged: Mt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), D.litPropertyMetadata ?? (D.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let q = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = _t) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && hs(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: a } = ds(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: i, set(r) {
      const h = i == null ? void 0 : i.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, h, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? _t;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ne("elementProperties"))) return;
    const e = gs(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ne("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ne("properties"))) {
      const t = this.properties, s = [...us(t), ...ps(t)];
      for (const i of s) this.createProperty(i, t[i]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, i] of t) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const i = this._$Eu(t, s);
      i !== void 0 && this._$Eh.set(i, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const i of s) t.unshift(ft(i));
    } else e !== void 0 && t.push(ft(e));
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
    return ls(e, this.constructor.elementStyles), e;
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
    var a;
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const r = (((a = s.converter) == null ? void 0 : a.toAttribute) !== void 0 ? s.converter : He).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const h = s.getPropertyOptions(i), c = typeof h.converter == "function" ? { fromAttribute: h.converter } : ((a = h.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? h.converter : He;
      this._$Em = i;
      const g = c.fromAttribute(t, h.type);
      this[i] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, a) {
    var r;
    if (e !== void 0) {
      const h = this.constructor;
      if (i === !1 && (a = this[e]), s ?? (s = h.getPropertyOptions(e)), !((s.hasChanged ?? Mt)(a, t) || s.useDefault && s.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(h._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: a }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [a, r] of i) {
        const { wrapped: h } = r, c = this[a];
        h !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var a;
        return (a = i.hostUpdate) == null ? void 0 : a.call(i);
      }), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var i;
      return (i = s.hostUpdated) == null ? void 0 : i.call(s);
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
q.elementStyles = [], q.shadowRootOptions = { mode: "open" }, q[ne("elementProperties")] = /* @__PURE__ */ new Map(), q[ne("finalized")] = /* @__PURE__ */ new Map(), je == null || je({ ReactiveElement: q }), (D.reactiveElementVersions ?? (D.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oe = globalThis, yt = (n) => n, ge = oe.trustedTypes, vt = ge ? ge.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Rt = "$lit$", L = `lit$${Math.random().toFixed(9).slice(2)}$`, Lt = "?" + L, fs = `<${Lt}>`, V = document, re = () => V.createComment(""), le = (n) => n === null || typeof n != "object" && typeof n != "function", Ue = Array.isArray, bs = (n) => Ue(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Ne = `[ 	
\f\r]`, te = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, $t = /-->/g, wt = />/g, I = RegExp(`>|${Ne}(?:([^\\s"'>=/]+)(${Ne}*=${Ne}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), St = /'/g, kt = /"/g, Dt = /^(?:script|style|textarea|title)$/i, Ut = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), u = Ut(1), Ds = Ut(2), Z = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), At = /* @__PURE__ */ new WeakMap(), G = V.createTreeWalker(V, 129);
function Bt(n, e) {
  if (!Ue(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return vt !== void 0 ? vt.createHTML(e) : e;
}
const _s = (n, e) => {
  const t = n.length - 1, s = [];
  let i, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = te;
  for (let h = 0; h < t; h++) {
    const c = n[h];
    let g, p, l = -1, f = 0;
    for (; f < c.length && (r.lastIndex = f, p = r.exec(c), p !== null); ) f = r.lastIndex, r === te ? p[1] === "!--" ? r = $t : p[1] !== void 0 ? r = wt : p[2] !== void 0 ? (Dt.test(p[2]) && (i = RegExp("</" + p[2], "g")), r = I) : p[3] !== void 0 && (r = I) : r === I ? p[0] === ">" ? (r = i ?? te, l = -1) : p[1] === void 0 ? l = -2 : (l = r.lastIndex - p[2].length, g = p[1], r = p[3] === void 0 ? I : p[3] === '"' ? kt : St) : r === kt || r === St ? r = I : r === $t || r === wt ? r = te : (r = I, i = void 0);
    const v = r === I && n[h + 1].startsWith("/>") ? " " : "";
    a += r === te ? c + fs : l >= 0 ? (s.push(g), c.slice(0, l) + Rt + c.slice(l) + L + v) : c + L + (l === -2 ? h : v);
  }
  return [Bt(n, a + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class ce {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let a = 0, r = 0;
    const h = e.length - 1, c = this.parts, [g, p] = _s(e, t);
    if (this.el = ce.createElement(g, s), G.currentNode = this.el.content, t === 2 || t === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (i = G.nextNode()) !== null && c.length < h; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const l of i.getAttributeNames()) if (l.endsWith(Rt)) {
          const f = p[r++], v = i.getAttribute(l).split(L), m = /([.?@])?(.*)/.exec(f);
          c.push({ type: 1, index: a, name: m[2], strings: v, ctor: m[1] === "." ? vs : m[1] === "?" ? $s : m[1] === "@" ? ws : fe }), i.removeAttribute(l);
        } else l.startsWith(L) && (c.push({ type: 6, index: a }), i.removeAttribute(l));
        if (Dt.test(i.tagName)) {
          const l = i.textContent.split(L), f = l.length - 1;
          if (f > 0) {
            i.textContent = ge ? ge.emptyScript : "";
            for (let v = 0; v < f; v++) i.append(l[v], re()), G.nextNode(), c.push({ type: 2, index: ++a });
            i.append(l[f], re());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Lt) c.push({ type: 2, index: a });
      else {
        let l = -1;
        for (; (l = i.data.indexOf(L, l + 1)) !== -1; ) c.push({ type: 7, index: a }), l += L.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const s = V.createElement("template");
    return s.innerHTML = e, s;
  }
}
function X(n, e, t = n, s) {
  var r, h;
  if (e === Z) return e;
  let i = s !== void 0 ? (r = t._$Co) == null ? void 0 : r[s] : t._$Cl;
  const a = le(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== a && ((h = i == null ? void 0 : i._$AO) == null || h.call(i, !1), a === void 0 ? i = void 0 : (i = new a(n), i._$AT(n, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = X(n, i._$AS(n, e.values), i, s)), e;
}
class ys {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? V).importNode(t, !0);
    G.currentNode = i;
    let a = G.nextNode(), r = 0, h = 0, c = s[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let g;
        c.type === 2 ? g = new he(a, a.nextSibling, this, e) : c.type === 1 ? g = new c.ctor(a, c.name, c.strings, this, e) : c.type === 6 && (g = new Ss(a, this, e)), this._$AV.push(g), c = s[++h];
      }
      r !== (c == null ? void 0 : c.index) && (a = G.nextNode(), r++);
    }
    return G.currentNode = V, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class he {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    e = X(this, e, t), le(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== Z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : bs(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && le(this._$AH) ? this._$AA.nextSibling.data = e : this.T(V.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = ce.createElement(Bt(s.h, s.h[0]), this.options)), s);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === i) this._$AH.p(t);
    else {
      const r = new ys(i, this), h = r.u(this.options);
      r.p(t), this.T(h), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = At.get(e.strings);
    return t === void 0 && At.set(e.strings, t = new ce(e)), t;
  }
  k(e) {
    Ue(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const a of e) i === t.length ? t.push(s = new he(this.O(re()), this.O(re()), this, this.options)) : s = t[i], s._$AI(a), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = yt(e).nextSibling;
      yt(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class fe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, a) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = a, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = d;
  }
  _$AI(e, t = this, s, i) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = X(this, e, t, 0), r = !le(e) || e !== this._$AH && e !== Z, r && (this._$AH = e);
    else {
      const h = e;
      let c, g;
      for (e = a[0], c = 0; c < a.length - 1; c++) g = X(this, h[s + c], t, c), g === Z && (g = this._$AH[c]), r || (r = !le(g) || g !== this._$AH[c]), g === d ? e = d : e !== d && (e += (g ?? "") + a[c + 1]), this._$AH[c] = g;
    }
    r && !i && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class vs extends fe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class $s extends fe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class ws extends fe {
  constructor(e, t, s, i, a) {
    super(e, t, s, i, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = X(this, e, t, 0) ?? d) === Z) return;
    const s = this._$AH, i = e === d && s !== d || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, a = e !== d && (s === d || i);
    i && this.element.removeEventListener(this.name, this, s), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ss {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    X(this, e);
  }
}
const ze = oe.litHtmlPolyfillSupport;
ze == null || ze(ce, he), (oe.litHtmlVersions ?? (oe.litHtmlVersions = [])).push("3.3.3");
const ks = (n, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new he(e.insertBefore(re(), a), a, void 0, t ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis;
let ae = class extends q {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ks(t, this.renderRoot, this.renderOptions);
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
    return Z;
  }
};
var zt;
ae._$litElement$ = !0, ae.finalized = !0, (zt = K.litElementHydrateSupport) == null || zt.call(K, { LitElement: ae });
const Pe = K.litElementPolyfillSupport;
Pe == null || Pe({ LitElement: ae });
(K.litElementVersions ?? (K.litElementVersions = [])).push("4.2.2");
const As = Ht`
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
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xs = (n) => (...e) => ({ _$litDirective$: n, values: e });
let Cs = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, s) {
    this._$Ct = e, this._$AM = t, this._$Ci = s;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
};
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Es = {}, Os = (n, e = Es) => n._$AH = e;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xt = xs(class extends Cs {
  constructor() {
    super(...arguments), this.key = d;
  }
  render(n, e) {
    return this.key = n, e;
  }
  update(n, [e, t]) {
    return e !== this.key && (Os(n), this.key = e), t;
  }
});
class Ts {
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
const Ct = /* @__PURE__ */ new WeakMap();
function O(n) {
  let e = Ct.get(n.connection);
  return e || (e = new Ts(n), Ct.set(n.connection, e)), e.update(n), e;
}
const js = {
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
  timer: "Timer",
  minutes: "min",
  scene: "Scene",
  photo_required: "Choose a photo to create a scene",
  invalid_timer_colour: "Timer end colour must use #RRGGBB",
  recent_home_scenes: "Recent scenes in this home",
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
  scene_edit_unavailable: "This scene is not saved in the selected room",
  edit_scene: "Edit scene",
  dynamic: "Dynamic",
  default_scene_name: "Leave blank to use the original scene name",
  move_scene_up: "Move scene up",
  move_scene_down: "Move scene down",
  copy_saved_action: "Copy saved action",
  confirm_delete_scene: "Delete this saved scene? Unsaved changes will be lost.",
  dynamic_unavailable: "Dynamic playback requires a palette or effect",
  invalid_light_settings: "Check the per-light colour, temperature and brightness",
  add_light: "Add light",
  remove_light: "Remove light assignment",
  remove: "Remove",
  light_assignment_required: "Keep at least one light assignment",
  light_assignment_outside_target: "Remove assignments no longer in this room before saving light changes",
  unassigned_lights_hint: "Unassigned lights use the scene palette during playback. Keep at least one assignment.",
  scene_brightness: "Scene brightness (%)",
  default_brightness: "Leave blank to use scene brightness",
  invalid_playback_settings: "Check brightness and speed",
  brightness_mode: "Brightness mode",
  migration_partial: "Partial brightness and colour control is not equivalent yet.",
  migration_compatibility: "Compatibility, sun, daylight saving time and polar cases still need testing.",
  migration_rewrite: "Automations and scripts are not rewritten until compatibility is verified.",
  blueprint_mimic: "Mimic presence",
  blueprint_arrive: "Arrive and leave",
  blueprint_sun: "Sun routine",
  spatial_spread: "Spatial colour spread",
  location_confirmation: "Confirm the Home Assistant home location for sunset-anchored time slots. Save the profile to apply.",
  confirm_location: "Confirm home location",
  location_missing: "Home location unavailable; sunset anchors are disabled.",
  time_slots: "Time slots",
  add_time_slot: "Add time slot",
  edit_time_slot: "Edit time slot",
  remove_time_slot: "Remove time slot",
  apply_time_slot: "Apply time slot",
  time_slot_type: "Timing",
  fixed_time: "Fixed time",
  sunset_anchor: "Relative to sunset",
  sunset_slot_offset: "Offset from sunset (minutes; negative is before sunset)",
  slot_temperature: "Colour temperature (K)",
  slot_brightness: "Brightness (%)",
  duplicate_time_slot: "Another time slot already uses this time or offset.",
  fixed_slots_required: "Keep two distinct fixed times or a fixed slot at midnight so the curve works without sunset.",
  spatial_spread_room_hint: "Room-wide setting. Set light positions in room settings; supported scenes use them for distribution.",
  save_room_distribution_first: "Save or undo the room distribution change before saving the scene.",
  save_room_distribution: "Save room distribution",
  smart_shuffle_info: "Smart shuffle is always used for dynamic palette playback."
}, Ns = {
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
  timer: "Timer",
  minutes: "min",
  scene: "Scène",
  photo_required: "Kies een foto om een scène te maken",
  invalid_timer_colour: "Gebruik #RRGGBB voor de timereindkleur",
  recent_home_scenes: "Recente scènes in dit huis",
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
  scene_edit_unavailable: "Deze scène is niet opgeslagen in de geselecteerde kamer",
  edit_scene: "Scène bewerken",
  dynamic: "Dynamisch",
  default_scene_name: "Laat leeg om de oorspronkelijke scenenaam te gebruiken",
  move_scene_up: "Scène omhoog",
  move_scene_down: "Scène omlaag",
  copy_saved_action: "Opgeslagen actie kopiëren",
  confirm_delete_scene: "Deze opgeslagen scène verwijderen? Niet-opgeslagen wijzigingen gaan verloren.",
  dynamic_unavailable: "Dynamisch afspelen vereist een palet of effect",
  invalid_light_settings: "Controleer de kleur, kleurtemperatuur en helderheid per lamp",
  add_light: "Lamp toevoegen",
  remove_light: "Lamptoewijzing verwijderen",
  remove: "Verwijderen",
  light_assignment_required: "Behoud ten minste één lamptoewijzing",
  light_assignment_outside_target: "Verwijder lamptoewijzingen buiten deze kamer voordat je lampwijzigingen opslaat",
  unassigned_lights_hint: "Lampen zonder toewijzing gebruiken het scènepalet bij afspelen. Behoud ten minste één toewijzing.",
  scene_brightness: "Scènehelderheid (%)",
  default_brightness: "Laat leeg om de scènehelderheid te gebruiken",
  invalid_playback_settings: "Controleer helderheid en snelheid",
  brightness_mode: "Helderheidsmodus",
  migration_partial: "Gedeeltelijke helderheids- en kleurregeling werkt nog niet hetzelfde.",
  migration_compatibility: "Compatibiliteit, zon, zomer- en wintertijd en poolgebieden moeten nog worden getest.",
  migration_rewrite: "Automatiseringen en scripts worden niet aangepast totdat compatibiliteit is gecontroleerd.",
  blueprint_mimic: "Aanwezigheid nabootsen",
  blueprint_arrive: "Aankomst en vertrek",
  blueprint_sun: "Zonroutine",
  spatial_spread: "Ruimtelijke kleurverdeling",
  location_confirmation: "Bevestig de thuislocatie van Home Assistant voor tijdvakken gekoppeld aan zonsondergang. Sla het profiel op om toe te passen.",
  confirm_location: "Thuislocatie bevestigen",
  location_missing: "Thuislocatie niet beschikbaar; koppelingen aan zonsondergang zijn uitgeschakeld.",
  time_slots: "Tijdvakken",
  add_time_slot: "Tijdvak toevoegen",
  edit_time_slot: "Tijdvak bewerken",
  remove_time_slot: "Tijdvak verwijderen",
  apply_time_slot: "Tijdvak toepassen",
  time_slot_type: "Tijdinstelling",
  fixed_time: "Vaste tijd",
  sunset_anchor: "Ten opzichte van zonsondergang",
  sunset_slot_offset: "Verschuiving ten opzichte van zonsondergang (minuten; negatief is ervoor)",
  slot_temperature: "Kleurtemperatuur (K)",
  slot_brightness: "Helderheid (%)",
  duplicate_time_slot: "Een ander tijdvak gebruikt deze tijd of verschuiving al.",
  fixed_slots_required: "Behoud twee verschillende vaste tijden of een vast tijdvak om middernacht, zodat de curve zonder zonsondergang werkt.",
  spatial_spread_room_hint: "Kamerinstelling. Stel lampposities in bij kamerinstellingen; ondersteunde scènes gebruiken deze voor verdeling.",
  save_room_distribution_first: "Sla de wijziging in kamerverdeling op of maak deze ongedaan voordat je de scène opslaat.",
  save_room_distribution: "Kamerverdeling opslaan",
  smart_shuffle_info: "Slim schudden wordt altijd gebruikt voor dynamisch afspelen van paletten."
};
function A(n, e) {
  return (n != null && n.startsWith("nl") ? Ns : js)[e];
}
const zs = {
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
function Is(n, e) {
  var t;
  return ((t = zs[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const Ps = {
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
}, Hs = {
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
function Gs(n, e) {
  var t;
  return ((t = Ps[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Ks(n, e) {
  var t;
  return ((t = Hs[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function R(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function Et(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Vs(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, s] = n.season.split("/"), i = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= s ? t <= i && i <= s : i >= t || i <= s;
}
const It = ["flash", "off", "scene", "colour"], Be = "#ffaa66";
function Gt(n) {
  return typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n);
}
const Kt = [];
function C(n, e, t, s, i, a, r, h, c) {
  Kt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: s, nl: i },
    options: a,
    min: r,
    max: h,
    visible: c
  });
}
const _ = (n, e, t, s, i) => C(n, e, "select", s, i, t), w = (n, e, t, s) => C(n, e, "toggle", t, s), P = (n, e, t, s, i) => C(n, e, "list", t, s, i), be = (n, e, t, s = "") => C(n, s, "text", e, t), Me = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
C("target", {}, "target", "Target", "Doel");
_("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
_("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
_("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
_("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
w("fill_container", !1, "Fill container", "Container vullen");
_("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
w("side_by_side", !1, "Side by side", "Naast elkaar");
w("header.show", !0, "Show header", "Kop tonen");
be("header.name", "Name", "Naam");
be("header.icon", "Icon", "Pictogram");
_("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
be("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
_("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
_("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
_("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) w(`header.${n}`, !0, e, t);
C("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
C("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
C("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
w("chips.show", !0, "Show chips", "Chips tonen");
_("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
P("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
w("tabs.show", !0, "Show tabs", "Tabbladen tonen");
_("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
_("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
_("tabs.default", "scenes", Me, "Default tab", "Starttabblad");
P("tabs.items", Me, "Tabs", "Tabbladen", Me);
_("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
C("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) w(`scenes.${n}`, !0, e, t);
_("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
_("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
C("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
C("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
_("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
_("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
_("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
_("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [n, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) w(`daylight.${n}`, !0, e, t);
_("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
P("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) w(`effects.${n}`, !0, e, t);
P("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
P("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) w(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) w(`create.${n}`, !0, e, t);
w("lights.show", !0, "Show lights", "Lampen tonen");
_("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
P("lights.include", [], "Include lights", "Lampen opnemen");
P("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) w(`lights.${n}`, !0, e, t);
_("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
_("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
w("controls.show", !0, "Show controls", "Bediening tonen");
w("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
P("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
_("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
_("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
w("now_playing.show_stop", !0, "Stop button", "Stopknop");
w("timer.show_button", !0, "Timer button", "Timerknop");
P("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
_("timer.end_action", "flash", It, "Timer end action", "Timereindactie");
C(
  "timer.colour",
  Be,
  "colour",
  "Timer end colour",
  "Timereindkleur",
  void 0,
  void 0,
  void 0,
  { path: "timer.end_action", equals: "colour" }
);
_("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
be("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
_("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
w("appearance.animate", !0, "Animation", "Animatie");
_("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
w("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
w("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
w("access.read_only", !1, "Read only", "Alleen lezen");
C("scene", "", "scene", "Scene", "Scene");
w("show_play", !0, "Play button", "Afspeelknop");
w("dynamic", !1, "Dynamic", "Dynamisch");
C("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
C("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
_("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
_("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
w("show_header", !0, "Show header", "Kop tonen");
w("show_lights", !0, "Show lights", "Lampen tonen");
const _e = Kt, Fs = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function J(n, e) {
  let t = n;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function ie(n, e, t) {
  const s = e.split("."), i = structuredClone(n);
  let a = i;
  for (const r of s.slice(0, -1)) {
    const h = a[r];
    (!h || typeof h != "object" || Array.isArray(h)) && (a[r] = {}), a = a[r];
  }
  return a[s.at(-1)] = t, i;
}
function Vt(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = ie(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = J(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = ie(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((i) => i !== "now_playing")), delete e.show_now_playing;
  }
  return J(e, "scenes.columns") === "auto" && (e = ie(e, "scenes.columns", 0)), J(e, "scenes.rows") === "auto" && (e = ie(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function Ws(n) {
  let e = Vt(n);
  for (const t of _e) J(e, t.path) === void 0 && (e = ie(e, t.path, structuredClone(t.default)));
  return e;
}
function qs(n) {
  const e = Vt(n);
  function t(s, i = "") {
    const a = {};
    for (const [r, h] of Object.entries(s)) {
      const c = i ? `${i}.${r}` : r, g = _e.find((p) => p.path === c);
      if (!(g && JSON.stringify(h) === JSON.stringify(g.default)))
        if (!g && h && typeof h == "object" && !Array.isArray(h)) {
          const p = t(h, c);
          Object.keys(p).length && (a[r] = p);
        } else a[r] = h;
    }
    return a;
  }
  return t(e);
}
function Ms(n, e = "") {
  return Object.entries(n).flatMap(([t, s]) => {
    const i = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(i) || _e.some((a) => a.path === i) ? [] : s && typeof s == "object" && !Array.isArray(s) ? Ms(s, i) : [i];
  });
}
function Js(n) {
  return _e.flatMap((e) => {
    var s;
    const t = J(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !Gt(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const Zs = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function Ot(n, e) {
  var g;
  const { hass: t, target: s, host: i } = e, a = (g = t.locale) == null ? void 0 : g.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : A(a, "confirm_action"))) return;
  const r = n.action;
  if (r === "none" || r === void 0) return;
  if (r === "more-info") {
    i.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "navigate") {
    history.pushState(null, "", String(n.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (r === "url") {
    const p = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(A(a, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
    return;
  }
  if (r === "assist") {
    i.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: n.entity ?? e.entity });
    return;
  }
  if (r === "perform-action") {
    const [p, l] = String(n.perform_action ?? "").split(".");
    if (!p || !l) throw new Error(A(a, "domain_service"));
    await t.callService(p, l, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(A(a, "unsupported_action"));
  const h = n.sl_action, c = String(n.scene ?? e.scene ?? "");
  if (h === "activate" || h === "play") {
    await t.callService("scene_library", String(h), { target: s, scene: c, ...n.data ?? {} });
    return;
  }
  if (h === "stop") {
    await t.callService("scene_library", "stop", { target: s });
    return;
  }
  if (h === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: s });
    return;
  }
  if (h === "timer") {
    const p = n.end_action ?? "off", l = { target: s, minutes: n.minutes ?? 15, end_action: p };
    if (p === "colour") {
      const f = n.colour ?? Be;
      if (!Gt(f)) throw new Error(A(a, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...l, colour: f });
    } else await t.callService("scene_library", "light_timer", { ...l, ...p === "scene" && c ? { scene: c } : {} });
    return;
  }
  if (h === "toggle-daylight" || h === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: s, control: h === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (h === "open-panel") {
    history.pushState(null, "", String(n.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (h === "random-scene") {
    const p = e.scenes ?? [];
    if (!p.length) throw new Error(A(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: s, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(h))) {
    i.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: h === "edit" ? "scene" : h === "light-sheet" ? "light" : n.sheet, scene: c, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(A(a, "unsupported_sl_action"));
}
const Tt = {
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
  colour: ["Colour", "Kleur"],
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
}, jt = {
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
}, Nt = {
  entity: ["Entity", "Entiteit"],
  scene: ["Scene", "Scène"],
  navigation_path: ["Navigation path", "Navigatiepad"],
  url_path: ["URL", "URL"],
  perform_action: ["Action", "Actie"],
  path: ["Panel path", "Paneelpad"],
  sheet: ["Sheet", "Venster"],
  minutes: ["Minutes", "Minuten"],
  end_action: ["End action", "Eindactie"],
  confirmation: ["Confirmation", "Bevestiging"],
  colour: ["End colour", "Eindkleur"]
};
function Ie(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function se(n, e) {
  return Tt[e] ? Ie(n, Tt[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function Xs(n, e) {
  return jt[e] ? Ie(n, jt[e]) : e;
}
function Ys(n, e) {
  return Nt[e] ? Ie(n, Nt[e]) : e;
}
const me = class me extends ae {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.editingTarget = "", this.recommended = [], this.recommendationTarget = "", this.recommendationVersion = 0, this.gestureClicks = /* @__PURE__ */ new Map(), this.suppressedGesture = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "", this.onSheet = (e) => {
      var s;
      if (e.composedPath()[0] !== this) return;
      const t = e.detail;
      if ((t == null ? void 0 : t.sheet) === "scene" && this.run(() => this.openSceneEditor(t.scene ?? "")), (t == null ? void 0 : t.sheet) === "create" && this.canCreate && this.run(() => this.openCreate()), (t == null ? void 0 : t.sheet) === "timer" && this.showTimer) {
        const i = this.renderRoot.querySelector(".timer");
        i && (i.open = !0, (s = i.querySelector("summary")) == null || s.focus());
      }
    };
  }
  get target() {
    var t, s, i;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((a) => JSON.stringify(a.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((a) => a.id === this.selected)) ?? ((i = this.snapshot) == null ? void 0 : i.targets[0]);
  }
  option(e, t) {
    return J(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  get canCreate() {
    return !this.readOnly && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get showTimer() {
    return !this.readOnly && this.option("timer.show_button", !0) && ["full", "room", "chips"].includes(this.option("view", "full"));
  }
  updated(e) {
    var t, s, i, a, r, h, c, g;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((s = this.target) == null ? void 0 : s.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && e.has("snapshot"))
      for (const p of Object.values(((i = this.snapshot) == null ? void 0 : i.savedScenes) ?? {})) {
        const l = ((a = p.uploads) == null ? void 0 : a.thumb) ?? ((h = (r = p.custom) == null ? void 0 : r.uploads) == null ? void 0 : h.thumb);
        !l || this.signingImages.has(l) || (((c = this.images[l]) == null ? void 0 : c.expires) ?? 0) > Date.now() || (this.signingImages.add(l), this.run(async () => {
          try {
            const f = await O(this.hass).call("upload/sign", { image: l });
            this.images = { ...this.images, [l]: { url: f.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(l);
          }
        }));
      }
    if (e.has("config")) {
      const p = this.option("view", "full"), l = ["full", "room"].includes(p) ? this.option("tabs.default", "scenes") : p;
      this.tab = l === "create" && !this.canCreate && !this.editScene ? "scenes" : l, this.toggleAttribute("fill-container", this.option("fill_container", !1));
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-s-EIRHJH.js"), this.tab === "daylight" && import("./daylight-view-DRuc6rbE.js"), this.tab === "create" && import("./create-view-CitGt5Gg.js"), this.tab === "settings" && import("./settings-view-C4RBDq2_.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const p = await fetch("/scene_library/catalog/effects.json");
      if (!p.ok) throw new Error(`HTTP ${p.status}`);
      this.effects = await p.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (g = this.unsubscribe) == null || g.call(this), this.subscription = this.hass.connection, O(this.hass).subscribe((p) => {
      this.snapshot = p;
    }).then((p) => {
      this.isConnected ? this.unsubscribe = p : p();
    }).catch((p) => {
      this.error = String(p), this.subscription = void 0;
    }), this.run(async () => {
      const p = await O(this.hass).call("catalog/search");
      this.catalog = new Map(p.map((l) => [l.id, l])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const p = this.target.id, l = ++this.recommendationVersion;
      this.recommendationTarget = p, this.recommended = [], this.run(async () => {
        var v;
        const f = await O(this.hass).call("catalog/recommend", { target_id: p });
        l === this.recommendationVersion && ((v = this.target) == null ? void 0 : v.id) === p && (this.recommended = f);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => O(this.hass).call("target/use", { target: this.target.target })));
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("scene-library-sheet", this.onSheet), this.hass && this.requestUpdate("hass");
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), this.removeEventListener("scene-library-sheet", this.onSheet), (e = this.unsubscribe) == null || e.call(this), this.subscription = void 0, this.cancelHold(), this.cancelGestureHold();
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
  canEditScene(e) {
    var t;
    return !!this.target && Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {}).some((s) => {
      var i;
      return s.id === e && JSON.stringify(s.target) === JSON.stringify((i = this.target) == null ? void 0 : i.target);
    });
  }
  async openSceneEditor(e) {
    var s, i;
    if (this.readOnly || !this.hass || !this.canEditScene(e)) throw new Error(A((s = this.hass) == null ? void 0 : s.locale.language, "scene_edit_unavailable"));
    const t = JSON.stringify(this.target.target);
    await import("./create-view-CitGt5Gg.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((i = this.target) == null ? void 0 : i.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
  }
  closeSceneEditor() {
    const e = this.editScene, t = this.editingTarget;
    this.editScene = "", this.editingTarget = "", this.tab = "scenes", this.updateComplete.then(() => {
      var i, a;
      if (t !== JSON.stringify((i = this.target) == null ? void 0 : i.target)) return;
      (a = [...this.renderRoot.querySelectorAll(".scene[data-scene-id]")].find((r) => r.dataset.sceneId === e) ?? this.renderRoot.querySelector(".scene[data-scene-id], .header-identity, nav.tabs button")) == null || a.focus();
    });
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var s;
      return Ot(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((i) => i.id)
      });
    });
  }
  savedSceneAction(e, t) {
    this.action({
      action: "scene-library",
      sl_action: e,
      ...e === "activate" && t.dynamic ? { data: { dynamic: !0 } } : {}
    }, t.id);
  }
  standaloneScene(e, t) {
    var g;
    const s = R(e, t), i = this.option("tile_style", "round"), a = i === "mushroom" || i === "picture" ? i : "round", r = e.type === "effect" || !!((g = e.palette) != null && g.length), h = !this.readOnly && r && this.option("show_play", !0), c = (p) => this.action({
      action: "scene-library",
      sl_action: p,
      data: {
        speed: this.option("speed", 3),
        brightness: this.option("brightness", 100),
        brightness_mode: this.option("brightness_mode", "scene")
      }
    }, e.id);
    return u`<div class=${`scene-tile standalone-scene ${a}${h ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => c(this.option("dynamic", !1) ? "play" : "activate")}>
        <span class="scene-picture" style=${`background:${Et(e)}`}></span><span>${s}</span>
      </button>
      ${h ? u`<button class="play-overlay" aria-label=${`${A(t, "play")} ${s}`}
        @click=${() => c("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
    </div>`;
  }
  recentScenesTemplate(e, t, s) {
    var c, g, p, l, f, v;
    const i = e.locale.language, a = Object.values(((c = this.snapshot) == null ? void 0 : c.savedScenes) ?? {}), r = JSON.stringify(Object.entries(t.target).sort(([m], [$]) => m.localeCompare($))), h = /* @__PURE__ */ new Map();
    for (const m of ((g = this.snapshot) == null ? void 0 : g.recentScenes) ?? []) {
      const $ = (p = this.catalog) == null ? void 0 : p.get(m);
      if ($) h.set(m, R($, i));
      else {
        const b = a.filter((U) => U.id === m || U.custom && U.scene === m);
        if (b.length !== 1) continue;
        const x = b[0];
        if (JSON.stringify(Object.entries(x.target).sort(([U], [ye]) => U.localeCompare(ye))) !== r) continue;
        const N = (l = this.catalog) == null ? void 0 : l.get(x.scene), j = (v = (f = x.custom) == null ? void 0 : f.name) == null ? void 0 : v[i.startsWith("nl") ? "nl" : "en"], H = x.name || j || N && R(N, i);
        H && h.set(x.id, H);
      }
      if (h.size === 6) break;
    }
    return h.size ? u`<section class="recent-scenes" slot=${s ? d : "recent-scenes"} aria-label=${A(i, "recent_home_scenes")}>
      <h3>${A(i, "recent_home_scenes")}</h3>
      <ul class="row">${[...h].map(([m, $]) => u`<li>${s && !this.readOnly ? u`
        <button class="chip" @click=${() => {
      var b;
      ((b = this.target) == null ? void 0 : b.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, m);
    }}>${$}</button>` : u`<span class="chip">${$}</span>`}</li>`)}</ul>
    </section>` : d;
  }
  chipsTemplate(e, t, s) {
    var f, v;
    if (!this.option("chips.show", !0)) return d;
    const i = e.locale.language, a = t.lights.map((m) => {
      var $, b;
      return (b = ($ = this.snapshot) == null ? void 0 : $.lightOwner[m]) == null ? void 0 : b.kind;
    }).filter((m) => !!m), r = a.reduce((m, $) => a.filter((b) => b === $).length > a.filter((b) => b === m).length ? $ : m, ""), h = a.filter((m) => m === "manual").length, c = Object.values(((f = this.snapshot) == null ? void 0 : f.daylightProfiles) ?? {}).find((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), g = Object.values(((v = this.snapshot) == null ? void 0 : v.timers) ?? {}).filter((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), p = (m, $, b, x) => this.readOnly ? u`<span class="chip"><ha-icon icon=${$}></ha-icon>${m}</span>` : u`<button class="chip" aria-pressed=${x === void 0 ? d : String(x)} @click=${b}><ha-icon icon=${$}></ha-icon>${m}</button>`, l = this.option("chips.items", ["mode", "now_playing"]).map((m) => {
      var $;
      switch (m) {
        case "mode":
          return u`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r ? se(i, r) : A(i, "idle")}</span>`;
        case "now_playing":
          return Object.values((($ = this.snapshot) == null ? void 0 : $.runningState) ?? {}).filter((b) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(b.target) === JSON.stringify(t.target)).map((b) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
            <button aria-label=${`${A(i, "stop")} ${b.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: b.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${b.scene}</button>` : u`<span class="chip">${b.scene}</span>`);
        case "manual":
          return h ? p(`${se(i, "manual")} ${h}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : d;
        case "scene":
          return s ? u`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${s}</span>` : d;
        case "target":
          return u`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return p(A(i, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), c == null ? void 0 : c.enabled);
        case "sleep":
          return p(A(i, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), c == null ? void 0 : c.sleep);
        case "effect":
          return p(A(i, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "timer":
          return g.map((b) => u`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${se(i, "timer")}: <time datetime=${b.ends_at}>${new Date(b.ends_at).toLocaleTimeString(i, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const b = (c == null ? void 0 : c.lux_sensor) && e.states[c.lux_sensor];
          return b ? u`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${b.state} ${String(b.attributes.unit_of_measurement ?? "lx")}</span>` : d;
        }
        default:
          return d;
      }
    });
    return u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${l}</div>`;
  }
  async openGallery() {
    await import("./gallery-s-EIRHJH.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-DRuc6rbE.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-CitGt5Gg.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, s) {
    var p;
    const i = this.option("timer.presets", [5, 15, 30, 60]), a = Array.isArray(i) ? [...new Set(i.filter((l) => typeof l == "number" && Number.isFinite(l) && l >= 0.01 && l <= 1440))] : [], r = this.option("timer.end_action", "flash");
    if (!this.showTimer || !a.length || !It.includes(r)) return d;
    const h = e.locale.language, c = (l) => A(h, l), g = r === "scene" ? new Map([
      ...[...((p = this.catalog) == null ? void 0 : p.values()) ?? []].map((l) => [l.id, R(l, h)]),
      ...s.map((l) => {
        var v;
        const f = (v = this.catalog) == null ? void 0 : v.get(l.scene);
        return [l.id, l.name ?? (f ? R(f, h) : l.id)];
      })
    ]) : void 0;
    return xt(t.id, u`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${c("timer")}</summary>
      <form class="row" @submit=${(l) => {
      var b, x;
      l.preventDefault();
      const f = l.currentTarget, v = Number((b = l.submitter) == null ? void 0 : b.getAttribute("value")), m = new FormData(f), $ = m.get("scene");
      !this.showTimer || ((x = this.target) == null ? void 0 : x.id) !== t.id || !a.includes(v) || g && (typeof $ != "string" || !g.has($)) || this.control(async () => {
        var j;
        await Ot(
          {
            action: "scene-library",
            sl_action: "timer",
            minutes: v,
            end_action: r,
            ...r === "colour" ? { colour: m.get("colour") } : {}
          },
          { hass: e, target: t.target, scene: typeof $ == "string" ? $ : void 0, host: this }
        );
        const N = f.closest("details");
        N && (N.open = !1, (j = N.querySelector("summary")) == null || j.focus());
      });
    }}>
        ${g != null && g.size ? u`<label>${c("scene")} <select name="scene" required>
          <option value=""></option>${[...g].map(([l, f]) => u`<option value=${l}>${f}</option>`)}
        </select></label>` : d}
        ${r === "colour" ? u`<label>${c("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", Be)}>
        </label>` : d}
        ${g && !g.size ? u`<span>${c("no_scenes")}</span>` : a.map((l) => u`
          <button type="submit" value=${l}>${l} ${c("minutes")}</button>`)}
      </form>
    </details>`);
  }
  lightAction(e, t, s) {
    s === "toggle" ? this.control(() => O(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : s === "light-sheet" && this.control(async () => {
      await import("./light-sheet-BNPNXXY5.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return d;
    const s = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), i = this.option("controls.slider_style", "pill"), a = t.lights.map((l) => e.states[l]).filter((l) => l), r = Math.max(...a.map((l) => Number(l.attributes.min_color_temp_kelvin ?? 2e3)).filter((l) => Number.isFinite(l)), 2e3), h = Math.min(...a.map((l) => Number(l.attributes.max_color_temp_kelvin ?? 6500)).filter((l) => Number.isFinite(l)), 6500), c = a.map((l) => Number(l.attributes.color_temp_kelvin)).find((l) => Number.isFinite(l)) ?? 3e3, g = u`${s.includes("brightness") ? u`<label>${A(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${A(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(l) => {
      this.brightness = Number(l.target.value), this.control(() => O(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : d}
      ${s.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${h} aria-label="Kelvin" .value=${String(c)}
        @change=${(l) => {
      const f = Number(l.target.value);
      this.control(() => O(e).call("light/control", { target: t.target, kelvin: f }));
    }}></label>` : d}
      ${s.includes("color") ? u`<label>${A(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${A(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(l) => {
      const f = l.target.value;
      this.baseColour = f, this.control(() => O(e).call("light/control", { target: t.target, colour: f }));
    }}></label>` : d}
      ${s.includes("speed") ? u`<label>${A(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${A(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(l) => {
      this.speed = Number(l.target.value), this.control(() => O(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : d}`, p = u`<section class=${`controls controls-${i}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? u`<details class="collapsible-controls"><summary>Controls</summary>${p}</details>` : p;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
  }
  cancelGestureHold() {
    clearTimeout(this.gestureHold), this.gestureHold = void 0, this.gestureStart = void 0;
  }
  startGesture(e, t, s) {
    var a;
    if (this.readOnly || t.button !== 0) return;
    this.cancelGestureHold(), this.suppressedGesture = "", this.gestureStart = { x: t.clientX, y: t.clientY };
    const i = (a = this.target) == null ? void 0 : a.id;
    this.gestureHold = setTimeout(() => {
      var r;
      this.suppressedGesture = e, this.cancelGestureClick(e), ((r = this.target) == null ? void 0 : r.id) === i && s(), this.gestureHold = void 0;
    }, 600);
  }
  moveGesture(e) {
    this.gestureStart && Math.hypot(e.clientX - this.gestureStart.x, e.clientY - this.gestureStart.y) > 10 && this.cancelGestureHold();
  }
  cancelGestureClick(e) {
    clearTimeout(this.gestureClicks.get(e)), this.gestureClicks.delete(e);
  }
  clickGesture(e, t, s, i) {
    var r;
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    if (t.detail > 1) return;
    if (this.cancelGestureClick(e), !i) {
      s();
      return;
    }
    const a = (r = this.target) == null ? void 0 : r.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var h;
      this.gestureClicks.delete(e), ((h = this.target) == null ? void 0 : h.id) === a && s();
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
    const s = t.currentTarget;
    this.holdTimer = setTimeout(() => {
      this.heldLight = e, this.lightAction(e, s, this.option("lights.hold_action", "light-sheet")), this.holdTimer = void 0;
    }, 600);
  }
  render() {
    var Qe, et, tt, st, it, nt, ot, at, rt, lt, ct, ht, dt, ut, pt, gt;
    const e = this.hass, t = this.target;
    if (!e) return d;
    const s = (o) => A(e.locale.language, o), i = this.option("view", "full"), a = i === "chips", r = ["scenes", "full", "room"].includes(i) && ["scenes", "room"].includes(this.tab), h = i === "scene" ? (Qe = this.catalog) == null ? void 0 : Qe.get(this.option("scene", "")) : void 0, c = Object.values(((et = this.snapshot) == null ? void 0 : et.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), g = c && Object.values(((tt = this.snapshot) == null ? void 0 : tt.savedScenes) ?? {}).find((o) => (o.id === c.scene || o.scene === c.scene) && JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), p = g == null ? void 0 : g.custom, l = c && (p ?? ((st = this.catalog) == null ? void 0 : st.get((g == null ? void 0 : g.scene) ?? c.scene))), f = c && ((g == null ? void 0 : g.name) ?? (l == null ? void 0 : l.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), v = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), m = this.option("header.secondary_info", "scene_state"), $ = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var y, k;
      return (k = (y = this.snapshot) == null ? void 0 : y.lightOwner[o]) == null ? void 0 : k.kind;
    }).filter((o) => !!o))], b = v.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), x = v.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), N = m === "scene_state" ? s(c ? "playing" : "idle") : m === "owner" ? $.join(", ") : m === "brightness" && b.length ? `${Math.round(b.reduce((o, y) => o + y, 0) / b.length / 255 * 100)}%` : m === "kelvin" && x.length ? `${Math.round(x.reduce((o, y) => o + y, 0) / x.length)} K` : m === "lights_on" ? `${v.filter((o) => o.state === "on").length}/${v.length} ${s("lights_on")}` : "", j = this.option("header.background", "gradient"), H = (it = v.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : it.attributes.rgb_color, U = (H == null ? void 0 : H.length) === 3 && H.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${H.join(",")},0.24)` : "var(--sl-tile)", ye = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", Ft = (l == null ? void 0 : l.palette) ?? (l != null && l.kelvin && l.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Wt = j === "gradient" && l ? `background:linear-gradient(140deg,${Ft.join(",")});` : j === "tint" ? `background:linear-gradient(140deg,${U},var(--sl-tile));` : j === "photo" ? ye : j === "none" ? "background:none;" : "", qt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Jt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), ve = this.option("tabs.style", "icons"), Ge = this.option("lights.include", []), Zt = this.option("lights.exclude", []), F = this.option("scenes.source", "my_scenes"), $e = this.option("scenes.pinned", []), we = Object.values(((nt = this.snapshot) == null ? void 0 : nt.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((o, y) => (o.order ?? 1 / 0) - (y.order ?? 1 / 0)), Ke = F === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((o) => ({ id: o.id, scene: o.id, target: t.target })) : we.filter((o) => {
      var y, k;
      return F === "favourites" ? ((y = this.snapshot) == null ? void 0 : y.favourites.includes(o.scene)) || ((k = this.snapshot) == null ? void 0 : k.favourites.includes(o.id)) : F === "pinned" ? $e.includes(o.scene) || $e.includes(o.id) : !0;
    }).filter((o) => {
      var y;
      return !!(o.custom || (y = this.catalog) != null && y.has(o.scene));
    }), Se = F === "recommended" ? new Map(this.recommended.map((o) => [o.id, o])) : this.catalog;
    F === "pinned" && Ke.sort((o, y) => {
      const k = (M) => Math.min(...[M.id, M.scene].map((B) => {
        const z = $e.indexOf(B);
        return z < 0 ? 1 / 0 : z;
      }));
      return k(o) - k(y);
    });
    const de = this.option("scenes.columns", 4), Ve = this.option("scenes.rows", 2), Fe = de > 0 && Ve > 0 ? de * Ve : 1 / 0, ke = !this.readOnly && this.option("scenes.show_daylight_tile", !0), We = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(ke) < Fe, Xt = Ke.filter((o) => {
      var y, k;
      return this.option("scenes.show_recipes", !0) || ((k = (y = this.catalog) == null ? void 0 : y.get(o.scene)) == null ? void 0 : k.category) !== "everyday";
    }).slice(0, Math.max(0, Fe - Number(ke) - Number(We))), qe = this.option("header.icon_type", "photo"), Ae = this.option("header.icon_color", "auto"), Yt = Ae !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(Ae) ? `--header-icon-rgb:var(--rgb-${Ae}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", xe = qe === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", W = Object.values(((ot = this.snapshot) == null ? void 0 : ot.savedScenes) ?? {}).find((o) => o.id === this.editScene), S = (W == null ? void 0 : W.custom) ?? (W ? (at = this.catalog) == null ? void 0 : at.get(W.scene) : void 0), Qt = (S == null ? void 0 : S.type) === "effect" || !!((rt = S == null ? void 0 : S.palette) != null && rt.length), Je = (S == null ? void 0 : S.type) !== "daylight" && (S == null ? void 0 : S.type) !== "routine", es = Je && (S == null ? void 0 : S.type) !== "effect", Ze = (S == null ? void 0 : S.type) !== "effect" && !!((lt = S == null ? void 0 : S.palette) != null && lt.length), ts = Ze && !!(S != null && S.spread), Xe = this.option("show_target_switcher", "auto"), Ce = this.option("target_switcher_style", "pills"), Ee = ((ct = this.snapshot) == null ? void 0 : ct.targets) ?? [], ss = !Object.keys(this.option("target", {})).length && (Xe === "always" || Xe === "auto" && Ee.length > 1), Ye = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), is = () => this.action(this.option("header.hold_action", { action: "more-info" })), ns = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), os = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", Oe = this.option("density", "comfortable"), Te = this.option("appearance.corner_radius", "theme"), as = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      Oe === "compact" || Oe === "spacious" ? Oe : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return u`<main class=${as} style=${typeof Te == "string" && /^\d+(?:\.\d+)?px$/.test(Te) ? `--sl-radius:${Te}` : d}>
      ${ss ? u`
      <nav class=${`target-switcher target-${Ce}`} aria-label=${s("target")}>
        ${Ce === "dropdown" ? u`<select aria-label=${s("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
          @change=${(o) => {
      this.selected = o.target.value;
    }}>
          ${Ee.map((o) => u`<option value=${o.id}>${o.name}</option>`)}</select>` : Ee.map((o) => u`<button aria-label=${o.name} title=${o.name} aria-pressed=${o.id === (t == null ? void 0 : t.id)}
            @click=${() => {
      this.selected = o.id;
    }}>${Ce === "avatars" ? o.name.trim().charAt(0).toLocaleUpperCase(e.locale.language) : o.name}</button>`)}
      </nav>
      ` : d}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : d}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${j}`} style=${Wt}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(o) => this.startGesture("header", o, is)}
          @pointermove=${(o) => this.moveGesture(o)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(o) => o.preventDefault()}
          @click=${(o) => this.clickGesture("header", o, Ye, os)}
          @dblclick=${() => this.doubleGesture("header", ns)}
          @keydown=${(o) => {
      (o.key === "Enter" || o.key === " ") && (o.preventDefault(), Ye());
    }}>
        ${qe !== "none" ? u`<span class=${`header-shape ${xe ? "has-photo" : ""}`} style=${Yt + xe}>${xe ? d : u`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : d}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? u`<h2>${this.option("header.primary_info", "name") === "scene" ? f ?? "" : this.option("header.name", "") || t.name}</h2>` : d}
        ${m !== "none" && N ? u`<span class="header-secondary" data-info=${m}>${N}</span>` : d}
        </div></div><div class="row">
        ${i !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${s("play")} ${f ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, (g == null ? void 0 : g.id) ?? c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${s("power")} @click=${() => void this.control(() => O(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => O(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : d}
        </header>` : d}
        ${this.chipsTemplate(e, t, f)}
        ${this.timerTemplate(e, t, we)}
        ${!a && this.option("tabs.show", !0) && ["full", "room"].includes(i) ? u`<nav class=${`tabs ${ve} ${this.option("tabs.position", "top")}`}>
          ${Jt.map((o) => qt.find((y) => y.id === o)).filter((o) => o && (this.canCreate || o.id !== "create")).map((o) => u`<button aria-label=${s(o.id)} aria-pressed=${this.tab === o.id}
              @click=${() => {
      this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${ve === "icons" ? d : u`<span>${s(o.id)}</span>`}</button>`)}
          ${this.readOnly ? d : u`<button aria-label=${s("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${ve === "icons" ? d : u`<span>${s("settings")}</span>`}</button>`}</nav>` : d}
        ${this.canCreate && !a && ["full", "room"].includes(i) ? u`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${r ? u`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${de ? `repeat(${de},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${ke ? u`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("daylight")}</span>` : d}</button>` : d}
          ${Xt.map((o) => {
      var z, Y, ue, Q, ee, E;
      const k = o.custom ?? (Se == null ? void 0 : Se.get(o.scene));
      if (!k) return d;
      const M = ((z = o.uploads) == null ? void 0 : z.thumb) ?? ((ue = (Y = o.custom) == null ? void 0 : Y.uploads) == null ? void 0 : ue.thumb), B = M && this.images[M] ? `url(${JSON.stringify(this.images[M].url)}) center/cover` : Et(k);
      return u`<div class="scene-tile"><button class="scene" data-scene-id=${o.id} ?disabled=${this.readOnly} aria-label=${o.name ?? R(k, e.locale.language)}
            aria-pressed=${Object.values(((Q = this.snapshot) == null ? void 0 : Q.runningState) ?? {}).some((T) => (T.scene === k.id || T.scene === o.id) && JSON.stringify(T.target) === JSON.stringify(t.target))}
            @pointerdown=${(T) => this.startGesture(`scene:${o.id}`, T, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), o))}
            @pointermove=${(T) => this.moveGesture(T)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(T) => T.preventDefault()}
            @click=${(T) => this.clickGesture(`scene:${o.id}`, T, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), o), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${o.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), o))}>
            <span class="scene-picture" style=${`background:${B}`}><ha-icon icon=${k.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${o.name ?? R(k, e.locale.language)}</span>` : d}
          </button>${(ee = k.palette) != null && ee.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${s("play")} ${o.name ?? R(k, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
            ${(E = this.snapshot) != null && E.favourites.includes(k.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${s("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : d}
            ${!this.readOnly && F !== "recommended" ? u`<button aria-label=${s("photo")} @click=${() => void this.run(() => this.openSceneEditor(o.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : d}</div>`;
    })}${We ? u`<button class="scene" aria-label=${s("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("add")}</span>` : d}</button>` : d}</div>` : d}
        ${r ? this.recentScenesTemplate(e, t, !0) : d}
        ${h ? this.standaloneScene(h, e.locale.language) : d}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(ht = this.snapshot) == null ? void 0 : ht.targets} .savedScenes=${(dt = this.snapshot) == null ? void 0 : dt.savedScenes} .readOnly=${this.readOnly} .favourites=${(ut = this.snapshot) == null ? void 0 : ut.favourites} .config=${this.config}></scene-library-gallery>` : d}
        ${this.tab === "daylight" ? xt(t.id, u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : d}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${W} .sceneIds=${we.map((o) => o.id)} .dynamicSupported=${Qt}
          .brightnessSupported=${Je} .brightnessModeSupported=${es}
          .shuffleSupported=${Ze} .spatialSupported=${ts}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}>${this.recentScenesTemplate(e, t, !1)}</scene-library-create-view>` : d}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(pt = this.snapshot) == null ? void 0 : pt.savedScenes}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : d}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => u`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${o.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && o.variants.length ? u`<details><summary>${s("variants")}</summary>${o.variants.map((y) => u`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      variant: y,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${se(e.locale.language, y)}</button>`)}</details>` : d}</div>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? u`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(o) => {
      this.baseColour = o.target.value;
    }}>` : d}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? u`<label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(o) => {
      this.speed = Number(o.target.value);
    }}></label>` : d}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? u`<label>${s("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(o) => {
      this.brightness = Number(o.target.value);
    }}></label>` : d}` : d}
        ${(this.tab === "lights" || i === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? u`
        <h3>${s("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((o) => (!Ge.length || Ge.includes(o)) && !Zt.includes(o)).map((o) => {
      var Q, ee;
      const y = e.states[o];
      if (!y) return d;
      const k = y.attributes.rgb_color, M = k ? `rgb(${k.join(",")})` : "var(--sl-accent)", B = (ee = (Q = this.snapshot) == null ? void 0 : Q.lightOwner[o]) == null ? void 0 : ee.kind, z = y.attributes.supported_color_modes ?? [], Y = z.some((E) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(E)) ? "colour" : z.includes("color_temp") ? "temperature" : z.includes("brightness") ? "brightness" : "power", ue = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[Y];
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${M}`}
            @pointerdown=${(E) => this.startHold(o, E)}
            @pointermove=${(E) => {
        this.pointerStart && Math.hypot(E.clientX - this.pointerStart.x, E.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(E) => E.preventDefault()}
            @click=${(E) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, E.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? o}</span><span class="muted">${y.state}</span>
            ${B && this.option("lights.show_owner_badge", !0) ? u`<span class="light-badge owner" role="img" aria-label=${`${s("owner")}: ${se(e.locale.language, B)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[B] ?? "mdi:information-outline"}></ha-icon></span>` : d}
            ${this.option("lights.show_capability_badge", !0) ? u`<span class="light-badge capability" role="img" aria-label=${s(Y)}><ha-icon icon=${ue}></ha-icon></span>` : d}</button>`;
    })}</div>` : d}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : d}
      ${t && this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((gt = this.snapshot) == null ? void 0 : gt.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : d}
    </main>`;
  }
};
me.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, me.styles = [As, Ht`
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
    main.rounded-square .header-shape { border-radius:var(--sl-radius) }
    main.compact { padding:calc(var(--sl-spacing) * .67) }
    main.spacious { padding:calc(var(--sl-spacing) * 1.5) }
    .timer { margin-block:8px }
    .timer summary { cursor:pointer; padding:8px 0 }
    .timer form { flex-wrap:wrap }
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
    .standalone-scene > .scene { width:100% }
    .standalone-scene.mushroom > .scene { display:flex; text-align:start; align-items:center; background:var(--sl-tile); border-radius:var(--sl-radius); padding:8px }
    .standalone-scene.mushroom .scene-picture { flex:none }
    .standalone-scene.mushroom.has-play > .scene { padding-inline-end:52px }
    .standalone-scene.mushroom .play-overlay,.standalone-scene.picture .play-overlay { top:14px; left:auto; inset-inline-end:14px; transform:none }
    .standalone-scene.picture .scene-picture { width:100%;height:auto;aspect-ratio:3/2;border-radius:var(--sl-radius) }
    .recent-scenes ul { margin-block:8px; padding:0; list-style:none; flex-wrap:wrap }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
    .chip { display:inline-flex; align-items:center; gap:6px; min-height:var(--sl-chip-h); border-radius:var(--sl-chip-r); padding:0 10px; background:var(--sl-tile) }
    .chips.center { justify-content:center }
    .chips.end { justify-content:flex-end }
    .chips.justify { justify-content:space-between }
    .target-avatars button { min-width:var(--sl-icon-size); min-height:var(--sl-icon-size); border-radius:50% }
    nav.tabs.bottom { order:10 }
    nav.tabs.icons_label_active button:not([aria-pressed=true]) span { display:none }
    nav.tabs.icons_labels button,nav.tabs.segmented button { display:flex; align-items:center; justify-content:center; gap:6px }
    nav.tabs.segmented { padding:4px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    nav.tabs.segmented button[aria-pressed=true] { border-radius:var(--sl-radius); background:var(--sl-surface) }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
let Re = me;
customElements.define("scene-library-room-view", Re);
export {
  d as A,
  _e as C,
  Be as D,
  Fs as P,
  Zs as S,
  It as T,
  Ht as a,
  u as b,
  O as c,
  se as d,
  A as e,
  Xs as f,
  J as g,
  R as h,
  ae as i,
  Ys as j,
  Et as k,
  Vs as l,
  Is as m,
  qs as n,
  Gs as o,
  Ks as p,
  Ws as r,
  ie as s,
  As as t,
  Ms as u,
  Js as v,
  Ds as w
};
