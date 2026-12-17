/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis, te = I.ShadowRoot && (I.ShadyCSS === void 0 || I.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, se = Symbol(), re = /* @__PURE__ */ new WeakMap();
let $e = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== se) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (te && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = re.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && re.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Te = (n) => new $e(typeof n == "string" ? n : n + "", void 0, se), ve = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((s, i, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[r + 1], n[0]);
  return new $e(t, n, se);
}, Ne = (n, e) => {
  if (te) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = I.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, n.appendChild(s);
  }
}, oe = te ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Te(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: He, defineProperty: Ue, getOwnPropertyDescriptor: je, getOwnPropertyNames: Me, getOwnPropertySymbols: Re, getPrototypeOf: De } = Object, w = globalThis, ae = w.trustedTypes, ze = ae ? ae.emptyScript : "", K = w.reactiveElementPolyfillSupport, H = (n, e) => n, X = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? ze : null;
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
} }, we = (n, e) => !He(n, e), le = { attribute: !0, type: String, converter: X, reflect: !1, useDefault: !1, hasChanged: we };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), w.litPropertyMetadata ?? (w.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let x = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = le) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && Ue(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: r } = je(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? le;
  }
  static _$Ei() {
    if (this.hasOwnProperty(H("elementProperties"))) return;
    const e = De(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(H("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(H("properties"))) {
      const t = this.properties, s = [...Me(t), ...Re(t)];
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
      for (const i of s) t.unshift(oe(i));
    } else e !== void 0 && t.push(oe(e));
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
    return Ne(e, this.constructor.elementStyles), e;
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
      const o = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : X).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, o;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const l = s.getPropertyOptions(i), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((r = l.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? l.converter : X;
      this._$Em = i;
      const u = a.fromAttribute(t, l.type);
      this[i] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, r) {
    var o;
    if (e !== void 0) {
      const l = this.constructor;
      if (i === !1 && (r = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? we)(r, t) || s.useDefault && s.reflect && r === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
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
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[H("elementProperties")] = /* @__PURE__ */ new Map(), x[H("finalized")] = /* @__PURE__ */ new Map(), K == null || K({ ReactiveElement: x }), (w.reactiveElementVersions ?? (w.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const U = globalThis, ce = (n) => n, B = U.trustedTypes, he = B ? B.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Ae = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, Se = "?" + v, Le = `<${Se}>`, k = document, M = () => k.createComment(""), R = (n) => n === null || typeof n != "object" && typeof n != "function", ie = Array.isArray, Ie = (n) => ie(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", J = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, de = /-->/g, ue = />/g, A = RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), pe = /'/g, ge = /"/g, Ee = /^(?:script|style|textarea|title)$/i, ke = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), g = ke(1), nt = ke(2), O = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), fe = /* @__PURE__ */ new WeakMap(), S = k.createTreeWalker(k, 129);
function xe(n, e) {
  if (!ie(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return he !== void 0 ? he.createHTML(e) : e;
}
const Be = (n, e) => {
  const t = n.length - 1, s = [];
  let i, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = T;
  for (let l = 0; l < t; l++) {
    const a = n[l];
    let u, m, p = -1, h = 0;
    for (; h < a.length && (o.lastIndex = h, m = o.exec(a), m !== null); ) h = o.lastIndex, o === T ? m[1] === "!--" ? o = de : m[1] !== void 0 ? o = ue : m[2] !== void 0 ? (Ee.test(m[2]) && (i = RegExp("</" + m[2], "g")), o = A) : m[3] !== void 0 && (o = A) : o === A ? m[0] === ">" ? (o = i ?? T, p = -1) : m[1] === void 0 ? p = -2 : (p = o.lastIndex - m[2].length, u = m[1], o = m[3] === void 0 ? A : m[3] === '"' ? ge : pe) : o === ge || o === pe ? o = A : o === de || o === ue ? o = T : (o = A, i = void 0);
    const y = o === A && n[l + 1].startsWith("/>") ? " " : "";
    r += o === T ? a + Le : p >= 0 ? (s.push(u), a.slice(0, p) + Ae + a.slice(p) + v + y) : a + v + (p === -2 ? l : y);
  }
  return [xe(n, r + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class D {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let r = 0, o = 0;
    const l = e.length - 1, a = this.parts, [u, m] = Be(e, t);
    if (this.el = D.createElement(u, s), S.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (i = S.nextNode()) !== null && a.length < l; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const p of i.getAttributeNames()) if (p.endsWith(Ae)) {
          const h = m[o++], y = i.getAttribute(p).split(v), b = /([.?@])?(.*)/.exec(h);
          a.push({ type: 1, index: r, name: b[2], strings: y, ctor: b[1] === "." ? We : b[1] === "?" ? qe : b[1] === "@" ? Fe : W }), i.removeAttribute(p);
        } else p.startsWith(v) && (a.push({ type: 6, index: r }), i.removeAttribute(p));
        if (Ee.test(i.tagName)) {
          const p = i.textContent.split(v), h = p.length - 1;
          if (h > 0) {
            i.textContent = B ? B.emptyScript : "";
            for (let y = 0; y < h; y++) i.append(p[y], M()), S.nextNode(), a.push({ type: 2, index: ++r });
            i.append(p[h], M());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Se) a.push({ type: 2, index: r });
      else {
        let p = -1;
        for (; (p = i.data.indexOf(v, p + 1)) !== -1; ) a.push({ type: 7, index: r }), p += v.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = k.createElement("template");
    return s.innerHTML = e, s;
  }
}
function P(n, e, t = n, s) {
  var o, l;
  if (e === O) return e;
  let i = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const r = R(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((l = i == null ? void 0 : i._$AO) == null || l.call(i, !1), r === void 0 ? i = void 0 : (i = new r(n), i._$AT(n, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = P(n, i._$AS(n, e.values), i, s)), e;
}
class Ve {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? k).importNode(t, !0);
    S.currentNode = i;
    let r = S.nextNode(), o = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new z(r, r.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(r, a.name, a.strings, this, e) : a.type === 6 && (u = new Ke(r, this, e)), this._$AV.push(u), a = s[++l];
      }
      o !== (a == null ? void 0 : a.index) && (r = S.nextNode(), o++);
    }
    return S.currentNode = k, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class z {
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
    e = P(this, e, t), R(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== O && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ie(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && R(this._$AH) ? this._$AA.nextSibling.data = e : this.T(k.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = D.createElement(xe(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(t);
    else {
      const o = new Ve(i, this), l = o.u(this.options);
      o.p(t), this.T(l), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = fe.get(e.strings);
    return t === void 0 && fe.set(e.strings, t = new D(e)), t;
  }
  k(e) {
    ie(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const r of e) i === t.length ? t.push(s = new z(this.O(M()), this.O(M()), this, this.options)) : s = t[i], s._$AI(r), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = ce(e).nextSibling;
      ce(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class W {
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
    if (r === void 0) e = P(this, e, t, 0), o = !R(e) || e !== this._$AH && e !== O, o && (this._$AH = e);
    else {
      const l = e;
      let a, u;
      for (e = r[0], a = 0; a < r.length - 1; a++) u = P(this, l[s + a], t, a), u === O && (u = this._$AH[a]), o || (o = !R(u) || u !== this._$AH[a]), u === c ? e = c : e !== c && (e += (u ?? "") + r[a + 1]), this._$AH[a] = u;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class We extends W {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class qe extends W {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Fe extends W {
  constructor(e, t, s, i, r) {
    super(e, t, s, i, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = P(this, e, t, 0) ?? c) === O) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ke {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    P(this, e);
  }
}
const G = U.litHtmlPolyfillSupport;
G == null || G(D, z), (U.litHtmlVersions ?? (U.litHtmlVersions = [])).push("3.3.3");
const Je = (n, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new z(e.insertBefore(M(), r), r, void 0, t ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const E = globalThis;
class j extends x {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Je(t, this.renderRoot, this.renderOptions);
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
    return O;
  }
}
var _e;
j._$litElement$ = !0, j.finalized = !0, (_e = E.litElementHydrateSupport) == null || _e.call(E, { LitElement: j });
const Z = E.litElementPolyfillSupport;
Z == null || Z({ LitElement: j });
(E.litElementVersions ?? (E.litElementVersions = [])).push("4.2.2");
const Ge = ve`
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
class Ze {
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
const me = /* @__PURE__ */ new WeakMap();
function ye(n) {
  let e = me.get(n.connection);
  return e || (e = new Ze(n), me.set(n.connection, e)), e.update(n), e;
}
const Qe = {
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
}, Xe = {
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
function Ye(n, e) {
  return (n != null && n.startsWith("nl") ? Xe : Qe)[e];
}
function Q(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function be(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
const Ce = [];
function _(n, e, t, s, i, r, o, l) {
  Ce.push({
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
const d = (n, e, t, s, i) => _(n, e, "select", s, i, t), f = (n, e, t, s) => _(n, e, "toggle", t, s), $ = (n, e, t, s, i) => _(n, e, "list", t, s, i), q = (n, e, t, s = "") => _(n, s, "text", e, t), Y = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
_("target", {}, "target", "Target", "Doel");
d("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
d("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
d("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
d("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
d("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
q("header.name", "Name", "Naam");
q("header.icon", "Icon", "Pictogram");
d("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
q("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
d("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
d("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
d("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${n}`, !0, e, t);
_("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
_("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
_("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
d("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
$("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
d("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
d("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
d("tabs.default", "scenes", Y, "Default tab", "Starttabblad");
$("tabs.items", Y, "Tabs", "Tabbladen", Y);
d("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
_("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scenes");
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
_("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
_("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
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
$("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${n}`, !0, e, t);
$("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
$("gallery.categories", [], "Categories (empty = all)", "Categorieen (leeg = alle)");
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
$("lights.include", [], "Include lights", "Lampen opnemen");
$("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${n}`, !0, e, t);
d("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
d("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
$("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
d("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
d("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
$("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
d("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
d("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
q("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
d("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
f("appearance.animate", !0, "Animation", "Animatie");
d("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
f("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
f("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
f("access.read_only", !1, "Read only", "Alleen lezen");
_("scene", "", "scene", "Scene", "Scene");
f("show_play", !0, "Play button", "Afspeelknop");
f("dynamic", !1, "Dynamic", "Dynamisch");
_("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
_("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
d("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
d("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
f("show_header", !0, "Show header", "Kop tonen");
f("show_lights", !0, "Show lights", "Lampen tonen");
const F = Ce, rt = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function C(n, e) {
  let t = n;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function N(n, e, t) {
  const s = e.split("."), i = structuredClone(n);
  let r = i;
  for (const o of s.slice(0, -1)) {
    const l = r[o];
    (!l || typeof l != "object" || Array.isArray(l)) && (r[o] = {}), r = r[o];
  }
  return r[s.at(-1)] = t, i;
}
function Oe(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = N(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = C(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = N(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((i) => i !== "now_playing")), delete e.show_now_playing;
  }
  return C(e, "scenes.columns") === "auto" && (e = N(e, "scenes.columns", 0)), C(e, "scenes.rows") === "auto" && (e = N(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function ot(n) {
  let e = Oe(n);
  for (const t of F) C(e, t.path) === void 0 && (e = N(e, t.path, structuredClone(t.default)));
  return e;
}
function at(n) {
  const e = Oe(n);
  function t(s, i = "") {
    const r = {};
    for (const [o, l] of Object.entries(s)) {
      const a = i ? `${i}.${o}` : o, u = F.find((m) => m.path === a);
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
function et(n, e = "") {
  return Object.entries(n).flatMap(([t, s]) => {
    const i = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(i) || F.some((r) => r.path === i) ? [] : s && typeof s == "object" && !Array.isArray(s) ? et(s, i) : [i];
  });
}
function lt(n) {
  return F.flatMap((e) => {
    var s;
    const t = C(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const ct = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function tt(n, e) {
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
const V = class V extends j {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66";
  }
  get target() {
    var t, s, i;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((r) => JSON.stringify(r.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((r) => r.id === this.selected)) ?? ((i = this.snapshot) == null ? void 0 : i.targets[0]);
  }
  option(e, t) {
    return C(this.config, e) ?? t;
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
    e.has("tab") && (this.tab === "gallery" && import("./gallery-UCq1sbzt.js"), this.tab === "daylight" && import("./daylight-view-COqRBwcS.js"), this.tab === "create" && import("./create-view-xcckSfww.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const s = await fetch("/scene_library/catalog/effects.json");
      if (!s.ok) throw new Error(`HTTP ${s.status}`);
      this.effects = await s.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && ((t = this.unsubscribe) == null || t.call(this), this.subscription = this.hass.connection, ye(this.hass).subscribe((s) => {
      this.snapshot = s;
    }).then((s) => {
      this.isConnected ? this.unsubscribe = s : s();
    }).catch((s) => {
      this.error = String(s), this.subscription = void 0;
    }), this.run(async () => {
      const s = await ye(this.hass).call("catalog/search");
      this.catalog = new Map(s.map((i) => [i.id, i])), this.requestUpdate();
    })));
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
      return tt(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((i) => i.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-UCq1sbzt.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-COqRBwcS.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-xcckSfww.js"), this.tab = "create";
  }
  render() {
    var l, a, u, m, p;
    const e = this.hass, t = this.target;
    if (!e) return c;
    const s = (h) => Ye(e.locale.language, h), i = this.option("view", "full"), r = i === "chips", o = ["scenes", "full", "room", "scene"].includes(i) && ["scenes", "scene", "room"].includes(this.tab);
    return g`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? g`
      <nav aria-label=${s("target")}>${(l = this.snapshot) == null ? void 0 : l.targets.map((h) => g`
        <button aria-pressed=${h.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = h.id;
    }}>${h.name}</button>`)}</nav>
      ` : c}
      ${this.error ? g`<div class="error" role="alert">${this.error}</div>` : c}
      ${t ? g`${this.option("header.show", !0) && this.option("show_header", !0) ? g`<header>
        <div class="row"><ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>
        <h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.name", "") || t.name}</h2>
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? g`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : c}
        ${!this.readOnly && this.option("header.show_power", !0) ? g`<button aria-label="Power / Aan-uit" @click=${() => void this.control(() => e.callService("light", "toggle", { entity_id: t.lights }))}><ha-icon icon="mdi:power"></ha-icon></button>` : c}
        </div>${!this.readOnly && this.option("header.show_brightness", !0) ? g`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(h) => {
      this.brightness = Number(h.target.value), this.control(() => e.callService("light", "turn_on", { entity_id: t.lights, brightness_pct: this.brightness }));
    }}>` : c}
        </header>` : c}
        <div class="row">${Object.entries(((a = this.snapshot) == null ? void 0 : a.runningState) ?? {}).map(([h, y]) => g`
          <button ?disabled=${this.readOnly} aria-label=${`${s("stop")} ${y.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: y.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${y.scene}</button>`)}</div>
        ${!r && this.option("tabs.show", !0) && ["full", "room"].includes(i) ? g`<nav class="tabs"><button aria-label=${s("scenes")} @click=${() => {
      this.tab = "scenes";
    }}><ha-icon icon="mdi:image-filter-hdr"></ha-icon></button>
          <button aria-label=${s("effects")} @click=${() => {
      this.tab = "effects";
    }}><ha-icon icon="mdi:creation"></ha-icon></button>
          <button aria-label=${s("lights")} @click=${() => {
      this.tab = "lights";
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon></button>
          <button aria-label=${s("gallery")} @click=${() => void this.run(() => this.openGallery())}><ha-icon icon="mdi:image-multiple"></ha-icon></button>
          <button aria-label=${s("daylight")} @click=${() => void this.run(() => this.openDaylight())}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button></nav>` : c}
        ${!this.readOnly && !r && this.option("create.allow_custom", !0) && ["full", "room"].includes(i) ? g`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : c}
        ${o ? g`<div class="scenes" style=${`grid-template-columns:repeat(${this.option("scenes.columns", 4) || 4},minmax(0,1fr))`}>${!this.readOnly && this.option("scenes.show_daylight_tile", !0) ? g`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${s("daylight")}</button>` : c}
          ${Object.values(((u = this.snapshot) == null ? void 0 : u.savedScenes) ?? {}).filter((h) => JSON.stringify(h.target) === JSON.stringify(t.target)).map((h) => {
      var L, ne;
      const b = h.custom ?? ((L = this.catalog) == null ? void 0 : L.get(h.scene));
      return b ? g`<button class="scene" ?disabled=${this.readOnly} aria-label=${h.name ?? Q(b, e.locale.language)}
            aria-pressed=${Object.values(((ne = this.snapshot) == null ? void 0 : ne.runningState) ?? {}).some((Pe) => Pe.scene === b.id)}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, h.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, h.id)}>
            <span class="scene-picture" style=${`background:${be(b)}`}><ha-icon icon=${b.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? g`<span>${h.name ?? Q(b, e.locale.language)}</span>` : c}
          </button>` : c;
    })}</div>` : c}
        ${i === "scene" && ((m = this.catalog) != null && m.get(this.option("scene", ""))) ? g`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${be(this.catalog.get(this.option("scene", "")))}`}></span>
          ${Q(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : c}
        ${this.tab === "gallery" ? g`<scene-library-gallery .hass=${e} .target=${t} .readOnly=${this.readOnly} .favourites=${(p = this.snapshot) == null ? void 0 : p.favourites}></scene-library-gallery>` : c}
        ${this.tab === "daylight" ? g`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : c}
        ${this.tab === "create" && !this.readOnly ? g`<scene-library-create-view .hass=${e} .target=${t} @scene-saved=${() => {
      this.tab = "scenes";
    }}></scene-library-create-view>` : c}
        ${this.tab === "effects" ? g`<div class="row">${this.effects.map((h) => g`<button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: h.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${h.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>`)}</div>
          ${this.readOnly ? c : g`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(h) => {
      this.baseColour = h.target.value;
    }}>
            <label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(h) => {
      this.speed = Number(h.target.value);
    }}></label>`}` : c}
        ${(this.tab === "lights" || i === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? g`
        <h3>${s("lights")}</h3><div class="lights">${t.lights.map((h) => {
      const y = e.states[h];
      if (!y) return c;
      const b = y.attributes.rgb_color, L = b ? `rgb(${b.join(",")})` : "var(--sl-accent)";
      return g`<div class="light" style=${`border:2px solid ${L}`}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? h}</span><span class="muted">${y.state}</span></div>`;
    })}</div>` : c}` : g`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
    </main>`;
  }
};
V.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 } }, V.styles = [Ge, ve`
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
let ee = V;
customElements.define("scene-library-room-view", ee);
export {
  c as A,
  F as C,
  rt as P,
  ct as S,
  ve as a,
  g as b,
  ye as c,
  Q as d,
  be as e,
  Ye as f,
  C as g,
  j as i,
  at as n,
  ot as r,
  N as s,
  Ge as t,
  et as u,
  lt as v,
  nt as w
};
