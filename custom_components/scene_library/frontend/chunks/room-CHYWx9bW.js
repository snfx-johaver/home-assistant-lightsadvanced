/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const pe = globalThis, Ue = pe.ShadowRoot && (pe.ShadyCSS === void 0 || pe.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ge = Symbol(), vt = /* @__PURE__ */ new WeakMap();
let Rt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Ge) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ue && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = vt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && vt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const di = (n) => new Rt(typeof n == "string" ? n : n + "", void 0, Ge), fe = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, o) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new Rt(t, n, Ge);
}, ui = (n, e) => {
  if (Ue) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = pe.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, $t = Ue ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return di(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: pi, defineProperty: gi, getOwnPropertyDescriptor: mi, getOwnPropertyNames: bi, getOwnPropertySymbols: fi, getPrototypeOf: yi } = Object, B = globalThis, wt = B.trustedTypes, _i = wt ? wt.emptyScript : "", ze = B.reactiveElementPolyfillSupport, ae = (n, e) => n, Re = { toAttribute(n, e) {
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
} }, Dt = (n, e) => !pi(n, e), St = { attribute: !0, type: String, converter: Re, reflect: !1, useDefault: !1, hasChanged: Dt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), B.litPropertyMetadata ?? (B.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let W = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = St) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && gi(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: o } = mi(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? St;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ae("elementProperties"))) return;
    const e = yi(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ae("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ae("properties"))) {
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
      for (const s of i) t.unshift($t(s));
    } else e !== void 0 && t.push($t(e));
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
    var o;
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : Re).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, r;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = i.getPropertyOptions(s), l = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((o = c.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? c.converter : Re;
      this._$Em = s;
      const p = l.fromAttribute(t, c.type);
      this[s] = p ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? p, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, o) {
    var r;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (o = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? Dt)(o, t) || i.useDefault && i.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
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
        const { wrapped: c } = r, l = this[o];
        c !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, r, l);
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
W.elementStyles = [], W.shadowRootOptions = { mode: "open" }, W[ae("elementProperties")] = /* @__PURE__ */ new Map(), W[ae("finalized")] = /* @__PURE__ */ new Map(), ze == null || ze({ ReactiveElement: W }), (B.reactiveElementVersions ?? (B.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oe = globalThis, kt = (n) => n, ge = oe.trustedTypes, xt = ge ? ge.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Bt = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, It = "?" + D, vi = `<${It}>`, V = document, re = () => V.createComment(""), le = (n) => n === null || typeof n != "object" && typeof n != "function", Ke = Array.isArray, $i = (n) => Ke(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Ne = `[ 	
\f\r]`, se = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, At = /-->/g, Ct = />/g, U = RegExp(`>|${Ne}(?:([^\\s"'>=/]+)(${Ne}*=${Ne}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ot = /'/g, Et = /"/g, Ut = /^(?:script|style|textarea|title)$/i, Gt = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), u = Gt(1), Fi = Gt(2), X = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Tt = /* @__PURE__ */ new WeakMap(), G = V.createTreeWalker(V, 129);
function Kt(n, e) {
  if (!Ke(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return xt !== void 0 ? xt.createHTML(e) : e;
}
const wi = (n, e) => {
  const t = n.length - 1, i = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = se;
  for (let c = 0; c < t; c++) {
    const l = n[c];
    let p, g, h = -1, b = 0;
    for (; b < l.length && (r.lastIndex = b, g = r.exec(l), g !== null); ) b = r.lastIndex, r === se ? g[1] === "!--" ? r = At : g[1] !== void 0 ? r = Ct : g[2] !== void 0 ? (Ut.test(g[2]) && (s = RegExp("</" + g[2], "g")), r = U) : g[3] !== void 0 && (r = U) : r === U ? g[0] === ">" ? (r = s ?? se, h = -1) : g[1] === void 0 ? h = -2 : (h = r.lastIndex - g[2].length, p = g[1], r = g[3] === void 0 ? U : g[3] === '"' ? Et : Ot) : r === Et || r === Ot ? r = U : r === At || r === Ct ? r = se : (r = U, s = void 0);
    const $ = r === U && n[c + 1].startsWith("/>") ? " " : "";
    o += r === se ? l + vi : h >= 0 ? (i.push(p), l.slice(0, h) + Bt + l.slice(h) + D + $) : l + D + (h === -2 ? c : $);
  }
  return [Kt(n, o + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ce {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const c = e.length - 1, l = this.parts, [p, g] = wi(e, t);
    if (this.el = ce.createElement(p, i), G.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = G.nextNode()) !== null && l.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(Bt)) {
          const b = g[r++], $ = s.getAttribute(h).split(D), m = /([.?@])?(.*)/.exec(b);
          l.push({ type: 1, index: o, name: m[2], strings: $, ctor: m[1] === "." ? ki : m[1] === "?" ? xi : m[1] === "@" ? Ai : ye }), s.removeAttribute(h);
        } else h.startsWith(D) && (l.push({ type: 6, index: o }), s.removeAttribute(h));
        if (Ut.test(s.tagName)) {
          const h = s.textContent.split(D), b = h.length - 1;
          if (b > 0) {
            s.textContent = ge ? ge.emptyScript : "";
            for (let $ = 0; $ < b; $++) s.append(h[$], re()), G.nextNode(), l.push({ type: 2, index: ++o });
            s.append(h[b], re());
          }
        }
      } else if (s.nodeType === 8) if (s.data === It) l.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(D, h + 1)) !== -1; ) l.push({ type: 7, index: o }), h += D.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const i = V.createElement("template");
    return i.innerHTML = e, i;
  }
}
function Q(n, e, t = n, i) {
  var r, c;
  if (e === X) return e;
  let s = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const o = le(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = Q(n, s._$AS(n, e.values), s, i)), e;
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
    let o = G.nextNode(), r = 0, c = 0, l = i[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let p;
        l.type === 2 ? p = new he(o, o.nextSibling, this, e) : l.type === 1 ? p = new l.ctor(o, l.name, l.strings, this, e) : l.type === 6 && (p = new Ci(o, this, e)), this._$AV.push(p), l = i[++c];
      }
      r !== (l == null ? void 0 : l.index) && (o = G.nextNode(), r++);
    }
    return G.currentNode = V, s;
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
    e = Q(this, e, t), le(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== X && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : $i(e) ? this.k(e) : this._(e);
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
    var o;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ce.createElement(Kt(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const r = new Si(s, this), c = r.u(this.options);
      r.p(t), this.T(c), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = Tt.get(e.strings);
    return t === void 0 && Tt.set(e.strings, t = new ce(e)), t;
  }
  k(e) {
    Ke(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const o of e) s === t.length ? t.push(i = new he(this.O(re()), this.O(re()), this, this.options)) : i = t[s], i._$AI(o), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = kt(e).nextSibling;
      kt(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ye {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, o) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = Q(this, e, t, 0), r = !le(e) || e !== this._$AH && e !== X, r && (this._$AH = e);
    else {
      const c = e;
      let l, p;
      for (e = o[0], l = 0; l < o.length - 1; l++) p = Q(this, c[i + l], t, l), p === X && (p = this._$AH[l]), r || (r = !le(p) || p !== this._$AH[l]), p === d ? e = d : e !== d && (e += (p ?? "") + o[l + 1]), this._$AH[l] = p;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ki extends ye {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class xi extends ye {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Ai extends ye {
  constructor(e, t, i, s, o) {
    super(e, t, i, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = Q(this, e, t, 0) ?? d) === X) return;
    const i = this._$AH, s = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, o = e !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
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
    Q(this, e);
  }
}
const Pe = oe.litHtmlPolyfillSupport;
Pe == null || Pe(ce, he), (oe.litHtmlVersions ?? (oe.litHtmlVersions = [])).push("3.3.3");
const Oi = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new he(e.insertBefore(re(), o), o, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis;
let Z = class extends W {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Oi(t, this.renderRoot, this.renderOptions);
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
    return X;
  }
};
var Lt;
Z._$litElement$ = !0, Z.finalized = !0, (Lt = K.litElementHydrateSupport) == null || Lt.call(K, { LitElement: Z });
const He = K.litElementPolyfillSupport;
He == null || He({ LitElement: Z });
(K.litElementVersions ?? (K.litElementVersions = [])).push("4.2.2");
const Ei = fe`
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
const zi = {}, Ni = (n, e = zi) => n._$AH = e;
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
    return e !== this.key && (Ni(n), this.key = e), t;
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
const jt = /* @__PURE__ */ new WeakMap();
function P(n) {
  let e = jt.get(n.connection);
  return e || (e = new Pi(n), jt.set(n.connection, e)), e.update(n), e;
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
  template_chip_loading: "Rendering template...",
  template_chip_render: "Render template",
  template_chip_read_only: "Template unavailable in read-only mode",
  template_chip_admin: "Template requires a Home Assistant administrator",
  template_chip_error: "Home Assistant could not render the template",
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
  template_chip_loading: "Sjabloon wordt verwerkt...",
  template_chip_render: "Sjabloon verwerken",
  template_chip_read_only: "Sjabloon niet beschikbaar in alleen-lezenmodus",
  template_chip_admin: "Sjabloon vereist een Home Assistant-beheerder",
  template_chip_error: "Home Assistant kon het sjabloon niet verwerken",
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
function f(n, e) {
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
function Zi(n, e) {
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
}, Di = {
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
function Xi(n, e) {
  var t;
  return ((t = Ri[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Qi(n, e) {
  var t;
  return ((t = Di[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function L(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function Vt(n, e) {
  return (n == null ? void 0 : n[e]) || (n == null ? void 0 : n[e === "card" ? "thumb" : "card"]);
}
function Bi(n, e) {
  const t = Vt(n.image.files, e);
  return t ? `/scene_library/catalog/${t}` : void 0;
}
function zt(n, e = "thumb") {
  const t = Bi(n, e);
  return t ? `url(${JSON.stringify(t)}) center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Yi(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const qt = ["flash", "off", "scene", "colour"], Ve = "#ffaa66";
function Ft(n) {
  return typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n);
}
const Jt = [];
function O(n, e, t, i, s, o, r, c, l) {
  Jt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: o,
    min: r,
    max: c,
    visible: l
  });
}
const _ = (n, e, t, i, s) => O(n, e, "select", i, s, t), x = (n, e, t, i) => O(n, e, "toggle", t, i), R = (n, e, t, i, s) => O(n, e, "list", t, i, s), _e = (n, e, t, i = "") => O(n, i, "text", e, t), De = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
O("target", {}, "target", "Target", "Doel");
_("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
_("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
_("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
_("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
x("fill_container", !1, "Fill container", "Container vullen");
_("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
x("side_by_side", !1, "Side by side", "Naast elkaar");
x("header.show", !0, "Show header", "Kop tonen");
_e("header.name", "Name", "Naam");
_e("header.icon", "Icon", "Pictogram");
_("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
_e("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
_("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
_("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
_("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) x(`header.${n}`, !0, e, t);
O("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
O("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
O("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
x("chips.show", !0, "Show chips", "Chips tonen");
_("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
R("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
const qe = { path: "chips.items", includes: "action" };
O("chips.action.label", "", "text", "Action chip label", "Label actiechip", void 0, void 0, void 0, qe);
O("chips.action.icon", "", "text", "Action chip icon", "Pictogram actiechip", void 0, void 0, void 0, qe);
O("chips.action.tap_action", { action: "none" }, "action", "Action chip tap action", "Tikactie actiechip", void 0, void 0, void 0, qe);
O("chips.template.content", "", "textarea", "Template chip (admin only, on demand)", "Sjabloonchip (alleen beheerders, op aanvraag)", void 0, void 0, void 0, { path: "chips.items", includes: "template" });
x("tabs.show", !0, "Show tabs", "Tabbladen tonen");
_("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
_("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
_("tabs.default", "scenes", De, "Default tab", "Starttabblad");
R("tabs.items", De, "Tabs", "Tabbladen", De);
_("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
O("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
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
_("timer.end_action", "flash", qt, "Timer end action", "Timereindactie");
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
_e("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
_("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
x("appearance.animate", !0, "Animation", "Animatie");
_("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
x("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
x("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
x("access.read_only", !1, "Read only", "Alleen lezen");
O("scene", "", "scene", "Scene", "Scene");
x("show_play", !0, "Play button", "Afspeelknop");
x("dynamic", !1, "Dynamic", "Dynamisch");
O("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
O("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
_("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
_("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
x("show_header", !0, "Show header", "Kop tonen");
x("show_lights", !0, "Show lights", "Lampen tonen");
const ve = Jt, es = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function I(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function ts(n, e) {
  const t = e.visible;
  if (!t) return !0;
  const i = I(n, t.path);
  return "includes" in t ? Array.isArray(i) && i.includes(t.includes) : i === t.equals;
}
function ne(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let o = s;
  for (const r of i.slice(0, -1)) {
    const c = o[r];
    (!c || typeof c != "object" || Array.isArray(c)) && (o[r] = {}), o = o[r];
  }
  return o[i.at(-1)] = t, s;
}
function Wt(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = ne(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = I(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = ne(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return I(e, "scenes.columns") === "auto" && (e = ne(e, "scenes.columns", 0)), I(e, "scenes.rows") === "auto" && (e = ne(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function is(n) {
  let e = Wt(n);
  for (const t of ve) I(e, t.path) === void 0 && (e = ne(e, t.path, structuredClone(t.default)));
  return e;
}
function ss(n) {
  const e = Wt(n);
  function t(i, s = "") {
    const o = {};
    for (const [r, c] of Object.entries(i)) {
      const l = s ? `${s}.${r}` : r, p = ve.find((g) => g.path === l);
      if (!(p && JSON.stringify(c) === JSON.stringify(p.default)))
        if (!p && c && typeof c == "object" && !Array.isArray(c)) {
          const g = t(c, l);
          Object.keys(g).length && (o[r] = g);
        } else o[r] = c;
    }
    return o;
  }
  return t(e);
}
function Ii(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || ve.some((o) => o.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? Ii(i, s) : [s];
  });
}
function ns(n) {
  return ve.flatMap((e) => {
    var i;
    const t = I(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !Ft(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const as = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function Nt(n, e) {
  var p;
  const { hass: t, target: i, host: s } = e, o = (p = t.locale) == null ? void 0 : p.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : f(o, "confirm_action"))) return;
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
    const g = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(g.protocol)) throw new Error(f(o, "unsupported_url"));
    window.open(g, "_blank", "noopener,noreferrer");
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
    const [g, h] = String(n.perform_action ?? "").split(".");
    if (!g || !h) throw new Error(f(o, "domain_service"));
    await t.callService(g, h, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(f(o, "unsupported_action"));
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
    const g = n.end_action ?? "off", h = { target: i, minutes: n.minutes ?? 15, end_action: g };
    if (g === "colour") {
      const b = n.colour ?? Ve;
      if (!Ft(b)) throw new Error(f(o, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...h, colour: b });
    } else await t.callService("scene_library", "light_timer", { ...h, ...g === "scene" && l ? { scene: l } : {} });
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
    if (!g.length) throw new Error(f(o, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: g[Math.floor(Math.random() * g.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : n.sheet, scene: l, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(f(o, "unsupported_sl_action"));
}
function Ui(n, e, t) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(n)) throw new Error("Invalid service");
  const i = n.startsWith("scene_library.") && Object.hasOwn(e, "zone_id"), s = i ? "" : `target: ${JSON.stringify(e)}
`, o = i ? { ...t, target: e } : t;
  return `action: ${n}
${s}data:
${Object.entries(o).map(([r, c]) => `  ${JSON.stringify(r)}: ${JSON.stringify(c)}`).join(`
`)}
`;
}
function Le(n, e, t) {
  return navigator.clipboard.writeText(Ui(n, e, t));
}
const Gi = fe`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .tile-playback-dialog { color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider);
    border-radius:var(--sl-radius); padding:16px; width:min(340px,90vw) }
  .tile-playback-dialog::backdrop { background:var(--sl-scrim) }
  .tile-playback-dialog label { display:grid; gap:4px; margin-block:12px }
  .tile-playback-dialog h3 { margin-top:0 }
  .tile-playback-dialog .row { flex-wrap:wrap }
`;
function Ki(n, e, t, i, s) {
  const o = `${f(n, "playback_settings")}: ${e}`, r = (c) => {
    const l = new FormData(c);
    return { speed: Number(l.get("speed")), brightness: Number(l.get("brightness")) };
  };
  return u`<button class="tile-playback" type="button" aria-label=${o} title=${o} aria-haspopup="dialog"
    @click=${(c) => {
    var p;
    const l = c.currentTarget.nextElementSibling;
    (p = l.querySelector("form")) == null || p.reset(), l.showModal();
  }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
    <dialog class="tile-playback-dialog" aria-label=${o}>
      <form @submit=${(c) => {
    var p;
    c.preventDefault();
    const l = c.currentTarget;
    l.isConnected && (i(r(l)), (p = l.closest("dialog")) == null || p.close());
  }}>
        <h3>${o}</h3>
        <label>${f(n, "speed")}<input type="range" name="speed" min="1" max="5" value=${t.speed}></label>
        <label>${f(n, "brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${t.brightness}></label>
        <div class="row"><button type="submit">${f(n, "play")}</button>
          <button type="button" @click=${(c) => {
    const l = c.currentTarget.form;
    l != null && l.isConnected && s(r(l));
  }}>${f(n, "copy_play")}</button>
          <button type="button" @click=${(c) => {
    var l;
    return (l = c.currentTarget.closest("dialog")) == null ? void 0 : l.close();
  }}>${f(n, "cancel")}</button>
        </div>
      </form>
    </dialog>`;
}
const Pt = {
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
}, Ht = {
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
}, Mt = {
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
function J(n, e) {
  return Pt[e] ? Fe(n, Pt[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function os(n, e) {
  return Ht[e] ? Fe(n, Ht[e]) : e;
}
function rs(n, e) {
  return Mt[e] ? Fe(n, Mt[e]) : e;
}
const me = class me extends Z {
  constructor() {
    super(...arguments), this.source = "", this.readOnly = !1;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.cancel();
  }
  cancel() {
    var e;
    (e = this.request) == null || e.controller.abort(), this.request = void 0, this.result = void 0;
  }
  willUpdate() {
    var e, t;
    this.request && (this.readOnly || !((t = (e = this.hass) == null ? void 0 : e.user) != null && t.is_admin) || this.request.source !== this.source || this.request.connection !== this.hass.connection) && this.cancel();
  }
  renderOnDemand() {
    var i;
    const e = this.hass;
    if (!this.isConnected || this.readOnly || !((i = e == null ? void 0 : e.user) != null && i.is_admin) || !this.source.trim() || this.result && "status" in this.result && this.result.status === "template_chip_loading") return;
    this.cancel();
    const t = new AbortController();
    this.request = { source: this.source, connection: e.connection, controller: t }, this.result = { status: "template_chip_loading" }, this.load(e, this.source, t.signal);
  }
  async load(e, t, i) {
    try {
      const s = await e.fetchWithAuth("/api/template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template: t }),
        signal: i
      });
      if (i.aborted) return;
      if (!s.ok) {
        this.result = { status: s.status === 401 || s.status === 403 ? "template_chip_admin" : "template_chip_error" };
        return;
      }
      const o = await s.text();
      i.aborted || (this.result = { text: o });
    } catch {
      i.aborted || (this.result = { status: "template_chip_error" });
    }
  }
  render() {
    var s, o, r;
    const e = ((s = this.hass) == null ? void 0 : s.locale.language) ?? "en";
    if (this.readOnly || !((r = (o = this.hass) == null ? void 0 : o.user) != null && r.is_admin))
      return u`<span role="status">${f(e, this.readOnly ? "template_chip_read_only" : "template_chip_admin")}</span>`;
    const t = this.result, i = t && "status" in t && t.status === "template_chip_loading";
    return u`<button type="button" ?disabled=${!!i} @click=${this.renderOnDemand}>${f(e, "template_chip_render")}</button>
      <span role="status">${t ? "text" in t ? t.text : f(e, t.status) : d}</span>`;
  }
};
me.properties = { hass: { attribute: !1 }, source: { attribute: !1 }, readOnly: { attribute: !1 }, result: { state: !0 } }, me.styles = fe`
    span{min-inline-size:0;overflow-wrap:anywhere}
    button{font:inherit;color:inherit;background:var(--sl-tile);border:1px solid var(--sl-divider);
      border-radius:var(--sl-chip-r);padding:4px 8px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--sl-accent);outline-offset:2px}
  `;
let Be = me;
customElements.define("scene-library-template-chip", Be);
const be = class be extends Z {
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
    return I(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  get imageQuality() {
    return this.option("appearance.image_quality", "thumb") === "card" ? "card" : "thumb";
  }
  savedImage(e) {
    var t;
    return Vt(e.uploads ?? ((t = e.custom) == null ? void 0 : t.uploads), this.imageQuality);
  }
  get canCreate() {
    return !this.readOnly && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get showTimer() {
    return !this.readOnly && this.option("timer.show_button", !0) && ["full", "room", "chips"].includes(this.option("view", "full"));
  }
  updated(e) {
    var t, i, s, o, r;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((i = this.target) == null ? void 0 : i.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && (e.has("snapshot") || e.has("config") || e.has("hass") && !e.get("hass")))
      for (const c of Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {})) {
        const l = this.savedImage(c);
        !l || this.signingImages.has(l) || (((o = this.images[l]) == null ? void 0 : o.expires) ?? 0) > Date.now() || (this.signingImages.add(l), this.run(async () => {
          try {
            const p = await P(this.hass).call("upload/sign", { image: l });
            this.images = { ...this.images, [l]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(l);
          }
        }));
      }
    if (e.has("config")) {
      const c = this.option("view", "full"), l = ["full", "room"].includes(c) ? this.option("tabs.default", "scenes") : c;
      this.tab = l === "create" && !this.canCreate && !this.editScene ? "scenes" : l, this.toggleAttribute("fill-container", this.option("fill_container", !1)), this.toggleAttribute("no-motion", !this.option("appearance.animate", !0)), this.toggleAttribute("ha-theme-tokens", this.option("appearance.theme_tokens", "auto") === "ha");
      const p = this.option("appearance.corner_radius", "theme");
      typeof p == "string" && /^\d+(?:\.\d+)?px$/.test(p) ? this.style.setProperty("--sl-corner-radius", p) : this.style.removeProperty("--sl-corner-radius");
    }
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-Dvg_a-EX.js"), this.tab === "daylight" && import("./daylight-view-cOvQ5Qde.js"), this.tab === "create" && import("./create-view-Ci6qEwIh.js"), this.tab === "settings" && import("./settings-view-Biix3d7w.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const c = await fetch("/scene_library/catalog/effects.json");
      if (!c.ok) throw new Error(`HTTP ${c.status}`);
      this.effects = await c.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (r = this.unsubscribe) == null || r.call(this), this.subscription = this.hass.connection, P(this.hass).subscribe((c) => {
      this.snapshot = c;
    }).then((c) => {
      this.isConnected ? this.unsubscribe = c : c();
    }).catch((c) => {
      this.error = String(c), this.subscription = void 0;
    }), this.run(async () => {
      const c = await P(this.hass).call("catalog/search");
      this.catalog = new Map(c.map((l) => [l.id, l])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const c = this.target.id, l = ++this.recommendationVersion;
      this.recommendationTarget = c, this.recommended = [], this.run(async () => {
        var g;
        const p = await P(this.hass).call("catalog/recommend", { target_id: c });
        l === this.recommendationVersion && ((g = this.target) == null ? void 0 : g.id) === c && (this.recommended = p);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => P(this.hass).call("target/use", { target: this.target.target })));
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
      var o;
      ((o = this.target) == null ? void 0 : o.id) === i.id && this.control(() => Le(t, i.target, s()));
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
    if (this.readOnly || !this.hass || !this.canEditScene(e)) throw new Error(f((i = this.hass) == null ? void 0 : i.locale.language, "scene_edit_unavailable"));
    const t = JSON.stringify(this.target.target);
    await import("./create-view-Ci6qEwIh.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((s = this.target) == null ? void 0 : s.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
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
      return Nt(e, {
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
    const s = L(e, t), o = this.option("tile_style", "round"), r = o === "mushroom" || o === "picture" ? o : "round", c = e.type === "effect" || !!((b = e.palette) != null && b.length), l = !this.readOnly && c && this.option("show_play", !0), p = {
      speed: this.option("speed", 3),
      brightness: this.option("brightness", 100),
      brightness_mode: this.option("brightness_mode", "scene")
    }, g = this.option("dynamic", !1), h = ($) => this.action({ action: "scene-library", sl_action: $, data: p }, e.id);
    return u`<div class=${`scene-tile standalone-scene ${r}${l ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => h(g ? "play" : "activate")}>
        <span class="scene-picture" style=${`background:${zt(e, this.imageQuality)}`}></span><span>${s}</span>
      </button>
      ${l ? u`<button class="play-overlay" aria-label=${`${f(t, "play")} ${s}`}
        @click=${() => h("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
      ${c && (l || g) ? this.copyButton(`${f(t, "copy_play")}: ${s}`, "scene_library.play", i, () => ({ scene: e.id, ...p })) : d}
    </div>`;
  }
  recentScenesTemplate(e, t, i) {
    var l, p, g, h, b, $;
    const s = e.locale.language, o = Object.values(((l = this.snapshot) == null ? void 0 : l.savedScenes) ?? {}), r = JSON.stringify(Object.entries(t.target).sort(([m], [S]) => m.localeCompare(S))), c = /* @__PURE__ */ new Map();
    for (const m of ((p = this.snapshot) == null ? void 0 : p.recentScenes) ?? []) {
      const S = (g = this.catalog) == null ? void 0 : g.get(m);
      if (S) c.set(m, L(S, s));
      else {
        const A = o.filter((M) => M.id === m || M.custom && M.scene === m);
        if (A.length !== 1) continue;
        const E = A[0];
        if (JSON.stringify(Object.entries(E.target).sort(([M], [$e]) => M.localeCompare($e))) !== r) continue;
        const w = (h = this.catalog) == null ? void 0 : h.get(E.scene), z = ($ = (b = E.custom) == null ? void 0 : b.name) == null ? void 0 : $[s.startsWith("nl") ? "nl" : "en"], T = E.name || z || w && L(w, s);
        T && c.set(E.id, T);
      }
      if (c.size === 6) break;
    }
    return c.size ? u`<section class="recent-scenes" slot=${i ? d : "recent-scenes"} aria-label=${f(s, "recent_home_scenes")}>
      <h3>${f(s, "recent_home_scenes")}</h3>
      <ul class="row">${[...c].map(([m, S]) => u`<li>${i && !this.readOnly ? u`
        <button class="chip" @click=${() => {
      var A;
      ((A = this.target) == null ? void 0 : A.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, m);
    }}>${S}</button>` : u`<span class="chip">${S}</span>`}</li>`)}</ul>
    </section>` : d;
  }
  chipsTemplate(e, t, i) {
    var b, $;
    if (!this.option("chips.show", !0)) return d;
    const s = e.locale.language, o = t.lights.map((m) => {
      var S, A;
      return (A = (S = this.snapshot) == null ? void 0 : S.lightOwner[m]) == null ? void 0 : A.kind;
    }).filter((m) => !!m), r = o.reduce((m, S) => o.filter((A) => A === S).length > o.filter((A) => A === m).length ? S : m, ""), c = o.filter((m) => m === "manual").length, l = Object.values(((b = this.snapshot) == null ? void 0 : b.daylightProfiles) ?? {}).find((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), p = Object.values((($ = this.snapshot) == null ? void 0 : $.timers) ?? {}).filter((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), g = (m, S, A, E) => this.readOnly || !A ? u`<span class="chip"><ha-icon icon=${S}></ha-icon>${m}</span>` : u`<button type="button" class="chip" aria-pressed=${E === void 0 ? d : String(E)} @click=${A}><ha-icon icon=${S}></ha-icon>${m}</button>`, h = this.option("chips.items", ["mode", "now_playing"]).map((m, S, A) => {
      var E;
      switch (m) {
        case "mode":
          return u`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r ? J(s, r) : f(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((E = this.snapshot) == null ? void 0 : E.runningState) ?? {}).filter((w) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(w.target) === JSON.stringify(t.target)).map((w) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
            <button aria-label=${`${f(s, "stop")} ${w.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: w.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${w.scene}</button>` : u`<span class="chip">${w.scene}</span>`);
        case "manual":
          return c ? g(`${J(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : d;
        case "scene":
          return i ? u`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : d;
        case "target":
          return u`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return g(f(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), l == null ? void 0 : l.enabled);
        case "sleep":
          return g(f(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), l == null ? void 0 : l.sleep);
        case "effect":
          return g(f(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "action": {
          const w = this.option("chips.action.label", "") || J(s, "action"), z = this.option("chips.action.icon", "") || "mdi:gesture-tap", T = this.option("chips.action.tap_action", { action: "none" });
          return g(w, z, typeof T.action == "string" && T.action !== "none" ? () => this.action(T) : void 0);
        }
        case "template": {
          const w = I(this.config, "chips.template.content");
          return S === A.indexOf("template") && typeof w == "string" && w.trim() ? u`<scene-library-template-chip class="chip" .hass=${e} .source=${w} .readOnly=${this.readOnly}></scene-library-template-chip>` : d;
        }
        case "timer":
          return p.map((w) => u`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${J(s, "timer")}: <time datetime=${w.ends_at}>${new Date(w.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const w = (l == null ? void 0 : l.lux_sensor) && e.states[l.lux_sensor];
          return w ? u`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${w.state} ${String(w.attributes.unit_of_measurement ?? "lx")}</span>` : d;
        }
        default:
          return d;
      }
    });
    return u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${h}</div>`;
  }
  async openGallery() {
    await import("./gallery-Dvg_a-EX.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-cOvQ5Qde.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-Ci6qEwIh.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, i) {
    var g;
    const s = this.option("timer.presets", [5, 15, 30, 60]), o = Array.isArray(s) ? [...new Set(s.filter((h) => typeof h == "number" && Number.isFinite(h) && h >= 0.01 && h <= 1440))] : [], r = this.option("timer.end_action", "flash");
    if (!this.showTimer || !o.length || !qt.includes(r)) return d;
    const c = e.locale.language, l = (h) => f(c, h), p = r === "scene" ? new Map([
      ...[...((g = this.catalog) == null ? void 0 : g.values()) ?? []].map((h) => [h.id, L(h, c)]),
      ...i.map((h) => {
        var $;
        const b = ($ = this.catalog) == null ? void 0 : $.get(h.scene);
        return [h.id, h.name ?? (b ? L(b, c) : h.id)];
      })
    ]) : void 0;
    return Me(t.id, u`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${l("timer")}</summary>
      <form class="row" @submit=${(h) => {
      var E, w, z;
      h.preventDefault();
      const b = h.currentTarget, $ = Number((E = h.submitter) == null ? void 0 : E.getAttribute("value")), m = new FormData(b), S = m.get("scene");
      if (!this.showTimer || ((w = this.target) == null ? void 0 : w.id) !== t.id || !o.includes($) || p && (typeof S != "string" || !p.has(S))) return;
      const A = {
        minutes: $,
        end_action: r,
        ...r === "scene" && typeof S == "string" ? { scene: S } : {},
        ...r === "colour" ? { colour: m.get("colour") } : {}
      };
      if (((z = h.submitter) == null ? void 0 : z.getAttribute("name")) === "copy") {
        this.control(() => Le("scene_library.light_timer", t.target, A));
        return;
      }
      this.control(async () => {
        var M;
        await Nt(
          { action: "scene-library", sl_action: "timer", ...A },
          { hass: e, target: t.target, scene: typeof S == "string" ? S : void 0, host: this }
        );
        const T = b.closest("details");
        T && (T.open = !1, (M = T.querySelector("summary")) == null || M.focus());
      });
    }}>
        ${p != null && p.size ? u`<label>${l("scene")} <select name="scene" required>
          <option value=""></option>${[...p].map(([h, b]) => u`<option value=${h}>${b}</option>`)}
        </select></label>` : d}
        ${r === "colour" ? u`<label>${l("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", Ve)}>
        </label>` : d}
        ${p && !p.size ? u`<span>${l("no_scenes")}</span>` : o.map((h) => {
      const b = `${l("copy_timer")}: ${h} ${l("minutes")}`;
      return u`<span class="row"><button type="submit" value=${h}>${h} ${l("minutes")}</button>
            <button type="submit" name="copy" value=${h} aria-label=${b} title=${b}>
              <ha-icon icon="mdi:content-copy"></ha-icon></button></span>`;
    })}
      </form>
    </details>`);
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => P(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-DZnT8urI.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return d;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), o = t.lights.map((h) => e.states[h]).filter((h) => h), r = Math.max(...o.map((h) => Number(h.attributes.min_color_temp_kelvin ?? 2e3)).filter((h) => Number.isFinite(h)), 2e3), c = Math.min(...o.map((h) => Number(h.attributes.max_color_temp_kelvin ?? 6500)).filter((h) => Number.isFinite(h)), 6500), l = o.map((h) => Number(h.attributes.color_temp_kelvin)).find((h) => Number.isFinite(h)) ?? 3e3, p = u`${i.includes("brightness") ? u`<label>${f(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${f(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(h) => {
      this.brightness = Number(h.target.value), this.control(() => P(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : d}
      ${i.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${c} aria-label="Kelvin" .value=${String(l)}
        @change=${(h) => {
      const b = Number(h.target.value);
      this.control(() => P(e).call("light/control", { target: t.target, kelvin: b }));
    }}></label>` : d}
      ${i.includes("color") ? u`<label>${f(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${f(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(h) => {
      const b = h.target.value;
      this.baseColour = b, this.control(() => P(e).call("light/control", { target: t.target, colour: b }));
    }}></label>` : d}
      ${i.includes("speed") ? u`<label>${f(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${f(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(h) => {
      this.speed = Number(h.target.value), this.control(() => P(e).call("runner/speed", { target: t.target, speed: this.speed }));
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
    var nt, at, ot, rt, lt, ct, ht, dt, ut, pt, gt, mt, bt, ft, yt, _t;
    const e = this.hass, t = this.target;
    if (!e) return d;
    const i = (a) => f(e.locale.language, a), s = this.option("view", "full"), o = s === "chips", r = ["scenes", "full", "room"].includes(s) && ["scenes", "room"].includes(this.tab), c = s === "scene" ? (nt = this.catalog) == null ? void 0 : nt.get(this.option("scene", "")) : void 0, l = Object.values(((at = this.snapshot) == null ? void 0 : at.runningState) ?? {}).find((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), p = l && Object.values(((ot = this.snapshot) == null ? void 0 : ot.savedScenes) ?? {}).find((a) => (a.id === l.scene || a.scene === l.scene) && JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), g = p == null ? void 0 : p.custom, h = l && (g ?? ((rt = this.catalog) == null ? void 0 : rt.get((p == null ? void 0 : p.scene) ?? l.scene))), b = l && ((p == null ? void 0 : p.name) ?? (h == null ? void 0 : h.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? l.scene), $ = ((t == null ? void 0 : t.lights) ?? []).map((a) => e.states[a]).filter((a) => a), m = this.option("header.secondary_info", "scene_state"), S = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((a) => {
      var y, v;
      return (v = (y = this.snapshot) == null ? void 0 : y.lightOwner[a]) == null ? void 0 : v.kind;
    }).filter((a) => !!a))], A = $.map((a) => Number(a.attributes.brightness)).filter((a) => Number.isFinite(a)), E = $.map((a) => Number(a.attributes.color_temp_kelvin)).filter((a) => Number.isFinite(a)), w = m === "scene_state" ? i(l ? "playing" : "idle") : m === "owner" ? S.join(", ") : m === "brightness" && A.length ? `${Math.round(A.reduce((a, y) => a + y, 0) / A.length / 255 * 100)}%` : m === "kelvin" && E.length ? `${Math.round(E.reduce((a, y) => a + y, 0) / E.length)} K` : m === "lights_on" ? `${$.filter((a) => a.state === "on").length}/${$.length} ${i("lights_on")}` : "", z = this.option("header.background", "gradient"), T = (lt = $.find((a) => Array.isArray(a.attributes.rgb_color))) == null ? void 0 : lt.attributes.rgb_color, M = (T == null ? void 0 : T.length) === 3 && T.every((a) => Number.isFinite(a) && a >= 0 && a <= 255) ? `rgba(${T.join(",")},0.24)` : "var(--sl-tile)", $e = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", Zt = (h == null ? void 0 : h.palette) ?? (h != null && h.kelvin && h.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Xt = z === "gradient" && h ? `background:linear-gradient(140deg,${Zt.join(",")});` : z === "tint" ? `background:linear-gradient(140deg,${M},var(--sl-tile));` : z === "photo" ? $e : z === "none" ? "background:none;" : "", Qt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Yt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), we = this.option("tabs.style", "icons"), Je = this.option("lights.include", []), ei = this.option("lights.exclude", []), q = this.option("scenes.source", "my_scenes"), Se = this.option("scenes.pinned", []), ke = Object.values(((ct = this.snapshot) == null ? void 0 : ct.savedScenes) ?? {}).filter((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((a, y) => (a.order ?? 1 / 0) - (y.order ?? 1 / 0)), We = q === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((a) => ({ id: a.id, scene: a.id, target: t.target })) : ke.filter((a) => {
      var y, v;
      return q === "favourites" ? ((y = this.snapshot) == null ? void 0 : y.favourites.includes(a.scene)) || ((v = this.snapshot) == null ? void 0 : v.favourites.includes(a.id)) : q === "pinned" ? Se.includes(a.scene) || Se.includes(a.id) : !0;
    }).filter((a) => {
      var y;
      return !!(a.custom || (y = this.catalog) != null && y.has(a.scene));
    }), xe = q === "recommended" ? new Map(this.recommended.map((a) => [a.id, a])) : this.catalog;
    q === "pinned" && We.sort((a, y) => {
      const v = (H) => Math.min(...[H.id, H.scene].map((j) => {
        const N = Se.indexOf(j);
        return N < 0 ? 1 / 0 : N;
      }));
      return v(a) - v(y);
    });
    const de = this.option("scenes.columns", 4), Ze = this.option("scenes.rows", 2), Xe = de > 0 && Ze > 0 ? de * Ze : 1 / 0, Ae = !this.readOnly && this.option("scenes.show_daylight_tile", !0), Qe = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(Ae) < Xe, ti = We.filter((a) => {
      var y, v;
      return this.option("scenes.show_recipes", !0) || ((v = (y = this.catalog) == null ? void 0 : y.get(a.scene)) == null ? void 0 : v.category) !== "everyday";
    }).slice(0, Math.max(0, Xe - Number(Ae) - Number(Qe))), Ye = this.option("header.icon_type", "photo"), Ce = this.option("header.icon_color", "auto"), ii = Ce !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(Ce) ? `--header-icon-rgb:var(--rgb-${Ce}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", Oe = Ye === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", F = Object.values(((ht = this.snapshot) == null ? void 0 : ht.savedScenes) ?? {}).find((a) => a.id === this.editScene), C = (F == null ? void 0 : F.custom) ?? (F ? (dt = this.catalog) == null ? void 0 : dt.get(F.scene) : void 0), si = (C == null ? void 0 : C.type) === "effect" || !!((ut = C == null ? void 0 : C.palette) != null && ut.length), et = (C == null ? void 0 : C.type) !== "daylight" && (C == null ? void 0 : C.type) !== "routine", ni = et && (C == null ? void 0 : C.type) !== "effect", tt = (C == null ? void 0 : C.type) !== "effect" && !!((pt = C == null ? void 0 : C.palette) != null && pt.length), ai = tt && !!(C != null && C.spread), it = this.option("show_target_switcher", "auto"), Ee = this.option("target_switcher_style", "pills"), Te = ((gt = this.snapshot) == null ? void 0 : gt.targets) ?? [], oi = !Object.keys(this.option("target", {})).length && (it === "always" || it === "auto" && Te.length > 1), st = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), ri = () => this.action(this.option("header.hold_action", { action: "more-info" })), li = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), ci = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", je = this.option("density", "comfortable"), hi = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      je === "compact" || je === "spacious" ? je : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return u`<main class=${hi}>
      ${oi ? u`
      <nav class=${`target-switcher target-${Ee}`} aria-label=${i("target")}>
        ${Ee === "dropdown" ? u`<select aria-label=${i("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
          @change=${(a) => {
      this.selected = a.target.value;
    }}>
          ${Te.map((a) => u`<option value=${a.id}>${a.name}</option>`)}</select>` : Te.map((a) => u`<button aria-label=${a.name} title=${a.name} aria-pressed=${a.id === (t == null ? void 0 : t.id)}
            @click=${() => {
      this.selected = a.id;
    }}>${Ee === "avatars" ? a.name.trim().charAt(0).toLocaleUpperCase(e.locale.language) : a.name}</button>`)}
      </nav>
      ` : d}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : d}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${z}`} style=${Xt}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(a) => this.startGesture("header", a, ri)}
          @pointermove=${(a) => this.moveGesture(a)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(a) => a.preventDefault()}
          @click=${(a) => this.clickGesture("header", a, st, ci)}
          @dblclick=${() => this.doubleGesture("header", li)}
          @keydown=${(a) => {
      (a.key === "Enter" || a.key === " ") && (a.preventDefault(), st());
    }}>
        ${Ye !== "none" ? u`<span class=${`header-shape ${Oe ? "has-photo" : ""}`} style=${ii + Oe}>${Oe ? d : u`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : d}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? u`<h2>${this.option("header.primary_info", "name") === "scene" ? b ?? "" : this.option("header.name", "") || t.name}</h2>` : d}
        ${m !== "none" && w ? u`<span class="header-secondary" data-info=${m}>${w}</span>` : d}
        </div></div><div class="row">
        ${s !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${i("play")} ${b ?? ""}`} ?disabled=${!l}
          @click=${() => l && this.action({ action: "scene-library", sl_action: "play" }, (p == null ? void 0 : p.id) ?? l.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${i("power")} @click=${() => void this.control(() => P(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(a) => {
      this.brightness = Number(a.target.value), this.control(() => P(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : d}
        </header>` : d}
        ${this.chipsTemplate(e, t, b)}
        ${this.timerTemplate(e, t, ke)}
        ${!o && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? u`<nav class=${`tabs ${we} ${this.option("tabs.position", "top")}`}>
          ${Yt.map((a) => Qt.find((y) => y.id === a)).filter((a) => a && (this.canCreate || a.id !== "create")).map((a) => u`<button aria-label=${i(a.id)} aria-pressed=${this.tab === a.id}
              @click=${() => {
      this.tab = a.id;
    }}><ha-icon icon=${a.icon}></ha-icon>
              ${we === "icons" ? d : u`<span>${i(a.id)}</span>`}</button>`)}
          ${this.readOnly ? d : u`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${we === "icons" ? d : u`<span>${i("settings")}</span>`}</button>`}</nav>` : d}
        ${this.canCreate && !o && ["full", "room"].includes(s) ? u`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${r ? u`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${de ? `repeat(${de},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${Ae ? u`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("daylight")}</span>` : d}</button>` : d}
          ${ti.map((a) => {
      var ue, ee, te;
      const v = a.custom ?? (xe == null ? void 0 : xe.get(a.scene));
      if (!v) return d;
      const H = this.savedImage(a), j = H && this.images[H] ? `url(${JSON.stringify(this.images[H].url)}) center/cover` : zt(v, this.imageQuality), N = a.name ?? L(v, e.locale.language), Y = a.brightness_mode === "only_on" ? "only_on" : "scene";
      return u`<div class="scene-tile"><button class="scene" data-scene-id=${a.id} ?disabled=${this.readOnly} aria-label=${a.name ?? L(v, e.locale.language)}
            aria-pressed=${Object.values(((ue = this.snapshot) == null ? void 0 : ue.runningState) ?? {}).some((k) => (k.scene === v.id || k.scene === a.id) && JSON.stringify(k.target) === JSON.stringify(t.target))}
            @pointerdown=${(k) => this.startGesture(`scene:${a.id}`, k, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), a))}
            @pointermove=${(k) => this.moveGesture(k)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(k) => k.preventDefault()}
            @click=${(k) => this.clickGesture(`scene:${a.id}`, k, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), a), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${a.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), a))}>
            <span class="scene-picture" style=${`background:${j}`}><ha-icon icon=${v.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${a.name ?? L(v, e.locale.language)}</span>` : d}
          </button>${(ee = v.palette) != null && ee.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${i("play")} ${a.name ?? L(v, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, a.id)}><ha-icon icon="mdi:play"></ha-icon></button>
            ${this.copyButton(`${i("copy_play")}: ${N}`, "scene_library.play", t, () => ({ scene: a.id }))}
            ${v.palette.length > 1 ? Me(
        JSON.stringify([t.target, a.id]),
        Ki(
          e.locale.language,
          N,
          { speed: a.speed ?? 3, brightness: a.brightness ?? v.brightness },
          (k) => {
            var ie;
            ((ie = this.target) == null ? void 0 : ie.id) === t.id && this.action({
              action: "scene-library",
              sl_action: "play",
              data: { ...k, brightness_mode: Y }
            }, a.id);
          },
          (k) => {
            var ie;
            ((ie = this.target) == null ? void 0 : ie.id) === t.id && this.control(() => Le(
              "scene_library.play",
              t.target,
              { scene: a.id, ...k, brightness_mode: Y }
            ));
          }
        )
      ) : d}` : d}
            ${(te = this.snapshot) != null && te.favourites.includes(v.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : d}
            ${!this.readOnly && q !== "recommended" ? u`<button aria-label=${i("photo")} @click=${() => void this.run(() => this.openSceneEditor(a.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : d}</div>`;
    })}${Qe ? u`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("add")}</span>` : d}</button>` : d}</div>` : d}
        ${r ? this.recentScenesTemplate(e, t, !0) : d}
        ${c ? this.standaloneScene(c, e.locale.language, t) : d}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(mt = this.snapshot) == null ? void 0 : mt.targets} .savedScenes=${(bt = this.snapshot) == null ? void 0 : bt.savedScenes} .readOnly=${this.readOnly} .favourites=${(ft = this.snapshot) == null ? void 0 : ft.favourites} .config=${this.config}></scene-library-gallery>` : d}
        ${this.tab === "daylight" ? Me(t.id, u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : d}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${F} .sceneIds=${ke.map((a) => a.id)} .dynamicSupported=${si}
          .brightnessSupported=${et} .brightnessModeSupported=${ni}
          .shuffleSupported=${tt} .spatialSupported=${ai}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}>${this.recentScenesTemplate(e, t, !1)}</scene-library-create-view>` : d}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(yt = this.snapshot) == null ? void 0 : yt.savedScenes}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : d}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((a) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(a.id)).map((a) => {
      const y = a.name[e.locale.language.startsWith("nl") ? "nl" : "en"], v = (j) => ({
        effect: a.id,
        ...j ? { variant: j } : {},
        base_colour: this.baseColour,
        speed: this.speed,
        brightness: this.brightness
      }), H = (j) => void this.control(() => e.callService("scene_library", "effect", {
        target: t.target,
        ...v(j)
      }));
      return u`<div><button ?disabled=${this.readOnly} @click=${() => H()}><ha-icon icon="mdi:creation"></ha-icon>${y}</button>
            ${this.copyButton(`${i("copy_effect")}: ${y}`, "scene_library.effect", t, () => v())}
            ${this.option("effects.show_variants", !0) && a.variants.length ? u`<details><summary>${i("variants")}</summary>${a.variants.map((j) => {
        const N = J(e.locale.language, j);
        return u`<button ?disabled=${this.readOnly} @click=${() => H(j)}>${N}</button>
                ${this.copyButton(`${i("copy_effect")}: ${y} - ${N}`, "scene_library.effect", t, () => v(j))}`;
      })}</details>` : d}</div>`;
    })}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? u`<input type="color" aria-label=${i("colour")} .value=${this.baseColour} @input=${(a) => {
      this.baseColour = a.target.value;
    }}>` : d}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? u`<label>${i("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(a) => {
      this.speed = Number(a.target.value);
    }}></label>` : d}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? u`<label>${i("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(a) => {
      this.brightness = Number(a.target.value);
    }}></label>` : d}` : d}
        ${(this.tab === "lights" || s === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? u`
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((a) => (!Je.length || Je.includes(a)) && !ei.includes(a)).map((a) => {
      var ee, te;
      const y = e.states[a];
      if (!y) return d;
      const v = y.attributes.rgb_color, H = v ? `rgb(${v.join(",")})` : "var(--sl-accent)", j = (te = (ee = this.snapshot) == null ? void 0 : ee.lightOwner[a]) == null ? void 0 : te.kind, N = y.attributes.supported_color_modes ?? [], Y = N.some((k) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(k)) ? "colour" : N.includes("color_temp") ? "temperature" : N.includes("brightness") ? "brightness" : "power", ue = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[Y];
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${H}`}
            @pointerdown=${(k) => this.startHold(a, k)}
            @pointermove=${(k) => {
        this.pointerStart && Math.hypot(k.clientX - this.pointerStart.x, k.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(k) => k.preventDefault()}
            @click=${(k) => {
        if (this.heldLight === a) {
          this.heldLight = "";
          return;
        }
        this.lightAction(a, k.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${y.attributes.friendly_name ?? a}</span><span class="muted">${y.state}</span>
            ${j && this.option("lights.show_owner_badge", !0) ? u`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${J(e.locale.language, j)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[j] ?? "mdi:information-outline"}></ha-icon></span>` : d}
            ${this.option("lights.show_capability_badge", !0) ? u`<span class="light-badge capability" role="img" aria-label=${i(Y)}><ha-icon icon=${ue}></ha-icon></span>` : d}</button>`;
    })}</div>` : d}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : d}
      ${t && this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((_t = this.snapshot) == null ? void 0 : _t.recentColours) ?? [] : []} @sheet-close=${() => {
      var a;
      this.lightSheet = "", (a = this.sheetFocus) == null || a.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : d}
    </main>`;
  }
};
be.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, be.styles = [Ei, Gi, fe`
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
let Ie = be;
customElements.define("scene-library-room-view", Ie);
export {
  d as A,
  Qi as B,
  ve as C,
  Ve as D,
  Fi as E,
  es as P,
  as as S,
  qt as T,
  fe as a,
  u as b,
  P as c,
  J as d,
  f as e,
  os as f,
  ts as g,
  I as h,
  Z as i,
  L as j,
  rs as k,
  Gi as l,
  Bi as m,
  ss as n,
  zt as o,
  Me as p,
  Ki as q,
  is as r,
  ne as s,
  Ei as t,
  Ii as u,
  ns as v,
  Yi as w,
  Zi as x,
  Le as y,
  Xi as z
};
