/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ge = globalThis, Ge = ge.ShadowRoot && (ge.ShadyCSS === void 0 || ge.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, qe = Symbol(), wt = /* @__PURE__ */ new WeakMap();
let Ut = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== qe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ge && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = wt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && wt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const gi = (n) => new Ut(typeof n == "string" ? n : n + "", void 0, qe), _e = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, o) => i + ((l) => {
    if (l._$cssResult$ === !0) return l.cssText;
    if (typeof l == "number") return l;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + l + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new Ut(t, n, qe);
}, bi = (n, e) => {
  if (Ge) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = ge.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, St = Ge ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return gi(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: fi, defineProperty: yi, getOwnPropertyDescriptor: _i, getOwnPropertyNames: vi, getOwnPropertySymbols: $i, getPrototypeOf: wi } = Object, B = globalThis, kt = B.trustedTypes, Si = kt ? kt.emptyScript : "", ze = B.reactiveElementPolyfillSupport, oe = (n, e) => n, Ie = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Si : null;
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
} }, Gt = (n, e) => !fi(n, e), xt = { attribute: !0, type: String, converter: Ie, reflect: !1, useDefault: !1, hasChanged: Gt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), B.litPropertyMetadata ?? (B.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Z = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = xt) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && yi(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: o } = _i(this.prototype, e) ?? { get() {
      return this[t];
    }, set(l) {
      this[t] = l;
    } };
    return { get: s, set(l) {
      const c = s == null ? void 0 : s.call(this);
      o == null || o.call(this, l), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? xt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(oe("elementProperties"))) return;
    const e = wi(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(oe("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(oe("properties"))) {
      const t = this.properties, i = [...vi(t), ...$i(t)];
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
      for (const s of i) t.unshift(St(s));
    } else e !== void 0 && t.push(St(e));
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
    return bi(e, this.constructor.elementStyles), e;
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
      const l = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : Ie).toAttribute(t, i.type);
      this._$Em = e, l == null ? this.removeAttribute(s) : this.setAttribute(s, l), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, l;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = i.getPropertyOptions(s), r = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((o = c.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? c.converter : Ie;
      this._$Em = s;
      const p = r.fromAttribute(t, c.type);
      this[s] = p ?? ((l = this._$Ej) == null ? void 0 : l.get(s)) ?? p, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, o) {
    var l;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (o = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? Gt)(o, t) || i.useDefault && i.reflect && o === ((l = this._$Ej) == null ? void 0 : l.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: o }, l) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, l ?? t ?? this[e]), o !== !0 || l !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [o, l] of this._$Ep) this[o] = l;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, l] of s) {
        const { wrapped: c } = l, r = this[o];
        c !== !0 || this._$AL.has(o) || r === void 0 || this.C(o, void 0, l, r);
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
Z.elementStyles = [], Z.shadowRootOptions = { mode: "open" }, Z[oe("elementProperties")] = /* @__PURE__ */ new Map(), Z[oe("finalized")] = /* @__PURE__ */ new Map(), ze == null || ze({ ReactiveElement: Z }), (B.reactiveElementVersions ?? (B.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const re = globalThis, At = (n) => n, be = re.trustedTypes, Ct = be ? be.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, qt = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, Kt = "?" + D, ki = `<${Kt}>`, V = document, le = () => V.createComment(""), ce = (n) => n === null || typeof n != "object" && typeof n != "function", Ke = Array.isArray, xi = (n) => Ke(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", He = `[ 	
\f\r]`, ne = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ot = /-->/g, Et = />/g, G = RegExp(`>|${He}(?:([^\\s"'>=/]+)(${He}*=${He}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Tt = /'/g, jt = /"/g, Vt = /^(?:script|style|textarea|title)$/i, Ft = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), u = Ft(1), Xi = Ft(2), Q = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Nt = /* @__PURE__ */ new WeakMap(), q = V.createTreeWalker(V, 129);
function Jt(n, e) {
  if (!Ke(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ct !== void 0 ? Ct.createHTML(e) : e;
}
const Ai = (n, e) => {
  const t = n.length - 1, i = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", l = ne;
  for (let c = 0; c < t; c++) {
    const r = n[c];
    let p, m, h = -1, g = 0;
    for (; g < r.length && (l.lastIndex = g, m = l.exec(r), m !== null); ) g = l.lastIndex, l === ne ? m[1] === "!--" ? l = Ot : m[1] !== void 0 ? l = Et : m[2] !== void 0 ? (Vt.test(m[2]) && (s = RegExp("</" + m[2], "g")), l = G) : m[3] !== void 0 && (l = G) : l === G ? m[0] === ">" ? (l = s ?? ne, h = -1) : m[1] === void 0 ? h = -2 : (h = l.lastIndex - m[2].length, p = m[1], l = m[3] === void 0 ? G : m[3] === '"' ? jt : Tt) : l === jt || l === Tt ? l = G : l === Ot || l === Et ? l = ne : (l = G, s = void 0);
    const $ = l === G && n[c + 1].startsWith("/>") ? " " : "";
    o += l === ne ? r + ki : h >= 0 ? (i.push(p), r.slice(0, h) + qt + r.slice(h) + D + $) : r + D + (h === -2 ? c : $);
  }
  return [Jt(n, o + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class he {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let o = 0, l = 0;
    const c = e.length - 1, r = this.parts, [p, m] = Ai(e, t);
    if (this.el = he.createElement(p, i), q.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = q.nextNode()) !== null && r.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(qt)) {
          const g = m[l++], $ = s.getAttribute(h).split(D), b = /([.?@])?(.*)/.exec(g);
          r.push({ type: 1, index: o, name: b[2], strings: $, ctor: b[1] === "." ? Oi : b[1] === "?" ? Ei : b[1] === "@" ? Ti : ve }), s.removeAttribute(h);
        } else h.startsWith(D) && (r.push({ type: 6, index: o }), s.removeAttribute(h));
        if (Vt.test(s.tagName)) {
          const h = s.textContent.split(D), g = h.length - 1;
          if (g > 0) {
            s.textContent = be ? be.emptyScript : "";
            for (let $ = 0; $ < g; $++) s.append(h[$], le()), q.nextNode(), r.push({ type: 2, index: ++o });
            s.append(h[g], le());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Kt) r.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(D, h + 1)) !== -1; ) r.push({ type: 7, index: o }), h += D.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const i = V.createElement("template");
    return i.innerHTML = e, i;
  }
}
function Y(n, e, t = n, i) {
  var l, c;
  if (e === Q) return e;
  let s = i !== void 0 ? (l = t._$Co) == null ? void 0 : l[i] : t._$Cl;
  const o = ce(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = Y(n, s._$AS(n, e.values), s, i)), e;
}
class Ci {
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
    q.currentNode = s;
    let o = q.nextNode(), l = 0, c = 0, r = i[0];
    for (; r !== void 0; ) {
      if (l === r.index) {
        let p;
        r.type === 2 ? p = new de(o, o.nextSibling, this, e) : r.type === 1 ? p = new r.ctor(o, r.name, r.strings, this, e) : r.type === 6 && (p = new ji(o, this, e)), this._$AV.push(p), r = i[++c];
      }
      l !== (r == null ? void 0 : r.index) && (o = q.nextNode(), l++);
    }
    return q.currentNode = V, s;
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
    e = Y(this, e, t), ce(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== Q && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : xi(e) ? this.k(e) : this._(e);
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
    var o;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = he.createElement(Jt(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const l = new Ci(s, this), c = l.u(this.options);
      l.p(t), this.T(c), this._$AH = l;
    }
  }
  _$AC(e) {
    let t = Nt.get(e.strings);
    return t === void 0 && Nt.set(e.strings, t = new he(e)), t;
  }
  k(e) {
    Ke(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const o of e) s === t.length ? t.push(i = new de(this.O(le()), this.O(le()), this, this.options)) : i = t[s], i._$AI(o), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = At(e).nextSibling;
      At(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ve {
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
    let l = !1;
    if (o === void 0) e = Y(this, e, t, 0), l = !ce(e) || e !== this._$AH && e !== Q, l && (this._$AH = e);
    else {
      const c = e;
      let r, p;
      for (e = o[0], r = 0; r < o.length - 1; r++) p = Y(this, c[i + r], t, r), p === Q && (p = this._$AH[r]), l || (l = !ce(p) || p !== this._$AH[r]), p === d ? e = d : e !== d && (e += (p ?? "") + o[r + 1]), this._$AH[r] = p;
    }
    l && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Oi extends ve {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class Ei extends ve {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Ti extends ve {
  constructor(e, t, i, s, o) {
    super(e, t, i, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = Y(this, e, t, 0) ?? d) === Q) return;
    const i = this._$AH, s = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, o = e !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ji {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    Y(this, e);
  }
}
const Pe = re.litHtmlPolyfillSupport;
Pe == null || Pe(he, de), (re.litHtmlVersions ?? (re.litHtmlVersions = [])).push("3.3.3");
const Ni = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new de(e.insertBefore(le(), o), o, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis;
let X = class extends Z {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ni(t, this.renderRoot, this.renderOptions);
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
    return Q;
  }
};
var Bt;
X._$litElement$ = !0, X.finalized = !0, (Bt = K.litElementHydrateSupport) == null || Bt.call(K, { LitElement: X });
const Me = K.litElementPolyfillSupport;
Me == null || Me({ LitElement: X });
(K.litElementVersions ?? (K.litElementVersions = [])).push("4.2.2");
const zi = _e`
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
const Hi = (n) => (...e) => ({ _$litDirective$: n, values: e });
let Pi = class {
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
const Mi = {}, Li = (n, e = Mi) => n._$AH = e;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Le = Hi(class extends Pi {
  constructor() {
    super(...arguments), this.key = d;
  }
  render(n, e) {
    return this.key = n, e;
  }
  update(n, [e, t]) {
    return e !== this.key && (Li(n), this.key = e), t;
  }
});
class Ri {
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
const zt = /* @__PURE__ */ new WeakMap();
function H(n) {
  let e = zt.get(n.connection);
  return e || (e = new Ri(n), zt.set(n.connection, e)), e.update(n), e;
}
const Ii = {
  request_failed: "Scene Library request failed",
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
  admin_settings_required: "These settings require a Home Assistant administrator.",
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
  timer_custom_duration: "Custom duration (min)",
  start_timer: "Start timer",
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
}, Di = {
  request_failed: "Scene Library-verzoek mislukt",
  timer_custom_duration: "Aangepaste duur (min)",
  start_timer: "Timer starten",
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
  admin_settings_required: "Voor deze instellingen is een Home Assistant-beheerder vereist.",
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
  return (n != null && n.startsWith("nl") ? Di : Ii)[e];
}
const Bi = {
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
function es(n, e) {
  var t;
  return ((t = Bi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
const Ui = {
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
}, Gi = {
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
function Ht(n, e) {
  return typeof e == "string" && e.trim() ? e : e && typeof e == "object" && "message" in e && typeof e.message == "string" && e.message.trim() ? e.message : f(n, "request_failed");
}
function ts(n, e) {
  var t;
  return ((t = Ui[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function is(n, e) {
  var t;
  return ((t = Gi[e]) == null ? void 0 : t[n.startsWith("nl") ? 1 : 0]) ?? e;
}
function R(n, e) {
  return e.startsWith("nl") ? n.name.nl : n.name.en;
}
function Wt(n, e) {
  return (n == null ? void 0 : n[e]) || (n == null ? void 0 : n[e === "card" ? "thumb" : "card"]);
}
function qi(n, e) {
  const t = Wt(n.image.files, e);
  return t ? `/scene_library/catalog/${t}` : void 0;
}
function Pt(n, e = "thumb") {
  const t = qi(n, e);
  return t ? `url(${JSON.stringify(t)}) center/cover` : `linear-gradient(140deg,${(n.palette ?? (n.kelvin && n.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function ss(n, e = /* @__PURE__ */ new Date()) {
  if (!n.season) return !1;
  const [t, i] = n.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= s && s <= i : s >= t || s <= i;
}
const Zt = ["flash", "off", "scene", "colour"], Ve = "#ffaa66";
function Fe(n) {
  return typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n);
}
const Xt = [];
function O(n, e, t, i, s, o, l, c, r) {
  Xt.push({
    path: n,
    section: n.includes(".") ? n.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: s },
    options: o,
    min: l,
    max: c,
    visible: r
  });
}
const _ = (n, e, t, i, s) => O(n, e, "select", i, s, t), A = (n, e, t, i) => O(n, e, "toggle", t, i), I = (n, e, t, i, s) => O(n, e, "list", t, i, s), $e = (n, e, t, i = "") => O(n, i, "text", e, t), De = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
O("target", {}, "target", "Target", "Doel");
_("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
_("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
_("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
_("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
A("fill_container", !1, "Fill container", "Container vullen");
_("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
A("side_by_side", !1, "Side by side", "Naast elkaar");
A("header.show", !0, "Show header", "Kop tonen");
$e("header.name", "Name", "Naam");
$e("header.icon", "Icon", "Pictogram");
_("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
$e("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
_("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
_("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
_("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [n, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) A(`header.${n}`, !0, e, t);
O("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
O("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
O("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
A("chips.show", !0, "Show chips", "Chips tonen");
_("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
I("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
const Je = { path: "chips.items", includes: "action" };
O("chips.action.label", "", "text", "Action chip label", "Label actiechip", void 0, void 0, void 0, Je);
O("chips.action.icon", "", "text", "Action chip icon", "Pictogram actiechip", void 0, void 0, void 0, Je);
O("chips.action.tap_action", { action: "none" }, "action", "Action chip tap action", "Tikactie actiechip", void 0, void 0, void 0, Je);
O("chips.template.content", "", "textarea", "Template chip (admin only, on demand)", "Sjabloonchip (alleen beheerders, op aanvraag)", void 0, void 0, void 0, { path: "chips.items", includes: "template" });
A("tabs.show", !0, "Show tabs", "Tabbladen tonen");
_("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
_("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
_("tabs.default", "scenes", De, "Default tab", "Starttabblad");
I("tabs.items", De, "Tabs", "Tabbladen", De);
_("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
O("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [n, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) A(`scenes.${n}`, !0, e, t);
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
]) A(`daylight.${n}`, !0, e, t);
_("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
I("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [n, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) A(`effects.${n}`, !0, e, t);
I("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
I("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [n, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) A(`gallery.${n}`, !0, e, t);
for (const [n, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) A(`create.${n}`, !0, e, t);
A("lights.show", !0, "Show lights", "Lampen tonen");
_("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
I("lights.include", [], "Include lights", "Lampen opnemen");
I("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [n, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) A(`lights.${n}`, !0, e, t);
_("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
_("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
A("controls.show", !0, "Show controls", "Bediening tonen");
A("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
I("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
_("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
_("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
A("now_playing.show_stop", !0, "Stop button", "Stopknop");
A("timer.show_button", !0, "Timer button", "Timerknop");
I("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
_("timer.end_action", "flash", Zt, "Timer end action", "Timereindactie");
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
$e("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
_("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
A("appearance.animate", !0, "Animation", "Animatie");
_("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
A("appearance.show_credits_link", !0, "Credits link", "Bronvermelding");
A("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
A("access.read_only", !1, "Read only", "Alleen lezen");
O("scene", "", "scene", "Scene", "Scene");
A("show_play", !0, "Play button", "Afspeelknop");
A("dynamic", !1, "Dynamic", "Dynamisch");
O("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
O("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
_("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
_("tile_style", "round", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
A("show_header", !0, "Show header", "Kop tonen");
A("show_lights", !0, "Show lights", "Lampen tonen");
const we = Xt, ns = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function U(n, e) {
  let t = n;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function as(n, e) {
  const t = e.visible;
  if (!t) return !0;
  const i = U(n, t.path);
  return "includes" in t ? Array.isArray(i) && i.includes(t.includes) : i === t.equals;
}
function ae(n, e, t) {
  const i = e.split("."), s = structuredClone(n);
  let o = s;
  for (const l of i.slice(0, -1)) {
    const c = o[l];
    (!c || typeof c != "object" || Array.isArray(c)) && (o[l] = {}), o = o[l];
  }
  return o[i.at(-1)] = t, s;
}
function Qt(n) {
  let e = structuredClone(n);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = ae(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = U(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = ae(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((s) => s !== "now_playing")), delete e.show_now_playing;
  }
  return U(e, "scenes.columns") === "auto" && (e = ae(e, "scenes.columns", 0)), U(e, "scenes.rows") === "auto" && (e = ae(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function os(n) {
  let e = Qt(n);
  for (const t of we) U(e, t.path) === void 0 && (e = ae(e, t.path, structuredClone(t.default)));
  return e;
}
function rs(n) {
  const e = Qt(n);
  function t(i, s = "") {
    const o = {};
    for (const [l, c] of Object.entries(i)) {
      const r = s ? `${s}.${l}` : l, p = we.find((m) => m.path === r);
      if (!(p && JSON.stringify(c) === JSON.stringify(p.default)))
        if (!p && c && typeof c == "object" && !Array.isArray(c)) {
          const m = t(c, r);
          Object.keys(m).length && (o[l] = m);
        } else o[l] = c;
    }
    return o;
  }
  return t(e);
}
function Ki(n, e = "") {
  return Object.entries(n).flatMap(([t, i]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || we.some((o) => o.path === s) ? [] : i && typeof i == "object" && !Array.isArray(i) ? Ki(i, s) : [s];
  });
}
function ls(n) {
  return we.flatMap((e) => {
    var i;
    const t = U(n, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !Fe(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const cs = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function Mt(n, e) {
  var p;
  const { hass: t, target: i, host: s } = e, o = (p = t.locale) == null ? void 0 : p.language;
  if (n.confirmation && !window.confirm(typeof n.confirmation == "string" ? n.confirmation : f(o, "confirm_action"))) return;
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
    const m = new URL(String(n.url_path), location.href);
    if (!["https:", "http:"].includes(m.protocol)) throw new Error(f(o, "unsupported_url"));
    window.open(m, "_blank", "noopener,noreferrer");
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
    const [m, h] = String(n.perform_action ?? "").split(".");
    if (!m || !h) throw new Error(f(o, "domain_service"));
    await t.callService(m, h, { ...n.data ?? {}, ...n.target ?? {} });
    return;
  }
  if (l !== "scene-library") throw new Error(f(o, "unsupported_action"));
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
    const m = n.end_action ?? "off", h = { target: i, minutes: n.minutes ?? 15, end_action: m };
    if (m === "colour") {
      const g = n.colour ?? Ve;
      if (!Fe(g)) throw new Error(f(o, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...h, colour: g });
    } else await t.callService("scene_library", "light_timer", { ...h, ...m === "scene" && r ? { scene: r } : {} });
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
    const m = e.scenes ?? [];
    if (!m.length) throw new Error(f(o, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: m[Math.floor(Math.random() * m.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : n.sheet, scene: r, entity: n.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(f(o, "unsupported_sl_action"));
}
function Vi(n, e, t) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(n)) throw new Error("Invalid service");
  const i = n.startsWith("scene_library.") && Object.hasOwn(e, "zone_id"), s = i ? "" : `target: ${JSON.stringify(e)}
`, o = i ? { ...t, target: e } : t;
  return `action: ${n}
${s}data:
${Object.entries(o).map(([l, c]) => `  ${JSON.stringify(l)}: ${JSON.stringify(c)}`).join(`
`)}
`;
}
function Re(n, e, t) {
  return navigator.clipboard.writeText(Vi(n, e, t));
}
const Fi = _e`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .tile-playback-dialog { color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider);
    border-radius:var(--sl-radius); padding:16px; width:min(340px,90vw) }
  .tile-playback-dialog::backdrop { background:var(--sl-scrim) }
  .tile-playback-dialog label { display:grid; gap:4px; margin-block:12px }
  .tile-playback-dialog h3 { margin-top:0 }
  .tile-playback-dialog .row { flex-wrap:wrap }
`;
function Ji(n, e, t, i, s) {
  const o = `${f(n, "playback_settings")}: ${e}`, l = (c) => {
    const r = new FormData(c);
    return { speed: Number(r.get("speed")), brightness: Number(r.get("brightness")) };
  };
  return u`<button class="tile-playback" type="button" aria-label=${o} title=${o} aria-haspopup="dialog"
    @click=${(c) => {
    var p;
    const r = c.currentTarget.nextElementSibling;
    (p = r.querySelector("form")) == null || p.reset(), r.showModal();
  }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
    <dialog class="tile-playback-dialog" aria-label=${o}>
      <form @submit=${(c) => {
    var p;
    c.preventDefault();
    const r = c.currentTarget;
    r.isConnected && (i(l(r)), (p = r.closest("dialog")) == null || p.close());
  }}>
        <h3>${o}</h3>
        <label>${f(n, "speed")}<input type="range" name="speed" min="1" max="5" value=${t.speed}></label>
        <label>${f(n, "brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${t.brightness}></label>
        <div class="row"><button type="submit">${f(n, "play")}</button>
          <button type="button" @click=${(c) => {
    const r = c.currentTarget.form;
    r != null && r.isConnected && s(l(r));
  }}>${f(n, "copy_play")}</button>
          <button type="button" @click=${(c) => {
    var r;
    return (r = c.currentTarget.closest("dialog")) == null ? void 0 : r.close();
  }}>${f(n, "cancel")}</button>
        </div>
      </form>
    </dialog>`;
}
const Lt = {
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
}, Rt = {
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
}, It = {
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
function We(n, e) {
  return e[n.startsWith("nl") ? 1 : 0];
}
function W(n, e) {
  return Lt[e] ? We(n, Lt[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function hs(n, e) {
  return Rt[e] ? We(n, Rt[e]) : e;
}
function ds(n, e) {
  return It[e] ? We(n, It[e]) : e;
}
const fe = class fe extends X {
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
    var s, o, l;
    const e = ((s = this.hass) == null ? void 0 : s.locale.language) ?? "en";
    if (this.readOnly || !((l = (o = this.hass) == null ? void 0 : o.user) != null && l.is_admin))
      return u`<span role="status">${f(e, this.readOnly ? "template_chip_read_only" : "template_chip_admin")}</span>`;
    const t = this.result, i = t && "status" in t && t.status === "template_chip_loading";
    return u`<button type="button" ?disabled=${!!i} @click=${this.renderOnDemand}>${f(e, "template_chip_render")}</button>
      <span role="status">${t ? "text" in t ? t.text : f(e, t.status) : d}</span>`;
  }
};
fe.properties = { hass: { attribute: !1 }, source: { attribute: !1 }, readOnly: { attribute: !1 }, result: { state: !0 } }, fe.styles = _e`
    span{min-inline-size:0;overflow-wrap:anywhere}
    button{font:inherit;color:inherit;background:var(--sl-tile);border:1px solid var(--sl-divider);
      border-radius:var(--sl-chip-r);padding:4px 8px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--sl-accent);outline-offset:2px}
  `;
let Be = fe;
customElements.define("scene-library-template-chip", Be);
const Yt = 0.01, ei = 1440, Dt = (n) => typeof n == "number" && n >= Yt && n <= ei, ye = class ye extends X {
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
    return U(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  get imageQuality() {
    return this.option("appearance.image_quality", "thumb") === "card" ? "card" : "thumb";
  }
  savedImage(e) {
    var t;
    return Wt(e.uploads ?? ((t = e.custom) == null ? void 0 : t.uploads), this.imageQuality);
  }
  get canCreate() {
    return !this.readOnly && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get showTimer() {
    return !this.readOnly && this.option("timer.show_button", !0) && ["full", "room", "chips"].includes(this.option("view", "full"));
  }
  updated(e) {
    var t, i, s, o, l;
    if (this.editScene && (!this.canEditScene(this.editScene) || this.editingTarget !== JSON.stringify((t = this.target) == null ? void 0 : t.target) || this.readOnly || this.tab !== "create") && (this.tab === "create" && !this.readOnly && this.editingTarget === JSON.stringify((i = this.target) == null ? void 0 : i.target) ? this.closeSceneEditor() : (this.editScene = "", this.editingTarget = "", this.tab === "create" && (this.tab = "scenes"))), this.hass && (e.has("snapshot") || e.has("config") || e.has("hass") && !e.get("hass")))
      for (const c of Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {})) {
        const r = this.savedImage(c);
        !r || this.signingImages.has(r) || (((o = this.images[r]) == null ? void 0 : o.expires) ?? 0) > Date.now() || (this.signingImages.add(r), this.run(async () => {
          try {
            const p = await H(this.hass).call("upload/sign", { image: r });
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
    if (e.has("tab") && (this.tab === "gallery" && import("./gallery-DtKzlCeq.js"), this.tab === "daylight" && import("./daylight-view-Df644d5A.js"), this.tab === "create" && import("./create-view-Dti7r-sI.js"), this.tab === "settings" && import("./settings-view-D0e--Mix.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const c = await fetch("/scene_library/catalog/effects.json");
      if (!c.ok) throw new Error(`HTTP ${c.status}`);
      this.effects = await c.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection && (this.recommendationTarget = "", this.recommendationVersion++, (l = this.unsubscribe) == null || l.call(this), this.subscription = this.hass.connection, H(this.hass).subscribe((c) => {
      this.snapshot = c;
    }).then((c) => {
      this.isConnected ? this.unsubscribe = c : c();
    }).catch((c) => {
      var r;
      this.error = Ht((r = this.hass) == null ? void 0 : r.locale.language, c), this.subscription = void 0;
    }), this.run(async () => {
      const c = await H(this.hass).call("catalog/search");
      this.catalog = new Map(c.map((r) => [r.id, r])), this.requestUpdate();
    }))), this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const c = this.target.id, r = ++this.recommendationVersion;
      this.recommendationTarget = c, this.recommended = [], this.run(async () => {
        var m;
        const p = await H(this.hass).call("catalog/recommend", { target_id: c });
        r === this.recommendationVersion && ((m = this.target) == null ? void 0 : m.id) === c && (this.recommended = p);
      });
    }
    this.hass && this.target && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => H(this.hass).call("target/use", { target: this.target.target })));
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
    var t;
    try {
      await e(), this.error = "";
    } catch (i) {
      this.error = Ht((t = this.hass) == null ? void 0 : t.locale.language, i);
    }
  }
  async control(e) {
    this.readOnly || await this.run(e);
  }
  copyButton(e, t, i, s) {
    return this.readOnly ? d : u`<button type="button" aria-label=${e} title=${e} @click=${() => {
      var o;
      ((o = this.target) == null ? void 0 : o.id) === i.id && this.control(() => Re(t, i.target, s()));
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
    await import("./create-view-Dti7r-sI.js"), !(!this.isConnected || this.readOnly || t !== JSON.stringify((s = this.target) == null ? void 0 : s.target) || !this.canEditScene(e)) && (this.editingTarget = t, this.editScene = e, this.tab = "create");
  }
  closeSceneEditor() {
    const e = this.editScene, t = this.editingTarget;
    this.editScene = "", this.editingTarget = "", this.tab = "scenes", this.updateComplete.then(() => {
      var s, o;
      if (t !== JSON.stringify((s = this.target) == null ? void 0 : s.target)) return;
      (o = [...this.renderRoot.querySelectorAll(".scene[data-scene-id]")].find((l) => l.dataset.sceneId === e) ?? this.renderRoot.querySelector(".scene[data-scene-id], .header-identity, nav.tabs button")) == null || o.focus();
    });
  }
  action(e, t) {
    !this.hass || !this.target || this.readOnly || this.control(() => {
      var i;
      return Mt(e, {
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
    var g;
    const s = R(e, t), o = this.option("tile_style", "round"), l = o === "mushroom" || o === "picture" ? o : "round", c = e.type === "effect" || !!((g = e.palette) != null && g.length), r = !this.readOnly && c && this.option("show_play", !0), p = {
      speed: this.option("speed", 3),
      brightness: this.option("brightness", 100),
      brightness_mode: this.option("brightness_mode", "scene")
    }, m = this.option("dynamic", !1), h = ($) => this.action({ action: "scene-library", sl_action: $, data: p }, e.id);
    return u`<div class=${`scene-tile standalone-scene ${l}${r ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => h(m ? "play" : "activate")}>
        <span class="scene-picture" style=${`background:${Pt(e, this.imageQuality)}`}></span><span>${s}</span>
      </button>
      ${r ? u`<button class="play-overlay" aria-label=${`${f(t, "play")} ${s}`}
        @click=${() => h("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
      ${c && (r || m) ? this.copyButton(`${f(t, "copy_play")}: ${s}`, "scene_library.play", i, () => ({ scene: e.id, ...p })) : d}
    </div>`;
  }
  recentScenesTemplate(e, t, i) {
    var r, p, m, h, g, $;
    const s = e.locale.language, o = Object.values(((r = this.snapshot) == null ? void 0 : r.savedScenes) ?? {}), l = JSON.stringify(Object.entries(t.target).sort(([b], [k]) => b.localeCompare(k))), c = /* @__PURE__ */ new Map();
    for (const b of ((p = this.snapshot) == null ? void 0 : p.recentScenes) ?? []) {
      const k = (m = this.catalog) == null ? void 0 : m.get(b);
      if (k) c.set(b, R(k, s));
      else {
        const x = o.filter((L) => L.id === b || L.custom && L.scene === b);
        if (x.length !== 1) continue;
        const E = x[0];
        if (JSON.stringify(Object.entries(E.target).sort(([L], [P]) => L.localeCompare(P))) !== l) continue;
        const w = (h = this.catalog) == null ? void 0 : h.get(E.scene), N = ($ = (g = E.custom) == null ? void 0 : g.name) == null ? void 0 : $[s.startsWith("nl") ? "nl" : "en"], j = E.name || N || w && R(w, s);
        j && c.set(E.id, j);
      }
      if (c.size === 6) break;
    }
    return c.size ? u`<section class="recent-scenes" slot=${i ? d : "recent-scenes"} aria-label=${f(s, "recent_home_scenes")}>
      <h3>${f(s, "recent_home_scenes")}</h3>
      <ul class="row">${[...c].map(([b, k]) => u`<li>${i && !this.readOnly ? u`
        <button class="chip" @click=${() => {
      var x;
      ((x = this.target) == null ? void 0 : x.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, b);
    }}>${k}</button>` : u`<span class="chip">${k}</span>`}</li>`)}</ul>
    </section>` : d;
  }
  chipsTemplate(e, t, i) {
    var g, $;
    if (!this.option("chips.show", !0)) return d;
    const s = e.locale.language, o = t.lights.map((b) => {
      var k, x;
      return (x = (k = this.snapshot) == null ? void 0 : k.lightOwner[b]) == null ? void 0 : x.kind;
    }).filter((b) => !!b), l = o.reduce((b, k) => o.filter((x) => x === k).length > o.filter((x) => x === b).length ? k : b, ""), c = o.filter((b) => b === "manual").length, r = Object.values(((g = this.snapshot) == null ? void 0 : g.daylightProfiles) ?? {}).find((b) => JSON.stringify(b.target) === JSON.stringify(t.target)), p = Object.values((($ = this.snapshot) == null ? void 0 : $.timers) ?? {}).filter((b) => JSON.stringify(b.target) === JSON.stringify(t.target)), m = (b, k, x, E) => this.readOnly || !x ? u`<span class="chip"><ha-icon icon=${k}></ha-icon>${b}</span>` : u`<button type="button" class="chip" aria-pressed=${E === void 0 ? d : String(E)} @click=${x}><ha-icon icon=${k}></ha-icon>${b}</button>`, h = this.option("chips.items", ["mode", "now_playing"]).map((b, k, x) => {
      var E;
      switch (b) {
        case "mode":
          return u`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${l ? W(s, l) : f(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((E = this.snapshot) == null ? void 0 : E.runningState) ?? {}).filter((w) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(w.target) === JSON.stringify(t.target)).map((w) => this.option("now_playing.show_stop", !0) && !this.readOnly ? u`
            <button aria-label=${`${f(s, "stop")} ${w.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: w.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${w.scene}</button>` : u`<span class="chip">${w.scene}</span>`);
        case "manual":
          return c ? m(`${W(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : d;
        case "scene":
          return i ? u`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${i}</span>` : d;
        case "target":
          return u`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${t.name}</span>`;
        case "daylight":
          return m(f(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), r == null ? void 0 : r.enabled);
        case "sleep":
          return m(f(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), r == null ? void 0 : r.sleep);
        case "effect":
          return m(f(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          });
        case "action": {
          const w = this.option("chips.action.label", "") || W(s, "action"), N = this.option("chips.action.icon", "") || "mdi:gesture-tap", j = this.option("chips.action.tap_action", { action: "none" });
          return m(w, N, typeof j.action == "string" && j.action !== "none" ? () => this.action(j) : void 0);
        }
        case "template": {
          const w = U(this.config, "chips.template.content");
          return k === x.indexOf("template") && typeof w == "string" && w.trim() ? u`<scene-library-template-chip class="chip" .hass=${e} .source=${w} .readOnly=${this.readOnly}></scene-library-template-chip>` : d;
        }
        case "timer":
          return p.map((w) => u`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${W(s, "timer")}: <time datetime=${w.ends_at}>${new Date(w.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const w = (r == null ? void 0 : r.lux_sensor) && e.states[r.lux_sensor];
          return w ? u`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${w.state} ${String(w.attributes.unit_of_measurement ?? "lx")}</span>` : d;
        }
        default:
          return d;
      }
    });
    return u`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${h}</div>`;
  }
  async openGallery() {
    await import("./gallery-DtKzlCeq.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-Df644d5A.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-Dti7r-sI.js"), !(!this.isConnected || !this.canCreate) && (this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, i) {
    var m;
    const s = this.option("timer.presets", [5, 15, 30, 60]), o = Array.isArray(s) ? [...new Set(s.filter(Dt))] : [], l = this.option("timer.end_action", "flash");
    if (!this.showTimer || !Zt.includes(l)) return d;
    const c = e.locale.language, r = (h) => f(c, h), p = l === "scene" ? new Map([
      ...[...((m = this.catalog) == null ? void 0 : m.values()) ?? []].map((h) => [h.id, R(h, c)]),
      ...i.map((h) => {
        var $;
        const g = ($ = this.catalog) == null ? void 0 : $.get(h.scene);
        return [h.id, h.name ?? (g ? R(g, c) : h.id)];
      })
    ]) : void 0;
    return Le(t.id, u`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${r("timer")}</summary>
      <form class="row" novalidate @submit=${(h) => {
      var L;
      h.preventDefault();
      const g = h.currentTarget;
      if (!this.showTimer || ((L = this.target) == null ? void 0 : L.id) !== t.id || !h.submitter) return;
      const $ = h.submitter.getAttribute("name"), b = $ === "start-custom" || $ === "copy-custom", k = g.elements.namedItem("duration"), x = b && k instanceof HTMLInputElement ? k.valueAsNumber : Number(h.submitter.getAttribute("value"));
      if (b) {
        if (!(k instanceof HTMLInputElement) || !k.reportValidity() || !Dt(x)) return;
      } else if (!o.includes(x)) return;
      if (p) {
        const P = g.elements.namedItem("scene");
        if (!(P instanceof HTMLSelectElement) || !P.reportValidity() || !p.has(P.value)) return;
      }
      const E = new FormData(g), w = E.get("scene"), N = E.get("colour");
      if (l === "colour" && !Fe(N)) {
        this.error = r("invalid_timer_colour");
        return;
      }
      const j = {
        minutes: x,
        end_action: l,
        ...l === "scene" && typeof w == "string" ? { scene: w } : {},
        ...l === "colour" ? { colour: N } : {}
      };
      if ($ === "copy" || $ === "copy-custom") {
        this.control(() => Re("scene_library.light_timer", t.target, j));
        return;
      }
      this.control(async () => {
        var ue;
        await Mt(
          { action: "scene-library", sl_action: "timer", ...j },
          { hass: e, target: t.target, scene: typeof w == "string" ? w : void 0, host: this }
        );
        const P = g.closest("details");
        P && (P.open = !1, (ue = P.querySelector("summary")) == null || ue.focus());
      });
    }}>
        ${p != null && p.size ? u`<label>${r("scene")} <select name="scene" required>
          <option value=""></option>${[...p].map(([h, g]) => u`<option value=${h}>${g}</option>`)}
        </select></label>` : d}
        ${l === "colour" ? u`<label>${r("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", Ve)}>
        </label>` : d}
        ${p && !p.size ? u`<span>${r("no_scenes")}</span>` : u`
          <div class="row timer-custom"><label>${r("timer_custom_duration")}
            <input name="duration" type="number" min=${Yt} max=${ei} step="any" required>
          </label>
          <button type="submit" name="start-custom">${r("start_timer")}</button>
          <button type="submit" name="copy-custom" aria-label=${r("copy_timer")} title=${r("copy_timer")}>
            <ha-icon icon="mdi:content-copy"></ha-icon></button></div>
          ${o.map((h) => {
      const g = `${r("copy_timer")}: ${h} ${r("minutes")}`;
      return u`<span class="row"><button type="submit" value=${h}>${h} ${r("minutes")}</button>
              <button type="submit" name="copy" value=${h} aria-label=${g} title=${g}>
                <ha-icon icon="mdi:content-copy"></ha-icon></button></span>`;
    })}`}
      </form>
    </details>`);
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => H(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-Dt6W4lmi.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return d;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), s = this.option("controls.slider_style", "pill"), o = t.lights.map((h) => e.states[h]).filter((h) => h), l = Math.max(...o.map((h) => Number(h.attributes.min_color_temp_kelvin ?? 2e3)).filter((h) => Number.isFinite(h)), 2e3), c = Math.min(...o.map((h) => Number(h.attributes.max_color_temp_kelvin ?? 6500)).filter((h) => Number.isFinite(h)), 6500), r = o.map((h) => Number(h.attributes.color_temp_kelvin)).find((h) => Number.isFinite(h)) ?? 3e3, p = u`${i.includes("brightness") ? u`<label>${f(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${f(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(h) => {
      this.brightness = Number(h.target.value), this.control(() => H(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : d}
      ${i.includes("color_temp") ? u`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${l} max=${c} aria-label="Kelvin" .value=${String(r)}
        @change=${(h) => {
      const g = Number(h.target.value);
      this.control(() => H(e).call("light/control", { target: t.target, kelvin: g }));
    }}></label>` : d}
      ${i.includes("color") ? u`<label>${f(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${f(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(h) => {
      const g = h.target.value;
      this.baseColour = g, this.control(() => H(e).call("light/control", { target: t.target, colour: g }));
    }}></label>` : d}
      ${i.includes("speed") ? u`<label>${f(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${f(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(h) => {
      this.speed = Number(h.target.value), this.control(() => H(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : d}`, m = u`<section class=${`controls controls-${s}`} aria-label="Controls">${p}</section>`;
    return this.option("controls.collapsible_controls", !0) ? u`<details class="collapsible-controls"><summary>Controls</summary>${m}</details>` : m;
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
    const o = (l = this.target) == null ? void 0 : l.id;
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
    var ot, rt, lt, ct, ht, dt, ut, pt, mt, gt, bt, ft, yt, _t, vt, $t;
    const e = this.hass, t = this.target;
    if (!e) return d;
    const i = (a) => f(e.locale.language, a), s = this.option("view", "full"), o = s === "chips", l = ["scenes", "full", "room"].includes(s) && ["scenes", "room"].includes(this.tab), c = s === "scene" ? (ot = this.catalog) == null ? void 0 : ot.get(this.option("scene", "")) : void 0, r = Object.values(((rt = this.snapshot) == null ? void 0 : rt.runningState) ?? {}).find((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), p = r && Object.values(((lt = this.snapshot) == null ? void 0 : lt.savedScenes) ?? {}).find((a) => (a.id === r.scene || a.scene === r.scene) && JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)), m = p == null ? void 0 : p.custom, h = r && (m ?? ((ct = this.catalog) == null ? void 0 : ct.get((p == null ? void 0 : p.scene) ?? r.scene))), g = r && ((p == null ? void 0 : p.name) ?? (h == null ? void 0 : h.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? r.scene), $ = ((t == null ? void 0 : t.lights) ?? []).map((a) => e.states[a]).filter((a) => a), b = this.option("header.secondary_info", "scene_state"), k = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((a) => {
      var y, v;
      return (v = (y = this.snapshot) == null ? void 0 : y.lightOwner[a]) == null ? void 0 : v.kind;
    }).filter((a) => !!a))], x = $.map((a) => Number(a.attributes.brightness)).filter((a) => Number.isFinite(a)), E = $.map((a) => Number(a.attributes.color_temp_kelvin)).filter((a) => Number.isFinite(a)), w = b === "scene_state" ? i(r ? "playing" : "idle") : b === "owner" ? k.join(", ") : b === "brightness" && x.length ? `${Math.round(x.reduce((a, y) => a + y, 0) / x.length / 255 * 100)}%` : b === "kelvin" && E.length ? `${Math.round(E.reduce((a, y) => a + y, 0) / E.length)} K` : b === "lights_on" ? `${$.filter((a) => a.state === "on").length}/${$.length} ${i("lights_on")}` : "", N = this.option("header.background", "gradient"), j = (ht = $.find((a) => Array.isArray(a.attributes.rgb_color))) == null ? void 0 : ht.attributes.rgb_color, L = (j == null ? void 0 : j.length) === 3 && j.every((a) => Number.isFinite(a) && a >= 0 && a <= 255) ? `rgba(${j.join(",")},0.24)` : "var(--sl-tile)", P = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", ue = (h == null ? void 0 : h.palette) ?? (h != null && h.kelvin && h.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), ti = N === "gradient" && h ? `background:linear-gradient(140deg,${ue.join(",")});` : N === "tint" ? `background:linear-gradient(140deg,${L},var(--sl-tile));` : N === "photo" ? P : N === "none" ? "background:none;" : "", ii = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], si = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), Se = this.option("tabs.style", "icons"), Ze = this.option("lights.include", []), ni = this.option("lights.exclude", []), F = this.option("scenes.source", "my_scenes"), ke = this.option("scenes.pinned", []), xe = Object.values(((dt = this.snapshot) == null ? void 0 : dt.savedScenes) ?? {}).filter((a) => JSON.stringify(a.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((a, y) => (a.order ?? 1 / 0) - (y.order ?? 1 / 0)), Xe = F === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((a) => ({ id: a.id, scene: a.id, target: t.target })) : xe.filter((a) => {
      var y, v;
      return F === "favourites" ? ((y = this.snapshot) == null ? void 0 : y.favourites.includes(a.scene)) || ((v = this.snapshot) == null ? void 0 : v.favourites.includes(a.id)) : F === "pinned" ? ke.includes(a.scene) || ke.includes(a.id) : !0;
    }).filter((a) => {
      var y;
      return !!(a.custom || (y = this.catalog) != null && y.has(a.scene));
    }), Ae = F === "recommended" ? new Map(this.recommended.map((a) => [a.id, a])) : this.catalog;
    F === "pinned" && Xe.sort((a, y) => {
      const v = (M) => Math.min(...[M.id, M.scene].map((T) => {
        const z = ke.indexOf(T);
        return z < 0 ? 1 / 0 : z;
      }));
      return v(a) - v(y);
    });
    const pe = this.option("scenes.columns", 4), Qe = this.option("scenes.rows", 2), Ye = pe > 0 && Qe > 0 ? pe * Qe : 1 / 0, Ce = !this.readOnly && this.option("scenes.show_daylight_tile", !0), et = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(Ce) < Ye, ai = Xe.filter((a) => {
      var y, v;
      return this.option("scenes.show_recipes", !0) || ((v = (y = this.catalog) == null ? void 0 : y.get(a.scene)) == null ? void 0 : v.category) !== "everyday";
    }).slice(0, Math.max(0, Ye - Number(Ce) - Number(et))), tt = this.option("header.icon_type", "photo"), Oe = this.option("header.icon_color", "auto"), oi = Oe !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(Oe) ? `--header-icon-rgb:var(--rgb-${Oe}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", Ee = tt === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", J = Object.values(((ut = this.snapshot) == null ? void 0 : ut.savedScenes) ?? {}).find((a) => a.id === this.editScene), C = (J == null ? void 0 : J.custom) ?? (J ? (pt = this.catalog) == null ? void 0 : pt.get(J.scene) : void 0), ri = (C == null ? void 0 : C.type) === "effect" || !!((mt = C == null ? void 0 : C.palette) != null && mt.length), it = (C == null ? void 0 : C.type) !== "daylight" && (C == null ? void 0 : C.type) !== "routine", li = it && (C == null ? void 0 : C.type) !== "effect", st = (C == null ? void 0 : C.type) !== "effect" && !!((gt = C == null ? void 0 : C.palette) != null && gt.length), ci = st && !!(C != null && C.spread), nt = this.option("show_target_switcher", "auto"), Te = this.option("target_switcher_style", "pills"), je = ((bt = this.snapshot) == null ? void 0 : bt.targets) ?? [], hi = !Object.keys(this.option("target", {})).length && (nt === "always" || nt === "auto" && je.length > 1), at = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), di = () => this.action(this.option("header.hold_action", { action: "more-info" })), ui = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), pi = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", Ne = this.option("density", "comfortable"), mi = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      Ne === "compact" || Ne === "spacious" ? Ne : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" ");
    return u`<main class=${mi}>
      ${hi ? u`
      <nav class=${`target-switcher target-${Te}`} aria-label=${i("target")}>
        ${Te === "dropdown" ? u`<select aria-label=${i("target")} .value=${(t == null ? void 0 : t.id) ?? ""}
          @change=${(a) => {
      this.selected = a.target.value;
    }}>
          ${je.map((a) => u`<option value=${a.id}>${a.name}</option>`)}</select>` : je.map((a) => u`<button aria-label=${a.name} title=${a.name} aria-pressed=${a.id === (t == null ? void 0 : t.id)}
            @click=${() => {
      this.selected = a.id;
    }}>${Te === "avatars" ? a.name.trim().charAt(0).toLocaleUpperCase(e.locale.language) : a.name}</button>`)}
      </nav>
      ` : d}
      ${this.error ? u`<div class="error" role="alert">${this.error}</div>` : d}
      ${t ? u`${this.option("header.show", !0) && this.option("show_header", !0) ? u`<header class=${`room-header ${N}`} style=${ti}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(a) => this.startGesture("header", a, di)}
          @pointermove=${(a) => this.moveGesture(a)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(a) => a.preventDefault()}
          @click=${(a) => this.clickGesture("header", a, at, pi)}
          @dblclick=${() => this.doubleGesture("header", ui)}
          @keydown=${(a) => {
      (a.key === "Enter" || a.key === " ") && (a.preventDefault(), at());
    }}>
        ${tt !== "none" ? u`<span class=${`header-shape ${Ee ? "has-photo" : ""}`} style=${oi + Ee}>${Ee ? d : u`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : d}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? u`<h2>${this.option("header.primary_info", "name") === "scene" ? g ?? "" : this.option("header.name", "") || t.name}</h2>` : d}
        ${b !== "none" && w ? u`<span class="header-secondary" data-info=${b}>${w}</span>` : d}
        </div></div><div class="row">
        ${s !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? u`<button aria-label=${`${i("play")} ${g ?? ""}`} ?disabled=${!r}
          @click=${() => r && this.action({ action: "scene-library", sl_action: "play" }, (p == null ? void 0 : p.id) ?? r.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? u`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : d}
        ${!this.readOnly && this.option("header.show_power", !0) ? u`<button aria-label=${i("power")} @click=${() => void this.control(() => H(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? u`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(a) => {
      this.brightness = Number(a.target.value), this.control(() => H(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : d}
        </header>` : d}
        ${this.chipsTemplate(e, t, g)}
        ${this.timerTemplate(e, t, xe)}
        ${!o && this.option("tabs.show", !0) && ["full", "room"].includes(s) ? u`<nav class=${`tabs ${Se} ${this.option("tabs.position", "top")}`}>
          ${si.map((a) => ii.find((y) => y.id === a)).filter((a) => a && (this.canCreate || a.id !== "create")).map((a) => u`<button aria-label=${i(a.id)} aria-pressed=${this.tab === a.id}
              @click=${() => {
      this.tab = a.id;
    }}><ha-icon icon=${a.icon}></ha-icon>
              ${Se === "icons" ? d : u`<span>${i(a.id)}</span>`}</button>`)}
          ${this.readOnly ? d : u`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${Se === "icons" ? d : u`<span>${i("settings")}</span>`}</button>`}</nav>` : d}
        ${this.canCreate && !o && ["full", "room"].includes(s) ? u`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${l ? u`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${pe ? `repeat(${pe},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${Ce ? u`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("daylight")}</span>` : d}</button>` : d}
          ${ai.map((a) => {
      var me, te, ie;
      const v = a.custom ?? (Ae == null ? void 0 : Ae.get(a.scene));
      if (!v) return d;
      const M = this.savedImage(a), T = M && this.images[M] ? `url(${JSON.stringify(this.images[M].url)}) center/cover` : Pt(v, this.imageQuality), z = a.name ?? R(v, e.locale.language), ee = a.brightness_mode === "only_on" ? "only_on" : "scene";
      return u`<div class="scene-tile"><button class="scene" data-scene-id=${a.id} ?disabled=${this.readOnly} aria-label=${a.name ?? R(v, e.locale.language)}
            aria-pressed=${Object.values(((me = this.snapshot) == null ? void 0 : me.runningState) ?? {}).some((S) => (S.scene === v.id || S.scene === a.id) && JSON.stringify(S.target) === JSON.stringify(t.target))}
            @pointerdown=${(S) => this.startGesture(`scene:${a.id}`, S, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), a))}
            @pointermove=${(S) => this.moveGesture(S)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(S) => S.preventDefault()}
            @click=${(S) => this.clickGesture(`scene:${a.id}`, S, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), a), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${a.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), a))}>
            <span class="scene-picture" style=${`background:${T}`}><ha-icon icon=${v.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? u`<span>${a.name ?? R(v, e.locale.language)}</span>` : d}
          </button>${(te = v.palette) != null && te.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? u`
            <button class="play-overlay" aria-label=${`${i("play")} ${a.name ?? R(v, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, a.id)}><ha-icon icon="mdi:play"></ha-icon></button>
            ${this.copyButton(`${i("copy_play")}: ${z}`, "scene_library.play", t, () => ({ scene: a.id }))}
            ${v.palette.length > 1 ? Le(
        JSON.stringify([t.target, a.id]),
        Ji(
          e.locale.language,
          z,
          { speed: a.speed ?? 3, brightness: a.brightness ?? v.brightness },
          (S) => {
            var se;
            ((se = this.target) == null ? void 0 : se.id) === t.id && this.action({
              action: "scene-library",
              sl_action: "play",
              data: { ...S, brightness_mode: ee }
            }, a.id);
          },
          (S) => {
            var se;
            ((se = this.target) == null ? void 0 : se.id) === t.id && this.control(() => Re(
              "scene_library.play",
              t.target,
              { scene: a.id, ...S, brightness_mode: ee }
            ));
          }
        )
      ) : d}` : d}
            ${(ie = this.snapshot) != null && ie.favourites.includes(v.id) && this.option("scenes.show_favourite_badge", !0) ? u`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : d}
            ${!this.readOnly && F !== "recommended" ? u`<button aria-label=${i("photo")} @click=${() => void this.run(() => this.openSceneEditor(a.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>` : d}</div>`;
    })}${et ? u`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? u`<span>${i("add")}</span>` : d}</button>` : d}</div>` : d}
        ${l ? this.recentScenesTemplate(e, t, !0) : d}
        ${c ? this.standaloneScene(c, e.locale.language, t) : d}
        ${this.tab === "gallery" ? u`<scene-library-gallery .hass=${e} .target=${t} .targets=${(ft = this.snapshot) == null ? void 0 : ft.targets} .savedScenes=${(yt = this.snapshot) == null ? void 0 : yt.savedScenes} .readOnly=${this.readOnly} .favourites=${(_t = this.snapshot) == null ? void 0 : _t.favourites} .config=${this.config}></scene-library-gallery>` : d}
        ${this.tab === "daylight" ? Le(t.id, u`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`) : d}
        ${this.tab === "create" && !this.readOnly && (this.editScene ? this.canEditScene(this.editScene) && this.editingTarget === JSON.stringify(t.target) : this.canCreate) ? u`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
          .savedScene=${J} .sceneIds=${xe.map((a) => a.id)} .dynamicSupported=${ri}
          .brightnessSupported=${it} .brightnessModeSupported=${li}
          .shuffleSupported=${st} .spatialSupported=${ci}
          @scene-edit-cancelled=${() => this.closeSceneEditor()}
          @scene-deleted=${() => this.closeSceneEditor()}
          @scene-saved=${() => this.closeSceneEditor()}>${this.recentScenesTemplate(e, t, !1)}</scene-library-create-view>` : d}
        ${this.tab === "settings" && !this.readOnly ? u`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(vt = this.snapshot) == null ? void 0 : vt.savedScenes}
          .hideAdminSettings=${this.option("access.hide_admin_settings_for_non_admins", !0) !== !1}
          .showCreditsLink=${this.option("appearance.show_credits_link", !0)}></scene-library-settings-view>` : d}
        ${this.tab === "effects" ? u`<div class="row">${this.effects.filter((a) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(a.id)).map((a) => {
      const y = a.name[e.locale.language.startsWith("nl") ? "nl" : "en"], v = (T) => ({
        effect: a.id,
        ...T ? { variant: T } : {},
        base_colour: this.baseColour,
        speed: this.speed,
        brightness: this.brightness
      }), M = (T) => void this.control(() => e.callService("scene_library", "effect", {
        target: t.target,
        ...v(T)
      }));
      return u`<div><button ?disabled=${this.readOnly} @click=${() => M()}><ha-icon icon="mdi:creation"></ha-icon>${y}</button>
            ${this.copyButton(`${i("copy_effect")}: ${y}`, "scene_library.effect", t, () => v())}
            ${this.option("effects.show_variants", !0) && a.variants.length ? u`<details><summary>${i("variants")}</summary>${a.variants.map((T) => {
        const z = W(e.locale.language, T);
        return u`<button ?disabled=${this.readOnly} @click=${() => M(T)}>${z}</button>
                ${this.copyButton(`${i("copy_effect")}: ${y} - ${z}`, "scene_library.effect", t, () => v(T))}`;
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
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((a) => (!Ze.length || Ze.includes(a)) && !ni.includes(a)).map((a) => {
      var te, ie;
      const y = e.states[a];
      if (!y) return d;
      const v = y.attributes.rgb_color, M = v ? `rgb(${v.join(",")})` : "var(--sl-accent)", T = (ie = (te = this.snapshot) == null ? void 0 : te.lightOwner[a]) == null ? void 0 : ie.kind, z = y.attributes.supported_color_modes ?? [], ee = z.some((S) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(S)) ? "colour" : z.includes("color_temp") ? "temperature" : z.includes("brightness") ? "brightness" : "power", me = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[ee];
      return u`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${M}`}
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
            <span>${y.attributes.friendly_name ?? a}</span><span class="muted">${y.state}</span>
            ${T && this.option("lights.show_owner_badge", !0) ? u`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${W(e.locale.language, T)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[T] ?? "mdi:information-outline"}></ha-icon></span>` : d}
            ${this.option("lights.show_capability_badge", !0) ? u`<span class="light-badge capability" role="img" aria-label=${i(ee)}><ha-icon icon=${me}></ha-icon></span>` : d}</button>`;
    })}</div>` : d}` : u`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : d}
      ${t && this.lightSheet && !this.readOnly ? u`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? (($t = this.snapshot) == null ? void 0 : $t.recentColours) ?? [] : []} @sheet-close=${() => {
      var a;
      this.lightSheet = "", (a = this.sheetFocus) == null || a.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : d}
    </main>`;
  }
};
ye.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 }, recommended: { state: !0 } }, ye.styles = [zi, Fi, _e`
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
    .timer-custom { flex-wrap:wrap }
    .timer input[name="duration"] { width:7em }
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
let Ue = ye;
customElements.define("scene-library-room-view", Ue);
export {
  d as A,
  ts as B,
  we as C,
  Ve as D,
  is as E,
  Xi as F,
  ns as P,
  cs as S,
  Zt as T,
  _e as a,
  u as b,
  H as c,
  Ht as d,
  W as e,
  f,
  hs as g,
  as as h,
  X as i,
  U as j,
  R as k,
  ds as l,
  Fi as m,
  rs as n,
  qi as o,
  Pt as p,
  Le as q,
  os as r,
  ae as s,
  zi as t,
  Ki as u,
  ls as v,
  Ji as w,
  ss as x,
  es as y,
  Re as z
};
