/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const se = globalThis, ke = se.ShadowRoot && (se.ShadyCSS === void 0 || se.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, xe = Symbol(), Ze = /* @__PURE__ */ new WeakMap();
let gt = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== xe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ke && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Ze.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Ze.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const jt = (s) => new gt(typeof s == "string" ? s : s + "", void 0, xe), mt = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, n, a) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + s[a + 1], s[0]);
  return new gt(t, s, xe);
}, zt = (s, e) => {
  if (ke) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), n = se.litNonce;
    n !== void 0 && i.setAttribute("nonce", n), i.textContent = t.cssText, s.appendChild(i);
  }
}, Xe = ke ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return jt(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Mt, defineProperty: Ht, getOwnPropertyDescriptor: Lt, getOwnPropertyNames: Rt, getOwnPropertySymbols: Dt, getPrototypeOf: Ut } = Object, O = globalThis, Ye = O.trustedTypes, It = Ye ? Ye.emptyScript : "", ye = O.reactiveElementPolyfillSupport, G = (s, e) => s, we = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? It : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, e) {
  let t = s;
  switch (e) {
    case Boolean:
      t = s !== null;
      break;
    case Number:
      t = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(s);
      } catch {
        t = null;
      }
  }
  return t;
} }, bt = (s, e) => !Mt(s, e), Qe = { attribute: !0, type: String, converter: we, reflect: !1, useDefault: !1, hasChanged: bt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), O.litPropertyMetadata ?? (O.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let H = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Qe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), n = this.getPropertyDescriptor(e, i, t);
      n !== void 0 && Ht(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: n, set: a } = Lt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: n, set(r) {
      const c = n == null ? void 0 : n.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Qe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(G("elementProperties"))) return;
    const e = Ut(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(G("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(G("properties"))) {
      const t = this.properties, i = [...Rt(t), ...Dt(t)];
      for (const n of i) this.createProperty(n, t[n]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, n] of t) this.elementProperties.set(i, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const n = this._$Eu(t, i);
      n !== void 0 && this._$Eh.set(n, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const n of i) t.unshift(Xe(n));
    } else e !== void 0 && t.push(Xe(e));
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
    return zt(e, this.constructor.elementStyles), e;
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
    const i = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, i);
    if (n !== void 0 && i.reflect === !0) {
      const r = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : we).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(n) : this.setAttribute(n, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const i = this.constructor, n = i._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const c = i.getPropertyOptions(n), l = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((a = c.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? c.converter : we;
      this._$Em = n;
      const g = l.fromAttribute(t, c.type);
      this[n] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(n)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, n = !1, a) {
    var r;
    if (e !== void 0) {
      const c = this.constructor;
      if (n === !1 && (a = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? bt)(a, t) || i.useDefault && i.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: n, wrapped: a }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [a, r] of n) {
        const { wrapped: c } = r, l = this[a];
        c !== !0 || this._$AL.has(a) || l === void 0 || this.C(a, void 0, r, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((n) => {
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
    (t = this._$EO) == null || t.forEach((i) => {
      var n;
      return (n = i.hostUpdated) == null ? void 0 : n.call(i);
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
H.elementStyles = [], H.shadowRootOptions = { mode: "open" }, H[G("elementProperties")] = /* @__PURE__ */ new Map(), H[G("finalized")] = /* @__PURE__ */ new Map(), ye == null || ye({ ReactiveElement: H }), (O.reactiveElementVersions ?? (O.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, et = (s) => s, ne = q.trustedTypes, tt = ne ? ne.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, ft = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, yt = "?" + C, Bt = `<${yt}>`, z = document, Z = () => z.createComment(""), X = (s) => s === null || typeof s != "object" && typeof s != "function", Ee = Array.isArray, Kt = (s) => Ee(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", _e = `[ 	
\f\r]`, V = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, it = /-->/g, st = />/g, P = RegExp(`>|${_e}(?:([^\\s"'>=/]+)(${_e}*=${_e}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), nt = /'/g, ot = /"/g, _t = /^(?:script|style|textarea|title)$/i, vt = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), d = vt(1), li = vt(2), R = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), at = /* @__PURE__ */ new WeakMap(), N = z.createTreeWalker(z, 129);
function $t(s, e) {
  if (!Ee(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return tt !== void 0 ? tt.createHTML(e) : e;
}
const Ft = (s, e) => {
  const t = s.length - 1, i = [];
  let n, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = V;
  for (let c = 0; c < t; c++) {
    const l = s[c];
    let g, p, u = -1, _ = 0;
    for (; _ < l.length && (r.lastIndex = _, p = r.exec(l), p !== null); ) _ = r.lastIndex, r === V ? p[1] === "!--" ? r = it : p[1] !== void 0 ? r = st : p[2] !== void 0 ? (_t.test(p[2]) && (n = RegExp("</" + p[2], "g")), r = P) : p[3] !== void 0 && (r = P) : r === P ? p[0] === ">" ? (r = n ?? V, u = -1) : p[1] === void 0 ? u = -2 : (u = r.lastIndex - p[2].length, g = p[1], r = p[3] === void 0 ? P : p[3] === '"' ? ot : nt) : r === ot || r === nt ? r = P : r === it || r === st ? r = V : (r = P, n = void 0);
    const v = r === P && s[c + 1].startsWith("/>") ? " " : "";
    a += r === V ? l + Bt : u >= 0 ? (i.push(g), l.slice(0, u) + ft + l.slice(u) + C + v) : l + C + (u === -2 ? c : v);
  }
  return [$t(s, a + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class Y {
  constructor({ strings: e, _$litType$: t }, i) {
    let n;
    this.parts = [];
    let a = 0, r = 0;
    const c = e.length - 1, l = this.parts, [g, p] = Ft(e, t);
    if (this.el = Y.createElement(g, i), N.currentNode = this.el.content, t === 2 || t === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (n = N.nextNode()) !== null && l.length < c; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const u of n.getAttributeNames()) if (u.endsWith(ft)) {
          const _ = p[r++], v = n.getAttribute(u).split(C), M = /([.?@])?(.*)/.exec(_);
          l.push({ type: 1, index: a, name: M[2], strings: v, ctor: M[1] === "." ? Wt : M[1] === "?" ? Gt : M[1] === "@" ? qt : ae }), n.removeAttribute(u);
        } else u.startsWith(C) && (l.push({ type: 6, index: a }), n.removeAttribute(u));
        if (_t.test(n.tagName)) {
          const u = n.textContent.split(C), _ = u.length - 1;
          if (_ > 0) {
            n.textContent = ne ? ne.emptyScript : "";
            for (let v = 0; v < _; v++) n.append(u[v], Z()), N.nextNode(), l.push({ type: 2, index: ++a });
            n.append(u[_], Z());
          }
        }
      } else if (n.nodeType === 8) if (n.data === yt) l.push({ type: 2, index: a });
      else {
        let u = -1;
        for (; (u = n.data.indexOf(C, u + 1)) !== -1; ) l.push({ type: 7, index: a }), u += C.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const i = z.createElement("template");
    return i.innerHTML = e, i;
  }
}
function D(s, e, t = s, i) {
  var r, c;
  if (e === R) return e;
  let n = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const a = X(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== a && ((c = n == null ? void 0 : n._$AO) == null || c.call(n, !1), a === void 0 ? n = void 0 : (n = new a(s), n._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = n : t._$Cl = n), n !== void 0 && (e = D(s, n._$AS(s, e.values), n, i)), e;
}
class Vt {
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
    const { el: { content: t }, parts: i } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? z).importNode(t, !0);
    N.currentNode = n;
    let a = N.nextNode(), r = 0, c = 0, l = i[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let g;
        l.type === 2 ? g = new Q(a, a.nextSibling, this, e) : l.type === 1 ? g = new l.ctor(a, l.name, l.strings, this, e) : l.type === 6 && (g = new Jt(a, this, e)), this._$AV.push(g), l = i[++c];
      }
      r !== (l == null ? void 0 : l.index) && (a = N.nextNode(), r++);
    }
    return N.currentNode = z, n;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class Q {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, n) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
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
    e = D(this, e, t), X(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== R && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Kt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && X(this._$AH) ? this._$AA.nextSibling.data = e : this.T(z.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: i } = e, n = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = Y.createElement($t(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === n) this._$AH.p(t);
    else {
      const r = new Vt(n, this), c = r.u(this.options);
      r.p(t), this.T(c), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = at.get(e.strings);
    return t === void 0 && at.set(e.strings, t = new Y(e)), t;
  }
  k(e) {
    Ee(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, n = 0;
    for (const a of e) n === t.length ? t.push(i = new Q(this.O(Z()), this.O(Z()), this, this.options)) : i = t[n], i._$AI(a), n++;
    n < t.length && (this._$AR(i && i._$AB.nextSibling, n), t.length = n);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const n = et(e).nextSibling;
      et(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ae {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, n, a) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = n, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = h;
  }
  _$AI(e, t = this, i, n) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = D(this, e, t, 0), r = !X(e) || e !== this._$AH && e !== R, r && (this._$AH = e);
    else {
      const c = e;
      let l, g;
      for (e = a[0], l = 0; l < a.length - 1; l++) g = D(this, c[i + l], t, l), g === R && (g = this._$AH[l]), r || (r = !X(g) || g !== this._$AH[l]), g === h ? e = h : e !== h && (e += (g ?? "") + a[l + 1]), this._$AH[l] = g;
    }
    r && !n && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Wt extends ae {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Gt extends ae {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class qt extends ae {
  constructor(e, t, i, n, a) {
    super(e, t, i, n, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = D(this, e, t, 0) ?? h) === R) return;
    const i = this._$AH, n = e === h && i !== h || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== h && (i === h || n);
    n && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Jt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    D(this, e);
  }
}
const ve = q.litHtmlPolyfillSupport;
ve == null || ve(Y, Q), (q.litHtmlVersions ?? (q.litHtmlVersions = [])).push("3.3.3");
const Zt = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let n = i._$litPart$;
  if (n === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = n = new Q(e.insertBefore(Z(), a), a, void 0, t ?? {});
  }
  return n._$AI(s), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const j = globalThis;
class J extends H {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Zt(t, this.renderRoot, this.renderOptions);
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
    return R;
  }
}
var pt;
J._$litElement$ = !0, J.finalized = !0, (pt = j.litElementHydrateSupport) == null || pt.call(j, { LitElement: J });
const $e = j.litElementPolyfillSupport;
$e == null || $e({ LitElement: J });
(j.litElementVersions ?? (j.litElementVersions = [])).push("4.2.2");
const Xt = mt`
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
class Yt {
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
const rt = /* @__PURE__ */ new WeakMap();
function A(s) {
  let e = rt.get(s.connection);
  return e || (e = new Yt(s), rt.set(s.connection, e)), e.update(s), e;
}
const Qt = {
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
}, ei = {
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
function S(s, e) {
  return (s != null && s.startsWith("nl") ? ei : Qt)[e];
}
const ti = {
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
function ci(s, e) {
  var t;
  return ((t = ti[e]) == null ? void 0 : t[s.startsWith("nl") ? 1 : 0]) ?? e;
}
const ii = {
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
}, si = {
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
function hi(s, e) {
  var t;
  return ((t = ii[e]) == null ? void 0 : t[s.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function di(s, e) {
  var t;
  return ((t = si[e]) == null ? void 0 : t[s.startsWith("nl") ? 1 : 0]) ?? e;
}
function ie(s, e) {
  return e.startsWith("nl") ? s.name.nl : s.name.en;
}
function lt(s) {
  return s.image.files.thumb ? `url("/scene_library/catalog/${s.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(s.palette ?? (s.kelvin && s.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
function ui(s, e = /* @__PURE__ */ new Date()) {
  if (!s.season) return !1;
  const [t, i] = s.season.split("/"), n = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= i ? t <= n && n <= i : n >= t || n <= i;
}
const wt = [];
function $(s, e, t, i, n, a, r, c) {
  wt.push({
    path: s,
    section: s.includes(".") ? s.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: i, nl: n },
    options: a,
    min: r,
    max: c
  });
}
const m = (s, e, t, i, n) => $(s, e, "select", i, n, t), f = (s, e, t, i) => $(s, e, "toggle", t, i), x = (s, e, t, i, n) => $(s, e, "list", t, i, n), re = (s, e, t, i = "") => $(s, i, "text", e, t), Se = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
$("target", {}, "target", "Target", "Doel");
m("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
m("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
m("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
m("layout", "default", ["default", "horizontal", "vertical"], "Layout", "Indeling");
f("fill_container", !1, "Fill container", "Container vullen");
m("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
f("side_by_side", !1, "Side by side", "Naast elkaar");
f("header.show", !0, "Show header", "Kop tonen");
re("header.name", "Name", "Naam");
re("header.icon", "Icon", "Pictogram");
m("header.icon_type", "photo", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
re("header.icon_color", "Icon colour", "Pictogramkleur", "auto");
m("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
m("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
m("header.background", "gradient", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [s, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`header.${s}`, !0, e, t);
$("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
$("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
$("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
f("chips.show", !0, "Show chips", "Chips tonen");
m("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
x("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
f("tabs.show", !0, "Show tabs", "Tabbladen tonen");
m("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
m("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
m("tabs.default", "scenes", Se, "Default tab", "Starttabblad");
x("tabs.items", Se, "Tabs", "Tabbladen", Se);
m("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
$("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [s, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) f(`scenes.${s}`, !0, e, t);
m("scenes.tile_style", "round", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
m("scenes.tile_size", "medium", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
$("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
$("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
m("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
m("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
m("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
m("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [s, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) f(`daylight.${s}`, !0, e, t);
m("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
x("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [s, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) f(`effects.${s}`, !0, e, t);
x("gallery.rows", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], "Gallery rows", "Galerijrijen", ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"]);
x("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [s, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) f(`gallery.${s}`, !0, e, t);
for (const [s, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) f(`create.${s}`, !0, e, t);
f("lights.show", !0, "Show lights", "Lampen tonen");
m("lights.style", "cards", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
x("lights.include", [], "Include lights", "Lampen opnemen");
x("lights.exclude", [], "Exclude lights", "Lampen uitsluiten");
for (const [s, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) f(`lights.${s}`, !0, e, t);
m("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
m("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
f("controls.show", !0, "Show controls", "Bediening tonen");
f("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
x("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
m("controls.slider_style", "pill", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
m("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
f("now_playing.show_stop", !0, "Stop button", "Stopknop");
f("timer.show_button", !0, "Timer button", "Timerknop");
x("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
m("timer.end_action", "flash", ["flash", "off", "scene"], "Timer end action", "Timereindactie");
m("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
re("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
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
const le = wt, pi = {
  full: { view: "full" },
  room: { view: "room" },
  scenes: { view: "scenes", header: { show: !1 } },
  daylight: { view: "daylight" },
  chips: { view: "chips", header: { show: !1 } },
  wall: { view: "full", side_by_side: !0, density: "spacious", fill_container: !0 }
};
function L(s, e) {
  let t = s;
  for (const i of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[i];
  }
  return t;
}
function W(s, e, t) {
  const i = e.split("."), n = structuredClone(s);
  let a = n;
  for (const r of i.slice(0, -1)) {
    const c = a[r];
    (!c || typeof c != "object" || Array.isArray(c)) && (a[r] = {}), a = a[r];
  }
  return a[i.at(-1)] = t, n;
}
function St(s) {
  let e = structuredClone(s);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.columns !== void 0 && (e = W(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const t = L(e, "chips.items"), i = Array.isArray(t) ? t : ["mode"];
    e = W(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...i, "now_playing"])] : i.filter((n) => n !== "now_playing")), delete e.show_now_playing;
  }
  return L(e, "scenes.columns") === "auto" && (e = W(e, "scenes.columns", 0)), L(e, "scenes.rows") === "auto" && (e = W(e, "scenes.rows", 0)), e.config_version = 2, e;
}
function gi(s) {
  let e = St(s);
  for (const t of le) L(e, t.path) === void 0 && (e = W(e, t.path, structuredClone(t.default)));
  return e;
}
function mi(s) {
  const e = St(s);
  function t(i, n = "") {
    const a = {};
    for (const [r, c] of Object.entries(i)) {
      const l = n ? `${n}.${r}` : r, g = le.find((p) => p.path === l);
      if (!(g && JSON.stringify(c) === JSON.stringify(g.default)))
        if (!g && c && typeof c == "object" && !Array.isArray(c)) {
          const p = t(c, l);
          Object.keys(p).length && (a[r] = p);
        } else a[r] = c;
    }
    return a;
  }
  return t(e);
}
function ni(s, e = "") {
  return Object.entries(s).flatMap(([t, i]) => {
    const n = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(n) || le.some((a) => a.path === n) ? [] : i && typeof i == "object" && !Array.isArray(i) ? ni(i, n) : [n];
  });
}
function bi(s) {
  return le.flatMap((e) => {
    var i;
    const t = L(s, e.path);
    return t === void 0 ? [] : e.control === "select" && !((i = e.options) != null && i.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const fi = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"];
async function oi(s, e) {
  var g;
  const { hass: t, target: i, host: n } = e, a = (g = t.locale) == null ? void 0 : g.language;
  if (s.confirmation && !window.confirm(typeof s.confirmation == "string" ? s.confirmation : S(a, "confirm_action"))) return;
  const r = s.action;
  if (r === "none" || r === void 0) return;
  if (r === "more-info") {
    n.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: s.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "navigate") {
    history.pushState(null, "", String(s.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (r === "url") {
    const p = new URL(String(s.url_path), location.href);
    if (!["https:", "http:"].includes(p.protocol)) throw new Error(S(a, "unsupported_url"));
    window.open(p, "_blank", "noopener,noreferrer");
    return;
  }
  if (r === "assist") {
    n.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "toggle") {
    await t.callService("homeassistant", "toggle", { entity_id: s.entity ?? e.entity });
    return;
  }
  if (r === "perform-action") {
    const [p, u] = String(s.perform_action ?? "").split(".");
    if (!p || !u) throw new Error(S(a, "domain_service"));
    await t.callService(p, u, { ...s.data ?? {}, ...s.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error(S(a, "unsupported_action"));
  const c = s.sl_action, l = String(s.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    await t.callService("scene_library", String(c), { target: i, scene: l, ...s.data ?? {} });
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
    await t.callService("scene_library", "light_timer", { target: i, minutes: s.minutes ?? 15, end_action: s.end_action ?? "off" });
    return;
  }
  if (c === "toggle-daylight" || c === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: i, control: c === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (c === "open-panel") {
    history.pushState(null, "", String(s.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (c === "random-scene") {
    const p = e.scenes ?? [];
    if (!p.length) throw new Error(S(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: i, scene: p[Math.floor(Math.random() * p.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    n.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : s.sheet, scene: l, entity: s.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error(S(a, "unsupported_sl_action"));
}
const ct = {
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
}, ht = {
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
}, dt = {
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
function Ce(s, e) {
  return e[s.startsWith("nl") ? 1 : 0];
}
function ut(s, e) {
  return ct[e] ? Ce(s, ct[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function yi(s, e) {
  return ht[e] ? Ce(s, ht[e]) : e;
}
function _i(s, e) {
  return dt[e] ? Ce(s, dt[e]) : e;
}
const oe = class oe extends J {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.lightSheet = "", this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "";
  }
  get target() {
    var t, i, n;
    const e = this.option("target", {});
    return e && typeof e == "object" && Object.keys(e).length ? (t = this.snapshot) == null ? void 0 : t.targets.find((a) => JSON.stringify(a.target) === JSON.stringify(e)) : ((i = this.snapshot) == null ? void 0 : i.targets.find((a) => a.id === this.selected)) ?? ((n = this.snapshot) == null ? void 0 : n.targets[0]);
  }
  option(e, t) {
    return L(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  updated(e) {
    var t, i, n, a, r, c;
    if (this.hass && e.has("snapshot"))
      for (const l of Object.values(((t = this.snapshot) == null ? void 0 : t.savedScenes) ?? {})) {
        const g = ((i = l.uploads) == null ? void 0 : i.thumb) ?? ((a = (n = l.custom) == null ? void 0 : n.uploads) == null ? void 0 : a.thumb);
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
      this.tab = ["full", "room"].includes(l) ? this.option("tabs.default", "scenes") : l, this.toggleAttribute("fill-container", this.option("fill_container", !1));
    }
    e.has("tab") && (this.tab === "gallery" && import("./gallery-BHuhyCNp.js"), this.tab === "daylight" && import("./daylight-view-yFpZ8yqX.js"), this.tab === "create" && import("./create-view-BXxhJHK4.js"), this.tab === "settings" && import("./settings-view-gRRO2Q5U.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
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
      var i;
      return oi(e, {
        hass: this.hass,
        target: this.target.target,
        scene: t,
        host: this,
        scenes: Object.values(((i = this.snapshot) == null ? void 0 : i.savedScenes) ?? {}).map((n) => n.id)
      });
    });
  }
  async openGallery() {
    await import("./gallery-BHuhyCNp.js"), this.tab = "gallery";
  }
  async openDaylight() {
    await import("./daylight-view-yFpZ8yqX.js"), this.tab = "daylight";
  }
  async openCreate() {
    await import("./create-view-BXxhJHK4.js"), this.tab = "create", this.editScene = "";
  }
  lightAction(e, t, i) {
    i === "toggle" ? this.control(() => A(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : i === "light-sheet" && this.control(async () => {
      await import("./light-sheet-CpCws0PH.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return h;
    const i = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]), n = this.option("controls.slider_style", "pill"), a = t.lights.map((u) => e.states[u]).filter((u) => u), r = Math.max(...a.map((u) => Number(u.attributes.min_color_temp_kelvin ?? 2e3)).filter((u) => Number.isFinite(u)), 2e3), c = Math.min(...a.map((u) => Number(u.attributes.max_color_temp_kelvin ?? 6500)).filter((u) => Number.isFinite(u)), 6500), l = a.map((u) => Number(u.attributes.color_temp_kelvin)).find((u) => Number.isFinite(u)) ?? 3e3, g = d`${i.includes("brightness") ? d`<label>${S(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${S(e.locale.language, "brightness")} .value=${String(this.brightness)}
      @change=${(u) => {
      this.brightness = Number(u.target.value), this.control(() => A(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : h}
      ${i.includes("color_temp") ? d`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${r} max=${c} aria-label="Kelvin" .value=${String(l)}
        @change=${(u) => {
      const _ = Number(u.target.value);
      this.control(() => A(e).call("light/control", { target: t.target, kelvin: _ }));
    }}></label>` : h}
      ${i.includes("color") ? d`<label>${S(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${S(e.locale.language, "colour")} .value=${this.baseColour}
        @change=${(u) => {
      const _ = u.target.value;
      this.baseColour = _, this.control(() => A(e).call("light/control", { target: t.target, colour: _ }));
    }}></label>` : h}
      ${i.includes("speed") ? d`<label>${S(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${S(e.locale.language, "speed")} .value=${String(this.speed)}
        @change=${(u) => {
      this.speed = Number(u.target.value), this.control(() => A(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : h}`, p = d`<section class=${`controls controls-${n}`} aria-label="Controls">${g}</section>`;
    return this.option("controls.collapsible_controls", !0) ? d`<details class="collapsible-controls"><summary>Controls</summary>${p}</details>` : p;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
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
    var He, Le, Re, De, Ue, Ie, Be, Ke, Fe, Ve, We, Ge, qe;
    const e = this.hass, t = this.target;
    if (!e) return h;
    const i = (o) => S(e.locale.language, o), n = this.option("view", "full"), a = n === "chips", r = ["scenes", "full", "room", "scene"].includes(n) && ["scenes", "scene", "room"].includes(this.tab), c = Object.values(((He = this.snapshot) == null ? void 0 : He.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), l = c && Object.values(((Le = this.snapshot) == null ? void 0 : Le.savedScenes) ?? {}).find((o) => o.id === c.scene || o.scene === c.scene), g = l == null ? void 0 : l.custom, p = c && (g ?? ((Re = this.catalog) == null ? void 0 : Re.get((l == null ? void 0 : l.scene) ?? c.scene))), u = c && ((l == null ? void 0 : l.name) ?? (p == null ? void 0 : p.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? c.scene), _ = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), v = this.option("header.secondary_info", "scene_state"), M = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var b, y;
      return (y = (b = this.snapshot) == null ? void 0 : b.lightOwner[o]) == null ? void 0 : y.kind;
    }).filter((o) => !!o))], ce = _.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), he = _.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), Oe = v === "scene_state" ? i(c ? "playing" : "idle") : v === "owner" ? M.join(", ") : v === "brightness" && ce.length ? `${Math.round(ce.reduce((o, b) => o + b, 0) / ce.length / 255 * 100)}%` : v === "kelvin" && he.length ? `${Math.round(he.reduce((o, b) => o + b, 0) / he.length)} K` : v === "lights_on" ? `${_.filter((o) => o.state === "on").length}/${_.length} ${i("lights_on")}` : "", U = this.option("header.background", "gradient"), I = (De = _.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : De.attributes.rgb_color, At = (I == null ? void 0 : I.length) === 3 && I.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${I.join(",")},0.24)` : "var(--sl-tile)", kt = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", xt = (p == null ? void 0 : p.palette) ?? (p != null && p.kelvin && p.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Et = U === "gradient" && p ? `background:linear-gradient(140deg,${xt.join(",")});` : U === "tint" ? `background:linear-gradient(140deg,${At},var(--sl-tile));` : U === "photo" ? kt : U === "none" ? "background:none;" : "", Ct = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], Ot = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), de = this.option("tabs.style", "icons"), Te = this.option("lights.include", []), Tt = this.option("lights.exclude", []), ue = this.option("scenes.source", "my_scenes"), pe = this.option("scenes.pinned", []), Pe = Object.values(((Ue = this.snapshot) == null ? void 0 : Ue.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).filter((o) => {
      var b, y;
      return ue === "favourites" ? ((b = this.snapshot) == null ? void 0 : b.favourites.includes(o.scene)) || ((y = this.snapshot) == null ? void 0 : y.favourites.includes(o.id)) : ue === "pinned" ? pe.includes(o.scene) || pe.includes(o.id) : !0;
    }).filter((o) => {
      var b;
      return !!(o.custom || (b = this.catalog) != null && b.has(o.scene));
    });
    ue === "pinned" && Pe.sort((o, b) => {
      const y = (E) => Math.min(...[E.id, E.scene].map((T) => {
        const k = pe.indexOf(T);
        return k < 0 ? 1 / 0 : k;
      }));
      return y(o) - y(b);
    });
    const ee = this.option("scenes.columns", 4), Ne = this.option("scenes.rows", 2), je = ee > 0 && Ne > 0 ? ee * Ne : 1 / 0, ge = !this.readOnly && this.option("scenes.show_daylight_tile", !0), ze = !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(ge) < je, Pt = Pe.slice(0, Math.max(0, je - Number(ge) - Number(ze))), Me = this.option("header.icon_type", "photo"), me = this.option("header.icon_color", "auto"), Nt = me !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(me) ? `--header-icon-rgb:var(--rgb-${me}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", be = Me === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "";
    return d`<main class=${this.option("side_by_side", !1) ? "side-by-side" : ""}>
      ${this.option("show_target_switcher", "auto") !== "never" && !Object.keys(this.option("target", {})).length ? d`
      <nav aria-label=${i("target")}>${(Ie = this.snapshot) == null ? void 0 : Ie.targets.map((o) => d`
        <button aria-pressed=${o.id === (t == null ? void 0 : t.id)} @click=${() => {
      this.selected = o.id;
    }}>${o.name}</button>`)}</nav>
      ` : h}
      ${this.error ? d`<div class="error" role="alert">${this.error}</div>` : h}
      ${t ? d`${this.option("header.show", !0) && this.option("show_header", !0) ? d`<header class=${`room-header ${U}`} style=${Et}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        ${Me !== "none" ? d`<span class=${`header-shape ${be ? "has-photo" : ""}`} style=${Nt + be}>${be ? h : d`<ha-icon icon=${this.option("header.icon", "mdi:lightbulb-group") || "mdi:lightbulb-group"}></ha-icon>`}</span>` : h}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? d`<h2 @click=${() => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" }))}>${this.option("header.primary_info", "name") === "scene" ? u ?? "" : this.option("header.name", "") || t.name}</h2>` : h}
        ${v !== "none" && Oe ? d`<span class="header-secondary" data-info=${v}>${Oe}</span>` : h}
        </div><div class="row">
        ${!this.readOnly && this.option("header.show_play", !0) ? d`<button aria-label=${`${i("play")} ${u ?? ""}`} ?disabled=${!c}
          @click=${() => c && this.action({ action: "scene-library", sl_action: "play" }, c.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? d`<button aria-label=${i("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : h}
        ${!this.readOnly && this.option("header.show_power", !0) ? d`<button aria-label=${i("power")} @click=${() => void this.control(() => A(e).call("light/control", { target: t.target, action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : h}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? d`<input type="range" min="1" max="100" aria-label=${i("brightness")} .value=${String(this.brightness)}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => A(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : h}
        </header>` : h}
        ${this.option("chips.show", !0) && this.option("chips.items", ["mode", "now_playing"]).includes("now_playing") ? d`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${Object.values(((Be = this.snapshot) == null ? void 0 : Be.runningState) ?? {}).filter((o) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(o.target) === JSON.stringify(t.target)).map((o) => this.option("now_playing.show_stop", !0) && !this.readOnly ? d`
          <button aria-label=${`${i("stop")} ${o.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: o.target }))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${o.scene}</button>` : d`<span>${o.scene}</span>`)}</div>
          ` : h}
        ${!a && this.option("tabs.show", !0) && ["full", "room"].includes(n) ? d`<nav class=${`tabs ${de} ${this.option("tabs.position", "top")}`}>
          ${Ot.map((o) => Ct.find((b) => b.id === o)).filter((o) => o && (!this.readOnly || o.id !== "create")).map((o) => d`<button aria-label=${i(o.id)} aria-pressed=${this.tab === o.id}
              @click=${() => {
      this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${de === "icons" ? h : d`<span>${i(o.id)}</span>`}</button>`)}
          ${this.readOnly ? h : d`<button aria-label=${i("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${de === "icons" ? h : d`<span>${i("settings")}</span>`}</button>`}</nav>` : h}
        ${!this.readOnly && !a && this.option("create.allow_custom", !0) && ["full", "room"].includes(n) ? d`<button aria-label=${i("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : h}
        ${r ? d`<div class=${`scenes ${this.option("scenes.tile_style", "round")}`} style=${`--scene-tile-size:${{ small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56}px;grid-template-columns:${ee ? `repeat(${ee},minmax(0,1fr))` : "repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${ge ? d`<button class="scene" aria-label=${i("daylight")}
          @click=${() => this.action({ action: "scene-library", sl_action: "toggle-daylight" })}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names", !0) ? d`<span>${i("daylight")}</span>` : h}</button>` : h}
          ${Pt.map((o) => {
      var k, B, te, K, F, w, Je;
      const y = o.custom ?? ((k = this.catalog) == null ? void 0 : k.get(o.scene));
      if (!y) return h;
      const E = ((B = o.uploads) == null ? void 0 : B.thumb) ?? ((K = (te = o.custom) == null ? void 0 : te.uploads) == null ? void 0 : K.thumb), T = E && this.images[E] ? `url(${JSON.stringify(this.images[E].url)}) center/cover` : lt(y);
      return d`<div class="scene-tile"><button class="scene" ?disabled=${this.readOnly} aria-label=${o.name ?? ie(y, e.locale.language)}
            aria-pressed=${Object.values(((F = this.snapshot) == null ? void 0 : F.runningState) ?? {}).some((fe) => (fe.scene === y.id || fe.scene === o.id) && JSON.stringify(fe.target) === JSON.stringify(t.target))}
            @click=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.tap_action", "activate") }, o.id)}
            @dblclick=${() => this.action({ action: "scene-library", sl_action: this.option("scenes.double_tap_action", "play") }, o.id)}>
            <span class="scene-picture" style=${`background:${T}`}><ha-icon icon=${y.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names", !0) ? d`<span>${o.name ?? ie(y, e.locale.language)}</span>` : h}
          </button>${(w = y.palette) != null && w.length && this.option("scenes.show_play_overlay", !0) && !this.readOnly ? d`
            <button class="play-overlay" aria-label=${`${i("play")} ${o.name ?? ie(y, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}
            ${(Je = this.snapshot) != null && Je.favourites.includes(y.id) && this.option("scenes.show_favourite_badge", !0) ? d`
              <span class="favourite-badge" role="img" aria-label=${i("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : h}
            ${this.readOnly ? h : d`<button aria-label=${i("photo")} @click=${() => void this.run(async () => {
        await import("./create-view-BXxhJHK4.js"), this.editScene = o.id, this.tab = "create";
      })}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>`}</div>`;
    })}${ze ? d`<button class="scene" aria-label=${i("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names", !0) ? d`<span>${i("add")}</span>` : h}</button>` : h}</div>` : h}
        ${n === "scene" && ((Ke = this.catalog) != null && Ke.get(this.option("scene", ""))) ? d`<button class="scene" ?disabled=${this.readOnly}
          @click=${() => this.action({ action: "scene-library", sl_action: this.option("dynamic", !1) ? "play" : "activate", data: { speed: this.option("speed", 3), brightness: this.option("brightness", 100), brightness_mode: this.option("brightness_mode", "scene") } }, this.option("scene", ""))}>
          <span class="scene-picture" style=${`background:${lt(this.catalog.get(this.option("scene", "")))}`}></span>
          ${ie(this.catalog.get(this.option("scene", "")), e.locale.language)}</button>` : h}
        ${this.tab === "gallery" ? d`<scene-library-gallery .hass=${e} .target=${t} .targets=${(Fe = this.snapshot) == null ? void 0 : Fe.targets} .savedScenes=${(Ve = this.snapshot) == null ? void 0 : Ve.savedScenes} .readOnly=${this.readOnly} .favourites=${(We = this.snapshot) == null ? void 0 : We.favourites} .config=${this.config}></scene-library-gallery>` : h}
        ${this.tab === "daylight" ? d`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly}></scene-library-daylight-view>` : h}
        ${this.tab === "create" && !this.readOnly ? d`<scene-library-create-view .hass=${e} .target=${t} .editScene=${this.editScene} @scene-saved=${() => {
      this.tab = "scenes", this.editScene = "";
    }}></scene-library-create-view>` : h}
        ${this.tab === "settings" && !this.readOnly ? d`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(Ge = this.snapshot) == null ? void 0 : Ge.savedScenes}></scene-library-settings-view>` : h}
        ${this.tab === "effects" ? d`<div class="row">${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => d`<div><button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}><ha-icon icon="mdi:creation"></ha-icon>${o.name[e.locale.language.startsWith("nl") ? "nl" : "en"]}</button>
        ${this.option("effects.show_variants", !0) && o.variants.length ? d`<details><summary>${i("variants")}</summary>${o.variants.map((b) => d`
          <button ?disabled=${this.readOnly} @click=${() => void this.control(() => e.callService("scene_library", "effect", {
      target: t.target,
      effect: o.id,
      variant: b,
      base_colour: this.baseColour,
      speed: this.speed,
      brightness: this.brightness
    }))}>${ut(e.locale.language, b)}</button>`)}</details>` : h}</div>`)}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? d`<input type="color" aria-label=${i("colour")} .value=${this.baseColour} @input=${(o) => {
      this.baseColour = o.target.value;
    }}>` : h}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? d`<label>${i("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(o) => {
      this.speed = Number(o.target.value);
    }}></label>` : h}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? d`<label>${i("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(o) => {
      this.brightness = Number(o.target.value);
    }}></label>` : h}` : h}
        ${(this.tab === "lights" || n === "room") && this.option("lights.show", !0) && this.option("show_lights", !0) ? d`
        <h3>${i("lights")}</h3><div class=${`lights ${this.option("lights.style", "cards")}`}>${t.lights.filter((o) => (!Te.length || Te.includes(o)) && !Tt.includes(o)).map((o) => {
      var K, F;
      const b = e.states[o];
      if (!b) return h;
      const y = b.attributes.rgb_color, E = y ? `rgb(${y.join(",")})` : "var(--sl-accent)", T = (F = (K = this.snapshot) == null ? void 0 : K.lightOwner[o]) == null ? void 0 : F.kind, k = b.attributes.supported_color_modes ?? [], B = k.some((w) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(w)) ? "colour" : k.includes("color_temp") ? "temperature" : k.includes("brightness") ? "brightness" : "power", te = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[B];
      return d`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${E}`}
            @pointerdown=${(w) => this.startHold(o, w)}
            @pointermove=${(w) => {
        this.pointerStart && Math.hypot(w.clientX - this.pointerStart.x, w.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(w) => w.preventDefault()}
            @click=${(w) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, w.currentTarget, this.option("lights.tap_action", "toggle"));
      }}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${b.attributes.friendly_name ?? o}</span><span class="muted">${b.state}</span>
            ${T && this.option("lights.show_owner_badge", !0) ? d`<span class="light-badge owner" role="img" aria-label=${`${i("owner")}: ${ut(e.locale.language, T)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[T] ?? "mdi:information-outline"}></ha-icon></span>` : h}
            ${this.option("lights.show_capability_badge", !0) ? d`<span class="light-badge capability" role="img" aria-label=${i(B)}><ha-icon icon=${te}></ha-icon></span>` : h}</button>`;
    })}</div>` : h}` : d`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${t ? this.controlsTemplate(e, t) : h}
      ${this.lightSheet && !this.readOnly ? d`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((qe = this.snapshot) == null ? void 0 : qe.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}></scene-library-light-sheet>` : h}
    </main>`;
  }
};
oe.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, lightSheet: { state: !0 } }, oe.styles = [Xt, mt`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    header.room-header.photo { background-position:center; background-size:cover }
    .header-content { display:flex; align-items:center; gap:12px }
    .header-content.vertical { flex-direction:column; align-items:center; text-align:center }
    .header-info { flex:1; min-width:0 }
    .header-info h2 { margin:0 }
    .header-shape { flex:none; width:var(--sl-icon-size); height:var(--sl-icon-size); border-radius:var(--sl-shape-radius); display:grid; place-items:center; color:var(--header-icon-color,var(--sl-accent)); background:rgba(var(--header-icon-rgb,var(--rgb-primary-color, 3, 169, 244)),.2); background-position:center; background-size:cover }
    .header-shape.has-photo { border:2px solid var(--sl-accent) }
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
let Ae = oe;
customElements.define("scene-library-room-view", Ae);
export {
  h as A,
  le as C,
  pi as P,
  fi as S,
  mt as a,
  d as b,
  A as c,
  ut as d,
  S as e,
  yi as f,
  L as g,
  ie as h,
  J as i,
  _i as j,
  lt as k,
  ui as l,
  ci as m,
  mi as n,
  hi as o,
  di as p,
  gi as r,
  W as s,
  Xt as t,
  ni as u,
  bi as v,
  li as w
};
