/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Z = globalThis, ue = Z.ShadowRoot && (Z.ShadyCSS === void 0 || Z.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, pe = Symbol(), Re = /* @__PURE__ */ new WeakMap();
let tt = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== pe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ue && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = Re.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Re.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const _t = (i) => new tt(typeof i == "string" ? i : i + "", void 0, pe), st = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, n, o) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + i[o + 1], i[0]);
  return new tt(t, i, pe);
}, vt = (i, e) => {
  if (ue) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), n = Z.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = t.cssText, i.appendChild(s);
  }
}, De = ue ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return _t(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: $t, defineProperty: wt, getOwnPropertyDescriptor: St, getOwnPropertyNames: At, getOwnPropertySymbols: kt, getPrototypeOf: xt } = Object, E = globalThis, Ue = E.trustedTypes, Et = Ue ? Ue.emptyScript : "", oe = E.reactiveElementPolyfillSupport, B = (i, e) => i, ce = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? Et : null;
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
} }, it = (i, e) => !$t(i, e), Ie = { attribute: !0, type: String, converter: ce, reflect: !1, useDefault: !1, hasChanged: it };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), E.litPropertyMetadata ?? (E.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let N = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ie) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(e, s, t);
      n !== void 0 && wt(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: n, set: o } = St(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: n, set(r) {
      const c = n == null ? void 0 : n.call(this);
      o == null || o.call(this, r), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ie;
  }
  static _$Ei() {
    if (this.hasOwnProperty(B("elementProperties"))) return;
    const e = xt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(B("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(B("properties"))) {
      const t = this.properties, s = [...At(t), ...kt(t)];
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
      for (const n of s) t.unshift(De(n));
    } else e !== void 0 && t.push(De(e));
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
    return vt(e, this.constructor.elementStyles), e;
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
    var o;
    const s = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, s);
    if (n !== void 0 && s.reflect === !0) {
      const r = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : ce).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(n) : this.setAttribute(n, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, r;
    const s = this.constructor, n = s._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const c = s.getPropertyOptions(n), l = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((o = c.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? c.converter : ce;
      this._$Em = n;
      const g = l.fromAttribute(t, c.type);
      this[n] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(n)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, n = !1, o) {
    var r;
    if (e !== void 0) {
      const c = this.constructor;
      if (n === !1 && (o = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? it)(o, t) || s.useDefault && s.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: n, wrapped: o }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), o !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [o, r] of n) {
        const { wrapped: c } = r, l = this[o];
        c !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, r, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((n) => {
        var o;
        return (o = n.hostUpdate) == null ? void 0 : o.call(n);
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
N.elementStyles = [], N.shadowRootOptions = { mode: "open" }, N[B("elementProperties")] = /* @__PURE__ */ new Map(), N[B("finalized")] = /* @__PURE__ */ new Map(), oe == null || oe({ ReactiveElement: N }), (E.reactiveElementVersions ?? (E.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, Be = (i) => i, X = K.trustedTypes, Ke = X ? X.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, nt = "$lit$", x = `lit$${Math.random().toFixed(9).slice(2)}$`, ot = "?" + x, Ct = `<${ot}>`, P = document, F = () => P.createComment(""), V = (i) => i === null || typeof i != "object" && typeof i != "function", ge = Array.isArray, Ot = (i) => ge(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", ae = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, We = /-->/g, Fe = />/g, C = RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ve = /'/g, Ge = /"/g, at = /^(?:script|style|textarea|title)$/i, rt = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), u = rt(1), Jt = rt(2), H = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), qe = /* @__PURE__ */ new WeakMap(), O = P.createTreeWalker(P, 129);
function lt(i, e) {
  if (!ge(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ke !== void 0 ? Ke.createHTML(e) : e;
}
const Tt = (i, e) => {
  const t = i.length - 1, s = [];
  let n, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = U;
  for (let c = 0; c < t; c++) {
    const l = i[c];
    let g, p, d = -1, y = 0;
    for (; y < l.length && (r.lastIndex = y, p = r.exec(l), p !== null); ) y = r.lastIndex, r === U ? p[1] === "!--" ? r = We : p[1] !== void 0 ? r = Fe : p[2] !== void 0 ? (at.test(p[2]) && (n = RegExp("</" + p[2], "g")), r = C) : p[3] !== void 0 && (r = C) : r === C ? p[0] === ">" ? (r = n ?? U, d = -1) : p[1] === void 0 ? d = -2 : (d = r.lastIndex - p[2].length, g = p[1], r = p[3] === void 0 ? C : p[3] === '"' ? Ge : Ve) : r === Ge || r === Ve ? r = C : r === We || r === Fe ? r = U : (r = C, n = void 0);
    const b = r === C && i[c + 1].startsWith("/>") ? " " : "";
    o += r === U ? l + Ct : d >= 0 ? (s.push(g), l.slice(0, d) + nt + l.slice(d) + x + b) : l + x + (d === -2 ? c : b);
  }
  return [lt(i, o + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class G {
  constructor({ strings: e, _$litType$: t }, s) {
    let n;
    this.parts = [];
    let o = 0, r = 0;
    const c = e.length - 1, l = this.parts, [g, p] = Tt(e, t);
    if (this.el = G.createElement(g, s), O.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (n = O.nextNode()) !== null && l.length < c; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const d of n.getAttributeNames()) if (d.endsWith(nt)) {
          const y = p[r++], b = n.getAttribute(d).split(x), j = /([.?@])?(.*)/.exec(y);
          l.push({ type: 1, index: o, name: j[2], strings: b, ctor: j[1] === "." ? jt : j[1] === "?" ? Nt : j[1] === "@" ? zt : Q }), n.removeAttribute(d);
        } else d.startsWith(x) && (l.push({ type: 6, index: o }), n.removeAttribute(d));
        if (at.test(n.tagName)) {
          const d = n.textContent.split(x), y = d.length - 1;
          if (y > 0) {
            n.textContent = X ? X.emptyScript : "";
            for (let b = 0; b < y; b++) n.append(d[b], F()), O.nextNode(), l.push({ type: 2, index: ++o });
            n.append(d[y], F());
          }
        }
      } else if (n.nodeType === 8) if (n.data === ot) l.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = n.data.indexOf(x, d + 1)) !== -1; ) l.push({ type: 7, index: o }), d += x.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const s = P.createElement("template");
    return s.innerHTML = e, s;
  }
}
function M(i, e, t = i, s) {
  var r, c;
  if (e === H) return e;
  let n = s !== void 0 ? (r = t._$Co) == null ? void 0 : r[s] : t._$Cl;
  const o = V(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== o && ((c = n == null ? void 0 : n._$AO) == null || c.call(n, !1), o === void 0 ? n = void 0 : (n = new o(i), n._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = n : t._$Cl = n), n !== void 0 && (e = M(i, n._$AS(i, e.values), n, s)), e;
}
class Pt {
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
    const { el: { content: t }, parts: s } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? P).importNode(t, !0);
    O.currentNode = n;
    let o = O.nextNode(), r = 0, c = 0, l = s[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let g;
        l.type === 2 ? g = new q(o, o.nextSibling, this, e) : l.type === 1 ? g = new l.ctor(o, l.name, l.strings, this, e) : l.type === 6 && (g = new Ht(o, this, e)), this._$AV.push(g), l = s[++c];
      }
      r !== (l == null ? void 0 : l.index) && (o = O.nextNode(), r++);
    }
    return O.currentNode = P, n;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class q {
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
    e = M(this, e, t), V(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== H && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ot(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && V(this._$AH) ? this._$AA.nextSibling.data = e : this.T(P.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: s } = e, n = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = G.createElement(lt(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === n) this._$AH.p(t);
    else {
      const r = new Pt(n, this), c = r.u(this.options);
      r.p(t), this.T(c), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = qe.get(e.strings);
    return t === void 0 && qe.set(e.strings, t = new G(e)), t;
  }
  k(e) {
    ge(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, n = 0;
    for (const o of e) n === t.length ? t.push(s = new q(this.O(F()), this.O(F()), this, this.options)) : s = t[n], s._$AI(o), n++;
    n < t.length && (this._$AR(s && s._$AB.nextSibling, n), t.length = n);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const n = Be(e).nextSibling;
      Be(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class Q {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, n, o) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = n, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = h;
  }
  _$AI(e, t = this, s, n) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = M(this, e, t, 0), r = !V(e) || e !== this._$AH && e !== H, r && (this._$AH = e);
    else {
      const c = e;
      let l, g;
      for (e = o[0], l = 0; l < o.length - 1; l++) g = M(this, c[s + l], t, l), g === H && (g = this._$AH[l]), r || (r = !V(g) || g !== this._$AH[l]), g === h ? e = h : e !== h && (e += (g ?? "") + o[l + 1]), this._$AH[l] = g;
    }
    r && !n && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class jt extends Q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Nt extends Q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class zt extends Q {
  constructor(e, t, s, n, o) {
    super(e, t, s, n, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = M(this, e, t, 0) ?? h) === H) return;
    const s = this._$AH, n = e === h && s !== h || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, o = e !== h && (s === h || n);
    n && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ht {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    M(this, e);
  }
}
const re = K.litHtmlPolyfillSupport;
re == null || re(G, q), (K.litHtmlVersions ?? (K.litHtmlVersions = [])).push("3.3.3");
const Mt = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let n = s._$litPart$;
  if (n === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = n = new q(e.insertBefore(F(), o), o, void 0, t ?? {});
  }
  return n._$AI(i), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis;
class W extends N {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Mt(t, this.renderRoot, this.renderOptions);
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
    return H;
  }
}
var et;
W._$litElement$ = !0, W.finalized = !0, (et = T.litElementHydrateSupport) == null || et.call(T, { LitElement: W });
const le = T.litElementPolyfillSupport;
le == null || le({ LitElement: W });
(T.litElementVersions ?? (T.litElementVersions = [])).push("4.2.2");
const Lt = st`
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
class Rt {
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
const Je = /* @__PURE__ */ new WeakMap();
function A(i) {
  let e = Je.get(i.connection);
  return e || (e = new Rt(i), Je.set(i.connection, e)), e.update(i), e;
}
const Dt = {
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
}, Ut = {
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
function w(i, e) {
  return (i != null && i.startsWith("nl") ? Ut : Dt)[e];
}
const It = {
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
function Zt(i, e) {
  var t;
  return ((t = It[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
const Bt = {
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
}, Kt = {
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
function Xt(i, e) {
  var t;
  return ((t = Bt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function Yt(i, e) {
  var t;
  return ((t = Kt[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
function J(i, e) {
  return e.startsWith("nl") ? i.name.nl : i.name.en;
}
function Ze(i) {
  return i.image.files.thumb ? `url("/scene_library/catalog/${i.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(i.palette ?? (i.kelvin && i.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function Qt(i, e = /* @__PURE__ */ new Date()) {
  if (!i.season) return !1;
  const [t, s] = i.season.split("/"), n = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= s ? t <= n && n <= s : n >= t || n <= s;
}
const ct = [];
function $(i, e, t, s, n, o, r, c) {
  ct.push({
    path: i,
    section: i.includes(".") ? i.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: s, nl: n },
    options: o,
    min: r,
    max: c
  });
}
const m = (i, e, t, s, n) => $(i, e, "select", s, n, t), f = (i, e, t, s) => $(i, e, "toggle", t, s), k = (i, e, t, s, n) => $(i, e, "list", t, s, n), ee = (i, e, t, s = "") => $(i, s, "text", e, t), he = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
$("target", {}, "target", "Target", "Doel");
m("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
m("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
m("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
m("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
m("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
ee("header.name", "Name", "Naam");
ee("header.icon", "Icon", "Pictogram");
m("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
ee("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
m("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
m("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
m("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [i, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${i}`, !0, e, t);
$("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
$("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
$("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
m("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
k("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
m("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
m("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
m("tabs.default", "scenes", he, "Default tab", "Starttabblad");
k("tabs.items", he, "Tabs", "Tabbladen", he);
m("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
$("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [i, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) f(`scenes.${i}`, !0, e, t);
m("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
m("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
$("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
$("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
m("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
m("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
m("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
m("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [i, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) f(`daylight.${i}`, !0, e, t);
m("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
k("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [i, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${i}`, !0, e, t);
k("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
k("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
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
m("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
k("lights.include", [], "Include lights", "Lampen opnemen");
k("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [i, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${i}`, !0, e, t);
m("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
m("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
k("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
m("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
m("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
k("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
m("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
m("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
ee("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
m("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
f("appearance.animate", !0, "Animation", "Animatie");
m("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
f("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
f("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
f("access.read_only", !1, "Read only", "Alleen lezen");
$("scene", "", "scene", "Scene", "Scene");
f("show_play", !0, "Play button", "Afspeelknop");
f("dynamic", !1, "Dynamic", "Dynamisch");
$("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
$("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
m("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
m("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
f("show_header", !0, "Show header", "Kop tonen");
f("show_lights", !0, "Show lights", "Lampen tonen");
const te = ct, es = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function z(i, e) {
  let t = i;
  for (const s of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[s];
  }
  return t;
}
function I(i, e, t) {
  const s = e.split("."), n = structuredClone(i);
  let o = n;
  for (const r of s.slice(0, -1)) {
    const c = o[r];
    (!c || typeof c != "object" || Array.isArray(c)) && (o[r] = {}), o = o[r];
  }
  return o[s.at(-1)] = t, n;
}
function ht(i) {
  let e = structuredClone(i);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = I(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = z(e, "chips.items"), s = Array.isArray(t) ? t : ["mode"];
    e = I(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((n) => n !== "now_playing")), delete e.show_now_playing;
  }
  return z(e, "scenes.columns") === "auto" && (e = I(e, "scenes.columns", 0)), z(e, "scenes.rows") === "auto" && (e = I(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function ts(i) {
  let e = ht(i);
  for (const t of te) z(e, t.path) === void 0 && (e = I(e, t.path, structuredClone(t.default)));
  return e;
}
function ss(i) {
  const e = ht(i);
  function t(s, n = "") {
    const o = {};
    for (const [r, c] of Object.entries(s)) {
      const l = n ? `${n}.${r}` : r, g = te.find((p) => p.path === l);
      if (!(g && JSON.stringify(c) === JSON.stringify(g.default)))
        if (!g && c && typeof c == "object" && !Array.isArray(c)) {
          const p = t(c, l);
          Object.keys(p).length && (o[r] = p);
        } else o[r] = c;
    }
    return o;
  }
  return t(e);
}
function Wt(i, e = "") {
  return Object.entries(i).flatMap(([t, s]) => {
    const n = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(n) || te.some((o) => o.path === n) ? [] : s && typeof s == "object" && !Array.isArray(s) ? Wt(s, n) : [n];
  });
}
function is(i) {
  return te.flatMap((e) => {
    var s;
    const t = z(i, e.path);
    return t === void 0 ? [] : e.control === "select" && !((s = e.options) != null && s.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const ns = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function Ft(i, e) {
  var g;
  const { hass: t, target: s, host: n } = e, o = (g = t.locale) == null ? void 0 : g.language;
  if (i.confirmation && !window.confirm(typeof i.confirmation == "string" ? i.confirmation : w(o, "confirm_action"))) return;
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
    const p = new URL(String(i.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(w(o, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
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
    const [p, d] = String(i.perform_action ?? "").split(".");
    if (!p || !d) throw new Error(w(o, "domain_service"));
    await t.callService(p, d, { ...i.data ?? {}, ...i.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(w(o, "unsupported_action"));
  const c = i.sl_action, l = String(i.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: s, scene: l, ...i.data ?? {} });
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
    if (!p.length) throw new Error(w(o, "no_scenes"));
    await t.callService("scene_library", "activate", { target: s, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    n.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : i.sheet, scene: l, entity: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(w(o, "unsupported_sl_action"));
}
const Xe = {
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
}, Ye = {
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
}, Qe = {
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
function me(i, e) {
  return e[i.startsWith("nl") ? 1 : 0];
}
function Vt(i, e) {
  return Xe[e] ? me(i, Xe[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function os(i, e) {
  return Ye[e] ? me(i, Ye[e]) : e;
}
function as(i, e) {
  return Qe[e] ? me(i, Qe[e]) : e;
}
const Y = class Y extends W {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "";
  }
  get target() {
    var t, s, n;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((o) => JSON.stringify(o.target) === JSON.stringify(e)) : ((s = this.snapshot) == null ? void 0 : s.targets.find((o) => o.id === this.selected)) ?? ((n = this.snapshot) == null ? void 0 : n.targets[0]);
  }
  option(e, t) {
    return z(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t, s, n, o, r, c;
    if (this.hass && e.has("snapshot"))
      for (const l of Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {})) {
        const g = ((s = l.uploads) == null ? void 0 : s.thumb) ?? ((o = (n = l.custom) == null ? void 0 : n.uploads) == null ? void 0 : o.thumb);
        !g || this.signingImages.has(g) || (((r = this.images[g]) == null ? void 0 : r.expires) ?? 0) > Date.now() || (this.signingImages.add(g), this.run(async () => {
          try {
            const p = await A(this.hass).call("upload/sign", { image: g });
            this.images = { ...this.images, [g]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(g);
          }
        }));
      }
    if (e.has("config")) {
      const l = this.option("view", "full");
      this.tab = ["full", "room"].includes(l) ? this.option("tabs.default", "scenes") : l;
    }
    e.has("tab") && (this.tab === "gallery" && import("./gallery-D-iMGv4g.js"), this.tab === "daylight" && import("./daylight-view-BAkRUqXY.js"), this.tab === "create" && import("./create-view-DkaTIEf4.js"), this.tab === "settings" && import("./settings-view-k7ha9bEo.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const l = await fetch("/scene_library/catalog/effects.json");
      if (!l.ok) throw new Error(`HTTP ${l.status}`);
      this.effects = await l.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && ((c = this.unsubscribe) == null || c.call(this), this.subscription = this.hass.connection, A(this.hass).subscribe((l) => {
      this.snapshot = l;
    }).then((l) => {
      this.isConnected ? this.unsubscribe = l : l();
    }).catch((l) => {
      this.error = String(l), this.subscription = void 0;
    }), this.run(async () => {
      const l = await A(this.hass).call("catalog/search");
      this.catalog = new Map(l.map((g) => [g.id, g])), this.requestUpdate();
    }))), this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => A(this.hass).call("target/use", { target: this.target.target })));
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
      return Ft(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).map((n) => n.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-D-iMGv4g.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-BAkRUqXY.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-DkaTIEf4.js"), this.tab = "create", this.editScene = "";
  }
  lightAction(e, t, s) {
    s === "toggle" ? this.control(() => A(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : s === "light-sheet" && this.control(async () => {
      await import("./light-sheet-C6DUi6oO.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return h;
    const s = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), n = this.option("controls.slider_style", "pill"), o = t.lights.map((d) => e.states[d]).filter((d) => d), r = Math.max(...o.map((d) => Number(d.attributes.min_color_temp_kelvin ?? 2e3)).filter((d) => Number.isFinite(d)), 2e3), c = Math.min(...o.map((d) => Number(d.attributes.max_color_temp_kelvin ?? 6500)).filter((d) => Number.isFinite(d)), 6500), l = o.map((d) => Number(d.attributes.color_temp_kelvin)).find((d) => Number.isFinite(d)) ?? 3e3, g = u`${s.includes("brightness") ? u`<label>${w(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${w(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(d) => {
      this.brightness = Number(d.target.value), this.control(() => A(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : h}
      ${s.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${c} aria-label="Kelvin" .value=${String(l)}
        @change=${(d) => {
      const y = Number(d.target.value);
      this.control(() => A(e).call("light/control", { target: t.target, kelvin: y }));
    }}></label>` : h}
      ${s.includes("color") ? u`<label>${w(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${w(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(d) => {
      const y = d.target.value;
      this.baseColour = y, this.control(() => A(e).call("light/control", { target: t.target, colour: y }));
    }}></label>` : h}
      ${s.includes("speed") ? u`<label>${w(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${w(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(d) => {
      this.speed = Number(d.target.value);
      const y = Object.keys(e.states).find((b) => b.startsWith("number.") && b.includes(t.id) && b.endsWith("_speed")) ?? Object.keys(e.states).find((b) => b.startsWith("number.") && b.endsWith("_speed")) ?? `number.${t.id}_speed`;
      this.control(() => e.callService("number", "set_value", { entity_id: y, value: this.speed }));
    }}></label>` : h}`, p = u`<section class=${`controls controls-${n}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? u`<details class="collapsible-controls"><summary>Controls</summary>${p}</details>` : p;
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
    var ye, _e, ve, $e, we, Se, Ae, ke, xe, Ee, Ce, Oe, Te;
    const e = this.hass, t = this.target;
    if (!e) return h;
    const s = (a) => w(e.locale.language, a), n = this.option("view", "full"), o = n === "chips", r = ["scenes", "full", "room", "scene"].includes(n) && ["scenes", "scene", "room"].includes(this.tab), c = Object.values(((ye = this.snapshot) == null ? void 0 : ye.runningState) ?? {}).find((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), l = c && Object.values(((_e = this.snapshot) == null ? void 0 : _e.savedScenes) ?? {}).find((a) => a.id === c.scene || a.scene === c.scene), g = l == null ? void 0 : l.custom, p = c && (g ?? ((ve = this.catalog) == null ? void 0 : ve.get((l == null ? void 0 : l.scene) ?? c.scene))), d = c && ((l == null ? void 0 : l.name) ?? (p == null ? void 0 : p.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), y = ((t == null ? void 0 : t.lights) ?? []).map((a) => e.states[a]).filter((a) => a), b = this.option("header.secondary_info", "scene_state"), j = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((a) => {
      var _, v;
      return (v = (_ = this.snapshot) == null ? void 0 : _.lightOwner[a]) == null ? void 0 : v.kind;
    }).filter((a) => !!a))], se = y.map((a) => Number(a.attributes.brightness)).filter((a) => Number.isFinite(a)), ie = y.map((a) => Number(a.attributes.color_temp_kelvin)).filter((a) => Number.isFinite(a)), fe = b === "scene_state" ? s(c ? "playing" : "idle") : b === "owner" ? j.join(", ") : b === "brightness" && se.length ? `${Math.round(se.reduce((a, _) => a + _, 0) / se.length / 255 * 100)}%` : b === "kelvin" && ie.length ? `${Math.round(ie.reduce((a, _) => a + _, 0) / ie.length)} K` : b === "lights_on" ? `${y.filter((a) => a.state === "on").length}/${y.length} ${s("lights_on")}` : "", L = this.option("header.background", "gradient"), R = ($e = y.find((a) => Array.isArray(a.attributes.rgb_color))) == null ? void 0 : $e.attributes.rgb_color, dt = (R == null ? void 0 : R.length) === 3 && R.every((a) => Number.isFinite(a) && a >= 0 && a <= 255) ? `rgba(${R.join(",")},0.24)` : "var(--sl-tile)", ut = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", pt = (p == null ? void 0 : p.palette) ?? (p != null && p.kelvin && p.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), gt = L === "gradient" && p ? `background:linear-gradient(140deg,${pt.join(",")});` : L === "tint" ? `background:linear-gradient(140deg,${dt},var(--sl-tile));` : L === "photo" ? ut : L === "none" ? "background:none;" : "", mt = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], ft = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), ne = this.option("tabs.style", "icons"), be = this.option("lights.include", []), bt = this.option("lights.exclude", []);
    return u`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? u`
      <nav aria-label=${s("target")}>${(we = this.snapshot) == null ? void 0 : we.targets.map((a) => u`
        <button aria-pressed=${a.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = a.id;
    }}>${a.name}</button>`)}</nav>
      ` : h}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : h}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${L}`} style=${gt}>
        <div class="row"><ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>
        ${this.option("header.primary_info", "name") !== "none" ? u`<h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.primary_info", "name") === "scene" ? d ?? "" : this.option("header.name", "") || t.name}</h2>` : h}
        ${b !== "none" && fe ? u`<span class="header-secondary" data-info=${b}>${fe}</span>` : h}
        ${!this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${s("play")} ${d ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${s("power")} @click=${() => void this.control(() => A(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : h}
        </div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(this.brightness)}
          @change=${(a) => {
      this.brightness = Number(a.target.value), this.control(() => A(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : h}
        </header>` : h}
        ${this.option("chips.show", !0) && this.option("chips.items", ["mode", "now_playing"]).includes("now_playing") ? u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${Object.values(((Se = this.snapshot) == null ? void 0 : Se.runningState) ?? {}).filter((a) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(a.target) === JSON.stringify(t.target)).map((a) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
          <button aria-label=${`${s("stop")} ${a.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: a.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${a.scene}</button>` : u`<span>${a.scene}</span>`)}</div>
          ` : h}
        ${!o && this.option("tabs.show", !0) && ["full", "room"].includes(n) ? u`<nav class=${`tabs ${ne} ${this.option("tabs.position", "top")}`}>
          ${ft.map((a) => mt.find((_) => _.id === a)).filter((a) => a && (!this.readOnly || a.id !== "create")).map((a) => u`<button aria-label=${s(a.id)} aria-pressed=${this.tab === a.id}
              @click=${() => {
      this.tab = a.id;
    }}><ha-icon icon=${a.icon}></ha-icon>
              ${ne === "icons" ? h : u`<span>${s(a.id)}</span>`}</button>`)}
          ${this.readOnly ? h : u`<button aria-label=${s("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${ne === "icons" ? h : u`<span>${s("settings")}</span>`}</button>`}</nav>` : h}
        ${!this.readOnly && !o && this.option("create.allow_custom", !0) && ["full", "room"].includes(n) ? u`<button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : h}
        ${r ? u`<div class="scenes" style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:repeat(${this.option("scenes.columns", 4) || 4},minmax(0,1fr))`}>${!this.readOnly && this.option("scenes.show_daylight_tile", !0) ? u`<button class="scene" aria-label=${s("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("daylight")}</span>` : h}</button>` : h}
          ${Object.values(((Ae = this.snapshot) == null ? void 0 : Ae.savedScenes) ?? {}).filter((a) => JSON.stringify(a.target) === JSON.stringify(t.target)).map((a) => {
      var Pe, je, Ne, ze, He, Me, Le;
      const v = a.custom ?? ((Pe = this.catalog) == null ? void 0 : Pe.get(a.scene));
      if (!v) return h;
      const D = ((je = a.uploads) == null ? void 0 : je.thumb) ?? ((ze = (Ne = a.custom) == null ? void 0 : Ne.uploads) == null ? void 0 : ze.thumb), S = D && this.images[D] ? `url(${JSON.stringify(this.images[D].url)}) center/cover` : Ze(v);
      return u`<div class="scene-tile"><button class="scene" ?disabled=${this.readOnly} aria-label=${a.name ?? J(v, e.locale.language)}
            aria-pressed=${Object.values(((He = this.snapshot) == null ? void 0 : He.runningState) ?? {}).some((yt) => yt.scene === v.id)}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, a.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, a.id)}>
            <span class="scene-picture" style=${`background:${S}`}><ha-icon icon=${v.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${a.name ?? J(v, e.locale.language)}</span>` : h}
          </button>${(Me = v.palette) != null && Me.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${s("play")} ${a.name ?? J(v, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, a.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
            ${(Le = this.snapshot) != null && Le.favourites.includes(v.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${s("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : h}
            ${this.readOnly ? h : u`<button aria-label=${s("photo")} @click=${() => void this.run(async () => {
        await import("./create-view-DkaTIEf4.js"), this.editScene = a.id, this.tab = "create";
      })}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>`}</div>`;
    })}${!this.readOnly && this.option("scenes.show_add_tile", !0) ? u`<button class="scene" aria-label=${s("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${s("add")}</span>` : h}</button>` : h}</div>` : h}
        ${n === "scene" && ((ke = this.catalog) != null && ke.get(this.option("scene", ""))) ? u`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${Ze(this.catalog.get(this.option("scene", "")))}`}></span>
          ${J(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : h}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(xe = this.snapshot) == null ? void 0 : xe.targets} .savedScenes=${(Ee = this.snapshot) == null ? void 0 : Ee.savedScenes} .readOnly=${this.readOnly} .favourites=${(Ce = this.snapshot) == null ? void 0 : Ce.favourites} .config=${this.config}></scene-library-gallery>` : h}
        ${this.tab === "daylight" ? u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : h}
        ${this.tab === "create" && !this.readOnly ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene} @scene-saved=${() => {
      this.tab = "scenes", this.editScene = "";
    }}></scene-library-create-view>` : h}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(Oe = this.snapshot) == null ? void 0 : Oe.savedScenes}></scene-library-settings-view>` : h}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((a) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(a.id)).map((a) => u`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: a.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${a.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && a.variants.length ? u`<details><summary>${s("variants")}</summary>${a.variants.map((_) => u`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: a.id,
      variant: _,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${Vt(e.locale.language, _)}</button>`)}</details>` : h}</div>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? u`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(a) => {
      this.baseColour = a.target.value;
    }}>` : h}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? u`<label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(a) => {
      this.speed = Number(a.target.value);
    }}></label>` : h}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? u`<label>${s("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(a) => {
      this.brightness = Number(a.target.value);
    }}></label>` : h}` : h}
        ${(this.tab === "lights" || n === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? u`
        <h3>${s("lights")}</h3><div class="lights">${t.lights.filter((a) => (!be.length || be.includes(a)) && !bt.includes(a)).map((a) => {
      const _ = e.states[a];
      if (!_) return h;
      const v = _.attributes.rgb_color, D = v ? `rgb(${v.join(",")})` : "var(--sl-accent)";
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${D}`}
            @pointerdown=${(S) => this.startHold(a, S)}
            @pointermove=${(S) => {
        this.pointerStart && Math.hypot(S.clientX - this.pointerStart.x, S.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(S) => S.preventDefault()}
            @click=${(S) => {
        if (this.heldLight === a) {
          this.heldLight = "";
          return;
        }
        this.lightAction(a, S.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${_.attributes.friendly_name ?? a}</span><span class="muted">${_.state}</span></button>`;
    })}</div>` : h}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : h}
      ${this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${((Te = this.snapshot) == null ? void 0 : Te.recentColours) ?? []} @sheet-close=${() => {
      var a;
      this.lightSheet = "", (a = this.sheetFocus) == null || a.focus();
    }}></scene-library-light-sheet>` : h}
    </main>`;
  }
};
Y.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 } }, Y.styles = [Lt, st`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    header.room-header.photo { background-position:center; background-size:cover }
    .header-secondary { color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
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
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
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
let de = Y;
customElements.define("scene-library-room-view", de);
export {
  h as A,
  te as C,
  es as P,
  ns as S,
  st as a,
  u as b,
  A as c,
  Vt as d,
  w as e,
  os as f,
  z as g,
  J as h,
  W as i,
  as as j,
  Ze as k,
  Qt as l,
  Zt as m,
  ss as n,
  Xt as o,
  Yt as p,
  ts as r,
  I as s,
  Lt as t,
  Wt as u,
  is as v,
  Jt as w
};
