/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const pe = globalThis, Be = pe.ShadowRoot && (pe.ShadyCSS === void 0 || pe.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, De = Symbol(), yt = /* @__PURE__ */ new WeakMap();
let Mt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== De) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Be && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = yt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && yt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ci = (n) => new Mt(typeof n == "string" ? n : n + "", void 0, De), Ie = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, a) => i + ((l) => {
    if (l._$cssResult$ === !0) return l.cssText;
    if (typeof l == "number") return l;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + l + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[a + 1], n[0]);
  return new Mt(t, n, De);
}, hi = (n, e) => {
  if (Be) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = pe.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, _t = Be ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return ci(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: di, defineProperty: ui, getOwnPropertyDescriptor: pi, getOwnPropertyNames: gi, getOwnPropertySymbols: mi, getPrototypeOf: bi } = Object, D = globalThis, vt = D.trustedTypes, fi = vt ? vt.emptyScript : "", Te = D.reactiveElementPolyfillSupport, ne = (n, e) => n, Me = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? fi : null;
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
} }, Lt = (n, e) => !di(n, e), $t = { attribute: !0, type: String, converter: Me, reflect: !1, useDefault: !1, hasChanged: Lt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), D.litPropertyMetadata ?? (D.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let W = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = $t) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && ui(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: a } = pi(this.prototype, e) ?? { get() {
      return this[t];
    }, set(l) {
      this[t] = l;
    } };
    return { get: s, set(l) {
      const c = s == null ? void 0 : s.call(this);
      a == null || a.call(this, l), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? $t;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ne("elementProperties"))) return;
    const e = bi(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ne("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ne("properties"))) {
      const t = this.properties, i = [...gi(t), ...mi(t)];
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
      for (const s of i) t.unshift(_t(s));
    } else e !== void 0 && t.push(_t(e));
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
    return hi(e, this.constructor.elementStyles), e;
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
    var a;
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const l = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : Me).toAttribute(t, i.type);
      this._$Em = e, l == null ? this.removeAttribute(s) : this.setAttribute(s, l), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, l;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = i.getPropertyOptions(s), r = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((a = c.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? c.converter : Me;
      this._$Em = s;
      const p = r.fromAttribute(t, c.type);
      this[s] = p ?? ((l = this._$Ej) == null ? void 0 : l.get(s)) ?? p, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, a) {
    var l;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (a = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? Lt)(a, t) || i.useDefault && i.reflect && a === ((l = this._$Ej) == null ? void 0 : l.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: a }, l) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, l ?? t ?? this[e]), a !== !0 || l !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, l] of this._$Ep) this[a] = l;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, l] of s) {
        const { wrapped: c } = l, r = this[a];
        c !== !0 || this._$AL.has(a) || r === void 0 || this.C(a, void 0, l, r);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((s) => {
        var a;
        return (a = s.hostUpdate) == null ? void 0 : a.call(s);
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
W.elementStyles = [], W.shadowRootOptions = { mode: "open" }, W[ne("elementProperties")] = /* @__PURE__ */ new Map(), W[ne("finalized")] = /* @__PURE__ */ new Map(), Te == null || Te({ ReactiveElement: W }), (D.reactiveElementVersions ?? (D.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oe = globalThis, wt = (n) => n, ge = oe.trustedTypes, St = ge ? ge.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Rt = "$lit$", B = `lit$${Math.random().toFixed(9).slice(2)}$`, Bt = "?" + B, yi = `<${Bt}>`, V = document, re = () => V.createComment(""), le = (n) => n === null || typeof n != "object" && typeof n != "function", Ue = Array.isArray, _i = (n) => Ue(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", je = `[ 	
\f\r]`, ie = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, kt = /-->/g, xt = />/g, I = RegExp(`>|${je}(?:([^\\s"'>=/]+)(${je}*=${je}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), At = /'/g, Ct = /"/g, Dt = /^(?:script|style|textarea|title)$/i, It = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), u = It(1), Vi = It(2), Z = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Et = /* @__PURE__ */ new WeakMap(), U = V.createTreeWalker(V, 129);
function Ut(n, e) {
  if (!Ue(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return St !== void 0 ? St.createHTML(e) : e;
}
const vi = (n, e) => {
  const t = n.length - 1, i = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", l = ie;
  for (let c = 0; c < t; c++) {
    const r = n[c];
    let p, g, h = -1, b = 0;
    for (; b < r.length && (l.lastIndex = b, g = l.exec(r), g !== null); ) b = l.lastIndex, l === ie ? g[1] === "!--" ? l = kt : g[1] !== void 0 ? l = xt : g[2] !== void 0 ? (Dt.test(g[2]) && (s = RegExp("</" + g[2], "g")), l = I) : g[3] !== void 0 && (l = I) : l === I ? g[0] === ">" ? (l = s ?? ie, h = -1) : g[1] === void 0 ? h = -2 : (h = l.lastIndex - g[2].length, p = g[1], l = g[3] === void 0 ? I : g[3] === '"' ? Ct : At) : l === Ct || l === At ? l = I : l === kt || l === xt ? l = ie : (l = I, s = void 0);
    const w = l === I && n[c + 1].startsWith("/>") ? " " : "";
    a += l === ie ? r + yi : h >= 0 ? (i.push(p), r.slice(0, h) + Rt + r.slice(h) + B + w) : r + B + (h === -2 ? c : w);
  }
  return [Ut(n, a + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ce {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let a = 0, l = 0;
    const c = e.length - 1, r = this.parts, [p, g] = vi(e, t);
    if (this.el = ce.createElement(p, i), U.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = U.nextNode()) !== null && r.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(Rt)) {
          const b = g[l++], w = s.getAttribute(h).split(B), m = /([.?@])?(.*)/.exec(b);
          r.push({ type: 1, index: a, name: m[2], strings: w, ctor: m[1] === "." ? wi : m[1] === "?" ? Si : m[1] === "@" ? ki : be }), s.removeAttribute(h);
        } else h.startsWith(B) && (r.push({ type: 6, index: a }), s.removeAttribute(h));
        if (Dt.test(s.tagName)) {
          const h = s.textContent.split(B), b = h.length - 1;
          if (b > 0) {
            s.textContent = ge ? ge.emptyScript : "";
            for (let w = 0; w < b; w++) s.append(h[w], re()), U.nextNode(), r.push({ type: 2, index: ++a });
            s.append(h[b], re());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Bt) r.push({ type: 2, index: a });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(B, h + 1)) !== -1; ) r.push({ type: 7, index: a }), h += B.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const i = V.createElement("template");
    return i.innerHTML = e, i;
  }
}
function X(n, e, t = n, i) {
  var l, c;
  if (e === Z) return e;
  let s = i !== void 0 ? (l = t._$Co) == null ? void 0 : l[i] : t._$Cl;
  const a = le(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), a === void 0 ? s = void 0 : (s = new a(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = X(n, s._$AS(n, e.values), s, i)), e;
}
class $i {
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
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? V).importNode(t, !0);
    U.currentNode = s;
    let a = U.nextNode(), l = 0, c = 0, r = i[0];
    for (; r !== void 0; ) {
      if (l === r.index) {
        let p;
        r.type === 2 ? p = new he(a, a.nextSibling, this, e) : r.type === 1 ? p = new r.ctor(a, r.name, r.strings, this, e) : r.type === 6 && (p = new xi(a, this, e)), this._$AV.push(p), r = i[++c];
      }
      l !== (r == null ? void 0 : r.index) && (a = U.nextNode(), l++);
    }
    return U.currentNode = V, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class he {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = X(this, e, t), le(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== Z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : _i(e) ? this.k(e) : this._(e);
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
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ce.createElement(Ut(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(t);
    else {
      const l = new $i(s, this), c = l.u(this.options);
      l.p(t), this.T(c), this._$AH = l;
    }
  }
  _$AC(e) {
    let t = Et.get(e.strings);
    return t === void 0 && Et.set(e.strings, t = new ce(e)), t;
  }
  k(e) {
    Ue(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const a of e) s === t.length ? t.push(i = new he(this.O(re()), this.O(re()), this, this.options)) : i = t[s], i._$AI(a), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = wt(e).nextSibling;
      wt(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class be {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, a) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, s) {
    const a = this.strings;
    let l = !1;
    if (a === void 0) e = X(this, e, t, 0), l = !le(e) || e !== this._$AH && e !== Z, l && (this._$AH = e);
    else {
      const c = e;
      let r, p;
      for (e = a[0], r = 0; r < a.length - 1; r++) p = X(this, c[i + r], t, r), p === Z && (p = this._$AH[r]), l || (l = !le(p) || p !== this._$AH[r]), p === d ? e = d : e !== d && (e += (p ?? "") + a[r + 1]), this._$AH[r] = p;
    }
    l && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class wi extends be {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class Si extends be {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class ki extends be {
  constructor(e, t, i, s, a) {
    super(e, t, i, s, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = X(this, e, t, 0) ?? d) === Z) return;
    const i = this._$AH, s = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class xi {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    X(this, e);
  }
}
const Ne = oe.litHtmlPolyfillSupport;
Ne == null || Ne(ce, he), (oe.litHtmlVersions ?? (oe.litHtmlVersions = [])).push("3.3.3");
const Ai = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new he(e.insertBefore(re(), a), a, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const G = globalThis;
let ae = class extends W {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ai(t, this.renderRoot, this.renderOptions);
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
var Ht;
ae._$litElement$ = !0, ae.finalized = !0, (Ht = G.litElementHydrateSupport) == null || Ht.call(G, { LitElement: ae });
const ze = G.litElementPolyfillSupport;
ze == null || ze({ LitElement: ae });
(G.litElementVersions ?? (G.litElementVersions = [])).push("4.2.2");
const Ci = Ie`
  :host {
    display:block; color:var(--primary-text-color);
    --sl-bg:var(--primary-background-color);
    --sl-surface:var(--card-background-color,var(--ha-card-background));
    --sl-text:var(--primary-text-color); --sl-text-2:var(--secondary-text-color);
    --sl-accent:var(--primary-color); --sl-divider:var(--divider-color);
    --sl-spacing:var(--mush-spacing,12px);
    --sl-radius:var(--sl-corner-radius,var(--mush-card-border-radius,var(--ha-card-border-radius,12px)));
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
  button { border:1px solid var(--sl-divider); background:var(--sl-tile); border-radius:var(--sl-control-r); padding:10px; cursor:pointer; transition:var(--sl-button-transition,transform 180ms ease-out,background 180ms ease-out) }
  button:active { transform:var(--sl-button-press-transform,scale(.97)) }
  button:focus-visible,input:focus-visible,select:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
  button[aria-pressed=true] { background:var(--sl-active); border-color:var(--sl-accent) }
  input,select { background:var(--sl-surface); border:1px solid var(--sl-divider); padding:10px; border-radius:var(--sl-control-r) }
  input[type=range] { accent-color:var(--sl-accent); width:100%; min-height:var(--sl-control-h) }
  nav,.row { display:flex; gap:8px; align-items:center; overflow-x:auto }
  h2 { font-size:20px } h3 { font-size:16px }
  .error { color:var(--error-color,#b00020); padding:12px }
  .muted { color:var(--sl-text-2) }
  @media(prefers-reduced-motion:reduce) {
    * { transition:none!important; animation:none!important }
    button:active { transform:none }
  }
`;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ei = (n) => (...e) => ({ _$litDirective$: n, values: e });
let Oi = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, i) {
    this._$Ct = e, this._$AM = t, this._$Ci = i;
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
const Ti = {}, ji = (n, e = Ti) => n._$AH = e;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pe = Ei(class extends Oi {
  constructor() {
    super(...arguments), this.key = d;
  }
  render(n, e) {
    return this.key = n, e;
  }
  update(n, [e, t]) {
    return e !== this.key && (ji(n), this.key = e), t;
  }
});
class Ni {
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
const Ot = /* @__PURE__ */ new WeakMap();
function z(n) {
  let e = Ot.get(n.connection);
  return e || (e = new Ni(n), Ot.set(n.connection, e)), e.update(n), e;
}
const zi = {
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
  copy_play: "Copy dynamic action",
  copy_effect: "Copy effect action",
  copy_timer: "Copy timer action",
  playback_settings: "Playback settings",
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
}, Pi = {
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
  copy_play: "Dynamische actie kopiëren",
  copy_effect: "Effectactie kopiëren",
  copy_timer: "Timeractie kopiëren",
  playback_settings: "Afspeelinstellingen",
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
function $(n, e) {
  return (n != null && n.startsWith("nl") ? Pi : zi)[e];
}
const Hi = {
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
function qi(n, e) {
  var t;
  return ((t = Hi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const Mi = {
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
}, Li = {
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
function Wi(n, e) {
  var t;
  return ((t = Mi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Zi(n, e) {
  var t;
  return ((t = Li[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function L(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function Gt(n, e) {
  return (n == null ? void 0 : n[e]) || (n == null ? void 0 : n[e === "card" ? "thumb" : "card"]);
}
function Ri(n, e) {
  const t = Gt(n.image.files, e);
  return t ? `/scene_library/catalog/${t}` : void 0;
}
function Tt(n, e = "thumb") {
  const t = Ri(n, e);
  return t ? `url(${JSON.stringify(t)}) center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Xi(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const Kt = ["flash", "off", "scene", "colour"], Ge = "#ffaa66";
function Vt(n) {
  return typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n);
}
const Ft = [];
function C(n, e, t, i, s, a, l, c, r) {
  Ft.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: a,
    min: l,
    max: c,
    visible: r
  });
}
const _ = (n, e, t, i, s) => C(n, e, "select", i, s, t), x = (n, e, t, i) => C(n, e, "toggle", t, i), R = (n, e, t, i, s) => C(n, e, "list", t, i, s), fe = (n, e, t, i = "") => C(n, i, "text", e, t), Le = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
C("target", {}, "target", "Target", "Doel");
_("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
_("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
_("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
_("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
x("fill_container", !1, "Fill container", "Container vullen");
_("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
x("side_by_side", !1, "Side by side", "Naast elkaar");
x("header.show", !0, "Show header", "Kop tonen");
fe("header.name", "Name", "Naam");
fe("header.icon", "Icon", "Pictogram");
_("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
fe("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
_("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
_("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
_("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) x(`header.${n}`, !0, e, t);
C("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
C("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
C("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
x("chips.show", !0, "Show chips", "Chips tonen");
_("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
R("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
const Ke = { path: "chips.items", includes: "action" };
C("chips.action.label", "", "text", "Action chip label", "Label actiechip", void 0, void 0, void 0, Ke);
C("chips.action.icon", "", "text", "Action chip icon", "Pictogram actiechip", void 0, void 0, void 0, Ke);
C("chips.action.tap_action", { action: "none" }, "action", "Action chip tap action", "Tikactie actiechip", void 0, void 0, void 0, Ke);
x("tabs.show", !0, "Show tabs", "Tabbladen tonen");
_("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
_("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
_("tabs.default", "scenes", Le, "Default tab", "Starttabblad");
R("tabs.items", Le, "Tabs", "Tabbladen", Le);
_("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
C("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) x(`scenes.${n}`, !0, e, t);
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
]) x(`daylight.${n}`, !0, e, t);
_("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
R("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) x(`effects.${n}`, !0, e, t);
R("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
R("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) x(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) x(`create.${n}`, !0, e, t);
x("lights.show", !0, "Show lights", "Lampen tonen");
_("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
R("lights.include", [], "Include lights", "Lampen opnemen");
R("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) x(`lights.${n}`, !0, e, t);
_("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
_("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
x("controls.show", !0, "Show controls", "Bediening tonen");
x("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
R("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
_("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
_("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
x("now_playing.show_stop", !0, "Stop button", "Stopknop");
x("timer.show_button", !0, "Timer button", "Timerknop");
R("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
_("timer.end_action", "flash", Kt, "Timer end action", "Timereindactie");
C(
  "timer.colour",
  Ge,
  "colour",
  "Timer end colour",
  "Timereindkleur",
  void 0,
  void 0,
  void 0,
  { path: "timer.end_action", equals: "colour" }
);
_("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
fe("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
_("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
x("appearance.animate", !0, "Animation", "Animatie");
_("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
x("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
x("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
x("access.read_only", !1, "Read only", "Alleen lezen");
C("scene", "", "scene", "Scene", "Scene");
x("show_play", !0, "Play button", "Afspeelknop");
x("dynamic", !1, "Dynamic", "Dynamisch");
C("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
C("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
_("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
_("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
x("show_header", !0, "Show header", "Kop tonen");
x("show_lights", !0, "Show lights", "Lampen tonen");
const ye = Ft, Qi = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function K(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function Yi(n, e) {
  const t = e.visible;
  if (!t) return !0;
  const i = K(n, t.path);
  return "includes" in t ? Array.isArray(i) && i.includes(t.includes) : i === t.equals;
}
function se(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let a = s;
  for (const l of i.slice(0, -1)) {
    const c = a[l];
    (!c || typeof c != "object" || Array.isArray(c)) && (a[l] = {}), a = a[l];
  }
  return a[i.at(-1)] = t, s;
}
function Jt(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = se(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = K(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = se(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return K(e, "scenes.columns") === "auto" && (e = se(e, "scenes.columns", 0)), K(e, "scenes.rows") === "auto" && (e = se(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function es(n) {
  let e = Jt(n);
  for (const t of ye) K(e, t.path) === void 0 && (e = se(e, t.path, structuredClone(t.default)));
  return e;
}
function ts(n) {
  const e = Jt(n);
  function t(i, s = "") {
    const a = {};
    for (const [l, c] of Object.entries(i)) {
      const r = s ? `${s}.${l}` : l, p = ye.find((g) => g.path === r);
      if (!(p && JSON.stringify(c) === JSON.stringify(p.default)))
        if (!p && c && typeof c == "object" && !Array.isArray(c)) {
          const g = t(c, r);
          Object.keys(g).length && (a[l] = g);
        } else a[l] = c;
    }
    return a;
  }
  return t(e);
}
function Bi(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || ye.some((a) => a.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? Bi(i, s) : [s];
  });
}
function is(n) {
  return ye.flatMap((e) => {
    var i;
    const t = K(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !Vt(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const ss = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function jt(n, e) {
  var p;
  const { hass: t, target: i, host: s } = e, a = (p = t.locale) == null ? void 0 : p.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : $(a, "confirm_action"))) return;
  const l = n.action;
  if (l === "none" || l === void 0) return;
  if (l === "more-info") {
    s.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (l === "navigate") {
    history.pushState(null, "", String(n.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (l === "url") {
    const g = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(g.protocol)) throw new Error($(a, "unsupported_url"));
    window.open(g, "_blank", "noopener,noreferrer");
    return;
  }
  if (l === "assist") {
    s.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (l === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: n.entity ?? e.entity });
    return;
  }
  if (l === "perform-action") {
    const [g, h] = String(n.perform_action ?? "").split(".");
    if (!g || !h) throw new Error($(a, "domain_service"));
    await t.callService(g, h, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (l !== "scene-library") throw new Error($(a, "unsupported_action"));
  const c = n.sl_action, r = String(n.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: i, scene: r, ...n.data ?? {} });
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
    const g = n.end_action ?? "off", h = { target: i, minutes: n.minutes ?? 15, end_action: g };
    if (g === "colour") {
      const b = n.colour ?? Ge;
      if (!Vt(b)) throw new Error($(a, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...h, colour: b });
    } else await t.callService("scene_library", "light_timer", { ...h, ...g === "scene" && r ? { scene: r } : {} });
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
    const g = e.scenes ?? [];
    if (!g.length) throw new Error($(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: g[Math.floor(Math.random() * g.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : n.sheet, scene: r, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error($(a, "unsupported_sl_action"));
}
function Di(n, e, t) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(n)) throw new Error("Invalid service");
  const i = n.startsWith("scene_library.") && Object.hasOwn(e, "zone_id"), s = i ? "" : `target: ${JSON.stringify(e)}
`, a = i ? { ...t, target: e } : t;
  return `action: ${n}
${s}data:
${Object.entries(a).map(([l, c]) => `  ${JSON.stringify(l)}: ${JSON.stringify(c)}`).join(`
`)}
`;
}
function He(n, e, t) {
  return navigator.clipboard.writeText(Di(n, e, t));
}
const Ii = Ie`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .tile-playback-dialog { color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider);
    border-radius:var(--sl-radius); padding:16px; width:min(340px,90vw) }
  .tile-playback-dialog::backdrop { background:var(--sl-scrim) }
  .tile-playback-dialog label { display:grid; gap:4px; margin-block:12px }
  .tile-playback-dialog h3 { margin-top:0 }
  .tile-playback-dialog .row { flex-wrap:wrap }
`;
function Ui(n, e, t, i, s) {
  const a = `${$(n, "playback_settings")}: ${e}`, l = (c) => {
    const r = new FormData(c);
    return { speed: Number(r.get("speed")), brightness: Number(r.get("brightness")) };
  };
  return u`<button class="tile-playback" type="button" aria-label=${a} title=${a} aria-haspopup="dialog"
    @click=${(c) => {
    var p;
    const r = c.currentTarget.nextElementSibling;
    (p = r.querySelector("form")) == null || p.reset(), r.showModal();
  }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
    <dialog class="tile-playback-dialog" aria-label=${a}>
      <form @submit=${(c) => {
    var p;
    c.preventDefault();
    const r = c.currentTarget;
    r.isConnected && (i(l(r)), (p = r.closest("dialog")) == null || p.close());
  }}>
        <h3>${a}</h3>
        <label>${$(n, "speed")}<input type="range" name="speed" min="1" max="5" value=${t.speed}></label>
        <label>${$(n, "brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${t.brightness}></label>
        <div class="row"><button type="submit">${$(n, "play")}</button>
          <button type="button" @click=${(c) => {
    const r = c.currentTarget.form;
    r != null && r.isConnected && s(l(r));
  }}>${$(n, "copy_play")}</button>
          <button type="button" @click=${(c) => {
    var r;
    return (r = c.currentTarget.closest("dialog")) == null ? void 0 : r.close();
  }}>${$(n, "cancel")}</button>
        </div>
      </form>
    </dialog>`;
}
const Nt = {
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
}, zt = {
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
}, Pt = {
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
function Ve(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function q(n, e) {
  return Nt[e] ? Ve(n, Nt[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function ns(n, e) {
  return zt[e] ? Ve(n, zt[e]) : e;
}
function os(n, e) {
  return Pt[e] ? Ve(n, Pt[e]) : e;
}
const me = class me extends ae {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.editingTarget = "", this.recommended = [], this.recommendationTarget = "", this.recommendationVersion = 0, this.gestureClicks = /* @__PURE__ */ new Map(), this.suppressedGesture = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "", this.onSheet = (e) => {
      var i;
      if (e.composedPath()[0] !== this) return;
      const t = e.detail;
      if ((t == null ? void 0 : t.sheet) === "scene" && this.run(() => this.openSceneEditor(t.scene ?? "")), (t == null ? void 0 : t.sheet) === "create" && this.canCreate && this.run(() => this.openCreate()), (t == null ? void 0 : t.sheet) === "timer" && this.showTimer) {
        const s = this.renderRoot.querySelector(".timer");
        s && (s.open = !0, (i = s.querySelector("summary")) == null || i.focus());
      }
    };
  }
  get target() {
    var t, i, s;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((a) => JSON.stringify(a.target) === JSON.stringify(e)) : ((i = this.snapshot) == null ? void 0 : i.targets.find((a) => a.id === this.selected)) ?? ((s = this.snapshot) == null ? void 0 : s.targets[0]);
  }
  option(e, t) {
    return K(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  get imageQuality() {
    return this.option("appearance.image_quality", "thumb") === "card" ? "card" : "thumb";
  }
  savedImage(e) {
    var t;
    return Gt(e.uploads ?? ((t = e.custom) == null ? void 0 : t.uploads), this.imageQuality);
  }
  get canCreate() {
    return !this.readOnly && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get showTimer() {
    return !this.readOnly && this.option("timer.show_button", !0) && ["full", "room", "chips"].includes(this.option("view", "full"));
  }
  updated(e) {
    var t, i, s, a, l;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((i = this.target) == null ? void 0 : i.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && (e.has("snapshot") || e.has("config") || e.has("hass") && !e.get("hass")))
      for (const c of Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {})) {
        const r = this.savedImage(c);
        !r || this.signingImages.has(r) || (((a = this.images[r]) == null ? void 0 : a.expires) ?? 0) > Date.now() || (this.signingImages.add(r), this.run(async () => {
          try {
            const p = await z(this.hass).call("upload/sign", { image: r });
            this.images = { ...this.images, [r]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(r);
          }
        }));
      }
    if (e.has("config")) {
      const c = this.option("view", "full"), r = ["full", "room"].includes(c) ? this.option("tabs.default", "scenes") : c;
      this.tab = r === "create" && !this.canCreate && !this.editScene ? "scenes" : r, this.toggleAttribute("fill-container", this.option("fill_container", !1)), this.toggleAttribute("no-motion", !this.option("appearance.animate", !0)), this.toggleAttribute("ha-theme-tokens", this.option("appearance.theme_tokens", "auto") === "ha");
      const p = this.option("appearance.corner_radius", "theme");
      typeof p == "string" && /^\d+(?:\.\d+)?px$/.test(p) ? this.style.setProperty("--sl-corner-radius", p) : this.style.removeProperty("--sl-corner-radius");
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-bhDcMFgN.js"), this.tab === "daylight" && import("./daylight-view-BBF-jIN5.js"), this.tab === "create" && import("./create-view-KOBu9Mpu.js"), this.tab === "settings" && import("./settings-view-SsPFHQQG.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const c = await fetch("/scene_library/catalog/effects.json");
      if (!c.ok) throw new Error(`HTTP ${c.status}`);
      this.effects = await c.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (l = this.unsubscribe) == null || l.call(this), this.subscription = this.hass.connection, z(this.hass).subscribe((c) => {
      this.snapshot = c;
    }).then((c) => {
      this.isConnected ? this.unsubscribe = c : c();
    }).catch((c) => {
      this.error = String(c), this.subscription = void 0;
    }), this.run(async () => {
      const c = await z(this.hass).call("catalog/search");
      this.catalog = new Map(c.map((r) => [r.id, r])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const c = this.target.id, r = ++this.recommendationVersion;
      this.recommendationTarget = c, this.recommended = [], this.run(async () => {
        var g;
        const p = await z(this.hass).call("catalog/recommend", { target_id: c });
        r === this.recommendationVersion && ((g = this.target) == null ? void 0 : g.id) === c && (this.recommended = p);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => z(this.hass).call("target/use", { target: this.target.target })));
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
  copyButton(e, t, i, s) {
    return this.readOnly ? d : u`<button type="button" aria-label=${e} title=${e} @click=${() => {
      var a;
      ((a = this.target) == null ? void 0 : a.id) === i.id && this.control(() => He(t, i.target, s()));
    }}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
  }
  canEditScene(e) {
    var t;
    return !!this.target && Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {}).some((i) => {
      var s;
      return i.id === e && JSON.stringify(i.target) === JSON.stringify((s = this.target) == null ? void 0 : s.target);
    });
  }
  async openSceneEditor(e) {
    var i, s;
    if (this.readOnly || !this.hass || !this.canEditScene(e)) throw new Error($((i = this.hass) == null ? void 0 : i.locale.language, "scene_edit_unavailable"));
    const t = JSON.stringify(this.target.target);
    await import("./create-view-KOBu9Mpu.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((s = this.target) == null ? void 0 : s.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
  }
  closeSceneEditor() {
    const e = this.editScene, t = this.editingTarget;
    this.editScene = "", this.editingTarget = "", this.tab = "scenes", this.updateComplete.then(() => {
      var s, a;
      if (t !== JSON.stringify((s = this.target) == null ? void 0 : s.target)) return;
      (a = [...this.renderRoot.querySelectorAll(".scene[data-scene-id]")].find((l) => l.dataset.sceneId === e) ?? this.renderRoot.querySelector(".scene[data-scene-id], .header-identity, nav.tabs button")) == null || a.focus();
    });
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var i;
      return jt(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((i = this.snapshot) == null ? void 0 : i.savedScenes) ?? {}).map((s) => s.id)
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
  standaloneScene(e, t, i) {
    var b;
    const s = L(e, t), a = this.option("tile_style", "round"), l = a === "mushroom" || a === "picture" ? a : "round", c = e.type === "effect" || !!((b = e.palette) != null && b.length), r = !this.readOnly && c && this.option("show_play", !0), p = {
      speed: this.option("speed", 3),
      brightness: this.option("brightness", 100),
      brightness_mode: this.option("brightness_mode", "scene")
    }, g = this.option("dynamic", !1), h = (w) => this.action({ action: "scene-library", sl_action: w, data: p }, e.id);
    return u`<div class=${`scene-tile standalone-scene ${l}${r ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => h(g ? "play" : "activate")}>
        <span class="scene-picture" style=${`background:${Tt(e, this.imageQuality)}`}></span><span>${s}</span>
      </button>
      ${r ? u`<button class="play-overlay" aria-label=${`${$(t, "play")} ${s}`}
        @click=${() => h("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
      ${c && (r || g) ? this.copyButton(`${$(t, "copy_play")}: ${s}`, "scene_library.play", i, () => ({ scene: e.id, ...p })) : d}
    </div>`;
  }
  recentScenesTemplate(e, t, i) {
    var r, p, g, h, b, w;
    const s = e.locale.language, a = Object.values(((r = this.snapshot) == null ? void 0 : r.savedScenes) ?? {}), l = JSON.stringify(Object.entries(t.target).sort(([m], [S]) => m.localeCompare(S))), c = /* @__PURE__ */ new Map();
    for (const m of ((p = this.snapshot) == null ? void 0 : p.recentScenes) ?? []) {
      const S = (g = this.catalog) == null ? void 0 : g.get(m);
      if (S) c.set(m, L(S, s));
      else {
        const f = a.filter((M) => M.id === m || M.custom && M.scene === m);
        if (f.length !== 1) continue;
        const E = f[0];
        if (JSON.stringify(Object.entries(E.target).sort(([M], [_e]) => M.localeCompare(_e))) !== l) continue;
        const T = (h = this.catalog) == null ? void 0 : h.get(E.scene), H = (w = (b = E.custom) == null ? void 0 : b.name) == null ? void 0 : w[s.startsWith("nl") ? "nl" : "en"], j = E.name || H || T && L(T, s);
        j && c.set(E.id, j);
      }
      if (c.size === 6) break;
    }
    return c.size ? u`<section class="recent-scenes" slot=${i ? d : "recent-scenes"} aria-label=${$(s, "recent_home_scenes")}>
      <h3>${$(s, "recent_home_scenes")}</h3>
      <ul class="row">${[...c].map(([m, S]) => u`<li>${i && !this.readOnly ? u`
        <button class="chip" @click=${() => {
      var f;
      ((f = this.target) == null ? void 0 : f.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, m);
    }}>${S}</button>` : u`<span class="chip">${S}</span>`}</li>`)}</ul>
    </section>` : d;
  }
  chipsTemplate(e, t, i) {
    var b, w;
    if (!this.option("chips.show", !0)) return d;
    const s = e.locale.language, a = t.lights.map((m) => {
      var S, f;
      return (f = (S = this.snapshot) == null ? void 0 : S.lightOwner[m]) == null ? void 0 : f.kind;
    }).filter((m) => !!m), l = a.reduce((m, S) => a.filter((f) => f === S).length > a.filter((f) => f === m).length ? S : m, ""), c = a.filter((m) => m === "manual").length, r = Object.values(((b = this.snapshot) == null ? void 0 : b.daylightProfiles) ?? {}).find((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), p = Object.values(((w = this.snapshot) == null ? void 0 : w.timers) ?? {}).filter((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), g = (m, S, f, E) => this.readOnly || !f ? u`<span class="chip"><ha-icon icon=${S}></ha-icon>${m}</span>` : u`<button type="button" class="chip" aria-pressed=${E === void 0 ? d : String(E)} @click=${f}><ha-icon icon=${S}></ha-icon>${m}</button>`, h = this.option("chips.items", ["mode", "now_playing"]).map((m) => {
      var S;
      switch (m) {
        case "mode":
          return u`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${l ? q(s, l) : $(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((S = this.snapshot) == null ? void 0 : S.runningState) ?? {}).filter((f) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(f.target) === JSON.stringify(t.target)).map((f) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
            <button aria-label=${`${$(s, "stop")} ${f.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: f.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${f.scene}</button>` : u`<span class="chip">${f.scene}</span>`);
        case "manual":
          return c ? g(`${q(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : d;
        case "scene":
          return i ? u`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : d;
        case "target":
          return u`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return g($(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), r == null ? void 0 : r.enabled);
        case "sleep":
          return g($(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), r == null ? void 0 : r.sleep);
        case "effect":
          return g($(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "action": {
          const f = this.option("chips.action.label", "") || q(s, "action"), E = this.option("chips.action.icon", "") || "mdi:gesture-tap", T = this.option("chips.action.tap_action", { action: "none" });
          return g(f, E, typeof T.action == "string" && T.action !== "none" ? () => this.action(T) : void 0);
        }
        case "timer":
          return p.map((f) => u`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${q(s, "timer")}: <time datetime=${f.ends_at}>${new Date(f.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const f = (r == null ? void 0 : r.lux_sensor) && e.states[r.lux_sensor];
          return f ? u`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${f.state} ${String(f.attributes.unit_of_measurement ?? "lx")}</span>` : d;
        }
        default:
          return d;
      }
    });
    return u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${h}</div>`;
  }
  async openGallery() {
    await import("./gallery-bhDcMFgN.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-BBF-jIN5.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-KOBu9Mpu.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, i) {
    var g;
    const s = this.option("timer.presets", [5, 15, 30, 60]), a = Array.isArray(s) ? [...new Set(s.filter((h) => typeof h == "number" && Number.isFinite(h) && h >= 0.01 && h <= 1440))] : [], l = this.option("timer.end_action", "flash");
    if (!this.showTimer || !a.length || !Kt.includes(l)) return d;
    const c = e.locale.language, r = (h) => $(c, h), p = l === "scene" ? new Map([
      ...[...((g = this.catalog) == null ? void 0 : g.values()) ?? []].map((h) => [h.id, L(h, c)]),
      ...i.map((h) => {
        var w;
        const b = (w = this.catalog) == null ? void 0 : w.get(h.scene);
        return [h.id, h.name ?? (b ? L(b, c) : h.id)];
      })
    ]) : void 0;
    return Pe(t.id, u`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${r("timer")}</summary>
      <form class="row" @submit=${(h) => {
      var E, T, H;
      h.preventDefault();
      const b = h.currentTarget, w = Number((E = h.submitter) == null ? void 0 : E.getAttribute("value")), m = new FormData(b), S = m.get("scene");
      if (!this.showTimer || ((T = this.target) == null ? void 0 : T.id) !== t.id || !a.includes(w) || p && (typeof S != "string" || !p.has(S))) return;
      const f = {
        minutes: w,
        end_action: l,
        ...l === "scene" && typeof S == "string" ? { scene: S } : {},
        ...l === "colour" ? { colour: m.get("colour") } : {}
      };
      if (((H = h.submitter) == null ? void 0 : H.getAttribute("name")) === "copy") {
        this.control(() => He("scene_library.light_timer", t.target, f));
        return;
      }
      this.control(async () => {
        var M;
        await jt(
          { action: "scene-library", sl_action: "timer", ...f },
          { hass: e, target: t.target, scene: typeof S == "string" ? S : void 0, host: this }
        );
        const j = b.closest("details");
        j && (j.open = !1, (M = j.querySelector("summary")) == null || M.focus());
      });
    }}>
        ${p != null && p.size ? u`<label>${r("scene")} <select name="scene" required>
          <option value=""></option>${[...p].map(([h, b]) => u`<option value=${h}>${b}</option>`)}
        </select></label>` : d}
        ${l === "colour" ? u`<label>${r("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", Ge)}>
        </label>` : d}
        ${p && !p.size ? u`<span>${r("no_scenes")}</span>` : a.map((h) => {
      const b = `${r("copy_timer")}: ${h} ${r("minutes")}`;
      return u`<span class="row"><button type="submit" value=${h}>${h} ${r("minutes")}</button>
            <button type="submit" name="copy" value=${h} aria-label=${b} title=${b}>
              <ha-icon icon="mdi:content-copy"></ha-icon></button></span>`;
    })}
      </form>
    </details>`);
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => z(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-p00h3FWz.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return d;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), a = t.lights.map((h) => e.states[h]).filter((h) => h), l = Math.max(...a.map((h) => Number(h.attributes.min_color_temp_kelvin ?? 2e3)).filter((h) => Number.isFinite(h)), 2e3), c = Math.min(...a.map((h) => Number(h.attributes.max_color_temp_kelvin ?? 6500)).filter((h) => Number.isFinite(h)), 6500), r = a.map((h) => Number(h.attributes.color_temp_kelvin)).find((h) => Number.isFinite(h)) ?? 3e3, p = u`${i.includes("brightness") ? u`<label>${$(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${$(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(h) => {
      this.brightness = Number(h.target.value), this.control(() => z(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : d}
      ${i.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${l} max=${c} aria-label="Kelvin" .value=${String(r)}
        @change=${(h) => {
      const b = Number(h.target.value);
      this.control(() => z(e).call("light/control", { target: t.target, kelvin: b }));
    }}></label>` : d}
      ${i.includes("color") ? u`<label>${$(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${$(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(h) => {
      const b = h.target.value;
      this.baseColour = b, this.control(() => z(e).call("light/control", { target: t.target, colour: b }));
    }}></label>` : d}
      ${i.includes("speed") ? u`<label>${$(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${$(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(h) => {
      this.speed = Number(h.target.value), this.control(() => z(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : d}`, g = u`<section class=${`controls controls-${s}`} aria-label="Controls">${p}</section>`;
    return this.option("controls.collapsible_controls", !0) ? u`<details class="collapsible-controls"><summary>Controls</summary>${g}</details>` : g;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
  }
  cancelGestureHold() {
    clearTimeout(this.gestureHold), this.gestureHold = void 0, this.gestureStart = void 0;
  }
  startGesture(e, t, i) {
    var a;
    if (this.readOnly || t.button !== 0) return;
    this.cancelGestureHold(), this.suppressedGesture = "", this.gestureStart = { x: t.clientX, y: t.clientY };
    const s = (a = this.target) == null ? void 0 : a.id;
    this.gestureHold = setTimeout(() => {
      var l;
      this.suppressedGesture = e, this.cancelGestureClick(e), ((l = this.target) == null ? void 0 : l.id) === s && i(), this.gestureHold = void 0;
    }, 600);
  }
  moveGesture(e) {
    this.gestureStart && Math.hypot(e.clientX - this.gestureStart.x, e.clientY - this.gestureStart.y) > 10 && this.cancelGestureHold();
  }
  cancelGestureClick(e) {
    clearTimeout(this.gestureClicks.get(e)), this.gestureClicks.delete(e);
  }
  clickGesture(e, t, i, s) {
    var l;
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    if (t.detail > 1) return;
    if (this.cancelGestureClick(e), !s) {
      i();
      return;
    }
    const a = (l = this.target) == null ? void 0 : l.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var c;
      this.gestureClicks.delete(e), ((c = this.target) == null ? void 0 : c.id) === a && i();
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
    var it, st, nt, ot, at, rt, lt, ct, ht, dt, ut, pt, gt, mt, bt, ft;
    const e = this.hass, t = this.target;
    if (!e) return d;
    const i = (o) => $(e.locale.language, o), s = this.option("view", "full"), a = s === "chips", l = ["scenes", "full", "room"].includes(s) && ["scenes", "room"].includes(this.tab), c = s === "scene" ? (it = this.catalog) == null ? void 0 : it.get(this.option("scene", "")) : void 0, r = Object.values(((st = this.snapshot) == null ? void 0 : st.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), p = r && Object.values(((nt = this.snapshot) == null ? void 0 : nt.savedScenes) ?? {}).find((o) => (o.id === r.scene || o.scene === r.scene) && JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), g = p == null ? void 0 : p.custom, h = r && (g ?? ((ot = this.catalog) == null ? void 0 : ot.get((p == null ? void 0 : p.scene) ?? r.scene))), b = r && ((p == null ? void 0 : p.name) ?? (h == null ? void 0 : h.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? r.scene), w = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), m = this.option("header.secondary_info", "scene_state"), S = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var y, v;
      return (v = (y = this.snapshot) == null ? void 0 : y.lightOwner[o]) == null ? void 0 : v.kind;
    }).filter((o) => !!o))], f = w.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), E = w.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), T = m === "scene_state" ? i(r ? "playing" : "idle") : m === "owner" ? S.join(", ") : m === "brightness" && f.length ? `${Math.round(f.reduce((o, y) => o + y, 0) / f.length / 255 * 100)}%` : m === "kelvin" && E.length ? `${Math.round(E.reduce((o, y) => o + y, 0) / E.length)} K` : m === "lights_on" ? `${w.filter((o) => o.state === "on").length}/${w.length} ${i("lights_on")}` : "", H = this.option("header.background", "gradient"), j = (at = w.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : at.attributes.rgb_color, M = (j == null ? void 0 : j.length) === 3 && j.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${j.join(",")},0.24)` : "var(--sl-tile)", _e = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", qt = (h == null ? void 0 : h.palette) ?? (h != null && h.kelvin && h.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Wt = H === "gradient" && h ? `background:linear-gradient(140deg,${qt.join(",")});` : H === "tint" ? `background:linear-gradient(140deg,${M},var(--sl-tile));` : H === "photo" ? _e : H === "none" ? "background:none;" : "", Zt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Xt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), ve = this.option("tabs.style", "icons"), Fe = this.option("lights.include", []), Qt = this.option("lights.exclude", []), F = this.option("scenes.source", "my_scenes"), $e = this.option("scenes.pinned", []), we = Object.values(((rt = this.snapshot) == null ? void 0 : rt.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((o, y) => (o.order ?? 1 / 0) - (y.order ?? 1 / 0)), Je = F === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((o) => ({ id: o.id, scene: o.id, target: t.target })) : we.filter((o) => {
      var y, v;
      return F === "favourites" ? ((y = this.snapshot) == null ? void 0 : y.favourites.includes(o.scene)) || ((v = this.snapshot) == null ? void 0 : v.favourites.includes(o.id)) : F === "pinned" ? $e.includes(o.scene) || $e.includes(o.id) : !0;
    }).filter((o) => {
      var y;
      return !!(o.custom || (y = this.catalog) != null && y.has(o.scene));
    }), Se = F === "recommended" ? new Map(this.recommended.map((o) => [o.id, o])) : this.catalog;
    F === "pinned" && Je.sort((o, y) => {
      const v = (P) => Math.min(...[P.id, P.scene].map((O) => {
        const N = $e.indexOf(O);
        return N < 0 ? 1 / 0 : N;
      }));
      return v(o) - v(y);
    });
    const de = this.option("scenes.columns", 4), qe = this.option("scenes.rows", 2), We = de > 0 && qe > 0 ? de * qe : 1 / 0, ke = !this.readOnly && this.option("scenes.show_daylight_tile", !0), Ze = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(ke) < We, Yt = Je.filter((o) => {
      var y, v;
      return this.option("scenes.show_recipes", !0) || ((v = (y = this.catalog) == null ? void 0 : y.get(o.scene)) == null ? void 0 : v.category) !== "everyday";
    }).slice(0, Math.max(0, We - Number(ke) - Number(Ze))), Xe = this.option("header.icon_type", "photo"), xe = this.option("header.icon_color", "auto"), ei = xe !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(xe) ? `--header-icon-rgb:var(--rgb-${xe}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", Ae = Xe === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", J = Object.values(((lt = this.snapshot) == null ? void 0 : lt.savedScenes) ?? {}).find((o) => o.id === this.editScene), A = (J == null ? void 0 : J.custom) ?? (J ? (ct = this.catalog) == null ? void 0 : ct.get(J.scene) : void 0), ti = (A == null ? void 0 : A.type) === "effect" || !!((ht = A == null ? void 0 : A.palette) != null && ht.length), Qe = (A == null ? void 0 : A.type) !== "daylight" && (A == null ? void 0 : A.type) !== "routine", ii = Qe && (A == null ? void 0 : A.type) !== "effect", Ye = (A == null ? void 0 : A.type) !== "effect" && !!((dt = A == null ? void 0 : A.palette) != null && dt.length), si = Ye && !!(A != null && A.spread), et = this.option("show_target_switcher", "auto"), Ce = this.option("target_switcher_style", "pills"), Ee = ((ut = this.snapshot) == null ? void 0 : ut.targets) ?? [], ni = !Object.keys(this.option("target", {})).length && (et === "always" || et === "auto" && Ee.length > 1), tt = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), oi = () => this.action(this.option("header.hold_action", { action: "more-info" })), ai = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), ri = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", Oe = this.option("density", "comfortable"), li = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      Oe === "compact" || Oe === "spacious" ? Oe : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return u`<main class=${li}>
      ${ni ? u`
      <nav class=${`target-switcher target-${Ce}`} aria-label=${i("target")}>
        ${Ce === "dropdown" ? u`<select aria-label=${i("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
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
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${H}`} style=${Wt}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(o) => this.startGesture("header", o, oi)}
          @pointermove=${(o) => this.moveGesture(o)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(o) => o.preventDefault()}
          @click=${(o) => this.clickGesture("header", o, tt, ri)}
          @dblclick=${() => this.doubleGesture("header", ai)}
          @keydown=${(o) => {
      (o.key === "Enter" || o.key === " ") && (o.preventDefault(), tt());
    }}>
        ${Xe !== "none" ? u`<span class=${`header-shape ${Ae ? "has-photo" : ""}`} style=${ei + Ae}>${Ae ? d : u`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : d}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? u`<h2>${this.option("header.primary_info", "name") === "scene" ? b ?? "" : this.option("header.name", "") || t.name}</h2>` : d}
        ${m !== "none" && T ? u`<span class="header-secondary" data-info=${m}>${T}</span>` : d}
        </div></div><div class="row">
        ${s !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${i("play")} ${b ?? ""}`} ?disabled=${!r}
          @click=${() => r && this.action({ action: "scene-library", sl_action: "play" }, (p == null ? void 0 : p.id) ?? r.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${i("power")} @click=${() => void this.control(() => z(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => z(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : d}
        </header>` : d}
        ${this.chipsTemplate(e, t, b)}
        ${this.timerTemplate(e, t, we)}
        ${!a && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? u`<nav class=${`tabs ${ve} ${this.option("tabs.position", "top")}`}>
          ${Xt.map((o) => Zt.find((y) => y.id === o)).filter((o) => o && (this.canCreate || o.id !== "create")).map((o) => u`<button aria-label=${i(o.id)} aria-pressed=${this.tab === o.id}
              @click=${() => {
      this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${ve === "icons" ? d : u`<span>${i(o.id)}</span>`}</button>`)}
          ${this.readOnly ? d : u`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${ve === "icons" ? d : u`<span>${i("settings")}</span>`}</button>`}</nav>` : d}
        ${this.canCreate && !a && ["full", "room"].includes(s) ? u`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${l ? u`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${de ? `repeat(${de},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${ke ? u`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("daylight")}</span>` : d}</button>` : d}
          ${Yt.map((o) => {
      var ue, Y, ee;
      const v = o.custom ?? (Se == null ? void 0 : Se.get(o.scene));
      if (!v) return d;
      const P = this.savedImage(o), O = P && this.images[P] ? `url(${JSON.stringify(this.images[P].url)}) center/cover` : Tt(v, this.imageQuality), N = o.name ?? L(v, e.locale.language), Q = o.brightness_mode === "only_on" ? "only_on" : "scene";
      return u`<div class="scene-tile"><button class="scene" data-scene-id=${o.id} ?disabled=${this.readOnly} aria-label=${o.name ?? L(v, e.locale.language)}
            aria-pressed=${Object.values(((ue = this.snapshot) == null ? void 0 : ue.runningState) ?? {}).some((k) => (k.scene === v.id || k.scene === o.id) && JSON.stringify(k.target) === JSON.stringify(t.target))}
            @pointerdown=${(k) => this.startGesture(`scene:${o.id}`, k, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), o))}
            @pointermove=${(k) => this.moveGesture(k)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(k) => k.preventDefault()}
            @click=${(k) => this.clickGesture(`scene:${o.id}`, k, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), o), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${o.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), o))}>
            <span class="scene-picture" style=${`background:${O}`}><ha-icon icon=${v.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${o.name ?? L(v, e.locale.language)}</span>` : d}
          </button>${(Y = v.palette) != null && Y.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${i("play")} ${o.name ?? L(v, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>
            ${this.copyButton(`${i("copy_play")}: ${N}`, "scene_library.play", t, () => ({ scene: o.id }))}
            ${v.palette.length > 1 ? Pe(
        JSON.stringify([t.target, o.id]),
        Ui(
          e.locale.language,
          N,
          { speed: o.speed ?? 3, brightness: o.brightness ?? v.brightness },
          (k) => {
            var te;
            ((te = this.target) == null ? void 0 : te.id) === t.id && this.action({
              action: "scene-library",
              sl_action: "play",
              data: { ...k, brightness_mode: Q }
            }, o.id);
          },
          (k) => {
            var te;
            ((te = this.target) == null ? void 0 : te.id) === t.id && this.control(() => He(
              "scene_library.play",
              t.target,
              { scene: o.id, ...k, brightness_mode: Q }
            ));
          }
        )
      ) : d}` : d}
            ${(ee = this.snapshot) != null && ee.favourites.includes(v.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : d}
            ${!this.readOnly && F !== "recommended" ? u`<button aria-label=${i("photo")} @click=${() => void this.run(() => this.openSceneEditor(o.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : d}</div>`;
    })}${Ze ? u`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("add")}</span>` : d}</button>` : d}</div>` : d}
        ${l ? this.recentScenesTemplate(e, t, !0) : d}
        ${c ? this.standaloneScene(c, e.locale.language, t) : d}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(pt = this.snapshot) == null ? void 0 : pt.targets} .savedScenes=${(gt = this.snapshot) == null ? void 0 : gt.savedScenes} .readOnly=${this.readOnly} .favourites=${(mt = this.snapshot) == null ? void 0 : mt.favourites} .config=${this.config}></scene-library-gallery>` : d}
        ${this.tab === "daylight" ? Pe(t.id, u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : d}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${J} .sceneIds=${we.map((o) => o.id)} .dynamicSupported=${ti}
          .brightnessSupported=${Qe} .brightnessModeSupported=${ii}
          .shuffleSupported=${Ye} .spatialSupported=${si}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}>${this.recentScenesTemplate(e, t, !1)}</scene-library-create-view>` : d}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(bt = this.snapshot) == null ? void 0 : bt.savedScenes}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : d}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => {
      const y = o.name[e.locale.language.startsWith("nl") ? "nl" : "en"], v = (O) => ({
        effect: o.id,
        ...O ? { variant: O } : {},
        base_colour: this.baseColour,
        speed: this.speed,
        brightness: this.brightness
      }), P = (O) => void this.control(() => e.callService("scene_library", "effect", {
        target: t.target,
        ...v(O)
      }));
      return u`<div><button ?disabled=${this.readOnly} @click=${() => P()}><ha-icon icon="mdi:creation"></ha-icon>${y}</button>
            ${this.copyButton(`${i("copy_effect")}: ${y}`, "scene_library.effect", t, () => v())}
            ${this.option("effects.show_variants", !0) && o.variants.length ? u`<details><summary>${i("variants")}</summary>${o.variants.map((O) => {
        const N = q(e.locale.language, O);
        return u`<button ?disabled=${this.readOnly} @click=${() => P(O)}>${N}</button>
                ${this.copyButton(`${i("copy_effect")}: ${y} - ${N}`, "scene_library.effect", t, () => v(O))}`;
      })}</details>` : d}</div>`;
    })}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? u`<input type="color" aria-label=${i("colour")} .value=${this.baseColour} @input=${(o) => {
      this.baseColour = o.target.value;
    }}>` : d}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? u`<label>${i("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(o) => {
      this.speed = Number(o.target.value);
    }}></label>` : d}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? u`<label>${i("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(o) => {
      this.brightness = Number(o.target.value);
    }}></label>` : d}` : d}
        ${(this.tab === "lights" || s === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? u`
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((o) => (!Fe.length || Fe.includes(o)) && !Qt.includes(o)).map((o) => {
      var Y, ee;
      const y = e.states[o];
      if (!y) return d;
      const v = y.attributes.rgb_color, P = v ? `rgb(${v.join(",")})` : "var(--sl-accent)", O = (ee = (Y = this.snapshot) == null ? void 0 : Y.lightOwner[o]) == null ? void 0 : ee.kind, N = y.attributes.supported_color_modes ?? [], Q = N.some((k) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(k)) ? "colour" : N.includes("color_temp") ? "temperature" : N.includes("brightness") ? "brightness" : "power", ue = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[Q];
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${P}`}
            @pointerdown=${(k) => this.startHold(o, k)}
            @pointermove=${(k) => {
        this.pointerStart && Math.hypot(k.clientX - this.pointerStart.x, k.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(k) => k.preventDefault()}
            @click=${(k) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, k.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? o}</span><span class="muted">${y.state}</span>
            ${O && this.option("lights.show_owner_badge", !0) ? u`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${q(e.locale.language, O)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[O] ?? "mdi:information-outline"}></ha-icon></span>` : d}
            ${this.option("lights.show_capability_badge", !0) ? u`<span class="light-badge capability" role="img" aria-label=${i(Q)}><ha-icon icon=${ue}></ha-icon></span>` : d}</button>`;
    })}</div>` : d}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : d}
      ${t && this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((ft = this.snapshot) == null ? void 0 : ft.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : d}
    </main>`;
  }
};
me.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, me.styles = [Ci, Ii, Ie`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    :host([no-motion]) { --sl-button-transition:none; --sl-button-press-transform:none }
    :host([ha-theme-tokens]) {
      /* Clear the Mushroom inputs at the card boundary, including for nested sheets. */
      --mush-spacing:initial!important; --mush-card-border-radius:initial!important;
      --mush-icon-size:initial!important; --mush-icon-border-radius:initial!important;
      --mush-control-height:initial!important; --mush-control-border-radius:initial!important;
      --mush-chip-height:initial!important; --mush-chip-border-radius:initial!important;
      --mush-card-primary-font-size:initial!important; --mush-card-secondary-font-size:initial!important;
    }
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
    .scene-tile > .tile-playback { inset-inline:4px auto }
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
  Zi as B,
  ye as C,
  Ge as D,
  Vi as E,
  Qi as P,
  ss as S,
  Kt as T,
  Ie as a,
  u as b,
  z as c,
  q as d,
  $ as e,
  ns as f,
  Yi as g,
  K as h,
  ae as i,
  L as j,
  os as k,
  Ii as l,
  Ri as m,
  ts as n,
  Tt as o,
  Pe as p,
  Ui as q,
  es as r,
  se as s,
  Ci as t,
  Bi as u,
  is as v,
  Xi as w,
  qi as x,
  He as y,
  Wi as z
};
