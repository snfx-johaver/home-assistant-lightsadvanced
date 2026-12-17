/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const B = globalThis, ie = B.ShadowRoot && (B.ShadyCSS === void 0 || B.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ne = Symbol(), ae = /* @__PURE__ */ new WeakMap();
let ve = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== ne) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ie && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = ae.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && ae.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ne = (n) => new ve(typeof n == "string" ? n : n + "", void 0, ne), we = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((s, i, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[r + 1], n[0]);
  return new ve(t, n, ne);
}, He = (n, e) => {
  if (ie) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = B.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, n.appendChild(s);
  }
}, le = ie ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Ne(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ue, defineProperty: je, getOwnPropertyDescriptor: Me, getOwnPropertyNames: Re, getOwnPropertySymbols: De, getPrototypeOf: ze } = Object, A = globalThis, ce = A.trustedTypes, Le = ce ? ce.emptyScript : "", J = A.reactiveElementPolyfillSupport, U = (n, e) => n, ee = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Le : null;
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
} }, Ae = (n, e) => !Ue(n, e), he = { attribute: !0, type: String, converter: ee, reflect: !1, useDefault: !1, hasChanged: Ae };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), A.litPropertyMetadata ?? (A.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let C = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = he) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && je(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: r } = Me(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: i, set(o) {
      const l = i == null ? void 0 : i.call(this);
      r == null || r.call(this, o), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? he;
  }
  static _$Ei() {
    if (this.hasOwnProperty(U("elementProperties"))) return;
    const e = ze(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(U("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(U("properties"))) {
      const t = this.properties, s = [...Re(t), ...De(t)];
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
      for (const i of s) t.unshift(le(i));
    } else e !== void 0 && t.push(le(e));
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
    return He(e, this.constructor.elementStyles), e;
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
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const o = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : ee).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, o;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const l = s.getPropertyOptions(i), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((r = l.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? l.converter : ee;
      this._$Em = i;
      const u = a.fromAttribute(t, l.type);
      this[i] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, r) {
    var o;
    if (e !== void 0) {
      const l = this.constructor;
      if (i === !1 && (r = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? Ae)(r, t) || s.useDefault && s.reflect && r === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: r }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), r !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, o] of i) {
        const { wrapped: l } = o, a = this[r];
        l !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, o, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var r;
        return (r = i.hostUpdate) == null ? void 0 : r.call(i);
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
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[U("elementProperties")] = /* @__PURE__ */ new Map(), C[U("finalized")] = /* @__PURE__ */ new Map(), J == null || J({ ReactiveElement: C }), (A.reactiveElementVersions ?? (A.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const j = globalThis, de = (n) => n, V = j.trustedTypes, ue = V ? V.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Se = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, Ee = "?" + w, Ie = `<${Ee}>`, x = document, R = () => x.createComment(""), D = (n) => n === null || typeof n != "object" && typeof n != "function", re = Array.isArray, Be = (n) => re(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", G = `[ 	
\f\r]`, N = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pe = /-->/g, ge = />/g, S = RegExp(`>|${G}(?:([^\\s"'>=/]+)(${G}*=${G}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), fe = /'/g, me = /"/g, ke = /^(?:script|style|textarea|title)$/i, xe = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), p = xe(1), rt = xe(2), P = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), ye = /* @__PURE__ */ new WeakMap(), E = x.createTreeWalker(x, 129);
function Ce(n, e) {
  if (!re(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ue !== void 0 ? ue.createHTML(e) : e;
}
const Ve = (n, e) => {
  const t = n.length - 1, s = [];
  let i, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = N;
  for (let l = 0; l < t; l++) {
    const a = n[l];
    let u, m, g = -1, _ = 0;
    for (; _ < a.length && (o.lastIndex = _, m = o.exec(a), m !== null); ) _ = o.lastIndex, o === N ? m[1] === "!--" ? o = pe : m[1] !== void 0 ? o = ge : m[2] !== void 0 ? (ke.test(m[2]) && (i = RegExp("</" + m[2], "g")), o = S) : m[3] !== void 0 && (o = S) : o === S ? m[0] === ">" ? (o = i ?? N, g = -1) : m[1] === void 0 ? g = -2 : (g = o.lastIndex - m[2].length, u = m[1], o = m[3] === void 0 ? S : m[3] === '"' ? me : fe) : o === me || o === fe ? o = S : o === pe || o === ge ? o = N : (o = S, i = void 0);
    const h = o === S && n[l + 1].startsWith("/>") ? " " : "";
    r += o === N ? a + Ie : g >= 0 ? (s.push(u), a.slice(0, g) + Se + a.slice(g) + w + h) : a + w + (g === -2 ? l : h);
  }
  return [Ce(n, r + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class z {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let r = 0, o = 0;
    const l = e.length - 1, a = this.parts, [u, m] = Ve(e, t);
    if (this.el = z.createElement(u, s), E.currentNode = this.el.content, t === 2 || t === 3) {
      const g = this.el.content.firstChild;
      g.replaceWith(...g.childNodes);
    }
    for (; (i = E.nextNode()) !== null && a.length < l; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const g of i.getAttributeNames()) if (g.endsWith(Se)) {
          const _ = m[o++], h = i.getAttribute(g).split(w), y = /([.?@])?(.*)/.exec(_);
          a.push({ type: 1, index: r, name: y[2], strings: h, ctor: y[1] === "." ? qe : y[1] === "?" ? Fe : y[1] === "@" ? Ke : q }), i.removeAttribute(g);
        } else g.startsWith(w) && (a.push({ type: 6, index: r }), i.removeAttribute(g));
        if (ke.test(i.tagName)) {
          const g = i.textContent.split(w), _ = g.length - 1;
          if (_ > 0) {
            i.textContent = V ? V.emptyScript : "";
            for (let h = 0; h < _; h++) i.append(g[h], R()), E.nextNode(), a.push({ type: 2, index: ++r });
            i.append(g[_], R());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Ee) a.push({ type: 2, index: r });
      else {
        let g = -1;
        for (; (g = i.data.indexOf(w, g + 1)) !== -1; ) a.push({ type: 7, index: r }), g += w.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = x.createElement("template");
    return s.innerHTML = e, s;
  }
}
function T(n, e, t = n, s) {
  var o, l;
  if (e === P) return e;
  let i = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const r = D(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((l = i == null ? void 0 : i._$AO) == null || l.call(i, !1), r === void 0 ? i = void 0 : (i = new r(n), i._$AT(n, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = T(n, i._$AS(n, e.values), i, s)), e;
}
class We {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? x).importNode(t, !0);
    E.currentNode = i;
    let r = E.nextNode(), o = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new L(r, r.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(r, a.name, a.strings, this, e) : a.type === 6 && (u = new Je(r, this, e)), this._$AV.push(u), a = s[++l];
      }
      o !== (a == null ? void 0 : a.index) && (r = E.nextNode(), o++);
    }
    return E.currentNode = x, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class L {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    e = T(this, e, t), D(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== P && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Be(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = z.createElement(Ce(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(t);
    else {
      const o = new We(i, this), l = o.u(this.options);
      o.p(t), this.T(l), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = ye.get(e.strings);
    return t === void 0 && ye.set(e.strings, t = new z(e)), t;
  }
  k(e) {
    re(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const r of e) i === t.length ? t.push(s = new L(this.O(R()), this.O(R()), this, this.options)) : s = t[i], s._$AI(r), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = de(e).nextSibling;
      de(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class q {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, r) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, i) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) e = T(this, e, t, 0), o = !D(e) || e !== this._$AH && e !== P, o && (this._$AH = e);
    else {
      const l = e;
      let a, u;
      for (e = r[0], a = 0; a < r.length - 1; a++) u = T(this, l[s + a], t, a), u === P && (u = this._$AH[a]), o || (o = !D(u) || u !== this._$AH[a]), u === c ? e = c : e !== c && (e += (u ?? "") + r[a + 1]), this._$AH[a] = u;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class qe extends q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Fe extends q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Ke extends q {
  constructor(e, t, s, i, r) {
    super(e, t, s, i, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = T(this, e, t, 0) ?? c) === P) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Je {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    T(this, e);
  }
}
const Z = j.litHtmlPolyfillSupport;
Z == null || Z(z, L), (j.litHtmlVersions ?? (j.litHtmlVersions = [])).push("3.3.3");
const Ge = (n, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new L(e.insertBefore(R(), r), r, void 0, t ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const k = globalThis;
class M extends C {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ge(t, this.renderRoot, this.renderOptions);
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
    return P;
  }
}
var $e;
M._$litElement$ = !0, M.finalized = !0, ($e = k.litElementHydrateSupport) == null || $e.call(k, { LitElement: M });
const Q = k.litElementPolyfillSupport;
Q == null || Q({ LitElement: M });
(k.litElementVersions ?? (k.litElementVersions = [])).push("4.2.2");
const Ze = we`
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
class Qe {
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
const be = /* @__PURE__ */ new WeakMap();
function X(n) {
  let e = be.get(n.connection);
  return e || (e = new Qe(n), be.set(n.connection, e)), e.update(n), e;
}
const Xe = {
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
  colour: "Colour"
}, Ye = {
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
  colour: "Kleur"
};
function et(n, e) {
  return (n != null && n.startsWith("nl") ? Ye : Xe)[e];
}
function Y(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function _e(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
const Oe = [];
function b(n, e, t, s, i, r, o, l) {
  Oe.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: s, nl: i },
    options: r,
    min: o,
    max: l
  });
}
const d = (n, e, t, s, i) => b(n, e, "select", s, i, t), f = (n, e, t, s) => b(n, e, "toggle", t, s), v = (n, e, t, s, i) => b(n, e, "list", t, s, i), F = (n, e, t, s = "") => b(n, s, "text", e, t), te = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
b("target", {}, "target", "Target", "Doel");
d("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
d("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
d("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
d("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
d("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
F("header.name", "Name", "Naam");
F("header.icon", "Icon", "Pictogram");
d("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
F("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
d("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
d("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
d("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${n}`, !0, e, t);
b("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
b("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
b("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
d("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
v("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
d("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
d("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
d("tabs.default", "scenes", te, "Default tab", "Starttabblad");
v("tabs.items", te, "Tabs", "Tabbladen", te);
d("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
b("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scenes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) f(`scenes.${n}`, !0, e, t);
d("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
d("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
b("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
b("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
d("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
d("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
d("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
d("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [n, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) f(`daylight.${n}`, !0, e, t);
d("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
v("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${n}`, !0, e, t);
v("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
v("gallery.categories", [], "Categories (empty = all)", "Categorieen (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scenes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) f(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scenes"],
  ["allow_photo", "Photo scenes", "Fotoscenes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) f(`create.${n}`, !0, e, t);
f("lights.show", !0, "Show lights", "Lampen tonen");
d("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
v("lights.include", [], "Include lights", "Lampen opnemen");
v("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${n}`, !0, e, t);
d("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
d("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
v("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
d("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
d("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
v("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
d("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
d("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
F("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
d("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
f("appearance.animate", !0, "Animation", "Animatie");
d("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
f("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
f("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
f("access.read_only", !1, "Read only", "Alleen lezen");
b("scene", "", "scene", "Scene", "Scene");
f("show_play", !0, "Play button", "Afspeelknop");
f("dynamic", !1, "Dynamic", "Dynamisch");
b("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
b("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
d("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
d("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
f("show_header", !0, "Show header", "Kop tonen");
f("show_lights", !0, "Show lights", "Lampen tonen");
const K = Oe, ot = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function O(n, e) {
  let t = n;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function H(n, e, t) {
  const s = e.split("."), i = structuredClone(n);
  let r = i;
  for (const o of s.slice(0, -1)) {
    const l = r[o];
    (!l || typeof l != "object" || Array.isArray(l)) && (r[o] = {}), r = r[o];
  }
  return r[s.at(-1)] = t, i;
}
function Pe(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = H(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = O(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = H(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((i) => i !== "now_playing")), delete e.show_now_playing;
  }
  return O(e, "scenes.columns") === "auto" && (e = H(e, "scenes.columns", 0)), O(e, "scenes.rows") === "auto" && (e = H(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function at(n) {
  let e = Pe(n);
  for (const t of K) O(e, t.path) === void 0 && (e = H(e, t.path, structuredClone(t.default)));
  return e;
}
function lt(n) {
  const e = Pe(n);
  function t(s, i = "") {
    const r = {};
    for (const [o, l] of Object.entries(s)) {
      const a = i ? `${i}.${o}` : o, u = K.find((m) => m.path === a);
      if (!(u && JSON.stringify(l) === JSON.stringify(u.default)))
        if (!u && l && typeof l == "object" && !Array.isArray(l)) {
          const m = t(l, a);
          Object.keys(m).length && (r[o] = m);
        } else r[o] = l;
    }
    return r;
  }
  return t(e);
}
function tt(n, e = "") {
  return Object.entries(n).flatMap(([t, s]) => {
    const i = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(i) || K.some((r) => r.path === i) ? [] : s && typeof s == "object" && !Array.isArray(s) ? tt(s, i) : [i];
  });
}
function ct(n) {
  return K.flatMap((e) => {
    var s;
    const t = O(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const ht = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function st(n, e) {
  const { hass: t, target: s, host: i } = e;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : "Confirm / Bevestigen")) return;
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
    const a = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(a.protocol)) throw new Error("Unsupported URL protocol");
    window.open(a, "_blank", "noopener,noreferrer");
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
    const [a, u] = String(n.perform_action ?? "").split(".");
    if (!a || !u) throw new Error("Expected domain.service");
    await t.callService(a, u, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error("Unsupported action");
  const o = n.sl_action, l = String(n.scene ?? e.scene ?? "");
  if (o === "activate" || o === "play") {
    await t.callService("scene_library", String(o), { target: s, scene: l, ...n.data ?? {} });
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
    await t.callService("scene_library", "light_timer", { target: s, minutes: n.minutes ?? 15, end_action: n.end_action ?? "off" });
    return;
  }
  if (o === "toggle-daylight" || o === "toggle-sleep") {
    await t.callService("scene_library", "activate", { target: s, scene: o === "toggle-sleep" ? "daylight-sleep" : "daylight-natural-light" });
    return;
  }
  if (o === "open-panel") {
    history.pushState(null, "", String(n.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (o === "random-scene") {
    const a = e.scenes ?? [];
    if (!a.length) throw new Error("No scenes available");
    await t.callService("scene_library", "activate", { target: s, scene: a[Math.floor(Math.random() * a.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(o))) {
    i.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: o === "edit" ? "scene" : o === "light-sheet" ? "light" : n.sheet, scene: l, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error("Unsupported Scene Library action");
}
const W = class W extends M {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.usedTarget = "";
  }
  get target() {
    var t, s, i;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((r) => JSON.stringify(r.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((r) => r.id === this.selected)) ?? ((i = this.snapshot) == null ? void 0 : i.targets[0]);
  }
  option(e, t) {
    return O(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t;
    if (e.has("config")) {
      const s = this.option("view", "full");
      this.tab = ["full", "room"].includes(s) ? this.option("tabs.default", "scenes") : s;
    }
    e.has("tab") && (this.tab === "gallery" && import("./gallery-CWhWdL8c.js"), this.tab === "daylight" && import("./daylight-view-DEUsZlwg.js"), this.tab === "create" && import("./create-view-CE0m0FdR.js"), this.tab === "settings" && import("./settings-view-C4IdAOvD.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const s = await fetch("/scene_library/catalog/effects.json");
      if (!s.ok) throw new Error(`HTTP ${s.status}`);
      this.effects = await s.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && ((t = this.unsubscribe) == null || t.call(this), this.subscription = this.hass.connection, X(this.hass).subscribe((s) => {
      this.snapshot = s;
    }).then((s) => {
      this.isConnected ? this.unsubscribe = s : s();
    }).catch((s) => {
      this.error = String(s), this.subscription = void 0;
    }), this.run(async () => {
      const s = await X(this.hass).call("catalog/search");
      this.catalog = new Map(s.map((i) => [i.id, i])), this.requestUpdate();
    }))), this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => X(this.hass).call("target/use", { target: this.target.target })));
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
      return st(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((i) => i.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-CWhWdL8c.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-DEUsZlwg.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-CE0m0FdR.js"), this.tab = "create";
  }
  render() {
    var l, a, u, m, g, _;
    const e = this.hass, t = this.target;
    if (!e) return c;
    const s = (h) => et(e.locale.language, h), i = this.option("view", "full"), r = i === "chips", o = ["scenes", "full", "room", "scene"].includes(i) && ["scenes", "scene", "room"].includes(this.tab);
    return p`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? p`
      <nav aria-label=${s("target")}>${(l = this.snapshot) == null ? void 0 : l.targets.map((h) => p`
        <button aria-pressed=${h.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = h.id;
    }}>${h.name}</button>`)}</nav>
      ` : c}
      ${this.error ? p`<div class="error" role="alert">${this.error}</div>` : c}
      ${t ? p`${this.option("header.show", !0) && this.option("show_header", !0) ? p`<header>
        <div class="row"><ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>
        <h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.name", "") || t.name}</h2>
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? p`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : c}
        ${!this.readOnly && this.option("header.show_power", !0) ? p`<button aria-label="Power / Aan-uit" @click=${() => void this.control(() => e.callService("light", "toggle", { entity_id: t.lights }))}><ha-icon icon="mdi:power"></ha-icon></button>` : c}
        </div>${!this.readOnly && this.option("header.show_brightness", !0) ? p`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(h) => {
      this.brightness = Number(h.target.value), this.control(() => e.callService("light", "turn_on", { entity_id: t.lights, brightness_pct: this.brightness }));
    }}>` : c}
        </header>` : c}
        <div class="row">${Object.entries(((a = this.snapshot) == null ? void 0 : a.runningState) ?? {}).map(([h, y]) => p`
          <button ?disabled=${this.readOnly} aria-label=${`${s("stop")} ${y.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: y.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${y.scene}</button>`)}</div>
        ${!r && this.option("tabs.show", !0) && ["full", "room"].includes(i) ? p`<nav class="tabs"><button aria-label=${s("scenes")} @click=${() => {
      this.tab = "scenes";
    }}><ha-icon icon="mdi:image-filter-hdr"></ha-icon></button>
          <button aria-label=${s("effects")} @click=${() => {
      this.tab = "effects";
    }}><ha-icon icon="mdi:creation"></ha-icon></button>
          <button aria-label=${s("lights")} @click=${() => {
      this.tab = "lights";
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon></button>
          <button aria-label=${s("gallery")} @click=${() => void this.run(() => this.openGallery())}><ha-icon icon="mdi:image-multiple"></ha-icon></button>
          ${this.readOnly ? c : p`<button aria-label=${s("settings")} @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon></button>`}
          <button aria-label=${s("daylight")} @click=${() => void this.run(() => this.openDaylight())}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button></nav>` : c}
        ${!this.readOnly && !r && this.option("create.allow_custom", !0) && ["full", "room"].includes(i) ? p`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : c}
        ${o ? p`<div class="scenes" style=${`grid-template-columns:repeat(${this.option("scenes.columns", 4) || 4},minmax(0,1fr))`}>${!this.readOnly && this.option("scenes.show_daylight_tile", !0) ? p`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${s("daylight")}</button>` : c}
          ${Object.values(((u = this.snapshot) == null ? void 0 : u.savedScenes) ?? {}).filter((h) => JSON.stringify(h.target) === JSON.stringify(t.target)).map((h) => {
      var I, oe;
      const $ = h.custom ?? ((I = this.catalog) == null ? void 0 : I.get(h.scene));
      return $ ? p`<button class="scene" ?disabled=${this.readOnly} aria-label=${h.name ?? Y($, e.locale.language)}
            aria-pressed=${Object.values(((oe = this.snapshot) == null ? void 0 : oe.runningState) ?? {}).some((Te) => Te.scene === $.id)}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, h.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, h.id)}>
            <span class="scene-picture" style=${`background:${_e($)}`}><ha-icon icon=${$.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? p`<span>${h.name ?? Y($, e.locale.language)}</span>` : c}
          </button>` : c;
    })}</div>` : c}
        ${i === "scene" && ((m = this.catalog) != null && m.get(this.option("scene", ""))) ? p`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${_e(this.catalog.get(this.option("scene", "")))}`}></span>
          ${Y(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : c}
        ${this.tab === "gallery" ? p`<scene-library-gallery .hass=${e} .target=${t} .readOnly=${this.readOnly} .favourites=${(g = this.snapshot) == null ? void 0 : g.favourites}></scene-library-gallery>` : c}
        ${this.tab === "daylight" ? p`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : c}
        ${this.tab === "create" && !this.readOnly ? p`<scene-library-create-view .hass=${e} .target=${t} @scene-saved=${() => {
      this.tab = "scenes";
    }}></scene-library-create-view>` : c}
        ${this.tab === "settings" && !this.readOnly ? p`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(_ = this.snapshot) == null ? void 0 : _.savedScenes}></scene-library-settings-view>` : c}
        ${this.tab === "effects" ? p`<div class="row">${this.effects.map((h) => p`<button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: h.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${h.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>`)}</div>
          ${this.readOnly ? c : p`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(h) => {
      this.baseColour = h.target.value;
    }}>
            <label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(h) => {
      this.speed = Number(h.target.value);
    }}></label>`}` : c}
        ${(this.tab === "lights" || i === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? p`
        <h3>${s("lights")}</h3><div class="lights">${t.lights.map((h) => {
      const y = e.states[h];
      if (!y) return c;
      const $ = y.attributes.rgb_color, I = $ ? `rgb(${$.join(",")})` : "var(--sl-accent)";
      return p`<div class="light" style=${`border:2px solid ${I}`}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? h}</span><span class="muted">${y.state}</span></div>`;
    })}</div>` : c}` : p`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
    </main>`;
  }
};
W.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 } }, W.styles = [Ze, we`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .scenes { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0 }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:56px;height:56px;border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
let se = W;
customElements.define("scene-library-room-view", se);
export {
  c as A,
  K as C,
  ot as P,
  ht as S,
  we as a,
  p as b,
  X as c,
  Y as d,
  _e as e,
  et as f,
  O as g,
  M as i,
  lt as n,
  at as r,
  H as s,
  Ze as t,
  tt as u,
  ct as v,
  rt as w
};
