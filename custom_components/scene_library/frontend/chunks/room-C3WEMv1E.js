/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ge = globalThis, Ie = ge.ShadowRoot && (ge.ShadyCSS === void 0 || ge.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ue = Symbol(), $t = /* @__PURE__ */ new WeakMap();
let Bt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Ue) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ie && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = $t.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && $t.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const di = (n) => new Bt(typeof n == "string" ? n : n + "", void 0, Ue), Ge = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, a) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[a + 1], n[0]);
  return new Bt(t, n, Ue);
}, ui = (n, e) => {
  if (Ie) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = ge.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, wt = Ie ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return di(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: pi, defineProperty: gi, getOwnPropertyDescriptor: mi, getOwnPropertyNames: bi, getOwnPropertySymbols: fi, getPrototypeOf: yi } = Object, I = globalThis, St = I.trustedTypes, _i = St ? St.emptyScript : "", Ne = I.reactiveElementPolyfillSupport, oe = (n, e) => n, Re = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? _i : null;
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
} }, Dt = (n, e) => !pi(n, e), kt = { attribute: !0, type: String, converter: Re, reflect: !1, useDefault: !1, hasChanged: Dt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), I.litPropertyMetadata ?? (I.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let W = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = kt) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && gi(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: a } = mi(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const h = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, h, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? kt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(oe("elementProperties"))) return;
    const e = yi(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(oe("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(oe("properties"))) {
      const t = this.properties, i = [...bi(t), ...fi(t)];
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
      for (const s of i) t.unshift(wt(s));
    } else e !== void 0 && t.push(wt(e));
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
    return ui(e, this.constructor.elementStyles), e;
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
      const r = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : Re).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const h = i.getPropertyOptions(s), c = typeof h.converter == "function" ? { fromAttribute: h.converter } : ((a = h.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? h.converter : Re;
      this._$Em = s;
      const g = c.fromAttribute(t, h.type);
      this[s] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, a) {
    var r;
    if (e !== void 0) {
      const h = this.constructor;
      if (s === !1 && (a = this[e]), i ?? (i = h.getPropertyOptions(e)), !((i.hasChanged ?? Dt)(a, t) || i.useDefault && i.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(h._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: a }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: h } = r, c = this[a];
        h !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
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
W.elementStyles = [], W.shadowRootOptions = { mode: "open" }, W[oe("elementProperties")] = /* @__PURE__ */ new Map(), W[oe("finalized")] = /* @__PURE__ */ new Map(), Ne == null || Ne({ ReactiveElement: W }), (I.reactiveElementVersions ?? (I.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ae = globalThis, xt = (n) => n, me = ae.trustedTypes, At = me ? me.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, It = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, Ut = "?" + D, vi = `<${Ut}>`, V = document, le = () => V.createComment(""), ce = (n) => n === null || typeof n != "object" && typeof n != "function", Ke = Array.isArray, $i = (n) => Ke(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", ze = `[ 	
\f\r]`, ie = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ct = /-->/g, Et = />/g, U = RegExp(`>|${ze}(?:([^\\s"'>=/]+)(${ze}*=${ze}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ot = /'/g, Tt = /"/g, Gt = /^(?:script|style|textarea|title)$/i, Kt = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), u = Kt(1), Fi = Kt(2), Z = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), jt = /* @__PURE__ */ new WeakMap(), G = V.createTreeWalker(V, 129);
function Vt(n, e) {
  if (!Ke(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return At !== void 0 ? At.createHTML(e) : e;
}
const wi = (n, e) => {
  const t = n.length - 1, i = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = ie;
  for (let h = 0; h < t; h++) {
    const c = n[h];
    let g, p, l = -1, m = 0;
    for (; m < c.length && (r.lastIndex = m, p = r.exec(c), p !== null); ) m = r.lastIndex, r === ie ? p[1] === "!--" ? r = Ct : p[1] !== void 0 ? r = Et : p[2] !== void 0 ? (Gt.test(p[2]) && (s = RegExp("</" + p[2], "g")), r = U) : p[3] !== void 0 && (r = U) : r === U ? p[0] === ">" ? (r = s ?? ie, l = -1) : p[1] === void 0 ? l = -2 : (l = r.lastIndex - p[2].length, g = p[1], r = p[3] === void 0 ? U : p[3] === '"' ? Tt : Ot) : r === Tt || r === Ot ? r = U : r === Ct || r === Et ? r = ie : (r = U, s = void 0);
    const v = r === U && n[h + 1].startsWith("/>") ? " " : "";
    a += r === ie ? c + vi : l >= 0 ? (i.push(g), c.slice(0, l) + It + c.slice(l) + D + v) : c + D + (l === -2 ? h : v);
  }
  return [Vt(n, a + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class he {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const h = e.length - 1, c = this.parts, [g, p] = wi(e, t);
    if (this.el = he.createElement(g, i), G.currentNode = this.el.content, t === 2 || t === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (s = G.nextNode()) !== null && c.length < h; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const l of s.getAttributeNames()) if (l.endsWith(It)) {
          const m = p[r++], v = s.getAttribute(l).split(D), b = /([.?@])?(.*)/.exec(m);
          c.push({ type: 1, index: a, name: b[2], strings: v, ctor: b[1] === "." ? ki : b[1] === "?" ? xi : b[1] === "@" ? Ai : fe }), s.removeAttribute(l);
        } else l.startsWith(D) && (c.push({ type: 6, index: a }), s.removeAttribute(l));
        if (Gt.test(s.tagName)) {
          const l = s.textContent.split(D), m = l.length - 1;
          if (m > 0) {
            s.textContent = me ? me.emptyScript : "";
            for (let v = 0; v < m; v++) s.append(l[v], le()), G.nextNode(), c.push({ type: 2, index: ++a });
            s.append(l[m], le());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ut) c.push({ type: 2, index: a });
      else {
        let l = -1;
        for (; (l = s.data.indexOf(D, l + 1)) !== -1; ) c.push({ type: 7, index: a }), l += D.length - 1;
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
  var r, h;
  if (e === Z) return e;
  let s = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const a = ce(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((h = s == null ? void 0 : s._$AO) == null || h.call(s, !1), a === void 0 ? s = void 0 : (s = new a(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = X(n, s._$AS(n, e.values), s, i)), e;
}
class Si {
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
    G.currentNode = s;
    let a = G.nextNode(), r = 0, h = 0, c = i[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let g;
        c.type === 2 ? g = new de(a, a.nextSibling, this, e) : c.type === 1 ? g = new c.ctor(a, c.name, c.strings, this, e) : c.type === 6 && (g = new Ci(a, this, e)), this._$AV.push(g), c = i[++h];
      }
      r !== (c == null ? void 0 : c.index) && (a = G.nextNode(), r++);
    }
    return G.currentNode = V, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class de {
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
    e = X(this, e, t), ce(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== Z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : $i(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && ce(this._$AH) ? this._$AA.nextSibling.data = e : this.T(V.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = he.createElement(Vt(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(t);
    else {
      const r = new Si(s, this), h = r.u(this.options);
      r.p(t), this.T(h), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = jt.get(e.strings);
    return t === void 0 && jt.set(e.strings, t = new he(e)), t;
  }
  k(e) {
    Ke(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const a of e) s === t.length ? t.push(i = new de(this.O(le()), this.O(le()), this, this.options)) : i = t[s], i._$AI(a), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = xt(e).nextSibling;
      xt(e).remove(), e = s;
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
  constructor(e, t, i, s, a) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = X(this, e, t, 0), r = !ce(e) || e !== this._$AH && e !== Z, r && (this._$AH = e);
    else {
      const h = e;
      let c, g;
      for (e = a[0], c = 0; c < a.length - 1; c++) g = X(this, h[i + c], t, c), g === Z && (g = this._$AH[c]), r || (r = !ce(g) || g !== this._$AH[c]), g === d ? e = d : e !== d && (e += (g ?? "") + a[c + 1]), this._$AH[c] = g;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ki extends fe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class xi extends fe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Ai extends fe {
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
class Ci {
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
const Pe = ae.litHtmlPolyfillSupport;
Pe == null || Pe(he, de), (ae.litHtmlVersions ?? (ae.litHtmlVersions = [])).push("3.3.3");
const Ei = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new de(e.insertBefore(le(), a), a, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis;
let re = class extends W {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ei(t, this.renderRoot, this.renderOptions);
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
var Rt;
re._$litElement$ = !0, re.finalized = !0, (Rt = K.litElementHydrateSupport) == null || Rt.call(K, { LitElement: re });
const He = K.litElementPolyfillSupport;
He == null || He({ LitElement: re });
(K.litElementVersions ?? (K.litElementVersions = [])).push("4.2.2");
const Oi = Ge`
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
const Ti = (n) => (...e) => ({ _$litDirective$: n, values: e });
let ji = class {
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
const Ni = {}, zi = (n, e = Ni) => n._$AH = e;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Me = Ti(class extends ji {
  constructor() {
    super(...arguments), this.key = d;
  }
  render(n, e) {
    return this.key = n, e;
  }
  update(n, [e, t]) {
    return e !== this.key && (zi(n), this.key = e), t;
  }
});
class Pi {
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
const Nt = /* @__PURE__ */ new WeakMap();
function z(n) {
  let e = Nt.get(n.connection);
  return e || (e = new Pi(n), Nt.set(n.connection, e)), e.update(n), e;
}
const Hi = {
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
}, Mi = {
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
function w(n, e) {
  return (n != null && n.startsWith("nl") ? Mi : Hi)[e];
}
const Li = {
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
  return ((t = Li[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const Ri = {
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
}, Bi = {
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
function Zi(n, e) {
  var t;
  return ((t = Ri[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Xi(n, e) {
  var t;
  return ((t = Bi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function L(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function zt(n) {
  return n.image.files.thumb ? `url("/scene_library/catalog/${n.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Yi(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const Ft = ["flash", "off", "scene", "colour"], Ve = "#ffaa66";
function Jt(n) {
  return typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n);
}
const Wt = [];
function O(n, e, t, i, s, a, r, h, c) {
  Wt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: a,
    min: r,
    max: h,
    visible: c
  });
}
const _ = (n, e, t, i, s) => O(n, e, "select", i, s, t), k = (n, e, t, i) => O(n, e, "toggle", t, i), R = (n, e, t, i, s) => O(n, e, "list", t, i, s), ye = (n, e, t, i = "") => O(n, i, "text", e, t), Be = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
O("target", {}, "target", "Target", "Doel");
_("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
_("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
_("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
_("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
k("fill_container", !1, "Fill container", "Container vullen");
_("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
k("side_by_side", !1, "Side by side", "Naast elkaar");
k("header.show", !0, "Show header", "Kop tonen");
ye("header.name", "Name", "Naam");
ye("header.icon", "Icon", "Pictogram");
_("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
ye("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
_("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
_("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
_("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) k(`header.${n}`, !0, e, t);
O("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
O("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
O("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
k("chips.show", !0, "Show chips", "Chips tonen");
_("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
R("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
k("tabs.show", !0, "Show tabs", "Tabbladen tonen");
_("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
_("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
_("tabs.default", "scenes", Be, "Default tab", "Starttabblad");
R("tabs.items", Be, "Tabs", "Tabbladen", Be);
_("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
O("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) k(`scenes.${n}`, !0, e, t);
_("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
_("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
O("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
O("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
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
]) k(`daylight.${n}`, !0, e, t);
_("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
R("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) k(`effects.${n}`, !0, e, t);
R("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
R("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) k(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) k(`create.${n}`, !0, e, t);
k("lights.show", !0, "Show lights", "Lampen tonen");
_("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
R("lights.include", [], "Include lights", "Lampen opnemen");
R("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) k(`lights.${n}`, !0, e, t);
_("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
_("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
k("controls.show", !0, "Show controls", "Bediening tonen");
k("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
R("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
_("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
_("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
k("now_playing.show_stop", !0, "Stop button", "Stopknop");
k("timer.show_button", !0, "Timer button", "Timerknop");
R("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
_("timer.end_action", "flash", Ft, "Timer end action", "Timereindactie");
O(
  "timer.colour",
  Ve,
  "colour",
  "Timer end colour",
  "Timereindkleur",
  void 0,
  void 0,
  void 0,
  { path: "timer.end_action", equals: "colour" }
);
_("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
ye("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
_("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
k("appearance.animate", !0, "Animation", "Animatie");
_("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
k("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
k("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
k("access.read_only", !1, "Read only", "Alleen lezen");
O("scene", "", "scene", "Scene", "Scene");
k("show_play", !0, "Play button", "Afspeelknop");
k("dynamic", !1, "Dynamic", "Dynamisch");
O("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
O("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
_("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
_("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
k("show_header", !0, "Show header", "Kop tonen");
k("show_lights", !0, "Show lights", "Lampen tonen");
const _e = Wt, Qi = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function q(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function ne(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let a = s;
  for (const r of i.slice(0, -1)) {
    const h = a[r];
    (!h || typeof h != "object" || Array.isArray(h)) && (a[r] = {}), a = a[r];
  }
  return a[i.at(-1)] = t, s;
}
function qt(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = ne(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = q(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = ne(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return q(e, "scenes.columns") === "auto" && (e = ne(e, "scenes.columns", 0)), q(e, "scenes.rows") === "auto" && (e = ne(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function es(n) {
  let e = qt(n);
  for (const t of _e) q(e, t.path) === void 0 && (e = ne(e, t.path, structuredClone(t.default)));
  return e;
}
function ts(n) {
  const e = qt(n);
  function t(i, s = "") {
    const a = {};
    for (const [r, h] of Object.entries(i)) {
      const c = s ? `${s}.${r}` : r, g = _e.find((p) => p.path === c);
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
function Di(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || _e.some((a) => a.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? Di(i, s) : [s];
  });
}
function is(n) {
  return _e.flatMap((e) => {
    var i;
    const t = q(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !Jt(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const ss = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function Pt(n, e) {
  var g;
  const { hass: t, target: i, host: s } = e, a = (g = t.locale) == null ? void 0 : g.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : w(a, "confirm_action"))) return;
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
    const p = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(w(a, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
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
    const [p, l] = String(n.perform_action ?? "").split(".");
    if (!p || !l) throw new Error(w(a, "domain_service"));
    await t.callService(p, l, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(w(a, "unsupported_action"));
  const h = n.sl_action, c = String(n.scene ?? e.scene ?? "");
  if (h === "activate" || h === "play") {
    await t.callService("scene_library", String(h), { target: i, scene: c, ...n.data ?? {} });
    return;
  }
  if (h === "stop") {
    await t.callService("scene_library", "stop", { target: i });
    return;
  }
  if (h === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: i });
    return;
  }
  if (h === "timer") {
    const p = n.end_action ?? "off", l = { target: i, minutes: n.minutes ?? 15, end_action: p };
    if (p === "colour") {
      const m = n.colour ?? Ve;
      if (!Jt(m)) throw new Error(w(a, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...l, colour: m });
    } else await t.callService("scene_library", "light_timer", { ...l, ...p === "scene" && c ? { scene: c } : {} });
    return;
  }
  if (h === "toggle-daylight" || h === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: i, control: h === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (h === "open-panel") {
    history.pushState(null, "", String(n.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (h === "random-scene") {
    const p = e.scenes ?? [];
    if (!p.length) throw new Error(w(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(h))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: h === "edit" ? "scene" : h === "light-sheet" ? "light" : n.sheet, scene: c, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(w(a, "unsupported_sl_action"));
}
function Ii(n, e, t) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(n)) throw new Error("Invalid service");
  const i = n.startsWith("scene_library.") && Object.hasOwn(e, "zone_id"), s = i ? "" : `target: ${JSON.stringify(e)}
`, a = i ? { ...t, target: e } : t;
  return `action: ${n}
${s}data:
${Object.entries(a).map(([r, h]) => `  ${JSON.stringify(r)}: ${JSON.stringify(h)}`).join(`
`)}
`;
}
function Le(n, e, t) {
  return navigator.clipboard.writeText(Ii(n, e, t));
}
const Ui = Ge`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .tile-playback-dialog { color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider);
    border-radius:var(--sl-radius); padding:16px; width:min(340px,90vw) }
  .tile-playback-dialog::backdrop { background:var(--sl-scrim) }
  .tile-playback-dialog label { display:grid; gap:4px; margin-block:12px }
  .tile-playback-dialog h3 { margin-top:0 }
  .tile-playback-dialog .row { flex-wrap:wrap }
`;
function Gi(n, e, t, i, s) {
  const a = `${w(n, "playback_settings")}: ${e}`, r = (h) => {
    const c = new FormData(h);
    return { speed: Number(c.get("speed")), brightness: Number(c.get("brightness")) };
  };
  return u`<button class="tile-playback" type="button" aria-label=${a} title=${a} aria-haspopup="dialog"
    @click=${(h) => {
    var g;
    const c = h.currentTarget.nextElementSibling;
    (g = c.querySelector("form")) == null || g.reset(), c.showModal();
  }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
    <dialog class="tile-playback-dialog" aria-label=${a}>
      <form @submit=${(h) => {
    var g;
    h.preventDefault();
    const c = h.currentTarget;
    c.isConnected && (i(r(c)), (g = c.closest("dialog")) == null || g.close());
  }}>
        <h3>${a}</h3>
        <label>${w(n, "speed")}<input type="range" name="speed" min="1" max="5" value=${t.speed}></label>
        <label>${w(n, "brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${t.brightness}></label>
        <div class="row"><button type="submit">${w(n, "play")}</button>
          <button type="button" @click=${(h) => {
    const c = h.currentTarget.form;
    c != null && c.isConnected && s(r(c));
  }}>${w(n, "copy_play")}</button>
          <button type="button" @click=${(h) => {
    var c;
    return (c = h.currentTarget.closest("dialog")) == null ? void 0 : c.close();
  }}>${w(n, "cancel")}</button>
        </div>
      </form>
    </dialog>`;
}
const Ht = {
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
}, Mt = {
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
}, Lt = {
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
function Fe(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function se(n, e) {
  return Ht[e] ? Fe(n, Ht[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function ns(n, e) {
  return Mt[e] ? Fe(n, Mt[e]) : e;
}
function os(n, e) {
  return Lt[e] ? Fe(n, Lt[e]) : e;
}
const be = class be extends re {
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
    return q(this.config, e) ?? t;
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
    var t, i, s, a, r, h, c, g;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((i = this.target) == null ? void 0 : i.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && e.has("snapshot"))
      for (const p of Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {})) {
        const l = ((a = p.uploads) == null ? void 0 : a.thumb) ?? ((h = (r = p.custom) == null ? void 0 : r.uploads) == null ? void 0 : h.thumb);
        !l || this.signingImages.has(l) || (((c = this.images[l]) == null ? void 0 : c.expires) ?? 0) > Date.now() || (this.signingImages.add(l), this.run(async () => {
          try {
            const m = await z(this.hass).call("upload/sign", { image: l });
            this.images = { ...this.images, [l]: { url: m.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(l);
          }
        }));
      }
    if (e.has("config")) {
      const p = this.option("view", "full"), l = ["full", "room"].includes(p) ? this.option("tabs.default", "scenes") : p;
      this.tab = l === "create" && !this.canCreate && !this.editScene ? "scenes" : l, this.toggleAttribute("fill-container", this.option("fill_container", !1));
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-EB8a-yHM.js"), this.tab === "daylight" && import("./daylight-view-ChPFxo8C.js"), this.tab === "create" && import("./create-view-DF0hmd6Q.js"), this.tab === "settings" && import("./settings-view-Cl1XnmRd.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const p = await fetch("/scene_library/catalog/effects.json");
      if (!p.ok) throw new Error(`HTTP ${p.status}`);
      this.effects = await p.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (g = this.unsubscribe) == null || g.call(this), this.subscription = this.hass.connection, z(this.hass).subscribe((p) => {
      this.snapshot = p;
    }).then((p) => {
      this.isConnected ? this.unsubscribe = p : p();
    }).catch((p) => {
      this.error = String(p), this.subscription = void 0;
    }), this.run(async () => {
      const p = await z(this.hass).call("catalog/search");
      this.catalog = new Map(p.map((l) => [l.id, l])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const p = this.target.id, l = ++this.recommendationVersion;
      this.recommendationTarget = p, this.recommended = [], this.run(async () => {
        var v;
        const m = await z(this.hass).call("catalog/recommend", { target_id: p });
        l === this.recommendationVersion && ((v = this.target) == null ? void 0 : v.id) === p && (this.recommended = m);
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
      ((a = this.target) == null ? void 0 : a.id) === i.id && this.control(() => Le(t, i.target, s()));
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
    if (this.readOnly || !this.hass || !this.canEditScene(e)) throw new Error(w((i = this.hass) == null ? void 0 : i.locale.language, "scene_edit_unavailable"));
    const t = JSON.stringify(this.target.target);
    await import("./create-view-DF0hmd6Q.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((s = this.target) == null ? void 0 : s.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
  }
  closeSceneEditor() {
    const e = this.editScene, t = this.editingTarget;
    this.editScene = "", this.editingTarget = "", this.tab = "scenes", this.updateComplete.then(() => {
      var s, a;
      if (t !== JSON.stringify((s = this.target) == null ? void 0 : s.target)) return;
      (a = [...this.renderRoot.querySelectorAll(".scene[data-scene-id]")].find((r) => r.dataset.sceneId === e) ?? this.renderRoot.querySelector(".scene[data-scene-id], .header-identity, nav.tabs button")) == null || a.focus();
    });
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var i;
      return Pt(e, {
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
    var m;
    const s = L(e, t), a = this.option("tile_style", "round"), r = a === "mushroom" || a === "picture" ? a : "round", h = e.type === "effect" || !!((m = e.palette) != null && m.length), c = !this.readOnly && h && this.option("show_play", !0), g = {
      speed: this.option("speed", 3),
      brightness: this.option("brightness", 100),
      brightness_mode: this.option("brightness_mode", "scene")
    }, p = this.option("dynamic", !1), l = (v) => this.action({ action: "scene-library", sl_action: v, data: g }, e.id);
    return u`<div class=${`scene-tile standalone-scene ${r}${c ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => l(p ? "play" : "activate")}>
        <span class="scene-picture" style=${`background:${zt(e)}`}></span><span>${s}</span>
      </button>
      ${c ? u`<button class="play-overlay" aria-label=${`${w(t, "play")} ${s}`}
        @click=${() => l("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
      ${h && (c || p) ? this.copyButton(`${w(t, "copy_play")}: ${s}`, "scene_library.play", i, () => ({ scene: e.id, ...g })) : d}
    </div>`;
  }
  recentScenesTemplate(e, t, i) {
    var c, g, p, l, m, v;
    const s = e.locale.language, a = Object.values(((c = this.snapshot) == null ? void 0 : c.savedScenes) ?? {}), r = JSON.stringify(Object.entries(t.target).sort(([b], [S]) => b.localeCompare(S))), h = /* @__PURE__ */ new Map();
    for (const b of ((g = this.snapshot) == null ? void 0 : g.recentScenes) ?? []) {
      const S = (p = this.catalog) == null ? void 0 : p.get(b);
      if (S) h.set(b, L(S, s));
      else {
        const f = a.filter((M) => M.id === b || M.custom && M.scene === b);
        if (f.length !== 1) continue;
        const C = f[0];
        if (JSON.stringify(Object.entries(C.target).sort(([M], [ve]) => M.localeCompare(ve))) !== r) continue;
        const B = (l = this.catalog) == null ? void 0 : l.get(C.scene), H = (v = (m = C.custom) == null ? void 0 : m.name) == null ? void 0 : v[s.startsWith("nl") ? "nl" : "en"], j = C.name || H || B && L(B, s);
        j && h.set(C.id, j);
      }
      if (h.size === 6) break;
    }
    return h.size ? u`<section class="recent-scenes" slot=${i ? d : "recent-scenes"} aria-label=${w(s, "recent_home_scenes")}>
      <h3>${w(s, "recent_home_scenes")}</h3>
      <ul class="row">${[...h].map(([b, S]) => u`<li>${i && !this.readOnly ? u`
        <button class="chip" @click=${() => {
      var f;
      ((f = this.target) == null ? void 0 : f.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, b);
    }}>${S}</button>` : u`<span class="chip">${S}</span>`}</li>`)}</ul>
    </section>` : d;
  }
  chipsTemplate(e, t, i) {
    var m, v;
    if (!this.option("chips.show", !0)) return d;
    const s = e.locale.language, a = t.lights.map((b) => {
      var S, f;
      return (f = (S = this.snapshot) == null ? void 0 : S.lightOwner[b]) == null ? void 0 : f.kind;
    }).filter((b) => !!b), r = a.reduce((b, S) => a.filter((f) => f === S).length > a.filter((f) => f === b).length ? S : b, ""), h = a.filter((b) => b === "manual").length, c = Object.values(((m = this.snapshot) == null ? void 0 : m.daylightProfiles) ?? {}).find((b) => JSON.stringify(b.target) === JSON.stringify(t.target)), g = Object.values(((v = this.snapshot) == null ? void 0 : v.timers) ?? {}).filter((b) => JSON.stringify(b.target) === JSON.stringify(t.target)), p = (b, S, f, C) => this.readOnly ? u`<span class="chip"><ha-icon icon=${S}></ha-icon>${b}</span>` : u`<button class="chip" aria-pressed=${C === void 0 ? d : String(C)} @click=${f}><ha-icon icon=${S}></ha-icon>${b}</button>`, l = this.option("chips.items", ["mode", "now_playing"]).map((b) => {
      var S;
      switch (b) {
        case "mode":
          return u`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r ? se(s, r) : w(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((S = this.snapshot) == null ? void 0 : S.runningState) ?? {}).filter((f) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(f.target) === JSON.stringify(t.target)).map((f) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
            <button aria-label=${`${w(s, "stop")} ${f.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: f.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${f.scene}</button>` : u`<span class="chip">${f.scene}</span>`);
        case "manual":
          return h ? p(`${se(s, "manual")} ${h}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : d;
        case "scene":
          return i ? u`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : d;
        case "target":
          return u`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return p(w(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), c == null ? void 0 : c.enabled);
        case "sleep":
          return p(w(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), c == null ? void 0 : c.sleep);
        case "effect":
          return p(w(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "timer":
          return g.map((f) => u`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${se(s, "timer")}: <time datetime=${f.ends_at}>${new Date(f.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const f = (c == null ? void 0 : c.lux_sensor) && e.states[c.lux_sensor];
          return f ? u`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${f.state} ${String(f.attributes.unit_of_measurement ?? "lx")}</span>` : d;
        }
        default:
          return d;
      }
    });
    return u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${l}</div>`;
  }
  async openGallery() {
    await import("./gallery-EB8a-yHM.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-ChPFxo8C.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-DF0hmd6Q.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, i) {
    var p;
    const s = this.option("timer.presets", [5, 15, 30, 60]), a = Array.isArray(s) ? [...new Set(s.filter((l) => typeof l == "number" && Number.isFinite(l) && l >= 0.01 && l <= 1440))] : [], r = this.option("timer.end_action", "flash");
    if (!this.showTimer || !a.length || !Ft.includes(r)) return d;
    const h = e.locale.language, c = (l) => w(h, l), g = r === "scene" ? new Map([
      ...[...((p = this.catalog) == null ? void 0 : p.values()) ?? []].map((l) => [l.id, L(l, h)]),
      ...i.map((l) => {
        var v;
        const m = (v = this.catalog) == null ? void 0 : v.get(l.scene);
        return [l.id, l.name ?? (m ? L(m, h) : l.id)];
      })
    ]) : void 0;
    return Me(t.id, u`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${c("timer")}</summary>
      <form class="row" @submit=${(l) => {
      var C, B, H;
      l.preventDefault();
      const m = l.currentTarget, v = Number((C = l.submitter) == null ? void 0 : C.getAttribute("value")), b = new FormData(m), S = b.get("scene");
      if (!this.showTimer || ((B = this.target) == null ? void 0 : B.id) !== t.id || !a.includes(v) || g && (typeof S != "string" || !g.has(S))) return;
      const f = {
        minutes: v,
        end_action: r,
        ...r === "scene" && typeof S == "string" ? { scene: S } : {},
        ...r === "colour" ? { colour: b.get("colour") } : {}
      };
      if (((H = l.submitter) == null ? void 0 : H.getAttribute("name")) === "copy") {
        this.control(() => Le("scene_library.light_timer", t.target, f));
        return;
      }
      this.control(async () => {
        var M;
        await Pt(
          { action: "scene-library", sl_action: "timer", ...f },
          { hass: e, target: t.target, scene: typeof S == "string" ? S : void 0, host: this }
        );
        const j = m.closest("details");
        j && (j.open = !1, (M = j.querySelector("summary")) == null || M.focus());
      });
    }}>
        ${g != null && g.size ? u`<label>${c("scene")} <select name="scene" required>
          <option value=""></option>${[...g].map(([l, m]) => u`<option value=${l}>${m}</option>`)}
        </select></label>` : d}
        ${r === "colour" ? u`<label>${c("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", Ve)}>
        </label>` : d}
        ${g && !g.size ? u`<span>${c("no_scenes")}</span>` : a.map((l) => {
      const m = `${c("copy_timer")}: ${l} ${c("minutes")}`;
      return u`<span class="row"><button type="submit" value=${l}>${l} ${c("minutes")}</button>
            <button type="submit" name="copy" value=${l} aria-label=${m} title=${m}>
              <ha-icon icon="mdi:content-copy"></ha-icon></button></span>`;
    })}
      </form>
    </details>`);
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => z(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-oSnJuRtq.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return d;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), a = t.lights.map((l) => e.states[l]).filter((l) => l), r = Math.max(...a.map((l) => Number(l.attributes.min_color_temp_kelvin ?? 2e3)).filter((l) => Number.isFinite(l)), 2e3), h = Math.min(...a.map((l) => Number(l.attributes.max_color_temp_kelvin ?? 6500)).filter((l) => Number.isFinite(l)), 6500), c = a.map((l) => Number(l.attributes.color_temp_kelvin)).find((l) => Number.isFinite(l)) ?? 3e3, g = u`${i.includes("brightness") ? u`<label>${w(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${w(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(l) => {
      this.brightness = Number(l.target.value), this.control(() => z(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : d}
      ${i.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${h} aria-label="Kelvin" .value=${String(c)}
        @change=${(l) => {
      const m = Number(l.target.value);
      this.control(() => z(e).call("light/control", { target: t.target, kelvin: m }));
    }}></label>` : d}
      ${i.includes("color") ? u`<label>${w(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${w(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(l) => {
      const m = l.target.value;
      this.baseColour = m, this.control(() => z(e).call("light/control", { target: t.target, colour: m }));
    }}></label>` : d}
      ${i.includes("speed") ? u`<label>${w(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${w(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(l) => {
      this.speed = Number(l.target.value), this.control(() => z(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : d}`, p = u`<section class=${`controls controls-${s}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? u`<details class="collapsible-controls"><summary>Controls</summary>${p}</details>` : p;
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
    const a = (r = this.target) == null ? void 0 : r.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var h;
      this.gestureClicks.delete(e), ((h = this.target) == null ? void 0 : h.id) === a && i();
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
    var st, nt, ot, at, rt, lt, ct, ht, dt, ut, pt, gt, mt, bt, ft, yt;
    const e = this.hass, t = this.target;
    if (!e) return d;
    const i = (o) => w(e.locale.language, o), s = this.option("view", "full"), a = s === "chips", r = ["scenes", "full", "room"].includes(s) && ["scenes", "room"].includes(this.tab), h = s === "scene" ? (st = this.catalog) == null ? void 0 : st.get(this.option("scene", "")) : void 0, c = Object.values(((nt = this.snapshot) == null ? void 0 : nt.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), g = c && Object.values(((ot = this.snapshot) == null ? void 0 : ot.savedScenes) ?? {}).find((o) => (o.id === c.scene || o.scene === c.scene) && JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), p = g == null ? void 0 : g.custom, l = c && (p ?? ((at = this.catalog) == null ? void 0 : at.get((g == null ? void 0 : g.scene) ?? c.scene))), m = c && ((g == null ? void 0 : g.name) ?? (l == null ? void 0 : l.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), v = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), b = this.option("header.secondary_info", "scene_state"), S = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var y, $;
      return ($ = (y = this.snapshot) == null ? void 0 : y.lightOwner[o]) == null ? void 0 : $.kind;
    }).filter((o) => !!o))], f = v.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), C = v.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), B = b === "scene_state" ? i(c ? "playing" : "idle") : b === "owner" ? S.join(", ") : b === "brightness" && f.length ? `${Math.round(f.reduce((o, y) => o + y, 0) / f.length / 255 * 100)}%` : b === "kelvin" && C.length ? `${Math.round(C.reduce((o, y) => o + y, 0) / C.length)} K` : b === "lights_on" ? `${v.filter((o) => o.state === "on").length}/${v.length} ${i("lights_on")}` : "", H = this.option("header.background", "gradient"), j = (rt = v.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : rt.attributes.rgb_color, M = (j == null ? void 0 : j.length) === 3 && j.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${j.join(",")},0.24)` : "var(--sl-tile)", ve = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", Zt = (l == null ? void 0 : l.palette) ?? (l != null && l.kelvin && l.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Xt = H === "gradient" && l ? `background:linear-gradient(140deg,${Zt.join(",")});` : H === "tint" ? `background:linear-gradient(140deg,${M},var(--sl-tile));` : H === "photo" ? ve : H === "none" ? "background:none;" : "", Yt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Qt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), $e = this.option("tabs.style", "icons"), Je = this.option("lights.include", []), ei = this.option("lights.exclude", []), F = this.option("scenes.source", "my_scenes"), we = this.option("scenes.pinned", []), Se = Object.values(((lt = this.snapshot) == null ? void 0 : lt.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((o, y) => (o.order ?? 1 / 0) - (y.order ?? 1 / 0)), We = F === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((o) => ({ id: o.id, scene: o.id, target: t.target })) : Se.filter((o) => {
      var y, $;
      return F === "favourites" ? ((y = this.snapshot) == null ? void 0 : y.favourites.includes(o.scene)) || (($ = this.snapshot) == null ? void 0 : $.favourites.includes(o.id)) : F === "pinned" ? we.includes(o.scene) || we.includes(o.id) : !0;
    }).filter((o) => {
      var y;
      return !!(o.custom || (y = this.catalog) != null && y.has(o.scene));
    }), ke = F === "recommended" ? new Map(this.recommended.map((o) => [o.id, o])) : this.catalog;
    F === "pinned" && We.sort((o, y) => {
      const $ = (P) => Math.min(...[P.id, P.scene].map((A) => {
        const N = we.indexOf(A);
        return N < 0 ? 1 / 0 : N;
      }));
      return $(o) - $(y);
    });
    const ue = this.option("scenes.columns", 4), qe = this.option("scenes.rows", 2), Ze = ue > 0 && qe > 0 ? ue * qe : 1 / 0, xe = !this.readOnly && this.option("scenes.show_daylight_tile", !0), Xe = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(xe) < Ze, ti = We.filter((o) => {
      var y, $;
      return this.option("scenes.show_recipes", !0) || (($ = (y = this.catalog) == null ? void 0 : y.get(o.scene)) == null ? void 0 : $.category) !== "everyday";
    }).slice(0, Math.max(0, Ze - Number(xe) - Number(Xe))), Ye = this.option("header.icon_type", "photo"), Ae = this.option("header.icon_color", "auto"), ii = Ae !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(Ae) ? `--header-icon-rgb:var(--rgb-${Ae}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", Ce = Ye === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", J = Object.values(((ct = this.snapshot) == null ? void 0 : ct.savedScenes) ?? {}).find((o) => o.id === this.editScene), x = (J == null ? void 0 : J.custom) ?? (J ? (ht = this.catalog) == null ? void 0 : ht.get(J.scene) : void 0), si = (x == null ? void 0 : x.type) === "effect" || !!((dt = x == null ? void 0 : x.palette) != null && dt.length), Qe = (x == null ? void 0 : x.type) !== "daylight" && (x == null ? void 0 : x.type) !== "routine", ni = Qe && (x == null ? void 0 : x.type) !== "effect", et = (x == null ? void 0 : x.type) !== "effect" && !!((ut = x == null ? void 0 : x.palette) != null && ut.length), oi = et && !!(x != null && x.spread), tt = this.option("show_target_switcher", "auto"), Ee = this.option("target_switcher_style", "pills"), Oe = ((pt = this.snapshot) == null ? void 0 : pt.targets) ?? [], ai = !Object.keys(this.option("target", {})).length && (tt === "always" || tt === "auto" && Oe.length > 1), it = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), ri = () => this.action(this.option("header.hold_action", { action: "more-info" })), li = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), ci = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", Te = this.option("density", "comfortable"), je = this.option("appearance.corner_radius", "theme"), hi = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      Te === "compact" || Te === "spacious" ? Te : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return u`<main class=${hi} style=${typeof je == "string" && /^\d+(?:\.\d+)?px$/.test(je) ? `--sl-radius:${je}` : d}>
      ${ai ? u`
      <nav class=${`target-switcher target-${Ee}`} aria-label=${i("target")}>
        ${Ee === "dropdown" ? u`<select aria-label=${i("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
          @change=${(o) => {
      this.selected = o.target.value;
    }}>
          ${Oe.map((o) => u`<option value=${o.id}>${o.name}</option>`)}</select>` : Oe.map((o) => u`<button aria-label=${o.name} title=${o.name} aria-pressed=${o.id === (t == null ? void 0 : t.id)}
            @click=${() => {
      this.selected = o.id;
    }}>${Ee === "avatars" ? o.name.trim().charAt(0).toLocaleUpperCase(e.locale.language) : o.name}</button>`)}
      </nav>
      ` : d}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : d}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${H}`} style=${Xt}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(o) => this.startGesture("header", o, ri)}
          @pointermove=${(o) => this.moveGesture(o)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(o) => o.preventDefault()}
          @click=${(o) => this.clickGesture("header", o, it, ci)}
          @dblclick=${() => this.doubleGesture("header", li)}
          @keydown=${(o) => {
      (o.key === "Enter" || o.key === " ") && (o.preventDefault(), it());
    }}>
        ${Ye !== "none" ? u`<span class=${`header-shape ${Ce ? "has-photo" : ""}`} style=${ii + Ce}>${Ce ? d : u`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : d}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? u`<h2>${this.option("header.primary_info", "name") === "scene" ? m ?? "" : this.option("header.name", "") || t.name}</h2>` : d}
        ${b !== "none" && B ? u`<span class="header-secondary" data-info=${b}>${B}</span>` : d}
        </div></div><div class="row">
        ${s !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${i("play")} ${m ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, (g == null ? void 0 : g.id) ?? c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${i("power")} @click=${() => void this.control(() => z(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => z(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : d}
        </header>` : d}
        ${this.chipsTemplate(e, t, m)}
        ${this.timerTemplate(e, t, Se)}
        ${!a && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? u`<nav class=${`tabs ${$e} ${this.option("tabs.position", "top")}`}>
          ${Qt.map((o) => Yt.find((y) => y.id === o)).filter((o) => o && (this.canCreate || o.id !== "create")).map((o) => u`<button aria-label=${i(o.id)} aria-pressed=${this.tab === o.id}
              @click=${() => {
      this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${$e === "icons" ? d : u`<span>${i(o.id)}</span>`}</button>`)}
          ${this.readOnly ? d : u`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${$e === "icons" ? d : u`<span>${i("settings")}</span>`}</button>`}</nav>` : d}
        ${this.canCreate && !a && ["full", "room"].includes(s) ? u`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${r ? u`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${ue ? `repeat(${ue},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${xe ? u`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("daylight")}</span>` : d}</button>` : d}
          ${ti.map((o) => {
      var pe, Q, ee, T, _t, vt;
      const $ = o.custom ?? (ke == null ? void 0 : ke.get(o.scene));
      if (!$) return d;
      const P = ((pe = o.uploads) == null ? void 0 : pe.thumb) ?? ((ee = (Q = o.custom) == null ? void 0 : Q.uploads) == null ? void 0 : ee.thumb), A = P && this.images[P] ? `url(${JSON.stringify(this.images[P].url)}) center/cover` : zt($), N = o.name ?? L($, e.locale.language), Y = o.brightness_mode === "only_on" ? "only_on" : "scene";
      return u`<div class="scene-tile"><button class="scene" data-scene-id=${o.id} ?disabled=${this.readOnly} aria-label=${o.name ?? L($, e.locale.language)}
            aria-pressed=${Object.values(((T = this.snapshot) == null ? void 0 : T.runningState) ?? {}).some((E) => (E.scene === $.id || E.scene === o.id) && JSON.stringify(E.target) === JSON.stringify(t.target))}
            @pointerdown=${(E) => this.startGesture(`scene:${o.id}`, E, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), o))}
            @pointermove=${(E) => this.moveGesture(E)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(E) => E.preventDefault()}
            @click=${(E) => this.clickGesture(`scene:${o.id}`, E, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), o), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${o.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), o))}>
            <span class="scene-picture" style=${`background:${A}`}><ha-icon icon=${$.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${o.name ?? L($, e.locale.language)}</span>` : d}
          </button>${(_t = $.palette) != null && _t.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${i("play")} ${o.name ?? L($, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>
            ${this.copyButton(`${i("copy_play")}: ${N}`, "scene_library.play", t, () => ({ scene: o.id }))}
            ${$.palette.length > 1 ? Me(
        JSON.stringify([t.target, o.id]),
        Gi(
          e.locale.language,
          N,
          { speed: o.speed ?? 3, brightness: o.brightness ?? $.brightness },
          (E) => {
            var te;
            ((te = this.target) == null ? void 0 : te.id) === t.id && this.action({
              action: "scene-library",
              sl_action: "play",
              data: { ...E, brightness_mode: Y }
            }, o.id);
          },
          (E) => {
            var te;
            ((te = this.target) == null ? void 0 : te.id) === t.id && this.control(() => Le(
              "scene_library.play",
              t.target,
              { scene: o.id, ...E, brightness_mode: Y }
            ));
          }
        )
      ) : d}` : d}
            ${(vt = this.snapshot) != null && vt.favourites.includes($.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : d}
            ${!this.readOnly && F !== "recommended" ? u`<button aria-label=${i("photo")} @click=${() => void this.run(() => this.openSceneEditor(o.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : d}</div>`;
    })}${Xe ? u`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("add")}</span>` : d}</button>` : d}</div>` : d}
        ${r ? this.recentScenesTemplate(e, t, !0) : d}
        ${h ? this.standaloneScene(h, e.locale.language, t) : d}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(gt = this.snapshot) == null ? void 0 : gt.targets} .savedScenes=${(mt = this.snapshot) == null ? void 0 : mt.savedScenes} .readOnly=${this.readOnly} .favourites=${(bt = this.snapshot) == null ? void 0 : bt.favourites} .config=${this.config}></scene-library-gallery>` : d}
        ${this.tab === "daylight" ? Me(t.id, u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : d}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${J} .sceneIds=${Se.map((o) => o.id)} .dynamicSupported=${si}
          .brightnessSupported=${Qe} .brightnessModeSupported=${ni}
          .shuffleSupported=${et} .spatialSupported=${oi}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}>${this.recentScenesTemplate(e, t, !1)}</scene-library-create-view>` : d}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(ft = this.snapshot) == null ? void 0 : ft.savedScenes}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : d}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => {
      const y = o.name[e.locale.language.startsWith("nl") ? "nl" : "en"], $ = (A) => ({
        effect: o.id,
        ...A ? { variant: A } : {},
        base_colour: this.baseColour,
        speed: this.speed,
        brightness: this.brightness
      }), P = (A) => void this.control(() => e.callService("scene_library", "effect", {
        target: t.target,
        ...$(A)
      }));
      return u`<div><button ?disabled=${this.readOnly} @click=${() => P()}><ha-icon icon="mdi:creation"></ha-icon>${y}</button>
            ${this.copyButton(`${i("copy_effect")}: ${y}`, "scene_library.effect", t, () => $())}
            ${this.option("effects.show_variants", !0) && o.variants.length ? u`<details><summary>${i("variants")}</summary>${o.variants.map((A) => {
        const N = se(e.locale.language, A);
        return u`<button ?disabled=${this.readOnly} @click=${() => P(A)}>${N}</button>
                ${this.copyButton(`${i("copy_effect")}: ${y} - ${N}`, "scene_library.effect", t, () => $(A))}`;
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
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((o) => (!Je.length || Je.includes(o)) && !ei.includes(o)).map((o) => {
      var Q, ee;
      const y = e.states[o];
      if (!y) return d;
      const $ = y.attributes.rgb_color, P = $ ? `rgb(${$.join(",")})` : "var(--sl-accent)", A = (ee = (Q = this.snapshot) == null ? void 0 : Q.lightOwner[o]) == null ? void 0 : ee.kind, N = y.attributes.supported_color_modes ?? [], Y = N.some((T) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(T)) ? "colour" : N.includes("color_temp") ? "temperature" : N.includes("brightness") ? "brightness" : "power", pe = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[Y];
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${P}`}
            @pointerdown=${(T) => this.startHold(o, T)}
            @pointermove=${(T) => {
        this.pointerStart && Math.hypot(T.clientX - this.pointerStart.x, T.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(T) => T.preventDefault()}
            @click=${(T) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, T.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? o}</span><span class="muted">${y.state}</span>
            ${A && this.option("lights.show_owner_badge", !0) ? u`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${se(e.locale.language, A)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[A] ?? "mdi:information-outline"}></ha-icon></span>` : d}
            ${this.option("lights.show_capability_badge", !0) ? u`<span class="light-badge capability" role="img" aria-label=${i(Y)}><ha-icon icon=${pe}></ha-icon></span>` : d}</button>`;
    })}</div>` : d}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : d}
      ${t && this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((yt = this.snapshot) == null ? void 0 : yt.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : d}
    </main>`;
  }
};
be.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, be.styles = [Oi, Ui, Ge`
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
let De = be;
customElements.define("scene-library-room-view", De);
export {
  d as A,
  _e as C,
  Ve as D,
  Qi as P,
  ss as S,
  Ft as T,
  Ge as a,
  u as b,
  z as c,
  se as d,
  w as e,
  ns as f,
  q as g,
  L as h,
  re as i,
  os as j,
  Ui as k,
  zt as l,
  Me as m,
  ts as n,
  Gi as o,
  Yi as p,
  qi as q,
  es as r,
  ne as s,
  Oi as t,
  Di as u,
  is as v,
  Le as w,
  Zi as x,
  Xi as y,
  Fi as z
};
