/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = globalThis, He = de.ShadowRoot && (de.ShadyCSS === void 0 || de.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Me = Symbol(), dt = /* @__PURE__ */ new WeakMap();
let Tt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Me) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (He && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = dt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && dt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const si = (n) => new Tt(typeof n == "string" ? n : n + "", void 0, Me), jt = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, o) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new Tt(t, n, Me);
}, ni = (n, e) => {
  if (He) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = de.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, ut = He ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return si(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ai, defineProperty: oi, getOwnPropertyDescriptor: ri, getOwnPropertyNames: li, getOwnPropertySymbols: ci, getPrototypeOf: hi } = Object, M = globalThis, pt = M.trustedTypes, di = pt ? pt.emptyScript : "", Ee = M.reactiveElementPolyfillSupport, ie = (n, e) => n, Ne = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? di : null;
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
} }, Nt = (n, e) => !ai(n, e), gt = { attribute: !0, type: String, converter: Ne, reflect: !1, useDefault: !1, hasChanged: Nt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), M.litPropertyMetadata ?? (M.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let V = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = gt) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && oi(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: o } = ri(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const c = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? gt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ie("elementProperties"))) return;
    const e = hi(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ie("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ie("properties"))) {
      const t = this.properties, i = [...li(t), ...ci(t)];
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
      for (const s of i) t.unshift(ut(s));
    } else e !== void 0 && t.push(ut(e));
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
    return ni(e, this.constructor.elementStyles), e;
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
    var o;
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : Ne).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, r;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = i.getPropertyOptions(s), h = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((o = c.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? c.converter : Ne;
      this._$Em = s;
      const g = h.fromAttribute(t, c.type);
      this[s] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, o) {
    var r;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (o = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? Nt)(o, t) || i.useDefault && i.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: o }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), o !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, r] of s) {
        const { wrapped: c } = r, h = this[o];
        c !== !0 || this._$AL.has(o) || h === void 0 || this.C(o, void 0, r, h);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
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
V.elementStyles = [], V.shadowRootOptions = { mode: "open" }, V[ie("elementProperties")] = /* @__PURE__ */ new Map(), V[ie("finalized")] = /* @__PURE__ */ new Map(), Ee == null || Ee({ ReactiveElement: V }), (M.reactiveElementVersions ?? (M.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const se = globalThis, mt = (n) => n, ue = se.trustedTypes, ft = ue ? ue.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, zt = "$lit$", H = `lit$${Math.random().toFixed(9).slice(2)}$`, Pt = "?" + H, ui = `<${Pt}>`, I = document, ae = () => I.createComment(""), oe = (n) => n === null || typeof n != "object" && typeof n != "function", Le = Array.isArray, pi = (n) => Le(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Oe = `[ 	
\f\r]`, Q = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, bt = /-->/g, yt = />/g, R = RegExp(`>|${Oe}(?:([^\\s"'>=/]+)(${Oe}*=${Oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), _t = /'/g, vt = /"/g, Ht = /^(?:script|style|textarea|title)$/i, Mt = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), p = Mt(1), Hi = Mt(2), W = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), $t = /* @__PURE__ */ new WeakMap(), U = I.createTreeWalker(I, 129);
function Lt(n, e) {
  if (!Le(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ft !== void 0 ? ft.createHTML(e) : e;
}
const gi = (n, e) => {
  const t = n.length - 1, i = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = Q;
  for (let c = 0; c < t; c++) {
    const h = n[c];
    let g, d, l = -1, m = 0;
    for (; m < h.length && (r.lastIndex = m, d = r.exec(h), d !== null); ) m = r.lastIndex, r === Q ? d[1] === "!--" ? r = bt : d[1] !== void 0 ? r = yt : d[2] !== void 0 ? (Ht.test(d[2]) && (s = RegExp("</" + d[2], "g")), r = R) : d[3] !== void 0 && (r = R) : r === R ? d[0] === ">" ? (r = s ?? Q, l = -1) : d[1] === void 0 ? l = -2 : (l = r.lastIndex - d[2].length, g = d[1], r = d[3] === void 0 ? R : d[3] === '"' ? vt : _t) : r === vt || r === _t ? r = R : r === bt || r === yt ? r = Q : (r = R, s = void 0);
    const v = r === R && n[c + 1].startsWith("/>") ? " " : "";
    o += r === Q ? h + ui : l >= 0 ? (i.push(g), h.slice(0, l) + zt + h.slice(l) + H + v) : h + H + (l === -2 ? c : v);
  }
  return [Lt(n, o + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class re {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const c = e.length - 1, h = this.parts, [g, d] = gi(e, t);
    if (this.el = re.createElement(g, i), U.currentNode = this.el.content, t === 2 || t === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (s = U.nextNode()) !== null && h.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const l of s.getAttributeNames()) if (l.endsWith(zt)) {
          const m = d[r++], v = s.getAttribute(l).split(H), y = /([.?@])?(.*)/.exec(m);
          h.push({ type: 1, index: o, name: y[2], strings: v, ctor: y[1] === "." ? fi : y[1] === "?" ? bi : y[1] === "@" ? yi : ge }), s.removeAttribute(l);
        } else l.startsWith(H) && (h.push({ type: 6, index: o }), s.removeAttribute(l));
        if (Ht.test(s.tagName)) {
          const l = s.textContent.split(H), m = l.length - 1;
          if (m > 0) {
            s.textContent = ue ? ue.emptyScript : "";
            for (let v = 0; v < m; v++) s.append(l[v], ae()), U.nextNode(), h.push({ type: 2, index: ++o });
            s.append(l[m], ae());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Pt) h.push({ type: 2, index: o });
      else {
        let l = -1;
        for (; (l = s.data.indexOf(H, l + 1)) !== -1; ) h.push({ type: 7, index: o }), l += H.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const i = I.createElement("template");
    return i.innerHTML = e, i;
  }
}
function q(n, e, t = n, i) {
  var r, c;
  if (e === W) return e;
  let s = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const o = oe(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = q(n, s._$AS(n, e.values), s, i)), e;
}
class mi {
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
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? I).importNode(t, !0);
    U.currentNode = s;
    let o = U.nextNode(), r = 0, c = 0, h = i[0];
    for (; h !== void 0; ) {
      if (r === h.index) {
        let g;
        h.type === 2 ? g = new le(o, o.nextSibling, this, e) : h.type === 1 ? g = new h.ctor(o, h.name, h.strings, this, e) : h.type === 6 && (g = new _i(o, this, e)), this._$AV.push(g), h = i[++c];
      }
      r !== (h == null ? void 0 : h.index) && (o = U.nextNode(), r++);
    }
    return U.currentNode = I, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class le {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = q(this, e, t), oe(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== W && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : pi(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && oe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(I.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = re.createElement(Lt(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const r = new mi(s, this), c = r.u(this.options);
      r.p(t), this.T(c), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = $t.get(e.strings);
    return t === void 0 && $t.set(e.strings, t = new re(e)), t;
  }
  k(e) {
    Le(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const o of e) s === t.length ? t.push(i = new le(this.O(ae()), this.O(ae()), this, this.options)) : i = t[s], i._$AI(o), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = mt(e).nextSibling;
      mt(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ge {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, o) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = u;
  }
  _$AI(e, t = this, i, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = q(this, e, t, 0), r = !oe(e) || e !== this._$AH && e !== W, r && (this._$AH = e);
    else {
      const c = e;
      let h, g;
      for (e = o[0], h = 0; h < o.length - 1; h++) g = q(this, c[i + h], t, h), g === W && (g = this._$AH[h]), r || (r = !oe(g) || g !== this._$AH[h]), g === u ? e = u : e !== u && (e += (g ?? "") + o[h + 1]), this._$AH[h] = g;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class fi extends ge {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class bi extends ge {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class yi extends ge {
  constructor(e, t, i, s, o) {
    super(e, t, i, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = q(this, e, t, 0) ?? u) === W) return;
    const i = this._$AH, s = e === u && i !== u || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, o = e !== u && (i === u || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class _i {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    q(this, e);
  }
}
const Te = se.litHtmlPolyfillSupport;
Te == null || Te(re, le), (se.litHtmlVersions ?? (se.litHtmlVersions = [])).push("3.3.3");
const vi = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new le(e.insertBefore(ae(), o), o, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const D = globalThis;
let ne = class extends V {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = vi(t, this.renderRoot, this.renderOptions);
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
    return W;
  }
};
var Ot;
ne._$litElement$ = !0, ne.finalized = !0, (Ot = D.litElementHydrateSupport) == null || Ot.call(D, { LitElement: ne });
const je = D.litElementPolyfillSupport;
je == null || je({ LitElement: ne });
(D.litElementVersions ?? (D.litElementVersions = [])).push("4.2.2");
const $i = jt`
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
const wi = (n) => (...e) => ({ _$litDirective$: n, values: e });
let Si = class {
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
const ki = {}, Ai = (n, e = ki) => n._$AH = e;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wt = wi(class extends Si {
  constructor() {
    super(...arguments), this.key = u;
  }
  render(n, e) {
    return this.key = n, e;
  }
  update(n, [e, t]) {
    return e !== this.key && (Ai(n), this.key = e), t;
  }
});
class xi {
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
const St = /* @__PURE__ */ new WeakMap();
function E(n) {
  let e = St.get(n.connection);
  return e || (e = new xi(n), St.set(n.connection, e)), e.update(n), e;
}
const Ci = {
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
  spatial_spread_room_hint: "Room-wide setting. Set light positions in room settings; supported scenes use them for distribution.",
  save_room_distribution_first: "Save or undo the room distribution change before saving the scene.",
  save_room_distribution: "Save room distribution",
  smart_shuffle_info: "Smart shuffle is always used for dynamic palette playback."
}, Ei = {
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
  spatial_spread_room_hint: "Kamerinstelling. Stel lampposities in bij kamerinstellingen; ondersteunde scènes gebruiken deze voor verdeling.",
  save_room_distribution_first: "Sla de wijziging in kamerverdeling op of maak deze ongedaan voordat je de scène opslaat.",
  save_room_distribution: "Kamerverdeling opslaan",
  smart_shuffle_info: "Slim schudden wordt altijd gebruikt voor dynamisch afspelen van paletten."
};
function k(n, e) {
  return (n != null && n.startsWith("nl") ? Ei : Ci)[e];
}
const Oi = {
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
function Ri(n, e) {
  var t;
  return ((t = Oi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const Ti = {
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
}, ji = {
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
function Ui(n, e) {
  var t;
  return ((t = Ti[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Di(n, e) {
  var t;
  return ((t = ji[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function K(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function kt(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Ii(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const Rt = [];
function x(n, e, t, i, s, o, r, c) {
  Rt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: o,
    min: r,
    max: c
  });
}
const f = (n, e, t, i, s) => x(n, e, "select", i, s, t), $ = (n, e, t, i) => x(n, e, "toggle", t, i), N = (n, e, t, i, s) => x(n, e, "list", t, i, s), me = (n, e, t, i = "") => x(n, i, "text", e, t), ze = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
x("target", {}, "target", "Target", "Doel");
f("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
f("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
f("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
f("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
$("fill_container", !1, "Fill container", "Container vullen");
f("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
$("side_by_side", !1, "Side by side", "Naast elkaar");
$("header.show", !0, "Show header", "Kop tonen");
me("header.name", "Name", "Naam");
me("header.icon", "Icon", "Pictogram");
f("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
me("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
f("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
f("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
f("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) $(`header.${n}`, !0, e, t);
x("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
x("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
x("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
$("chips.show", !0, "Show chips", "Chips tonen");
f("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
N("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
$("tabs.show", !0, "Show tabs", "Tabbladen tonen");
f("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
f("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
f("tabs.default", "scenes", ze, "Default tab", "Starttabblad");
N("tabs.items", ze, "Tabs", "Tabbladen", ze);
f("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
x("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) $(`scenes.${n}`, !0, e, t);
f("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
f("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
x("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
x("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
f("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
f("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
f("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
f("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [n, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) $(`daylight.${n}`, !0, e, t);
f("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
N("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) $(`effects.${n}`, !0, e, t);
N("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
N("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) $(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) $(`create.${n}`, !0, e, t);
$("lights.show", !0, "Show lights", "Lampen tonen");
f("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
N("lights.include", [], "Include lights", "Lampen opnemen");
N("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) $(`lights.${n}`, !0, e, t);
f("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
f("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
$("controls.show", !0, "Show controls", "Bediening tonen");
$("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
N("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
f("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
f("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
$("now_playing.show_stop", !0, "Stop button", "Stopknop");
$("timer.show_button", !0, "Timer button", "Timerknop");
N("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
f("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
f("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
me("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
f("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
$("appearance.animate", !0, "Animation", "Animatie");
f("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
$("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
$("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
$("access.read_only", !1, "Read only", "Alleen lezen");
x("scene", "", "scene", "Scene", "Scene");
$("show_play", !0, "Play button", "Afspeelknop");
$("dynamic", !1, "Dynamic", "Dynamisch");
x("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
x("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
f("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
f("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
$("show_header", !0, "Show header", "Kop tonen");
$("show_lights", !0, "Show lights", "Lampen tonen");
const fe = Rt, Gi = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function F(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function te(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let o = s;
  for (const r of i.slice(0, -1)) {
    const c = o[r];
    (!c || typeof c != "object" || Array.isArray(c)) && (o[r] = {}), o = o[r];
  }
  return o[i.at(-1)] = t, s;
}
function Ut(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = te(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = F(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = te(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return F(e, "scenes.columns") === "auto" && (e = te(e, "scenes.columns", 0)), F(e, "scenes.rows") === "auto" && (e = te(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function Bi(n) {
  let e = Ut(n);
  for (const t of fe) F(e, t.path) === void 0 && (e = te(e, t.path, structuredClone(t.default)));
  return e;
}
function Ki(n) {
  const e = Ut(n);
  function t(i, s = "") {
    const o = {};
    for (const [r, c] of Object.entries(i)) {
      const h = s ? `${s}.${r}` : r, g = fe.find((d) => d.path === h);
      if (!(g && JSON.stringify(c) === JSON.stringify(g.default)))
        if (!g && c && typeof c == "object" && !Array.isArray(c)) {
          const d = t(c, h);
          Object.keys(d).length && (o[r] = d);
        } else o[r] = c;
    }
    return o;
  }
  return t(e);
}
function Ni(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || fe.some((o) => o.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? Ni(i, s) : [s];
  });
}
function Vi(n) {
  return fe.flatMap((e) => {
    var i;
    const t = F(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const Fi = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function At(n, e) {
  var g;
  const { hass: t, target: i, host: s } = e, o = (g = t.locale) == null ? void 0 : g.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : k(o, "confirm_action"))) return;
  const r = n.action;
  if (r === "none" || r === void 0) return;
  if (r === "more-info") {
    s.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "navigate") {
    history.pushState(null, "", String(n.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (r === "url") {
    const d = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(d.protocol)) throw new Error(k(o, "unsupported_url"));
    window.open(d, "_blank", "noopener,noreferrer");
    return;
  }
  if (r === "assist") {
    s.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: n.entity ?? e.entity });
    return;
  }
  if (r === "perform-action") {
    const [d, l] = String(n.perform_action ?? "").split(".");
    if (!d || !l) throw new Error(k(o, "domain_service"));
    await t.callService(d, l, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(k(o, "unsupported_action"));
  const c = n.sl_action, h = String(n.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: i, scene: h, ...n.data ?? {} });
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
    const d = n.end_action ?? "off";
    await t.callService("scene_library", "light_timer", {
      target: i,
      minutes: n.minutes ?? 15,
      end_action: d,
      ...d === "scene" && h ? { scene: h } : {}
    });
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
    const d = e.scenes ?? [];
    if (!d.length) throw new Error(k(o, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: d[Math.floor(Math.random() * d.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : n.sheet, scene: h, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(k(o, "unsupported_sl_action"));
}
const xt = {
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
}, Ct = {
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
}, Et = {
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
function Re(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function ee(n, e) {
  return xt[e] ? Re(n, xt[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function Wi(n, e) {
  return Ct[e] ? Re(n, Ct[e]) : e;
}
function qi(n, e) {
  return Et[e] ? Re(n, Et[e]) : e;
}
const pe = class pe extends ne {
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
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((o) => JSON.stringify(o.target) === JSON.stringify(e)) : ((i = this.snapshot) == null ? void 0 : i.targets.find((o) => o.id === this.selected)) ?? ((s = this.snapshot) == null ? void 0 : s.targets[0]);
  }
  option(e, t) {
    return F(this.config, e) ?? t;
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
    var t, i, s, o, r, c, h, g;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((i = this.target) == null ? void 0 : i.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && e.has("snapshot"))
      for (const d of Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {})) {
        const l = ((o = d.uploads) == null ? void 0 : o.thumb) ?? ((c = (r = d.custom) == null ? void 0 : r.uploads) == null ? void 0 : c.thumb);
        !l || this.signingImages.has(l) || (((h = this.images[l]) == null ? void 0 : h.expires) ?? 0) > Date.now() || (this.signingImages.add(l), this.run(async () => {
          try {
            const m = await E(this.hass).call("upload/sign", { image: l });
            this.images = { ...this.images, [l]: { url: m.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(l);
          }
        }));
      }
    if (e.has("config")) {
      const d = this.option("view", "full"), l = ["full", "room"].includes(d) ? this.option("tabs.default", "scenes") : d;
      this.tab = l === "create" && !this.canCreate && !this.editScene ? "scenes" : l, this.toggleAttribute("fill-container", this.option("fill_container", !1));
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-BbGn7_ka.js"), this.tab === "daylight" && import("./daylight-view-C0r7nZ1e.js"), this.tab === "create" && import("./create-view-DuAjXEEE.js"), this.tab === "settings" && import("./settings-view-DjrHwj_t.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const d = await fetch("/scene_library/catalog/effects.json");
      if (!d.ok) throw new Error(`HTTP ${d.status}`);
      this.effects = await d.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (g = this.unsubscribe) == null || g.call(this), this.subscription = this.hass.connection, E(this.hass).subscribe((d) => {
      this.snapshot = d;
    }).then((d) => {
      this.isConnected ? this.unsubscribe = d : d();
    }).catch((d) => {
      this.error = String(d), this.subscription = void 0;
    }), this.run(async () => {
      const d = await E(this.hass).call("catalog/search");
      this.catalog = new Map(d.map((l) => [l.id, l])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const d = this.target.id, l = ++this.recommendationVersion;
      this.recommendationTarget = d, this.recommended = [], this.run(async () => {
        var v;
        const m = await E(this.hass).call("catalog/recommend", { target_id: d });
        l === this.recommendationVersion && ((v = this.target) == null ? void 0 : v.id) === d && (this.recommended = m);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => E(this.hass).call("target/use", { target: this.target.target })));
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
    return !!this.target && Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {}).some((i) => {
      var s;
      return i.id === e && JSON.stringify(i.target) === JSON.stringify((s = this.target) == null ? void 0 : s.target);
    });
  }
  async openSceneEditor(e) {
    var i, s;
    if (this.readOnly || !this.hass || !this.canEditScene(e)) throw new Error(k((i = this.hass) == null ? void 0 : i.locale.language, "scene_edit_unavailable"));
    const t = JSON.stringify(this.target.target);
    await import("./create-view-DuAjXEEE.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((s = this.target) == null ? void 0 : s.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
  }
  closeSceneEditor() {
    const e = this.editScene, t = this.editingTarget;
    this.editScene = "", this.editingTarget = "", this.tab = "scenes", this.updateComplete.then(() => {
      var s, o;
      if (t !== JSON.stringify((s = this.target) == null ? void 0 : s.target)) return;
      (o = [...this.renderRoot.querySelectorAll(".scene[data-scene-id]")].find((r) => r.dataset.sceneId === e) ?? this.renderRoot.querySelector(".scene[data-scene-id], .header-identity, nav.tabs button")) == null || o.focus();
    });
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var i;
      return At(e, {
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
  chipsTemplate(e, t, i) {
    var m, v;
    if (!this.option("chips.show", !0)) return u;
    const s = e.locale.language, o = t.lights.map((y) => {
      var A, _;
      return (_ = (A = this.snapshot) == null ? void 0 : A.lightOwner[y]) == null ? void 0 : _.kind;
    }).filter((y) => !!y), r = o.reduce((y, A) => o.filter((_) => _ === A).length > o.filter((_) => _ === y).length ? A : y, ""), c = o.filter((y) => y === "manual").length, h = Object.values(((m = this.snapshot) == null ? void 0 : m.daylightProfiles) ?? {}).find((y) => JSON.stringify(y.target) === JSON.stringify(t.target)), g = Object.values(((v = this.snapshot) == null ? void 0 : v.timers) ?? {}).filter((y) => JSON.stringify(y.target) === JSON.stringify(t.target)), d = (y, A, _, T) => this.readOnly ? p`<span class="chip"><ha-icon icon=${A}></ha-icon>${y}</span>` : p`<button class="chip" aria-pressed=${T === void 0 ? u : String(T)} @click=${_}><ha-icon icon=${A}></ha-icon>${y}</button>`, l = this.option("chips.items", ["mode", "now_playing"]).map((y) => {
      var A;
      switch (y) {
        case "mode":
          return p`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r ? ee(s, r) : k(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((A = this.snapshot) == null ? void 0 : A.runningState) ?? {}).filter((_) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(_.target) === JSON.stringify(t.target)).map((_) => this.option("now_playing.show_stop", !0) && !this.readOnly ? p`
            <button aria-label=${`${k(s, "stop")} ${_.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: _.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${_.scene}</button>` : p`<span class="chip">${_.scene}</span>`);
        case "manual":
          return c ? d(`${ee(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : u;
        case "scene":
          return i ? p`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : u;
        case "target":
          return p`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return d(k(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), h == null ? void 0 : h.enabled);
        case "sleep":
          return d(k(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), h == null ? void 0 : h.sleep);
        case "effect":
          return d(k(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "timer":
          return g.map((_) => p`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${ee(s, "timer")}: <time datetime=${_.ends_at}>${new Date(_.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const _ = (h == null ? void 0 : h.lux_sensor) && e.states[h.lux_sensor];
          return _ ? p`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${_.state} ${String(_.attributes.unit_of_measurement ?? "lx")}</span>` : u;
        }
        default:
          return u;
      }
    });
    return p`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${l}</div>`;
  }
  async openGallery() {
    await import("./gallery-BbGn7_ka.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-C0r7nZ1e.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-DuAjXEEE.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, i) {
    var d;
    const s = this.option("timer.presets", [5, 15, 30, 60]), o = Array.isArray(s) ? [...new Set(s.filter((l) => typeof l == "number" && Number.isFinite(l) && l >= 0.01 && l <= 1440))] : [], r = this.option("timer.end_action", "flash");
    if (!this.showTimer || !o.length || !["flash", "off", "scene"].includes(r)) return u;
    const c = e.locale.language, h = (l) => k(c, l), g = r === "scene" ? new Map([
      ...[...((d = this.catalog) == null ? void 0 : d.values()) ?? []].map((l) => [l.id, K(l, c)]),
      ...i.map((l) => {
        var v;
        const m = (v = this.catalog) == null ? void 0 : v.get(l.scene);
        return [l.id, l.name ?? (m ? K(m, c) : l.id)];
      })
    ]) : void 0;
    return wt(t.id, p`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${h("timer")}</summary>
      <form class="row" @submit=${(l) => {
      var A, _;
      l.preventDefault();
      const m = l.currentTarget, v = Number((A = l.submitter) == null ? void 0 : A.getAttribute("value")), y = new FormData(m).get("scene");
      !this.showTimer || ((_ = this.target) == null ? void 0 : _.id) !== t.id || !o.includes(v) || g && (typeof y != "string" || !g.has(y)) || this.control(async () => {
        var z;
        await At(
          { action: "scene-library", sl_action: "timer", minutes: v, end_action: r },
          { hass: e, target: t.target, scene: typeof y == "string" ? y : void 0, host: this }
        );
        const T = m.closest("details");
        T && (T.open = !1, (z = T.querySelector("summary")) == null || z.focus());
      });
    }}>
        ${g != null && g.size ? p`<label>${h("scene")} <select name="scene" required>
          <option value=""></option>${[...g].map(([l, m]) => p`<option value=${l}>${m}</option>`)}
        </select></label>` : u}
        ${g && !g.size ? p`<span>${h("no_scenes")}</span>` : o.map((l) => p`
          <button type="submit" value=${l}>${l} ${h("minutes")}</button>`)}
      </form>
    </details>`);
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => E(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-WB32fkK6.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return u;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), o = t.lights.map((l) => e.states[l]).filter((l) => l), r = Math.max(...o.map((l) => Number(l.attributes.min_color_temp_kelvin ?? 2e3)).filter((l) => Number.isFinite(l)), 2e3), c = Math.min(...o.map((l) => Number(l.attributes.max_color_temp_kelvin ?? 6500)).filter((l) => Number.isFinite(l)), 6500), h = o.map((l) => Number(l.attributes.color_temp_kelvin)).find((l) => Number.isFinite(l)) ?? 3e3, g = p`${i.includes("brightness") ? p`<label>${k(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${k(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(l) => {
      this.brightness = Number(l.target.value), this.control(() => E(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : u}
      ${i.includes("color_temp") ? p`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${c} aria-label="Kelvin" .value=${String(h)}
        @change=${(l) => {
      const m = Number(l.target.value);
      this.control(() => E(e).call("light/control", { target: t.target, kelvin: m }));
    }}></label>` : u}
      ${i.includes("color") ? p`<label>${k(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${k(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(l) => {
      const m = l.target.value;
      this.baseColour = m, this.control(() => E(e).call("light/control", { target: t.target, colour: m }));
    }}></label>` : u}
      ${i.includes("speed") ? p`<label>${k(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${k(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(l) => {
      this.speed = Number(l.target.value), this.control(() => E(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : u}`, d = p`<section class=${`controls controls-${s}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? p`<details class="collapsible-controls"><summary>Controls</summary>${d}</details>` : d;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
  }
  cancelGestureHold() {
    clearTimeout(this.gestureHold), this.gestureHold = void 0, this.gestureStart = void 0;
  }
  startGesture(e, t, i) {
    var o;
    if (this.readOnly || t.button !== 0) return;
    this.cancelGestureHold(), this.suppressedGesture = "", this.gestureStart = { x: t.clientX, y: t.clientY };
    const s = (o = this.target) == null ? void 0 : o.id;
    this.gestureHold = setTimeout(() => {
      var r;
      this.suppressedGesture = e, this.cancelGestureClick(e), ((r = this.target) == null ? void 0 : r.id) === s && i(), this.gestureHold = void 0;
    }, 600);
  }
  moveGesture(e) {
    this.gestureStart && Math.hypot(e.clientX - this.gestureStart.x, e.clientY - this.gestureStart.y) > 10 && this.cancelGestureHold();
  }
  cancelGestureClick(e) {
    clearTimeout(this.gestureClicks.get(e)), this.gestureClicks.delete(e);
  }
  clickGesture(e, t, i, s) {
    var r;
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    if (t.detail > 1) return;
    if (this.cancelGestureClick(e), !s) {
      i();
      return;
    }
    const o = (r = this.target) == null ? void 0 : r.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var c;
      this.gestureClicks.delete(e), ((c = this.target) == null ? void 0 : c.id) === o && i();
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
    var Je, Ze, Xe, Ye, Qe, et, tt, it, st, nt, at, ot, rt, lt, ct, ht;
    const e = this.hass, t = this.target;
    if (!e) return u;
    const i = (a) => k(e.locale.language, a), s = this.option("view", "full"), o = s === "chips", r = ["scenes", "full", "room", "scene"].includes(s) && ["scenes", "scene", "room"].includes(this.tab), c = Object.values(((Je = this.snapshot) == null ? void 0 : Je.runningState) ?? {}).find((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), h = c && Object.values(((Ze = this.snapshot) == null ? void 0 : Ze.savedScenes) ?? {}).find((a) => (a.id === c.scene || a.scene === c.scene) && JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), g = h == null ? void 0 : h.custom, d = c && (g ?? ((Xe = this.catalog) == null ? void 0 : Xe.get((h == null ? void 0 : h.scene) ?? c.scene))), l = c && ((h == null ? void 0 : h.name) ?? (d == null ? void 0 : d.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), m = ((t == null ? void 0 : t.lights) ?? []).map((a) => e.states[a]).filter((a) => a), v = this.option("header.secondary_info", "scene_state"), y = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((a) => {
      var b, S;
      return (S = (b = this.snapshot) == null ? void 0 : b.lightOwner[a]) == null ? void 0 : S.kind;
    }).filter((a) => !!a))], A = m.map((a) => Number(a.attributes.brightness)).filter((a) => Number.isFinite(a)), _ = m.map((a) => Number(a.attributes.color_temp_kelvin)).filter((a) => Number.isFinite(a)), T = v === "scene_state" ? i(c ? "playing" : "idle") : v === "owner" ? y.join(", ") : v === "brightness" && A.length ? `${Math.round(A.reduce((a, b) => a + b, 0) / A.length / 255 * 100)}%` : v === "kelvin" && _.length ? `${Math.round(_.reduce((a, b) => a + b, 0) / _.length)} K` : v === "lights_on" ? `${m.filter((a) => a.state === "on").length}/${m.length} ${i("lights_on")}` : "", z = this.option("header.background", "gradient"), J = (Ye = m.find((a) => Array.isArray(a.attributes.rgb_color))) == null ? void 0 : Ye.attributes.rgb_color, Dt = (J == null ? void 0 : J.length) === 3 && J.every((a) => Number.isFinite(a) && a >= 0 && a <= 255) ? `rgba(${J.join(",")},0.24)` : "var(--sl-tile)", It = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", Gt = (d == null ? void 0 : d.palette) ?? (d != null && d.kelvin && d.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Bt = z === "gradient" && d ? `background:linear-gradient(140deg,${Gt.join(",")});` : z === "tint" ? `background:linear-gradient(140deg,${Dt},var(--sl-tile));` : z === "photo" ? It : z === "none" ? "background:none;" : "", Kt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Vt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), be = this.option("tabs.style", "icons"), Ue = this.option("lights.include", []), Ft = this.option("lights.exclude", []), G = this.option("scenes.source", "my_scenes"), ye = this.option("scenes.pinned", []), _e = Object.values(((Qe = this.snapshot) == null ? void 0 : Qe.savedScenes) ?? {}).filter((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((a, b) => (a.order ?? 1 / 0) - (b.order ?? 1 / 0)), De = G === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((a) => ({ id: a.id, scene: a.id, target: t.target })) : _e.filter((a) => {
      var b, S;
      return G === "favourites" ? ((b = this.snapshot) == null ? void 0 : b.favourites.includes(a.scene)) || ((S = this.snapshot) == null ? void 0 : S.favourites.includes(a.id)) : G === "pinned" ? ye.includes(a.scene) || ye.includes(a.id) : !0;
    }).filter((a) => {
      var b;
      return !!(a.custom || (b = this.catalog) != null && b.has(a.scene));
    }), ve = G === "recommended" ? new Map(this.recommended.map((a) => [a.id, a])) : this.catalog;
    G === "pinned" && De.sort((a, b) => {
      const S = (P) => Math.min(...[P.id, P.scene].map((L) => {
        const j = ye.indexOf(L);
        return j < 0 ? 1 / 0 : j;
      }));
      return S(a) - S(b);
    });
    const ce = this.option("scenes.columns", 4), Ie = this.option("scenes.rows", 2), Ge = ce > 0 && Ie > 0 ? ce * Ie : 1 / 0, $e = !this.readOnly && this.option("scenes.show_daylight_tile", !0), Be = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number($e) < Ge, Wt = De.filter((a) => {
      var b, S;
      return this.option("scenes.show_recipes", !0) || ((S = (b = this.catalog) == null ? void 0 : b.get(a.scene)) == null ? void 0 : S.category) !== "everyday";
    }).slice(0, Math.max(0, Ge - Number($e) - Number(Be))), Ke = this.option("header.icon_type", "photo"), we = this.option("header.icon_color", "auto"), qt = we !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(we) ? `--header-icon-rgb:var(--rgb-${we}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", Se = Ke === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", B = Object.values(((et = this.snapshot) == null ? void 0 : et.savedScenes) ?? {}).find((a) => a.id === this.editScene), w = (B == null ? void 0 : B.custom) ?? (B ? (tt = this.catalog) == null ? void 0 : tt.get(B.scene) : void 0), Jt = (w == null ? void 0 : w.type) === "effect" || !!((it = w == null ? void 0 : w.palette) != null && it.length), Ve = (w == null ? void 0 : w.type) !== "daylight" && (w == null ? void 0 : w.type) !== "routine", Zt = Ve && (w == null ? void 0 : w.type) !== "effect", Fe = (w == null ? void 0 : w.type) !== "effect" && !!((st = w == null ? void 0 : w.palette) != null && st.length), Xt = Fe && !!(w != null && w.spread), We = this.option("show_target_switcher", "auto"), ke = this.option("target_switcher_style", "pills"), Ae = ((nt = this.snapshot) == null ? void 0 : nt.targets) ?? [], Yt = !Object.keys(this.option("target", {})).length && (We === "always" || We === "auto" && Ae.length > 1), qe = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), Qt = () => this.action(this.option("header.hold_action", { action: "more-info" })), ei = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), ti = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", xe = this.option("density", "comfortable"), Ce = this.option("appearance.corner_radius", "theme"), ii = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      xe === "compact" || xe === "spacious" ? xe : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return p`<main class=${ii} style=${typeof Ce == "string" && /^\d+(?:\.\d+)?px$/.test(Ce) ? `--sl-radius:${Ce}` : u}>
      ${Yt ? p`
      <nav class=${`target-switcher target-${ke}`} aria-label=${i("target")}>
        ${ke === "dropdown" ? p`<select aria-label=${i("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
          @change=${(a) => {
      this.selected = a.target.value;
    }}>
          ${Ae.map((a) => p`<option value=${a.id}>${a.name}</option>`)}</select>` : Ae.map((a) => p`<button aria-label=${a.name} title=${a.name} aria-pressed=${a.id === (t == null ? void 0 : t.id)}
            @click=${() => {
      this.selected = a.id;
    }}>${ke === "avatars" ? a.name.trim().charAt(0).toLocaleUpperCase(e.locale.language) : a.name}</button>`)}
      </nav>
      ` : u}
      ${this.error ? p`<div class="error" role="alert">${this.error}</div>` : u}
      ${t ? p`${this.option("header.show", !0) && this.option("show_header", !0) ? p`<header class=${`room-header ${z}`} style=${Bt}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(a) => this.startGesture("header", a, Qt)}
          @pointermove=${(a) => this.moveGesture(a)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(a) => a.preventDefault()}
          @click=${(a) => this.clickGesture("header", a, qe, ti)}
          @dblclick=${() => this.doubleGesture("header", ei)}
          @keydown=${(a) => {
      (a.key === "Enter" || a.key === " ") && (a.preventDefault(), qe());
    }}>
        ${Ke !== "none" ? p`<span class=${`header-shape ${Se ? "has-photo" : ""}`} style=${qt + Se}>${Se ? u : p`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : u}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? p`<h2>${this.option("header.primary_info", "name") === "scene" ? l ?? "" : this.option("header.name", "") || t.name}</h2>` : u}
        ${v !== "none" && T ? p`<span class="header-secondary" data-info=${v}>${T}</span>` : u}
        </div></div><div class="row">
        ${!this.readOnly && this.option("header.show_play", !0) ? p`<button aria-label=${`${i("play")} ${l ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, (h == null ? void 0 : h.id) ?? c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : u}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? p`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : u}
        ${!this.readOnly && this.option("header.show_power", !0) ? p`<button aria-label=${i("power")} @click=${() => void this.control(() => E(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : u}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? p`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(a) => {
      this.brightness = Number(a.target.value), this.control(() => E(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : u}
        </header>` : u}
        ${this.chipsTemplate(e, t, l)}
        ${this.timerTemplate(e, t, _e)}
        ${!o && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? p`<nav class=${`tabs ${be} ${this.option("tabs.position", "top")}`}>
          ${Vt.map((a) => Kt.find((b) => b.id === a)).filter((a) => a && (this.canCreate || a.id !== "create")).map((a) => p`<button aria-label=${i(a.id)} aria-pressed=${this.tab === a.id}
              @click=${() => {
      this.tab = a.id;
    }}><ha-icon icon=${a.icon}></ha-icon>
              ${be === "icons" ? u : p`<span>${i(a.id)}</span>`}</button>`)}
          ${this.readOnly ? u : p`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${be === "icons" ? u : p`<span>${i("settings")}</span>`}</button>`}</nav>` : u}
        ${this.canCreate && !o && ["full", "room"].includes(s) ? p`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : u}
        ${r ? p`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${ce ? `repeat(${ce},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${$e ? p`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? p`<span>${i("daylight")}</span>` : u}</button>` : u}
          ${Wt.map((a) => {
      var j, Z, he, X, Y, C;
      const S = a.custom ?? (ve == null ? void 0 : ve.get(a.scene));
      if (!S) return u;
      const P = ((j = a.uploads) == null ? void 0 : j.thumb) ?? ((he = (Z = a.custom) == null ? void 0 : Z.uploads) == null ? void 0 : he.thumb), L = P && this.images[P] ? `url(${JSON.stringify(this.images[P].url)}) center/cover` : kt(S);
      return p`<div class="scene-tile"><button class="scene" data-scene-id=${a.id} ?disabled=${this.readOnly} aria-label=${a.name ?? K(S, e.locale.language)}
            aria-pressed=${Object.values(((X = this.snapshot) == null ? void 0 : X.runningState) ?? {}).some((O) => (O.scene === S.id || O.scene === a.id) && JSON.stringify(O.target) === JSON.stringify(t.target))}
            @pointerdown=${(O) => this.startGesture(`scene:${a.id}`, O, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), a))}
            @pointermove=${(O) => this.moveGesture(O)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(O) => O.preventDefault()}
            @click=${(O) => this.clickGesture(`scene:${a.id}`, O, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), a), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${a.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), a))}>
            <span class="scene-picture" style=${`background:${L}`}><ha-icon icon=${S.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? p`<span>${a.name ?? K(S, e.locale.language)}</span>` : u}
          </button>${(Y = S.palette) != null && Y.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? p`
            <button class="play-overlay" aria-label=${`${i("play")} ${a.name ?? K(S, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, a.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : u}
            ${(C = this.snapshot) != null && C.favourites.includes(S.id) && this.option("scenes.show_favourite_badge", !0) ? p`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : u}
            ${!this.readOnly && G !== "recommended" ? p`<button aria-label=${i("photo")} @click=${() => void this.run(() => this.openSceneEditor(a.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : u}</div>`;
    })}${Be ? p`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? p`<span>${i("add")}</span>` : u}</button>` : u}</div>` : u}
        ${s === "scene" && ((at = this.catalog) != null && at.get(this.option("scene", ""))) ? p`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${kt(this.catalog.get(this.option("scene", "")))}`}></span>
          ${K(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : u}
        ${this.tab === "gallery" ? p`<scene-library-gallery .hass=${e} .target=${t} .targets=${(ot = this.snapshot) == null ? void 0 : ot.targets} .savedScenes=${(rt = this.snapshot) == null ? void 0 : rt.savedScenes} .readOnly=${this.readOnly} .favourites=${(lt = this.snapshot) == null ? void 0 : lt.favourites} .config=${this.config}></scene-library-gallery>` : u}
        ${this.tab === "daylight" ? wt(t.id, p`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : u}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? p`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${B} .sceneIds=${_e.map((a) => a.id)} .dynamicSupported=${Jt}
          .brightnessSupported=${Ve} .brightnessModeSupported=${Zt}
          .shuffleSupported=${Fe} .spatialSupported=${Xt}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}></scene-library-create-view>` : u}
        ${this.tab === "settings" && !this.readOnly ? p`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(ct = this.snapshot) == null ? void 0 : ct.savedScenes}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : u}
        ${this.tab === "effects" ? p`<div class="row">${this.effects.filter((a) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(a.id)).map((a) => p`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: a.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${a.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && a.variants.length ? p`<details><summary>${i("variants")}</summary>${a.variants.map((b) => p`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: a.id,
      variant: b,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${ee(e.locale.language, b)}</button>`)}</details>` : u}</div>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? p`<input type="color" aria-label=${i("colour")} .value=${this.baseColour} @input=${(a) => {
      this.baseColour = a.target.value;
    }}>` : u}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? p`<label>${i("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(a) => {
      this.speed = Number(a.target.value);
    }}></label>` : u}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? p`<label>${i("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(a) => {
      this.brightness = Number(a.target.value);
    }}></label>` : u}` : u}
        ${(this.tab === "lights" || s === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? p`
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((a) => (!Ue.length || Ue.includes(a)) && !Ft.includes(a)).map((a) => {
      var X, Y;
      const b = e.states[a];
      if (!b) return u;
      const S = b.attributes.rgb_color, P = S ? `rgb(${S.join(",")})` : "var(--sl-accent)", L = (Y = (X = this.snapshot) == null ? void 0 : X.lightOwner[a]) == null ? void 0 : Y.kind, j = b.attributes.supported_color_modes ?? [], Z = j.some((C) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(C)) ? "colour" : j.includes("color_temp") ? "temperature" : j.includes("brightness") ? "brightness" : "power", he = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[Z];
      return p`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${P}`}
            @pointerdown=${(C) => this.startHold(a, C)}
            @pointermove=${(C) => {
        this.pointerStart && Math.hypot(C.clientX - this.pointerStart.x, C.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(C) => C.preventDefault()}
            @click=${(C) => {
        if (this.heldLight === a) {
          this.heldLight = "";
          return;
        }
        this.lightAction(a, C.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${b.attributes.friendly_name ?? a}</span><span class="muted">${b.state}</span>
            ${L && this.option("lights.show_owner_badge", !0) ? p`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${ee(e.locale.language, L)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[L] ?? "mdi:information-outline"}></ha-icon></span>` : u}
            ${this.option("lights.show_capability_badge", !0) ? p`<span class="light-badge capability" role="img" aria-label=${i(Z)}><ha-icon icon=${he}></ha-icon></span>` : u}</button>`;
    })}</div>` : u}` : p`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : u}
      ${this.lightSheet && !this.readOnly ? p`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((ht = this.snapshot) == null ? void 0 : ht.recentColours) ?? [] : []} @sheet-close=${() => {
      var a;
      this.lightSheet = "", (a = this.sheetFocus) == null || a.focus();
    }}></scene-library-light-sheet>` : u}
    </main>`;
  }
};
pe.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, pe.styles = [$i, jt`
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
let Pe = pe;
customElements.define("scene-library-room-view", Pe);
export {
  u as A,
  fe as C,
  Gi as P,
  Fi as S,
  jt as a,
  p as b,
  E as c,
  ee as d,
  k as e,
  Wi as f,
  F as g,
  K as h,
  ne as i,
  qi as j,
  kt as k,
  Ii as l,
  Ri as m,
  Ki as n,
  Ui as o,
  Di as p,
  Bi as r,
  te as s,
  $i as t,
  Ni as u,
  Vi as v,
  Hi as w
};
