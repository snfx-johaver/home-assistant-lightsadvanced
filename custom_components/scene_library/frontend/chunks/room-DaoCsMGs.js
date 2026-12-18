/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, re = q.ShadowRoot && (q.ShadyCSS === void 0 || q.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, le = Symbol(), Se = /* @__PURE__ */ new WeakMap();
let Ue = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== le) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (re && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = Se.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Se.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Xe = (i) => new Ue(typeof i == "string" ? i : i + "", void 0, le), Ie = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, n, a) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + i[a + 1], i[0]);
  return new Ue(t, i, le);
}, Ye = (i, e) => {
  if (re) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), n = q.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = t.cssText, i.appendChild(s);
  }
}, Ae = re ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Xe(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Qe, defineProperty: et, getOwnPropertyDescriptor: tt, getOwnPropertyNames: st, getOwnPropertySymbols: it, getPrototypeOf: nt } = Object, k = globalThis, ke = k.trustedTypes, at = ke ? ke.emptyScript : "", ee = k.reactiveElementPolyfillSupport, U = (i, e) => i, ne = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? at : null;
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
} }, Be = (i, e) => !Qe(i, e), Ee = { attribute: !0, type: String, converter: ne, reflect: !1, useDefault: !1, hasChanged: Be };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let H = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ee) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(e, s, t);
      n !== void 0 && et(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: n, set: a } = tt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: n, set(o) {
      const c = n == null ? void 0 : n.call(this);
      a == null || a.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ee;
  }
  static _$Ei() {
    if (this.hasOwnProperty(U("elementProperties"))) return;
    const e = nt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(U("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(U("properties"))) {
      const t = this.properties, s = [...st(t), ...it(t)];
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
      for (const n of s) t.unshift(Ae(n));
    } else e !== void 0 && t.push(Ae(e));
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
    return Ye(e, this.constructor.elementStyles), e;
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
    const s = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, s);
    if (n !== void 0 && s.reflect === !0) {
      const o = (((a = s.converter) == null ? void 0 : a.toAttribute) !== void 0 ? s.converter : ne).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(n) : this.setAttribute(n, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, o;
    const s = this.constructor, n = s._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const c = s.getPropertyOptions(n), r = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((a = c.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? c.converter : ne;
      this._$Em = n;
      const d = r.fromAttribute(t, c.type);
      this[n] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(n)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, n = !1, a) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (n === !1 && (a = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? Be)(a, t) || s.useDefault && s.reflect && a === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: n, wrapped: a }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), a !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, o] of this._$Ep) this[a] = o;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [a, o] of n) {
        const { wrapped: c } = o, r = this[a];
        c !== !0 || this._$AL.has(a) || r === void 0 || this.C(a, void 0, o, r);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((n) => {
        var a;
        return (a = n.hostUpdate) == null ? void 0 : a.call(n);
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
H.elementStyles = [], H.shadowRootOptions = { mode: "open" }, H[U("elementProperties")] = /* @__PURE__ */ new Map(), H[U("finalized")] = /* @__PURE__ */ new Map(), ee == null || ee({ ReactiveElement: H }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis, xe = (i) => i, J = I.trustedTypes, Ce = J ? J.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Ke = "$lit$", A = `lit$${Math.random().toFixed(9).slice(2)}$`, Ve = "?" + A, ot = `<${Ve}>`, j = document, K = () => j.createComment(""), V = (i) => i === null || typeof i != "object" && typeof i != "function", ce = Array.isArray, rt = (i) => ce(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", te = `[ 	
\f\r]`, R = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Oe = /-->/g, Te = />/g, x = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Pe = /'/g, je = /"/g, We = /^(?:script|style|textarea|title)$/i, Fe = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), u = Fe(1), xt = Fe(2), z = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), He = /* @__PURE__ */ new WeakMap(), T = j.createTreeWalker(j, 129);
function Ge(i, e) {
  if (!ce(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ce !== void 0 ? Ce.createHTML(e) : e;
}
const lt = (i, e) => {
  const t = i.length - 1, s = [];
  let n, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = R;
  for (let c = 0; c < t; c++) {
    const r = i[c];
    let d, p, m = -1, b = 0;
    for (; b < r.length && (o.lastIndex = b, p = o.exec(r), p !== null); ) b = o.lastIndex, o === R ? p[1] === "!--" ? o = Oe : p[1] !== void 0 ? o = Te : p[2] !== void 0 ? (We.test(p[2]) && (n = RegExp("</" + p[2], "g")), o = x) : p[3] !== void 0 && (o = x) : o === x ? p[0] === ">" ? (o = n ?? R, m = -1) : p[1] === void 0 ? m = -2 : (m = o.lastIndex - p[2].length, d = p[1], o = p[3] === void 0 ? x : p[3] === '"' ? je : Pe) : o === je || o === Pe ? o = x : o === Oe || o === Te ? o = R : (o = x, n = void 0);
    const v = o === x && i[c + 1].startsWith("/>") ? " " : "";
    a += o === R ? r + ot : m >= 0 ? (s.push(d), r.slice(0, m) + Ke + r.slice(m) + A + v) : r + A + (m === -2 ? c : v);
  }
  return [Ge(i, a + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class W {
  constructor({ strings: e, _$litType$: t }, s) {
    let n;
    this.parts = [];
    let a = 0, o = 0;
    const c = e.length - 1, r = this.parts, [d, p] = lt(e, t);
    if (this.el = W.createElement(d, s), T.currentNode = this.el.content, t === 2 || t === 3) {
      const m = this.el.content.firstChild;
      m.replaceWith(...m.childNodes);
    }
    for (; (n = T.nextNode()) !== null && r.length < c; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const m of n.getAttributeNames()) if (m.endsWith(Ke)) {
          const b = p[o++], v = n.getAttribute(m).split(A), E = /([.?@])?(.*)/.exec(b);
          r.push({ type: 1, index: a, name: E[2], strings: v, ctor: E[1] === "." ? ht : E[1] === "?" ? dt : E[1] === "@" ? ut : X }), n.removeAttribute(m);
        } else m.startsWith(A) && (r.push({ type: 6, index: a }), n.removeAttribute(m));
        if (We.test(n.tagName)) {
          const m = n.textContent.split(A), b = m.length - 1;
          if (b > 0) {
            n.textContent = J ? J.emptyScript : "";
            for (let v = 0; v < b; v++) n.append(m[v], K()), T.nextNode(), r.push({ type: 2, index: ++a });
            n.append(m[b], K());
          }
        }
      } else if (n.nodeType === 8) if (n.data === Ve) r.push({ type: 2, index: a });
      else {
        let m = -1;
        for (; (m = n.data.indexOf(A, m + 1)) !== -1; ) r.push({ type: 7, index: a }), m += A.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const s = j.createElement("template");
    return s.innerHTML = e, s;
  }
}
function N(i, e, t = i, s) {
  var o, c;
  if (e === z) return e;
  let n = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const a = V(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== a && ((c = n == null ? void 0 : n._$AO) == null || c.call(n, !1), a === void 0 ? n = void 0 : (n = new a(i), n._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = n : t._$Cl = n), n !== void 0 && (e = N(i, n._$AS(i, e.values), n, s)), e;
}
class ct {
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
    const { el: { content: t }, parts: s } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? j).importNode(t, !0);
    T.currentNode = n;
    let a = T.nextNode(), o = 0, c = 0, r = s[0];
    for (; r !== void 0; ) {
      if (o === r.index) {
        let d;
        r.type === 2 ? d = new F(a, a.nextSibling, this, e) : r.type === 1 ? d = new r.ctor(a, r.name, r.strings, this, e) : r.type === 6 && (d = new pt(a, this, e)), this._$AV.push(d), r = s[++c];
      }
      o !== (r == null ? void 0 : r.index) && (a = T.nextNode(), o++);
    }
    return T.currentNode = j, n;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class F {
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
    e = N(this, e, t), V(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : rt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && V(this._$AH) ? this._$AA.nextSibling.data = e : this.T(j.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: s } = e, n = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = W.createElement(Ge(s.h, s.h[0]), this.options)), s);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === n) this._$AH.p(t);
    else {
      const o = new ct(n, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = He.get(e.strings);
    return t === void 0 && He.set(e.strings, t = new W(e)), t;
  }
  k(e) {
    ce(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, n = 0;
    for (const a of e) n === t.length ? t.push(s = new F(this.O(K()), this.O(K()), this, this.options)) : s = t[n], s._$AI(a), n++;
    n < t.length && (this._$AR(s && s._$AB.nextSibling, n), t.length = n);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const n = xe(e).nextSibling;
      xe(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class X {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, n, a) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = n, this.options = a, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = h;
  }
  _$AI(e, t = this, s, n) {
    const a = this.strings;
    let o = !1;
    if (a === void 0) e = N(this, e, t, 0), o = !V(e) || e !== this._$AH && e !== z, o && (this._$AH = e);
    else {
      const c = e;
      let r, d;
      for (e = a[0], r = 0; r < a.length - 1; r++) d = N(this, c[s + r], t, r), d === z && (d = this._$AH[r]), o || (o = !V(d) || d !== this._$AH[r]), d === h ? e = h : e !== h && (e += (d ?? "") + a[r + 1]), this._$AH[r] = d;
    }
    o && !n && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ht extends X {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class dt extends X {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class ut extends X {
  constructor(e, t, s, n, a) {
    super(e, t, s, n, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = N(this, e, t, 0) ?? h) === z) return;
    const s = this._$AH, n = e === h && s !== h || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, a = e !== h && (s === h || n);
    n && this.element.removeEventListener(this.name, this, s), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class pt {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    N(this, e);
  }
}
const se = I.litHtmlPolyfillSupport;
se == null || se(W, F), (I.litHtmlVersions ?? (I.litHtmlVersions = [])).push("3.3.3");
const gt = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let n = s._$litPart$;
  if (n === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = n = new F(e.insertBefore(K(), a), a, void 0, t ?? {});
  }
  return n._$AI(i), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
class B extends H {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = gt(t, this.renderRoot, this.renderOptions);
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
    return z;
  }
}
var De;
B._$litElement$ = !0, B.finalized = !0, (De = P.litElementHydrateSupport) == null || De.call(P, { LitElement: B });
const ie = P.litElementPolyfillSupport;
ie == null || ie({ LitElement: B });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
const mt = Ie`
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
class ft {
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
const Me = /* @__PURE__ */ new WeakMap();
function C(i) {
  let e = Me.get(i.connection);
  return e || (e = new ft(i), Me.set(i.connection, e)), e.update(i), e;
}
const _t = {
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
}, bt = {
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
function O(i, e) {
  return (i != null && i.startsWith("nl") ? bt : _t)[e];
}
const yt = {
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
function Ct(i, e) {
  var t;
  return ((t = yt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
const vt = {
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
}, $t = {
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
function Ot(i, e) {
  var t;
  return ((t = vt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Tt(i, e) {
  var t;
  return ((t = $t[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
function G(i, e) {
  return e.startsWith("nl") ? i.name.nl : i.name.en;
}
function ze(i) {
  return i.image.files.thumb ? `url("/scene_library/catalog/${i.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(i.palette ?? (i.kelvin && i.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Pt(i, e = /* @__PURE__ */ new Date()) {
  if (!i.season) return !1;
  const [t, s] = i.season.split("/"), n = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= s ? t <= n && n <= s : n >= t || n <= s;
}
const qe = [];
function _(i, e, t, s, n, a, o, c) {
  qe.push({
    path: i,
    section: i.includes(".") ? i.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: s, nl: n },
    options: a,
    min: o,
    max: c
  });
}
const g = (i, e, t, s, n) => _(i, e, "select", s, n, t), f = (i, e, t, s) => _(i, e, "toggle", t, s), S = (i, e, t, s, n) => _(i, e, "list", t, s, n), Y = (i, e, t, s = "") => _(i, s, "text", e, t), ae = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
_("target", {}, "target", "Target", "Doel");
g("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
g("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
g("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
g("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
g("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
Y("header.name", "Name", "Naam");
Y("header.icon", "Icon", "Pictogram");
g("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
Y("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
g("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
g("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
g("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [i, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${i}`, !0, e, t);
_("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
_("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
_("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
g("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
S("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
g("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
g("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
g("tabs.default", "scenes", ae, "Default tab", "Starttabblad");
S("tabs.items", ae, "Tabs", "Tabbladen", ae);
g("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
_("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [i, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) f(`scenes.${i}`, !0, e, t);
g("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
g("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
_("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
_("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
g("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
g("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
g("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
g("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [i, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) f(`daylight.${i}`, !0, e, t);
g("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
S("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [i, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${i}`, !0, e, t);
S("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
S("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [i, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) f(`gallery.${i}`, !0, e, t);
for (const [i, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) f(`create.${i}`, !0, e, t);
f("lights.show", !0, "Show lights", "Lampen tonen");
g("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
S("lights.include", [], "Include lights", "Lampen opnemen");
S("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [i, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${i}`, !0, e, t);
g("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
g("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
S("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
g("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
g("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
S("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
g("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
g("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
Y("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
g("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
f("appearance.animate", !0, "Animation", "Animatie");
g("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
f("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
f("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
f("access.read_only", !1, "Read only", "Alleen lezen");
_("scene", "", "scene", "Scene", "Scene");
f("show_play", !0, "Play button", "Afspeelknop");
f("dynamic", !1, "Dynamic", "Dynamisch");
_("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
_("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
g("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
g("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
f("show_header", !0, "Show header", "Kop tonen");
f("show_lights", !0, "Show lights", "Lampen tonen");
const Q = qe, jt = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function M(i, e) {
  let t = i;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function D(i, e, t) {
  const s = e.split("."), n = structuredClone(i);
  let a = n;
  for (const o of s.slice(0, -1)) {
    const c = a[o];
    (!c || typeof c != "object" || Array.isArray(c)) && (a[o] = {}), a = a[o];
  }
  return a[s.at(-1)] = t, n;
}
function Je(i) {
  let e = structuredClone(i);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = D(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = M(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = D(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((n) => n !== "now_playing")), delete e.show_now_playing;
  }
  return M(e, "scenes.columns") === "auto" && (e = D(e, "scenes.columns", 0)), M(e, "scenes.rows") === "auto" && (e = D(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function Ht(i) {
  let e = Je(i);
  for (const t of Q) M(e, t.path) === void 0 && (e = D(e, t.path, structuredClone(t.default)));
  return e;
}
function Mt(i) {
  const e = Je(i);
  function t(s, n = "") {
    const a = {};
    for (const [o, c] of Object.entries(s)) {
      const r = n ? `${n}.${o}` : o, d = Q.find((p) => p.path === r);
      if (!(d && JSON.stringify(c) === JSON.stringify(d.default)))
        if (!d && c && typeof c == "object" && !Array.isArray(c)) {
          const p = t(c, r);
          Object.keys(p).length && (a[o] = p);
        } else a[o] = c;
    }
    return a;
  }
  return t(e);
}
function wt(i, e = "") {
  return Object.entries(i).flatMap(([t, s]) => {
    const n = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(n) || Q.some((a) => a.path === n) ? [] : s && typeof s == "object" && !Array.isArray(s) ? wt(s, n) : [n];
  });
}
function zt(i) {
  return Q.flatMap((e) => {
    var s;
    const t = M(i, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const Nt = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function St(i, e) {
  var d;
  const { hass: t, target: s, host: n } = e, a = (d = t.locale) == null ? void 0 : d.language;
  if (i.confirmation && !window.confirm(typeof i.confirmation == "string" ? i.confirmation : O(a, "confirm_action"))) return;
  const o = i.action;
  if (o === "none" || o === void 0) return;
  if (o === "more-info") {
    n.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (o === "navigate") {
    history.pushState(null, "", String(i.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (o === "url") {
    const p = new URL(String(i.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(O(a, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
    return;
  }
  if (o === "assist") {
    n.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (o === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: i.entity ?? e.entity });
    return;
  }
  if (o === "perform-action") {
    const [p, m] = String(i.perform_action ?? "").split(".");
    if (!p || !m) throw new Error(O(a, "domain_service"));
    await t.callService(p, m, { ...i.data ?? {}, ...i.target ?? {} });
    return;
  }
  if (o !== "scene-library") throw new Error(O(a, "unsupported_action"));
  const c = i.sl_action, r = String(i.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: s, scene: r, ...i.data ?? {} });
    return;
  }
  if (c === "stop") {
    await t.callService("scene_library", "stop", { target: s });
    return;
  }
  if (c === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: s });
    return;
  }
  if (c === "timer") {
    await t.callService("scene_library", "light_timer", { target: s, minutes: i.minutes ?? 15, end_action: i.end_action ?? "off" });
    return;
  }
  if (c === "toggle-daylight" || c === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: s, control: c === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (c === "open-panel") {
    history.pushState(null, "", String(i.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (c === "random-scene") {
    const p = e.scenes ?? [];
    if (!p.length) throw new Error(O(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: s, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    n.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : i.sheet, scene: r, entity: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(O(a, "unsupported_sl_action"));
}
const Ne = {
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
}, Le = {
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
}, Re = {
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
function he(i, e) {
  return e[i.startsWith("nl") ? 1 : 0];
}
function At(i, e) {
  return Ne[e] ? he(i, Ne[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function Lt(i, e) {
  return Le[e] ? he(i, Le[e]) : e;
}
function Rt(i, e) {
  return Re[e] ? he(i, Re[e]) : e;
}
const Z = class Z extends B {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "";
  }
  get target() {
    var t, s, n;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((a) => JSON.stringify(a.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((a) => a.id === this.selected)) ?? ((n = this.snapshot) == null ? void 0 : n.targets[0]);
  }
  option(e, t) {
    return M(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t, s, n, a, o, c;
    if (this.hass && e.has("snapshot"))
      for (const r of Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {})) {
        const d = ((s = r.uploads) == null ? void 0 : s.thumb) ?? ((a = (n = r.custom) == null ? void 0 : n.uploads) == null ? void 0 : a.thumb);
        !d || this.signingImages.has(d) || (((o = this.images[d]) == null ? void 0 : o.expires) ?? 0) > Date.now() || (this.signingImages.add(d), this.run(async () => {
          try {
            const p = await C(this.hass).call("upload/sign", { image: d });
            this.images = { ...this.images, [d]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(d);
          }
        }));
      }
    if (e.has("config")) {
      const r = this.option("view", "full");
      this.tab = ["full", "room"].includes(r) ? this.option("tabs.default", "scenes") : r;
    }
    e.has("tab") && (this.tab === "gallery" && import("./gallery-DySZaB6x.js"), this.tab === "daylight" && import("./daylight-view-BW_hmNaC.js"), this.tab === "create" && import("./create-view-Em4ybs3W.js"), this.tab === "settings" && import("./settings-view-LUKL4pu-.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const r = await fetch("/scene_library/catalog/effects.json");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      this.effects = await r.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && ((c = this.unsubscribe) == null || c.call(this), this.subscription = this.hass.connection, C(this.hass).subscribe((r) => {
      this.snapshot = r;
    }).then((r) => {
      this.isConnected ? this.unsubscribe = r : r();
    }).catch((r) => {
      this.error = String(r), this.subscription = void 0;
    }), this.run(async () => {
      const r = await C(this.hass).call("catalog/search");
      this.catalog = new Map(r.map((d) => [d.id, d])), this.requestUpdate();
    }))), this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => C(this.hass).call("target/use", { target: this.target.target })));
  }
  connectedCallback() {
    super.connectedCallback(), this.hass && this.requestUpdate("hass");
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.unsubscribe) == null || e.call(this), this.subscription = void 0, this.cancelHold();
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
      return St(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((n) => n.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-DySZaB6x.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-BW_hmNaC.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-Em4ybs3W.js"), this.tab = "create", this.editScene = "";
  }
  lightAction(e, t, s) {
    s === "toggle" ? this.control(() => C(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : s === "light-sheet" && this.control(async () => {
      await import("./light-sheet-MoAwhX7X.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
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
    var m, b, v, E, de, ue, pe, ge, me;
    const e = this.hass, t = this.target;
    if (!e) return h;
    const s = (l) => O(e.locale.language, l), n = this.option("view", "full"), a = n === "chips", o = ["scenes", "full", "room", "scene"].includes(n) && ["scenes", "scene", "room"].includes(this.tab), c = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], r = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), d = this.option("lights.include", []), p = this.option("lights.exclude", []);
    return u`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? u`
      <nav aria-label=${s("target")}>${(m = this.snapshot) == null ? void 0 : m.targets.map((l) => u`
        <button aria-pressed=${l.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = l.id;
    }}>${l.name}</button>`)}</nav>
      ` : h}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : h}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header>
        <div class="row"><ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>
        <h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.name", "") || t.name}</h2>
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${s("power")} @click=${() => void this.control(() => C(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : h}
        </div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(l) => {
      this.brightness = Number(l.target.value), this.control(() => C(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : h}
        </header>` : h}
        <div class="row">${Object.values(((b = this.snapshot) == null ? void 0 : b.runningState) ?? {}).filter((l) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(l.target) === JSON.stringify(t.target)).map((l) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
          <button aria-label=${`${s("stop")} ${l.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: l.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${l.scene}</button>` : u`<span>${l.scene}</span>`)}</div>
        ${!a && this.option("tabs.show", !0) && ["full", "room"].includes(n) ? u`<nav class=${`tabs ${this.option("tabs.position", "top")}`}>
          ${r.map((l) => c.find(($) => $.id === l)).filter((l) => l && (!this.readOnly || l.id !== "create")).map((l) => u`<button aria-label=${s(l.id)} aria-pressed=${this.tab === l.id}
              @click=${() => {
      this.tab = l.id;
    }}><ha-icon icon=${l.icon}></ha-icon></button>`)}
          ${this.readOnly ? h : u`<button aria-label=${s("settings")} @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon></button>`}</nav>` : h}
        ${!this.readOnly && !a && this.option("create.allow_custom", !0) && ["full", "room"].includes(n) ? u`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : h}
        ${o ? u`<div class="scenes" style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:repeat(${this.option("scenes.columns", 4) || 4},minmax(0,1fr))`}>${!this.readOnly && this.option("scenes.show_daylight_tile", !0) ? u`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("daylight")}</span>` : h}</button>` : h}
          ${Object.values(((v = this.snapshot) == null ? void 0 : v.savedScenes) ?? {}).filter((l) => JSON.stringify(l.target) === JSON.stringify(t.target)).map((l) => {
      var fe, _e, be, ye, ve, $e, we;
      const y = l.custom ?? ((fe = this.catalog) == null ? void 0 : fe.get(l.scene));
      if (!y) return h;
      const L = ((_e = l.uploads) == null ? void 0 : _e.thumb) ?? ((ye = (be = l.custom) == null ? void 0 : be.uploads) == null ? void 0 : ye.thumb), w = L && this.images[L] ? `url(${JSON.stringify(this.images[L].url)}) center/cover` : ze(y);
      return u`<div class="scene-tile"><button class="scene" ?disabled=${this.readOnly} aria-label=${l.name ?? G(y, e.locale.language)}
            aria-pressed=${Object.values(((ve = this.snapshot) == null ? void 0 : ve.runningState) ?? {}).some((Ze) => Ze.scene === y.id)}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, l.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, l.id)}>
            <span class="scene-picture" style=${`background:${w}`}><ha-icon icon=${y.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${l.name ?? G(y, e.locale.language)}</span>` : h}
          </button>${($e = y.palette) != null && $e.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${s("play")} ${l.name ?? G(y, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, l.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
            ${(we = this.snapshot) != null && we.favourites.includes(y.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${s("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : h}
            ${this.readOnly ? h : u`<button aria-label=${s("photo")} @click=${() => void this.run(async () => {
        await import("./create-view-Em4ybs3W.js"), this.editScene = l.id, this.tab = "create";
      })}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>`}</div>`;
    })}${!this.readOnly && this.option("scenes.show_add_tile", !0) ? u`<button class="scene" aria-label=${s("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("add")}</span>` : h}</button>` : h}</div>` : h}
        ${n === "scene" && ((E = this.catalog) != null && E.get(this.option("scene", ""))) ? u`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${ze(this.catalog.get(this.option("scene", "")))}`}></span>
          ${G(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : h}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(de = this.snapshot) == null ? void 0 : de.targets} .savedScenes=${(ue = this.snapshot) == null ? void 0 : ue.savedScenes} .readOnly=${this.readOnly} .favourites=${(pe = this.snapshot) == null ? void 0 : pe.favourites} .config=${this.config}></scene-library-gallery>` : h}
        ${this.tab === "daylight" ? u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : h}
        ${this.tab === "create" && !this.readOnly ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene} @scene-saved=${() => {
      this.tab = "scenes", this.editScene = "";
    }}></scene-library-create-view>` : h}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(ge = this.snapshot) == null ? void 0 : ge.savedScenes}></scene-library-settings-view>` : h}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((l) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(l.id)).map((l) => u`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: l.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${l.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && l.variants.length ? u`<details><summary>${s("variants")}</summary>${l.variants.map(($) => u`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: l.id,
      variant: $,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${At(e.locale.language, $)}</button>`)}</details>` : h}</div>`)}</div>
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
        <h3>${s("lights")}</h3><div class="lights">${t.lights.filter((l) => (!d.length || d.includes(l)) && !p.includes(l)).map((l) => {
      const $ = e.states[l];
      if (!$) return h;
      const y = $.attributes.rgb_color, L = y ? `rgb(${y.join(",")})` : "var(--sl-accent)";
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${L}`}
            @pointerdown=${(w) => this.startHold(l, w)}
            @pointermove=${(w) => {
        this.pointerStart && Math.hypot(w.clientX - this.pointerStart.x, w.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(w) => w.preventDefault()}
            @click=${(w) => {
        if (this.heldLight === l) {
          this.heldLight = "";
          return;
        }
        this.lightAction(l, w.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${$.attributes.friendly_name ?? l}</span><span class="muted">${$.state}</span></button>`;
    })}</div>` : h}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
      ${this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${((me = this.snapshot) == null ? void 0 : me.recentColours) ?? []} @sheet-close=${() => {
      var l;
      this.lightSheet = "", (l = this.sheetFocus) == null || l.focus();
    }}></scene-library-light-sheet>` : h}
    </main>`;
  }
};
Z.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 } }, Z.styles = [mt, Ie`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .scenes { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0 }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:var(--scene-tile-size,56px);height:var(--scene-tile-size,56px);border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs.bottom { order:10 }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
let oe = Z;
customElements.define("scene-library-room-view", oe);
export {
  h as A,
  Q as C,
  jt as P,
  Nt as S,
  Ie as a,
  u as b,
  C as c,
  At as d,
  O as e,
  Lt as f,
  M as g,
  G as h,
  B as i,
  Rt as j,
  ze as k,
  Pt as l,
  Ct as m,
  Mt as n,
  Ot as o,
  Tt as p,
  Ht as r,
  D as s,
  mt as t,
  wt as u,
  zt as v,
  xt as w
};
