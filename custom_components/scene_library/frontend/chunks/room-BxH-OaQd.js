/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ze = globalThis, rt = ze.ShadowRoot && (ze.ShadyCSS === void 0 || ze.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ot = Symbol(), Wt = /* @__PURE__ */ new WeakMap();
let yi = class {
  constructor(e, t, n) {
    if (this._$cssResult$ = !0, n !== ot) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (rt && e === void 0) {
      const n = t !== void 0 && t.length === 1;
      n && (e = Wt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && Wt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Zi = (i) => new yi(typeof i == "string" ? i : i + "", void 0, ot), ae = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((n, s, a) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[a + 1], i[0]);
  return new yi(t, i, ot);
}, Qi = (i, e) => {
  if (rt) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const n = document.createElement("style"), s = ze.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = t.cssText, i.appendChild(n);
  }
}, Jt = rt ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const n of e.cssRules) t += n.cssText;
  return Zi(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Xi, defineProperty: es, getOwnPropertyDescriptor: ts, getOwnPropertyNames: is, getOwnPropertySymbols: ss, getPrototypeOf: ns } = Object, W = globalThis, Yt = W.trustedTypes, as = Yt ? Yt.emptyScript : "", We = W.reactiveElementPolyfillSupport, ve = (i, e) => i, et = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? as : null;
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
} }, _i = (i, e) => !Xi(i, e), Zt = { attribute: !0, type: String, converter: et, reflect: !1, useDefault: !1, hasChanged: _i };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), W.litPropertyMetadata ?? (W.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let ie = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Zt) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(e, n, t);
      s !== void 0 && es(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, n) {
    const { get: s, set: a } = ts(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const c = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, c, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Zt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ve("elementProperties"))) return;
    const e = ns(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ve("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ve("properties"))) {
      const t = this.properties, n = [...is(t), ...ss(t)];
      for (const s of n) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [n, s] of t) this.elementProperties.set(n, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, n] of this.elementProperties) {
      const s = this._$Eu(t, n);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const n = new Set(e.flat(1 / 0).reverse());
      for (const s of n) t.unshift(Jt(s));
    } else e !== void 0 && t.push(Jt(e));
    return t;
  }
  static _$Eu(e, t) {
    const n = t.attribute;
    return n === !1 ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Qi(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostConnected) == null ? void 0 : n.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostDisconnected) == null ? void 0 : n.call(t);
    });
  }
  attributeChangedCallback(e, t, n) {
    this._$AK(e, n);
  }
  _$ET(e, t) {
    var a;
    const n = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, n);
    if (s !== void 0 && n.reflect === !0) {
      const r = (((a = n.converter) == null ? void 0 : a.toAttribute) !== void 0 ? n.converter : et).toAttribute(t, n.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const n = this.constructor, s = n._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const c = n.getPropertyOptions(s), l = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((a = c.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? c.converter : et;
      this._$Em = s;
      const g = l.fromAttribute(t, c.type);
      this[s] = g ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? g, this._$Em = null;
    }
  }
  requestUpdate(e, t, n, s = !1, a) {
    var r;
    if (e !== void 0) {
      const c = this.constructor;
      if (s === !1 && (a = this[e]), n ?? (n = c.getPropertyOptions(e)), !((n.hasChanged ?? _i)(a, t) || n.useDefault && n.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(c._$Eu(e, n)))) return;
      this.C(e, t, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: n, reflect: s, wrapped: a }, r) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var n;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: c } = r, l = this[a];
        c !== !0 || this._$AL.has(a) || l === void 0 || this.C(a, void 0, r, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (n = this._$EO) == null || n.forEach((s) => {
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
    (t = this._$EO) == null || t.forEach((n) => {
      var s;
      return (s = n.hostUpdated) == null ? void 0 : s.call(n);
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
ie.elementStyles = [], ie.shadowRootOptions = { mode: "open" }, ie[ve("elementProperties")] = /* @__PURE__ */ new Map(), ie[ve("finalized")] = /* @__PURE__ */ new Map(), We == null || We({ ReactiveElement: ie }), (W.reactiveElementVersions ?? (W.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $e = globalThis, Qt = (i) => i, Ne = $e.trustedTypes, Xt = Ne ? Ne.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, vi = "$lit$", F = `lit$${Math.random().toFixed(9).slice(2)}$`, $i = "?" + F, rs = `<${$i}>`, X = document, ke = () => X.createComment(""), Se = (i) => i === null || typeof i != "object" && typeof i != "function", lt = Array.isArray, os = (i) => lt(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Je = `[ 	
\f\r]`, _e = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ei = /-->/g, ti = />/g, J = RegExp(`>|${Je}(?:([^\\s"'>=/]+)(${Je}*=${Je}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ii = /'/g, si = /"/g, wi = /^(?:script|style|textarea|title)$/i, ki = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), d = ki(1), Js = ki(2), se = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), ni = /* @__PURE__ */ new WeakMap(), Z = X.createTreeWalker(X, 129);
function Si(i, e) {
  if (!lt(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Xt !== void 0 ? Xt.createHTML(e) : e;
}
const ls = (i, e) => {
  const t = i.length - 1, n = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = _e;
  for (let c = 0; c < t; c++) {
    const l = i[c];
    let g, h, p = -1, f = 0;
    for (; f < l.length && (r.lastIndex = f, h = r.exec(l), h !== null); ) f = r.lastIndex, r === _e ? h[1] === "!--" ? r = ei : h[1] !== void 0 ? r = ti : h[2] !== void 0 ? (wi.test(h[2]) && (s = RegExp("</" + h[2], "g")), r = J) : h[3] !== void 0 && (r = J) : r === J ? h[0] === ">" ? (r = s ?? _e, p = -1) : h[1] === void 0 ? p = -2 : (p = r.lastIndex - h[2].length, g = h[1], r = h[3] === void 0 ? J : h[3] === '"' ? si : ii) : r === si || r === ii ? r = J : r === ei || r === ti ? r = _e : (r = J, s = void 0);
    const v = r === J && i[c + 1].startsWith("/>") ? " " : "";
    a += r === _e ? l + rs : p >= 0 ? (n.push(g), l.slice(0, p) + vi + l.slice(p) + F + v) : l + F + (p === -2 ? c : v);
  }
  return [Si(i, a + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), n];
};
class xe {
  constructor({ strings: e, _$litType$: t }, n) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const c = e.length - 1, l = this.parts, [g, h] = ls(e, t);
    if (this.el = xe.createElement(g, n), Z.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (s = Z.nextNode()) !== null && l.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const p of s.getAttributeNames()) if (p.endsWith(vi)) {
          const f = h[r++], v = s.getAttribute(p).split(F), m = /([.?@])?(.*)/.exec(f);
          l.push({ type: 1, index: a, name: m[2], strings: v, ctor: m[1] === "." ? hs : m[1] === "?" ? ds : m[1] === "@" ? us : He }), s.removeAttribute(p);
        } else p.startsWith(F) && (l.push({ type: 6, index: a }), s.removeAttribute(p));
        if (wi.test(s.tagName)) {
          const p = s.textContent.split(F), f = p.length - 1;
          if (f > 0) {
            s.textContent = Ne ? Ne.emptyScript : "";
            for (let v = 0; v < f; v++) s.append(p[v], ke()), Z.nextNode(), l.push({ type: 2, index: ++a });
            s.append(p[f], ke());
          }
        }
      } else if (s.nodeType === 8) if (s.data === $i) l.push({ type: 2, index: a });
      else {
        let p = -1;
        for (; (p = s.data.indexOf(F, p + 1)) !== -1; ) l.push({ type: 7, index: a }), p += F.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const n = X.createElement("template");
    return n.innerHTML = e, n;
  }
}
function ne(i, e, t = i, n) {
  var r, c;
  if (e === se) return e;
  let s = n !== void 0 ? (r = t._$Co) == null ? void 0 : r[n] : t._$Cl;
  const a = Se(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((c = s == null ? void 0 : s._$AO) == null || c.call(s, !1), a === void 0 ? s = void 0 : (s = new a(i), s._$AT(i, t, n)), n !== void 0 ? (t._$Co ?? (t._$Co = []))[n] = s : t._$Cl = s), s !== void 0 && (e = ne(i, s._$AS(i, e.values), s, n)), e;
}
class cs {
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
    const { el: { content: t }, parts: n } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? X).importNode(t, !0);
    Z.currentNode = s;
    let a = Z.nextNode(), r = 0, c = 0, l = n[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let g;
        l.type === 2 ? g = new re(a, a.nextSibling, this, e) : l.type === 1 ? g = new l.ctor(a, l.name, l.strings, this, e) : l.type === 6 && (g = new ps(a, this, e)), this._$AV.push(g), l = n[++c];
      }
      r !== (l == null ? void 0 : l.index) && (a = Z.nextNode(), r++);
    }
    return Z.currentNode = X, s;
  }
  p(e) {
    let t = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(e, n, t), t += n.strings.length - 2) : n._$AI(e[t])), t++;
  }
}
class re {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, n, s) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = ne(this, e, t), Se(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== se && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : os(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && Se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(X.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: n } = e, s = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = xe.createElement(Si(n.h, n.h[0]), this.options)), n);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(t);
    else {
      const r = new cs(s, this), c = r.u(this.options);
      r.p(t), this.T(c), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = ni.get(e.strings);
    return t === void 0 && ni.set(e.strings, t = new xe(e)), t;
  }
  k(e) {
    lt(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let n, s = 0;
    for (const a of e) s === t.length ? t.push(n = new re(this.O(ke()), this.O(ke()), this, this.options)) : n = t[s], n._$AI(a), s++;
    s < t.length && (this._$AR(n && n._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = Qt(e).nextSibling;
      Qt(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class He {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, n, s, a) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = a, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = u;
  }
  _$AI(e, t = this, n, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = ne(this, e, t, 0), r = !Se(e) || e !== this._$AH && e !== se, r && (this._$AH = e);
    else {
      const c = e;
      let l, g;
      for (e = a[0], l = 0; l < a.length - 1; l++) g = ne(this, c[n + l], t, l), g === se && (g = this._$AH[l]), r || (r = !Se(g) || g !== this._$AH[l]), g === u ? e = u : e !== u && (e += (g ?? "") + a[l + 1]), this._$AH[l] = g;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class hs extends He {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class ds extends He {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class us extends He {
  constructor(e, t, n, s, a) {
    super(e, t, n, s, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = ne(this, e, t, 0) ?? u) === se) return;
    const n = this._$AH, s = e === u && n !== u || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, a = e !== u && (n === u || s);
    s && this.element.removeEventListener(this.name, this, n), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ps {
  constructor(e, t, n) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    ne(this, e);
  }
}
const gs = { I: re }, Ye = $e.litHtmlPolyfillSupport;
Ye == null || Ye(xe, re), ($e.litHtmlVersions ?? ($e.litHtmlVersions = [])).push("3.3.3");
const ms = (i, e, t) => {
  const n = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = n._$litPart$;
  if (s === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    n._$litPart$ = s = new re(e.insertBefore(ke(), a), a, void 0, t ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Q = globalThis;
let we = class extends ie {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ms(t, this.renderRoot, this.renderOptions);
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
    return se;
  }
};
var fi;
we._$litElement$ = !0, we.finalized = !0, (fi = Q.litElementHydrateSupport) == null || fi.call(Q, { LitElement: we });
const Ze = Q.litElementPolyfillSupport;
Ze == null || Ze({ LitElement: we });
(Q.litElementVersions ?? (Q.litElementVersions = [])).push("4.2.2");
function xi(i, e) {
  customElements.get(i) || customElements.define(i, e);
}
function Ai(i) {
  return i.nodeType === Node.TEXT_NODE ? i.textContent ?? "" : !(i instanceof Element) || i.matches('ha-icon, svg, [aria-hidden="true"]') ? "" : Array.from(i.childNodes, Ai).join(" ");
}
class Ci extends we {
  constructor() {
    super(), this.generatedTitles = /* @__PURE__ */ new WeakMap(), this.addController({ hostUpdated: () => this.updateButtonTitles() });
  }
  updateButtonTitles() {
    var e;
    for (const t of this.renderRoot.querySelectorAll('button, [role="button"], summary')) {
      const n = t.getAttribute("title");
      if (n !== null && n !== this.generatedTitles.get(t)) continue;
      const s = ((e = t.getAttribute("aria-label")) == null ? void 0 : e.trim()) || Ai(t).replace(/\s+/g, " ").trim();
      s ? (n !== s && (t.title = s), this.generatedTitles.set(t, s)) : n !== null && (t.removeAttribute("title"), this.generatedTitles.delete(t));
    }
  }
}
const bs = ae`
  ha-icon.scene-artwork-icon { --mdc-icon-size:24px; width:24px; height:24px }
  .daylight-artwork { position:relative; box-shadow:0 0 7px rgba(245,179,60,.55) }
  .daylight-artwork[data-active] { box-shadow:0 0 0 2px #ffc451,0 0 14px rgba(245,179,60,.85) }
  .daylight-auto-badge {
    position:absolute; inset-inline:0; inset-block-end:0; margin-inline:auto; inline-size:max-content;
    padding:2px 4px; border-radius:5px; background:var(--sl-surface); color:var(--sl-text);
    box-shadow:0 0 0 1px var(--sl-divider); font-size:9px; font-weight:600; line-height:1; white-space:nowrap;
    pointer-events:none; translate:0 25%;
  }
`;
function Te(i) {
  return d`<ha-icon class="scene-artwork-icon" aria-hidden="true" icon=${i}></ha-icon>`;
}
const Qe = d`<span class="daylight-auto-badge" aria-hidden="true">24h auto</span>`;
function R(i, e, t) {
  return `--sl-fill:${t > e ? Math.min(100, Math.max(0, (i - e) / (t - e) * 100)) : 0}%`;
}
function K(i) {
  const e = i.currentTarget;
  e.style.cssText = R(e.valueAsNumber, Number(e.min), Number(e.max));
}
function G(i, e, t, n = !0, s = "") {
  return d`<details class=${`room-section ${s}`} ?open=${n}>
    <summary><ha-icon icon=${e}></ha-icon><span>${i}</span><ha-icon class="section-chevron" icon="mdi:chevron-down"></ha-icon></summary>
    <div class="section-content">${t}</div>
  </details>`;
}
const fs = ae`
  .area-button {
    display:inline-flex; align-items:center; gap:8px; flex:none; text-align:start;
    box-sizing:border-box; inline-size:10rem; max-inline-size:100%; block-size:44px;
    border:1px solid var(--sl-divider); border-radius:var(--sl-control-r); padding:0 10px;
    background:var(--sl-tile); cursor:pointer;
  }
  .area-button ha-icon { flex:none; --mdc-icon-size:20px; color:var(--sl-accent) }
  .area-button .area-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .area-button[aria-pressed=true] { border-color:var(--sl-accent); background:var(--sl-active) }
`, ys = ae`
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
  input[type=range] {
    appearance:none; width:100%; height:var(--sl-control-h); margin:0; padding:0; border:0;
    border-radius:var(--sl-control-r); cursor:pointer; touch-action:pan-y;
    background:linear-gradient(to right,var(--sl-range-color,var(--sl-accent)) var(--sl-fill,0%),transparent var(--sl-fill,0%)),var(--addition-track-background,var(--sl-active));
  }
  input[type=range]::-webkit-slider-runnable-track { height:100%; background:transparent }
  input[type=range]::-moz-range-track { height:100%; background:transparent }
  input[type=range]::-webkit-slider-thumb {
    appearance:none; width:4px; height:calc(var(--sl-control-h) - 14px); margin-block:7px;
    border-radius:2px; background:white;
  }
  input[type=range]::-moz-range-thumb { width:4px; height:calc(var(--sl-control-h) - 14px); border:0; border-radius:2px; background:white }
  input[type=range]:disabled { background:var(--sl-tile); cursor:not-allowed }
  nav,.row { display:flex; flex-wrap:wrap; gap:8px; align-items:center }
  .room-section { min-width:0; margin-block:8px; background:var(--sl-tile); border-radius:var(--sl-radius) }
  .room-section > summary {
    display:flex; align-items:center; gap:8px; min-height:var(--sl-control-h);
    padding:6px 12px; list-style:none; cursor:pointer; font-weight:600;
  }
  .room-section > summary::-webkit-details-marker { display:none }
  .room-section > summary ha-icon { --mdc-icon-size:20px; color:var(--sl-text-2) }
  .section-chevron { margin-inline-start:auto }
  .room-section[open] .section-chevron { transform:rotate(180deg) }
  .section-content { padding:0 12px 12px; min-width:0 }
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
const Zs = { CHILD: 2 }, _s = (i) => (...e) => ({ _$litDirective$: i, values: e });
let vs = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, n) {
    this._$Ct = e, this._$AM = t, this._$Ci = n;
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
const { I: $s } = gs, ai = (i) => i, ri = () => document.createComment(""), Xs = (i, e, t) => {
  var a;
  const n = i._$AA.parentNode, s = e === void 0 ? i._$AB : e._$AA;
  if (t === void 0) {
    const r = n.insertBefore(ri(), s), c = n.insertBefore(ri(), s);
    t = new $s(r, c, i, i.options);
  } else {
    const r = t._$AB.nextSibling, c = t._$AM, l = c !== i;
    if (l) {
      let g;
      (a = t._$AQ) == null || a.call(t, i), t._$AM = i, t._$AP !== void 0 && (g = i._$AU) !== c._$AU && t._$AP(g);
    }
    if (r !== s || l) {
      let g = t._$AA;
      for (; g !== r; ) {
        const h = ai(g).nextSibling;
        ai(n).insertBefore(g, s), g = h;
      }
    }
  }
  return t;
}, en = (i, e, t = i) => (i._$AI(e, t), i), ws = {}, ks = (i, e = ws) => i._$AH = e, tn = (i) => i._$AH, sn = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ee = _s(class extends vs {
  constructor() {
    super(...arguments), this.key = u;
  }
  render(i, e) {
    return this.key = i, e;
  }
  update(i, [e, t]) {
    return e !== this.key && (ks(i), this.key = e), t;
  }
});
function q(i) {
  return (i == null ? void 0 : i.zone_id) === "__scene_library_all__";
}
function te(i) {
  return (i == null ? void 0 : i.icon) || (i != null && i.target.floor_id ? "mdi:layers" : i != null && i.target.label_id ? "mdi:tag" : "mdi:home-outline");
}
function Ss(i, e) {
  var s;
  const t = e && Object.entries((i == null ? void 0 : i.daylightProfiles) ?? {}).find(([, a]) => a.target && Object.keys(a.target).length === Object.keys(e.target).length && Object.entries(e.target).every(([r, c]) => {
    var l;
    return ((l = a.target) == null ? void 0 : l[r]) === c;
  })), n = t && ((s = i == null ? void 0 : i.daylightTokens) == null ? void 0 : s[t[0]]);
  return { profile: t == null ? void 0 : t[1], owns: (a) => {
    var r;
    return !!(n && ((r = i == null ? void 0 : i.lightOwner[a]) == null ? void 0 : r.token) === n);
  } };
}
class xs {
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
        this.snapshot = t, this.listeners.forEach((n) => n(t));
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
const oi = /* @__PURE__ */ new WeakMap();
function j(i) {
  let e = oi.get(i.connection);
  return e || (e = new xs(i), oi.set(i.connection, e)), e.update(i), e;
}
const As = {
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
  close: "Close",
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
  brightness: "Brightness",
  speed: "Speed",
  target: "Room",
  resume: "Resume",
  sleep: "Sleep",
  variants: "Variants",
  default_scenes: "Default scenes",
  recommended: "For this room",
  seasons: "In season",
  all: "All",
  all_scenes: "All scenes",
  room_default_help: "Adds to rooms with starter scenes enabled. Unchecking keeps existing room copies.",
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
  scene_options: "Scene options",
  activate_scene: "Activate scene",
  daylight_active: "Daylight active",
  stop_daylight: "Stop Daylight",
  daylight_intensity: "Daylight intensity",
  controls: "Controls",
  migration_notes: "Migration notes",
  daylight_group_limits: "Brightness and colour limits",
  daylight_group_curves: "Daylight curves",
  daylight_group_sun: "Sunrise and sunset",
  daylight_group_sleep: "Sleep settings",
  daylight_group_timing: "Timing and transitions",
  daylight_group_manual: "Manual control",
  daylight_group_commands: "Light commands",
  daylight_group_environment: "Lux, weather and schedule",
  template_chip_loading: "Rendering template...",
  template_chip_render: "Render template",
  template_chip_read_only: "Template unavailable in read-only mode",
  template_chip_admin: "Template requires a Home Assistant administrator",
  template_chip_error: "Home Assistant could not render the template",
  filters: "Filters",
  categories: "Categories",
  moods: "Moods",
  occasions: "Occasions",
  styles: "Styles",
  rooms: "Rooms",
  selected: "Selected",
  scene_navigation: "Scene Library navigation",
  toggle_navigation: "Toggle menu",
  other_targets: "Other targets",
  browse_scenes: "Browse scenes",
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
  lights_off: "Lights off",
  lights_unavailable: "Lights unavailable",
  timer_active: "Running",
  timer_presets: "Duration presets",
  timer_finishes: "Ends at",
  timer_not_running: "No timer running",
  timer_end_label: "When it ends",
  timer_end_flash: "Flash lights that are on",
  timer_end_off: "Turn off lights",
  timer_end_scene: "Activate scene",
  timer_end_colour: "Set light colour",
  replace_timer: "Replace timer",
  timer_automation: "Automation",
  timer_copy_yaml: "Copy action YAML",
  timer_yaml_copied: "Action YAML copied",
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
  light_slot: "Light slot",
  add_light_slot: "Add slot",
  light_slots_hint: "Slots follow each room’s light order. Lights without a slot use the scene palette.",
  custom_scenes: "Custom scenes",
  confirm_remove_room_scene: "Remove the link from this room? The scene will stay in the catalogue.",
  all_lights_on_only: "Only lights already on",
  turn_off_room: "Turn off lights",
  all_custom_action_unavailable: "Use a Scene Library action for the All room.",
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
}, Cs = {
  request_failed: "Scene Library-verzoek mislukt",
  timer_custom_duration: "Aangepaste duur (min)",
  start_timer: "Timer starten",
  lights_off: "Lampen uit",
  lights_unavailable: "Lampen niet beschikbaar",
  timer_active: "Actief",
  timer_presets: "Vaste tijdsduren",
  timer_finishes: "Eindigt om",
  timer_not_running: "Geen actieve timer",
  timer_end_label: "Na afloop",
  timer_end_flash: "Lampen die aanstaan laten knipperen",
  timer_end_off: "Lampen uitschakelen",
  timer_end_scene: "Scène activeren",
  timer_end_colour: "Lichtkleur instellen",
  replace_timer: "Timer vervangen",
  timer_automation: "Automatisering",
  timer_copy_yaml: "Actie-YAML kopiëren",
  timer_yaml_copied: "Actie-YAML gekopieerd",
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
  close: "Sluiten",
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
  brightness: "Helderheid",
  speed: "Snelheid",
  target: "Kamer",
  resume: "Hervatten",
  sleep: "Slapen",
  variants: "Varianten",
  default_scenes: "Standaardscènes",
  recommended: "Voor deze kamer",
  seasons: "In het seizoen",
  all: "Alles",
  all_scenes: "Alle scènes",
  room_default_help: "Voegt toe aan kamers als startscènes zijn ingeschakeld. Uitvinken behoudt bestaande kamerexemplaren.",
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
  scene_options: "Scène-opties",
  activate_scene: "Scène activeren",
  daylight_active: "Daglicht actief",
  stop_daylight: "Daglicht stoppen",
  daylight_intensity: "Daglichtintensiteit",
  controls: "Bediening",
  migration_notes: "Migratienotities",
  daylight_group_limits: "Helderheids- en kleurgrenzen",
  daylight_group_curves: "Daglichtcurves",
  daylight_group_sun: "Zonsopkomst en zonsondergang",
  daylight_group_sleep: "Slaapinstellingen",
  daylight_group_timing: "Timing en overgangen",
  daylight_group_manual: "Handmatige bediening",
  daylight_group_commands: "Lichtcommando's",
  daylight_group_environment: "Lux, weer en planning",
  filters: "Filters",
  categories: "Categorieën",
  moods: "Stemmingen",
  occasions: "Gelegenheden",
  styles: "Stijlen",
  rooms: "Kamers",
  selected: "Geselecteerd",
  scene_navigation: "Scènebibliotheeknavigatie",
  toggle_navigation: "Menu wisselen",
  other_targets: "Andere doelen",
  browse_scenes: "Scènes zoeken",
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
  light_slot: "Lampslot",
  add_light_slot: "Slot toevoegen",
  light_slots_hint: "Slots volgen de lampvolgorde van elke kamer. Lampen zonder slot gebruiken het scènepalet.",
  custom_scenes: "Eigen scènes",
  confirm_remove_room_scene: "Koppeling met deze kamer verwijderen? De scène blijft in de catalogus.",
  all_lights_on_only: "Alleen lampen die al aanstaan",
  turn_off_room: "Lampen uitzetten",
  all_custom_action_unavailable: "Gebruik een Scene Library-actie voor de kamer Alles.",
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
function $(i, e) {
  return (i != null && i.startsWith("nl") ? Cs : As)[e];
}
const Os = {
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
  white: ["White", "Wit"],
  natural: ["Natural", "Natuurlijk"],
  custom: ["Custom", "Aangepast"],
  carnival: ["Carnival", "Carnaval"],
  christmas: ["Christmas", "Kerstmis"],
  diwali: ["Diwali", "Divali"],
  easter: ["Easter", "Pasen"],
  "frosty-xmas": ["Frosty Christmas", "Winterkerst"],
  halloween: ["Halloween", "Halloween"],
  hanukkah: ["Hanukkah", "Chanoeka"],
  holi: ["Holi", "Holi"],
  "king-s-day": ["King's Day", "Koningsdag"],
  "lunar-new-year": ["Lunar New Year", "Lunair nieuwjaar"],
  "new-year-s-eve": ["New Year's Eve", "Oudejaarsavond"],
  pride: ["Pride", "Pride"],
  sinterklaas: ["Sinterklaas", "Sinterklaas"],
  valentine: ["Valentine's Day", "Valentijnsdag"]
};
function nn(i, e) {
  var t;
  return ((t = Os[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
const Ts = {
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
  adapt_brightness: ["Adapt brightness", "Helderheid aanpassen"],
  adapt_color: ["Adapt colour", "Kleur aanpassen"],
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
}, Es = {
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
function zs(i, e) {
  return typeof e == "string" && e.trim() ? e : e && typeof e == "object" && "message" in e && typeof e.message == "string" && e.message.trim() ? e.message : $(i, "request_failed");
}
async function li(i, e) {
  const t = zs(i == null ? void 0 : i.locale.language, e);
  if (!(i != null && i.loadBackendTranslation) || !e || typeof e != "object" || !("translation_domain" in e) || e.translation_domain !== "scene_library" || !("translation_key" in e) || typeof e.translation_key != "string" || !/^[a-z0-9_]+$/.test(e.translation_key)) return t;
  const n = "translation_placeholders" in e ? e.translation_placeholders : void 0, s = n && typeof n == "object" ? Object.fromEntries(Object.entries(n).filter(([, r]) => typeof r == "string")) : void 0, a = `component.scene_library.exceptions.${e.translation_key}.message`;
  try {
    const c = (await i.loadBackendTranslation("exceptions", "scene_library"))(a, s);
    return c && c !== a ? c : t;
  } catch {
    return t;
  }
}
function an(i, e) {
  var t;
  return ((t = Ts[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e.replaceAll("_", " ");
}
function rn(i, e) {
  var t;
  return ((t = Es[e]) == null ? void 0 : t[i.startsWith("nl") ? 1 : 0]) ?? e;
}
const js = [
  "everyday-bright",
  "everyday-concentrate",
  "daylight-follow",
  "everyday-dimmed",
  "everyday-energize",
  "daylight-natural-light",
  "everyday-nightlight",
  "everyday-read",
  "everyday-relax",
  "everyday-rest",
  "sunsets-savanna-sunset",
  "sunsets-pink-dusk",
  "sunsets-golden-hour"
];
function B(i, e) {
  return e.startsWith("nl") ? i.name.nl : i.name.en;
}
function Ns(i) {
  return [i.category, ...i.categories ?? []];
}
function on(i) {
  return [i.style, ...i.styles ?? []];
}
function Xe(i) {
  var e;
  return i.type === "effect" || !!((e = i.palette) != null && e.length);
}
const L = "daylight-follow", Oi = "everyday-nightlight", Ms = new Set(js);
function ln(i) {
  return Ms.has(i.id) || i.roomDefault === !0;
}
const Ps = /* @__PURE__ */ new Set([
  L,
  Oi,
  "daylight-natural-light",
  "everyday-energize",
  "everyday-concentrate",
  "everyday-read",
  "everyday-relax"
]);
function Hs(i) {
  return Ps.has(i);
}
const ct = {
  "everyday-energize": { icon: "mdi:brightness-7", token: "cyan", rgb: "0,188,212" },
  "everyday-concentrate": { icon: "mdi:head-cog", token: "light-blue", rgb: "3,169,244" },
  "everyday-read": { icon: "mdi:book-open-variant", token: "brown", rgb: "121,85,72" },
  "everyday-relax": { icon: "mdi:yin-yang", token: "amber", rgb: "255,193,7" },
  "everyday-dimmed": { icon: "mdi:weather-sunset-down", token: "blue-grey", rgb: "96,125,139" },
  "everyday-bright": { icon: "mdi:white-balance-sunny", token: "yellow", rgb: "255,235,59" },
  "everyday-rest": { icon: "mdi:beach", token: "orange", rgb: "255,152,0" },
  [Oi]: { icon: "mdi:weather-night", token: "deep-purple", rgb: "103,58,183" }
}, Ls = {
  "effects-candle": "mdi:candle",
  "effects-fireplace": "mdi:fireplace",
  "effects-thunderstorm": "mdi:weather-lightning",
  "effects-sparkle": "mdi:shimmer",
  "effects-prism": "mdi:triangle-outline",
  "effects-opal": "mdi:diamond-stone",
  "effects-underwater": "mdi:diving-scuba",
  "effects-cosmos": "mdi:creation",
  "effects-breathe": "mdi:weather-windy",
  "effects-party-pulse": "mdi:party-popper",
  "effects-glisten": "mdi:water-opacity",
  "effects-enchant": "mdi:magic-staff",
  "effects-sunbeam": "mdi:weather-sunny",
  "everyday-cooking": "mdi:chef-hat",
  "everyday-movie-night": "mdi:movie-open",
  "everyday-gentle-wake": "mdi:weather-sunset-up",
  "daylight-sleep": "mdi:weather-night",
  "daylight-wake-up": "mdi:weather-sunset-up",
  "daylight-wind-down": "mdi:weather-sunset-down"
}, Ds = /* @__PURE__ */ new Set([
  "File:Crocus in the morning - Flickr - Theo Crazzolara.jpg",
  "File:Sunlit Chamber with Antique Charm in Sintra (54924590605).jpg"
]);
function ci(i) {
  var t;
  const e = i.base_id ?? i.id;
  return ((t = ct[e]) == null ? void 0 : t.icon) ?? Ls[e] ?? (i.type === "effect" ? "mdi:creation" : i.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette");
}
function tt(i, e) {
  return (i == null ? void 0 : i[e]) || (i == null ? void 0 : i[e === "card" ? "thumb" : "card"]);
}
function je(i, e, t) {
  var c;
  const n = i.base_id ?? i.id;
  if (Hs(n)) return;
  const s = tt(i.uploads, e);
  if (s && (t != null && t[s])) return t[s].url;
  const a = (c = i.image.credit) == null ? void 0 : c.title;
  if (ct[n] || a && Ds.has(a) || a === "File:Over The Hills And Far Away (229284627).jpeg" && n !== "daylight-wind-down") return;
  const r = tt(i.image.files, e);
  return r ? `/scene_library/catalog/${r}` : void 0;
}
function Rs(i, e = "thumb") {
  const t = je(i, e);
  if (t) return `url(${JSON.stringify(t)}) center/cover`;
  const n = i.palette ?? (i.kelvin && i.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]);
  return n.length === 1 ? n[0] : `linear-gradient(140deg,${n.join(",")})`;
}
function Is(i, e = "thumb") {
  const t = ct[i.base_id ?? i.id];
  if (t) {
    const n = `var(--rgb-${t.token}-color,${t.rgb})`;
    return `background:rgba(${n},.22);color:rgb(${n})`;
  }
  return `background:${Rs(i, e)}`;
}
function cn(i, e = /* @__PURE__ */ new Date()) {
  if (!i.season) return !1;
  const [t, n] = i.season.split("/"), s = `${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
  return t <= n ? t <= s && s <= n : s >= t || s <= n;
}
const Ti = ["flash", "off", "scene", "colour"], ht = "#ffaa66";
function dt(i) {
  return typeof i == "string" && /^#[0-9a-f]{6}$/i.test(i);
}
const Ei = [];
function C(i, e, t, n, s, a, r, c, l) {
  Ei.push({
    path: i,
    section: i.includes(".") ? i.split(".")[0] : "layout",
    type: typeof e,
    default: e,
    control: t,
    label: { en: n, nl: s },
    options: a,
    min: r,
    max: c,
    visible: l
  });
}
const x = (i, e, t, n, s) => C(i, e, "select", n, s, t), A = (i, e, t, n) => C(i, e, "toggle", t, n), ee = (i, e, t, n, s) => C(i, e, "list", t, n, s), zi = (i, e, t, n = "") => C(i, n, "text", e, t), it = ["scenes", "daylight", "effects", "gallery", "create", "lights"];
function Bs(i, e) {
  return P(i, `sections.${e}`) !== !1;
}
for (const [i, e, t] of [
  ["scenes", "Room scenes", "Kamerscènes"],
  ["daylight", "Daylight", "Daglicht"],
  ["effects", "Effects", "Effecten"],
  ["gallery", "Gallery", "Galerij"],
  ["create", "Scene creator", "Scènemaker"],
  ["lights", "Individual lights", "Afzonderlijke lampen"],
  ["settings", "Room settings", "Kamerinstellingen"]
]) A(`sections.${i}`, !0, e, t);
C("target", {}, "target", "Target", "Doel");
A("allow_target_switching", !1, "Allow switching from the default room", "Wisselen vanaf de standaardkamer toestaan");
x("show_target_switcher", "auto", ["auto", "always", "never"], "Target switcher", "Kamerkeuze");
x("target_switcher_style", "pills", ["pills", "dropdown", "avatars"], "Switcher style", "Keuzestijl");
x("view", "full", ["full", "room", "scenes", "daylight", "effects", "gallery", "lights", "chips", "scene"], "View", "Weergave");
x("layout", "default", ["default", "horizontal", "vertical", "strip", "grid"], "Layout", "Indeling");
A("fill_container", !1, "Fill container", "Container vullen");
x("density", "comfortable", ["compact", "comfortable", "spacious"], "Density", "Dichtheid");
A("side_by_side", !1, "Side by side", "Naast elkaar");
A("header.show", !0, "Show header", "Kop tonen");
zi("header.name", "Name", "Naam");
C("header.icon", "", "icon", "Icon", "Pictogram");
x("header.icon_type", "icon", ["photo", "icon", "none"], "Icon type", "Pictogramtype");
C("header.icon_color", "auto", "theme-colour", "Icon colour", "Pictogramkleur");
x("header.primary_info", "name", ["name", "scene", "none"], "Primary information", "Hoofdinformatie");
x("header.secondary_info", "scene_state", ["scene_state", "owner", "brightness", "kelvin", "lights_on", "none"], "Secondary information", "Extra informatie");
x("header.background", "none", ["gradient", "tint", "photo", "none"], "Background", "Achtergrond");
for (const [i, e, t] of [
  ["show_power", "Power", "Aan/uit"],
  ["show_play", "Play", "Afspelen"],
  ["show_daylight_button", "Daylight", "Daglicht"],
  ["show_brightness", "Brightness", "Helderheid"]
]) A(`header.${i}`, !0, e, t);
C("header.tap_action", { action: "scene-library", sl_action: "open-panel" }, "action", "Tap action", "Tikactie");
C("header.hold_action", { action: "more-info" }, "action", "Hold action", "Vasthoudactie");
C("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }, "action", "Double tap", "Dubbele tik");
A("chips.show", !0, "Show chips", "Chips tonen");
x("chips.alignment", "start", ["start", "center", "end", "justify"], "Alignment", "Uitlijning");
ee("chips.items", ["mode", "now_playing"], "Chips", "Chips", ["mode", "now_playing", "manual", "sleep", "timer", "lux", "scene", "daylight", "effect", "target", "action", "template"]);
const ut = { path: "chips.items", includes: "action" };
C("chips.action.label", "", "text", "Action chip label", "Label actiechip", void 0, void 0, void 0, ut);
C("chips.action.icon", "", "icon", "Action chip icon", "Pictogram actiechip", void 0, void 0, void 0, ut);
C("chips.action.tap_action", { action: "none" }, "action", "Action chip tap action", "Tikactie actiechip", void 0, void 0, void 0, ut);
C("chips.template.content", "", "textarea", "Template chip (admin only, on demand)", "Sjabloonchip (alleen beheerders, op aanvraag)", void 0, void 0, void 0, { path: "chips.items", includes: "template" });
A("tabs.show", !0, "Show tabs", "Tabbladen tonen");
x("tabs.style", "icons", ["icons", "icons_label_active", "icons_labels", "segmented"], "Tab style", "Tabbladstijl");
x("tabs.position", "top", ["top", "bottom"], "Tab position", "Tabbladpositie");
x("tabs.default", "scenes", it, "Default tab", "Starttabblad");
ee("tabs.items", it, "Tabs", "Tabbladen", it);
x("scenes.source", "my_scenes", ["my_scenes", "favourites", "pinned", "recommended"], "Scene source", "Scenebron");
C("scenes.pinned", [], "scene", "Pinned scenes", "Vastgezette scènes");
for (const [i, e, t] of [
  ["show_daylight_tile", "Daylight tile", "Daglichttegel"],
  ["show_recipes", "Recipes", "Lichtrecepten"],
  ["show_add_tile", "Add tile", "Toevoegtegel"],
  ["show_names", "Names", "Namen"],
  ["show_play_overlay", "Play overlay", "Afspeelknop"],
  ["show_favourite_badge", "Favourite badge", "Favorietenbadge"]
]) A(`scenes.${i}`, !0, e, t);
x("scenes.tile_style", "mushroom", ["round", "square", "mushroom"], "Tile style", "Tegelstijl");
x("scenes.tile_size", "small", ["small", "medium", "large"], "Tile size", "Tegelgrootte");
C("scenes.columns", 4, "number", "Columns (0 = auto)", "Kolommen (0 = automatisch)", void 0, 0, 8);
C("scenes.rows", 2, "number", "Rows (0 = auto)", "Rijen (0 = automatisch)", void 0, 0, 6);
x("scenes.tap_action", "activate", ["activate", "play", "edit", "none"], "Tap action", "Tikactie");
x("scenes.hold_action", "edit", ["activate", "play", "edit", "none"], "Hold action", "Vasthoudactie");
x("scenes.double_tap_action", "play", ["activate", "play", "edit", "none"], "Double tap", "Dubbele tik");
x("daylight.dial_size", "medium", ["small", "medium", "large"], "Dial size", "Wijzerplaatgrootte");
for (const [i, e, t] of [
  ["show_sleep", "Sleep", "Slapen"],
  ["show_intensity", "Intensity", "Intensiteit"],
  ["show_routines", "Routines", "Routines"],
  ["show_resume", "Resume", "Hervatten"],
  ["show_curve_source", "Curve source", "Curvebron"]
]) A(`daylight.${i}`, !0, e, t);
x("daylight.allow_settings", "admin", ["admin", "everyone", "never"], "Settings access", "Instellingentoegang");
ee("effects.items", [], "Effects (empty = all)", "Effecten (leeg = alle)", ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"]);
for (const [i, e, t] of [
  ["show_variants", "Variants", "Varianten"],
  ["show_base_colour", "Base colour", "Basiskleur"],
  ["show_speed", "Speed", "Snelheid"],
  ["show_brightness", "Brightness", "Helderheid"]
]) A(`effects.${i}`, !0, e, t);
const st = ["for_this_room", "in_season", "favourites", "moods", "occasions", "styles", "categories"];
ee("gallery.rows", st, "Gallery rows", "Galerijrijen", st);
function Us(i) {
  return Array.isArray(i) ? [...new Set(i.filter((e) => typeof e == "string" && e !== "recipes").map((e) => e === "fan_favourites" ? "favourites" : e))] : st;
}
ee("gallery.categories", [], "Categories (empty = all)", "Categorieën (leeg = alle)");
for (const [i, e, t] of [
  ["show_search", "Search", "Zoeken"],
  ["allow_add", "Add scenes", "Scènes toevoegen"],
  ["allow_multi_room_add", "Multiple rooms", "Meerdere kamers"],
  ["allow_preview", "Preview", "Voorbeeld"]
]) A(`gallery.${i}`, !0, e, t);
for (const [i, e, t] of [
  ["allow_custom", "Custom scenes", "Eigen scènes"],
  ["allow_photo", "Photo scenes", "Fotoscènes"],
  ["allow_effects_per_light", "Per-light effects", "Effecten per lamp"]
]) A(`create.${i}`, !0, e, t);
A("lights.show", !0, "Show lights", "Lampen tonen");
x("lights.style", "mushroom", ["cards", "avatars", "mushroom"], "Light style", "Lampstijl");
C("lights.include", [], "entity", "Include only these lights", "Alleen deze lampen opnemen");
C("lights.exclude", [], "entity", "Exclude lights", "Lampen uitsluiten");
A("lights.use_light_color", !0, "Use the light's colour", "Lampkleur gebruiken");
A("lights.show_brightness", !0, "Show brightness control", "Helderheid tonen");
A("lights.show_temperature", !0, "Show colour temperature control", "Kleurtemperatuur tonen");
A("lights.show_colour", !0, "Show colour control", "Kleurbediening tonen");
A("lights.collapsible_controls", !1, "Collapse individual light controls", "Lampbediening inklappen");
for (const [i, e, t] of [
  ["show_owner_badge", "Owner badge", "Eigenaarsbadge"],
  ["show_capability_badge", "Capability badge", "Mogelijkhedenbadge"],
  ["show_recent_colours", "Recent colours", "Recente kleuren"]
]) A(`lights.${i}`, !0, e, t);
x("lights.tap_action", "toggle", ["toggle", "light-sheet", "none"], "Light tap", "Lamptik");
x("lights.hold_action", "light-sheet", ["toggle", "light-sheet", "none"], "Light hold", "Lamp vasthouden");
A("controls.show", !0, "Show controls", "Bediening tonen");
A("controls.collapsible_controls", !0, "Collapsible controls", "Inklapbare bediening");
ee("controls.items", ["brightness", "color_temp", "color", "speed"], "Controls", "Bediening", ["brightness", "color_temp", "color", "speed"]);
x("controls.slider_style", "mushroom", ["pill", "mushroom", "hue"], "Slider style", "Schuifregelaarstijl");
x("now_playing.scope", "target", ["target", "home"], "Playback scope", "Afspeelbereik");
A("now_playing.show_stop", !0, "Stop button", "Stopknop");
A("timer.show_button", !0, "Timer button", "Timerknop");
ee("timer.presets", [5, 15, 30, 60], "Timer minutes", "Timerminuten");
x("timer.end_action", "flash", Ti, "Timer end action", "Timereindactie");
C(
  "timer.colour",
  ht,
  "colour",
  "Timer end colour",
  "Timereindkleur",
  void 0,
  void 0,
  void 0,
  { path: "timer.end_action", equals: "colour" }
);
x("appearance.theme_tokens", "auto", ["auto", "mushroom", "ha"], "Theme tokens", "Themawaarden");
zi("appearance.corner_radius", "Corner radius", "Hoekstraal", "theme");
x("appearance.shape", "circle", ["circle", "rounded_square"], "Shape", "Vorm");
A("appearance.animate", !0, "Animation", "Animatie");
x("appearance.image_quality", "thumb", ["thumb", "card"], "Image quality", "Beeldkwaliteit");
A("access.hide_admin_settings_for_non_admins", !0, "Hide admin settings", "Beheerinstellingen verbergen");
A("access.read_only", !1, "Read only", "Alleen lezen");
C("scene", "", "scene", "Featured scene", "Uitgelichte scène");
A("show_play", !0, "Play button", "Afspeelknop");
A("dynamic", !1, "Dynamic", "Dynamisch");
C("speed", 3, "number", "Speed", "Snelheid", void 0, 1, 5);
C("brightness", 100, "number", "Brightness", "Helderheid", void 0, 0, 100);
x("brightness_mode", "scene", ["scene", "keep", "only_on"], "Brightness mode", "Helderheidsmodus");
x("tile_style", "mushroom", ["round", "mushroom", "picture"], "Scene tile", "Scenetegel");
A("show_header", !0, "Show header", "Kop tonen");
A("show_lights", !0, "Show lights", "Lampen tonen");
const Le = Ei, Gs = { room: "room", scene: "scene", daylight: "daylight", effect: "effects", chips: "chips", gallery: "gallery" };
function ji(i) {
  if (typeof i.view == "string") return i.view;
  for (const [e, t] of Object.entries(Gs))
    if (i.type === `custom:scene-library-${e}-card`) return t;
  return "full";
}
function P(i, e) {
  let t = i;
  for (const n of e.split(".")) {
    if (!t || typeof t != "object" || Array.isArray(t)) return;
    t = t[n];
  }
  return t;
}
function hn(i, e) {
  const t = e.visible;
  if (!t) return !0;
  const n = P(i, t.path);
  return "includes" in t ? Array.isArray(n) && n.includes(t.includes) : n === t.equals;
}
function V(i, e, t) {
  const n = e.split("."), s = structuredClone(i);
  let a = s;
  for (const r of n.slice(0, -1)) {
    const c = a[r];
    (!c || typeof c != "object" || Array.isArray(c)) && (a[r] = {}), a = a[r];
  }
  return a[n.at(-1)] = t, s;
}
function Ni(i) {
  let e = structuredClone(i);
  if (Array.isArray(e.tabs) && (e.tabs = { items: e.tabs }), e.show_header === !1 && P(e, "header.show") === void 0 && (e = V(e, "header.show", !1)), (e.show_lights === !1 || P(e, "lights.show") === !1) && (P(e, "sections.lights") === void 0 && (e = V(e, "sections.lights", !1)), e.lights && typeof e.lights == "object" && !Array.isArray(e.lights) && delete e.lights.show), delete e.show_header, delete e.show_lights, e.columns !== void 0 && (e = V(e, "scenes.columns", e.columns), delete e.columns), e.show_now_playing !== void 0) {
    const n = P(e, "chips.items"), s = Array.isArray(n) ? n : ["mode"];
    e = V(e, "chips.items", e.show_now_playing ? [.../* @__PURE__ */ new Set([...s, "now_playing"])] : s.filter((a) => a !== "now_playing")), delete e.show_now_playing;
  }
  P(e, "scenes.columns") === "auto" && (e = V(e, "scenes.columns", 0)), P(e, "scenes.rows") === "auto" && (e = V(e, "scenes.rows", 0));
  const t = P(e, "gallery.rows");
  return Array.isArray(t) && (t.includes("fan_favourites") || t.includes("recipes")) && (e = V(e, "gallery.rows", Us(t))), e.config_version = 2, e;
}
function dn(i) {
  let e = Ni(i);
  const t = ji(e);
  for (const n of Le) P(e, n.path) === void 0 && (e = V(e, n.path, n.path === "view" ? t : structuredClone(n.default)));
  return e;
}
function un(i) {
  const e = Ni(i), t = ji({ type: e.type });
  function n(s, a = "") {
    const r = {};
    for (const [c, l] of Object.entries(s)) {
      const g = a ? `${a}.${c}` : c, h = Le.find((p) => p.path === g);
      if (!(h && JSON.stringify(l) === JSON.stringify(g === "view" ? t : h.default)))
        if (!h && l && typeof l == "object" && !Array.isArray(l)) {
          const p = n(l, g);
          Object.keys(p).length && (r[c] = p);
        } else r[c] = l;
    }
    return r;
  }
  return n(e);
}
function Vs(i, e = "") {
  return Object.entries(i).flatMap(([t, n]) => {
    const s = e ? `${e}.${t}` : t;
    return ["type", "config_version", "visibility", "grid_options"].includes(s) || Le.some((a) => a.path === s) ? [] : n && typeof n == "object" && !Array.isArray(n) ? Vs(n, s) : [s];
  });
}
function pn(i) {
  return Le.flatMap((e) => {
    var n;
    const t = P(i, e.path);
    return t === void 0 ? [] : e.control === "select" && !((n = e.options) != null && n.includes(String(t))) ? [e.path] : e.control === "toggle" && typeof t != "boolean" ? [e.path] : e.control === "colour" && !dt(t) ? [e.path] : e.control === "number" && (typeof t != "number" || !Number.isFinite(t) || t < (e.min ?? -1 / 0) || t > (e.max ?? 1 / 0)) ? [e.path] : [];
  });
}
const gn = ["activate", "play", "stop", "edit", "toggle-daylight", "toggle-sleep", "resume", "open-panel", "open-sheet", "light-sheet", "timer", "random-scene"], mn = ["my_scenes", "favourites", "category"];
async function hi(i, e) {
  var g;
  const { hass: t, target: n, host: s } = e, a = (g = t.locale) == null ? void 0 : g.language;
  if (i.confirmation && !window.confirm(typeof i.confirmation == "string" ? i.confirmation : $(a, "confirm_action"))) return;
  const r = i.action;
  if (r === "none" || r === void 0) return;
  if (r === "more-info") {
    s.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "navigate") {
    history.pushState(null, "", String(i.navigation_path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (r === "url") {
    const h = new URL(String(i.url_path), location.href);
    if (!["https:", "http:"].includes(h.protocol)) throw new Error($(a, "unsupported_url"));
    window.open(h, "_blank", "noopener,noreferrer");
    return;
  }
  if (r === "assist") {
    s.dispatchEvent(new CustomEvent("hass-start-voice-conversation", { bubbles: !0, composed: !0 }));
    return;
  }
  if (r === "toggle") {
    q(n) ? await j(t).call("light/control", { target: n, action: "off" }) : await t.callService("homeassistant", "toggle", { entity_id: i.entity ?? e.entity });
    return;
  }
  if (r === "perform-action") {
    if (q(n)) throw new Error($(a, "all_custom_action_unavailable"));
    const [h, p] = String(i.perform_action ?? "").split(".");
    if (!h || !p) throw new Error($(a, "domain_service"));
    await t.callService(h, p, { ...i.data ?? {}, ...i.target ?? {} });
    return;
  }
  if (r !== "scene-library") throw new Error($(a, "unsupported_action"));
  const c = i.sl_action, l = String(i.scene ?? e.scene ?? "");
  if (c === "activate" || c === "play") {
    const h = Object.fromEntries(Object.entries(i.data ?? {}).filter(([p]) => ["brightness", "brightness_mode", "dynamic", "speed", "transition"].includes(p)));
    await t.callService("scene_library", String(c), { ...h, target: n, scene: l });
    return;
  }
  if (c === "stop") {
    await t.callService("scene_library", "stop", { target: n });
    return;
  }
  if (c === "resume") {
    await t.callWS({ type: "scene_library/daylight/resume", target: n });
    return;
  }
  if (c === "timer") {
    const h = i.end_action ?? "off", p = { target: n, minutes: i.minutes ?? 15, end_action: h };
    if (h === "colour") {
      const f = i.colour ?? ht;
      if (!dt(f)) throw new Error($(a, "invalid_timer_colour"));
      await t.callService("scene_library", "light_timer", { ...p, colour: f });
    } else await t.callService("scene_library", "light_timer", { ...p, ...h === "scene" && l ? { scene: l } : {} });
    return;
  }
  if (c === "toggle-daylight" || c === "toggle-sleep") {
    await t.callWS({ type: "scene_library/daylight/toggle", target: n, control: c === "toggle-sleep" ? "sleep" : "enabled" });
    return;
  }
  if (c === "open-panel") {
    history.pushState(null, "", String(i.path ?? "/scene-library")), window.dispatchEvent(new Event("location-changed"));
    return;
  }
  if (c === "random-scene") {
    const h = e.scenes ?? [];
    if (!h.length) throw new Error($(a, "no_scenes"));
    await t.callService("scene_library", "activate", { target: n, scene: h[Math.floor(Math.random() * h.length)] });
    return;
  }
  if (["edit", "open-sheet", "light-sheet"].includes(String(c))) {
    s.dispatchEvent(new CustomEvent("scene-library-sheet", { detail: { sheet: c === "edit" ? "scene" : c === "light-sheet" ? "light" : i.sheet, scene: l, entity: i.entity ?? e.entity }, bubbles: !0, composed: !0 }));
    return;
  }
  throw new Error($(a, "unsupported_sl_action"));
}
function Ks(i, e, t) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(i)) throw new Error("Invalid service");
  const n = i.startsWith("scene_library.") && Object.hasOwn(e, "zone_id"), s = n ? "" : `target: ${JSON.stringify(e)}
`, a = n ? { ...t, target: e } : t;
  return `action: ${i}
${s}data:
${Object.entries(a).map(([r, c]) => `  ${JSON.stringify(r)}: ${JSON.stringify(c)}`).join(`
`)}
`;
}
function di(i, e, t) {
  return navigator.clipboard.writeText(Ks(i, e, t));
}
const qs = ae`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .playback-form label { display:grid; gap:4px; margin-block:12px }
`;
function bn(i, e, t, n) {
  const s = (a) => {
    const r = new FormData(a);
    return { speed: Number(r.get("speed")), brightness: Number(r.get("brightness")) };
  };
  return d`<form class="playback-form" @submit=${(a) => {
    a.preventDefault();
    const r = a.currentTarget;
    r.isConnected && t(s(r));
  }}><h3>${$(i, "playback_settings")}</h3>
    <label>${$(i, "speed")}<input type="range" name="speed" min="1" max="5" value=${e.speed} style=${R(e.speed, 1, 5)} @input=${K}></label>
    <label>${$(i, "brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${e.brightness} style=${R(e.brightness, 0, 100)} @input=${K}></label>
    <div class="row"><button type="submit">${$(i, "play")}</button>
      <button type="button" @click=${(a) => {
    const r = a.currentTarget.form;
    r != null && r.isConnected && n(s(r));
  }}>${$(i, "copy_play")}</button>
    </div>
  </form>`;
}
const ui = {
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
  category: ["Category", "Categorie"],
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
  favourites: ["Favourites", "Favorieten"],
  flash: ["Flash", "Knipperen"],
  for_this_room: ["For this room", "Voor deze kamer"],
  full: ["Full", "Volledig"],
  gallery: ["Gallery", "Galerij"],
  gradient: ["Gradient", "Kleurverloop"],
  grid: ["Grid", "Raster"],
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
  on: ["On", "Aan"],
  only_on: ["Only lights on", "Alleen lampen die aan zijn"],
  owner: ["Owner", "Eigenaar"],
  photo: ["Photo", "Foto"],
  picture: ["Picture", "Afbeelding"],
  pill: ["Pill", "Pil"],
  pills: ["Pills", "Pillen"],
  pinned: ["Pinned", "Vastgezet"],
  play: ["Play", "Afspelen"],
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
  strip: ["Strip", "Strook"],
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
}, pi = {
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
}, gi = {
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
  colour: ["End colour", "Eindkleur"],
  from: ["Scene source", "Scenebron"],
  category: ["Category", "Categorie"]
};
function pt(i, e) {
  return e[i.startsWith("nl") ? 1 : 0];
}
function Y(i, e) {
  return ui[e] ? pt(i, ui[e]) : e.replaceAll("_", " ").replaceAll("-", " ");
}
function fn(i, e) {
  return pi[e] ? pt(i, pi[e]) : e;
}
function yn(i, e) {
  return gi[e] ? pt(i, gi[e]) : e;
}
const Me = class Me extends Ci {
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
    var n;
    const e = this.hass;
    if (!this.isConnected || this.readOnly || !((n = e == null ? void 0 : e.user) != null && n.is_admin) || !this.source.trim() || this.result && "status" in this.result && this.result.status === "template_chip_loading") return;
    this.cancel();
    const t = new AbortController();
    this.request = { source: this.source, connection: e.connection, controller: t }, this.result = { status: "template_chip_loading" }, this.load(e, this.source, t.signal);
  }
  async load(e, t, n) {
    try {
      const s = await e.fetchWithAuth("/api/template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template: t }),
        signal: n
      });
      if (n.aborted) return;
      if (!s.ok) {
        this.result = { status: s.status === 401 || s.status === 403 ? "template_chip_admin" : "template_chip_error" };
        return;
      }
      const a = await s.text();
      n.aborted || (this.result = { text: a });
    } catch {
      n.aborted || (this.result = { status: "template_chip_error" });
    }
  }
  render() {
    var s, a, r;
    const e = ((s = this.hass) == null ? void 0 : s.locale.language) ?? "en";
    if (this.readOnly || !((r = (a = this.hass) == null ? void 0 : a.user) != null && r.is_admin))
      return d`<span role="status">${$(e, this.readOnly ? "template_chip_read_only" : "template_chip_admin")}</span>`;
    const t = this.result, n = t && "status" in t && t.status === "template_chip_loading";
    return d`<button type="button" ?disabled=${!!n} @click=${this.renderOnDemand}>${$(e, "template_chip_render")}</button>
      <span role="status">${t ? "text" in t ? t.text : $(e, t.status) : u}</span>`;
  }
};
Me.properties = { hass: { attribute: !1 }, source: { attribute: !1 }, readOnly: { attribute: !1 }, result: { state: !0 } }, Me.styles = ae`
    span{min-inline-size:0;overflow-wrap:anywhere}
    button{font:inherit;color:inherit;background:var(--sl-tile);border:1px solid var(--sl-divider);
      border-radius:var(--sl-chip-r);padding:4px 8px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--sl-accent);outline-offset:2px}
  `;
let nt = Me;
xi("scene-library-template-chip", nt);
const Mi = 0.01, Pi = 1440, mi = (i) => typeof i == "number" && i >= Mi && i <= Pi, bi = (i, e) => {
  const t = Object.entries(e).filter(([, n]) => !Array.isArray(n) || n.length);
  return t.length === Object.keys(i).length && t.every(([n, s]) => Object.hasOwn(i, n) && (Array.isArray(s) ? s.length > 0 && s.every((a) => a === i[n]) : s === i[n]));
}, Pe = class Pe extends Ci {
  constructor() {
    super(...arguments), this.config = {}, this.selected = "", this.error = "", this.tab = "scenes", this.menuCollapsed = !1, this.effects = [], this.speed = 3, this.brightness = 70, this.baseColour = "#ffaa66", this.images = {}, this.editScene = "", this.recommended = [], this.recommendationTarget = "", this.recommendationVersion = 0, this.gestureClicks = /* @__PURE__ */ new Map(), this.suppressedGesture = "", this.lightSheet = "", this.lightModes = {}, this.heldLight = "", this.signingImages = /* @__PURE__ */ new Set(), this.usedTarget = "", this.subscriptionVersion = 0, this.onSheet = (e) => {
      var n, s, a;
      if (e.composedPath()[0] !== this) return;
      const t = e.detail;
      if ((t == null ? void 0 : t.sheet) === "scene" && this.run(() => this.openSceneEditor(t.scene ?? "")), (t == null ? void 0 : t.sheet) === "create" && this.canCreate && this.run(() => this.openCreate()), (t == null ? void 0 : t.sheet) === "gallery" && this.run(() => this.openGallery()), (t == null ? void 0 : t.sheet) === "light" && this.hasSection("lights") && t.entity && ((n = this.target) != null && n.lights.includes(t.entity))) {
        const r = (s = this.shadowRoot) == null ? void 0 : s.activeElement;
        this.lightAction(t.entity, r instanceof HTMLElement ? r : this, "light-sheet");
      }
      if ((t == null ? void 0 : t.sheet) === "timer" && this.showTimer) {
        const r = this.renderRoot.querySelector(".timer > details");
        r && (r.open = !0, (a = r.querySelector("summary")) == null || a.focus());
      }
    };
  }
  get sidebarPanel() {
    return this.hasAttribute("sidebar-panel");
  }
  get canSwitchTarget() {
    return this.option("show_target_switcher", "auto") !== "never" && (!Object.keys(this.option("target", {})).length || this.option("allow_target_switching", !1));
  }
  get target() {
    var s;
    const e = this.option("target", {}), t = (s = this.snapshot) == null ? void 0 : s.targets, n = this.canSwitchTarget && (t == null ? void 0 : t.find((a) => a.id === this.selected));
    if (n) return n;
    if (!this.sidebarPanel)
      return e && typeof e == "object" && Object.keys(e).length ? t == null ? void 0 : t.find((a) => bi(a.target, e)) : (t == null ? void 0 : t.find((a) => !q(a.target))) ?? (t == null ? void 0 : t[0]);
  }
  option(e, t) {
    return P(this.config, e) ?? t;
  }
  get readOnly() {
    return this.option("access.read_only", !1);
  }
  get imageQuality() {
    return this.option("appearance.image_quality", "thumb") === "card" ? "card" : "thumb";
  }
  artwork(e) {
    const t = je(e, this.imageQuality, this.images);
    return t ? `background:url(${JSON.stringify(t)}) center/cover` : Is(e, this.imageQuality);
  }
  hasSection(e) {
    return this.sidebarPanel || Bs(this.config, e);
  }
  get canCreate() {
    return this.hasSection("create") && !this.readOnly && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get showTimer() {
    return !this.readOnly && this.option("timer.show_button", !0) && ["full", "room", "chips"].includes(this.option("view", "full"));
  }
  willUpdate(e) {
    if (this.sidebarPanel && e.has("snapshot") && this.snapshot && this.selected && !this.target && this.selectPanelTarget(), e.has("config")) {
      const t = e.get("config");
      (!this.canSwitchTarget || JSON.stringify((t == null ? void 0 : t.target) ?? {}) !== JSON.stringify(this.config.target ?? {})) && (this.selected = "");
    }
  }
  updated(e) {
    var t, n, s, a, r, c;
    if (e.has("snapshot") && JSON.stringify((t = this.snapshot) == null ? void 0 : t.catalogScenes) !== JSON.stringify((n = e.get("snapshot")) == null ? void 0 : n.catalogScenes) && (this.catalog && (this.catalog = new Map([...this.catalog, ...Object.entries(((s = this.snapshot) == null ? void 0 : s.catalogScenes) ?? {})])), this.recommendationTarget = "", this.requestUpdate()), this.hass && (e.has("snapshot") || e.has("config") || e.has("tab") || e.has("sceneOptions") || e.has("hass") && !e.get("hass"))) {
      const l = this.tab === "gallery" || this.tab === "create" || this.sceneOptions ? [this.imageQuality, "card"] : [this.imageQuality], g = new Set(Object.values(((a = this.snapshot) == null ? void 0 : a.catalogScenes) ?? {}).flatMap((h) => l.map((p) => tt(h.uploads, p))));
      for (const h of g)
        !h || this.signingImages.has(h) || (((r = this.images[h]) == null ? void 0 : r.expires) ?? 0) > Date.now() || (this.signingImages.add(h), this.run(async () => {
          try {
            const p = await j(this.hass).call("upload/sign", { image: h });
            this.images = { ...this.images, [h]: { url: p.url, expires: Date.now() + 25 * 6e4 } };
          } finally {
            this.signingImages.delete(h);
          }
        }));
    }
    if (e.has("config")) {
      const l = this.option("view", "full"), g = ["full", "room"].includes(l) ? this.option("tabs.default", "scenes") : l;
      if (!this.sidebarPanel) {
        const p = (v) => this.hasSection(v) && (v !== "create" || this.canCreate), f = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]);
        this.tab = p(g) ? g : ["full", "room"].includes(l) ? f.find(p) ?? "" : "";
      }
      this.toggleAttribute("fill-container", this.option("fill_container", !1)), this.toggleAttribute("no-motion", !this.option("appearance.animate", !0)), this.toggleAttribute("ha-theme-tokens", this.option("appearance.theme_tokens", "auto") === "ha");
      const h = this.option("appearance.corner_radius", "theme");
      typeof h == "string" && /^\d+(?:\.\d+)?px$/.test(h) ? this.style.setProperty("--sl-corner-radius", h) : this.style.removeProperty("--sl-corner-radius");
    }
    if (e.has("tab") && ((this.tab === "gallery" || this.tab === "create") && import("./gallery-C_V8AZsN.js"), this.tab === "daylight" && import("./daylight-view-C7AN0xlG.js"), this.tab === "settings" && import("./settings-view-CeTvUhlm.js"), this.tab === "effects" && !this.effects.length && this.run(async () => {
      const l = await fetch("/scene_library/catalog/effects.json");
      if (!l.ok) throw new Error(`HTTP ${l.status}`);
      this.effects = await l.json();
    })), e.has("hass") && this.hass && (this.toggleAttribute("dark", this.hass.themes.darkMode), this.subscription !== this.hass.connection)) {
      const l = ++this.subscriptionVersion, g = () => this.isConnected && l === this.subscriptionVersion, h = j(this.hass);
      this.recommendationTarget = "", this.recommendationVersion++, (c = this.unsubscribe) == null || c.call(this), this.unsubscribe = void 0, this.subscription && (this.snapshot = void 0, this.catalog = void 0, this.usedTarget = ""), this.subscription = this.hass.connection, h.subscribe((p) => {
        g() && (this.snapshot = p);
      }).then((p) => {
        g() ? this.unsubscribe = p : p();
      }).catch(async (p) => {
        if (!g()) return;
        const f = await li(this.hass, p);
        g() && (this.subscription = void 0, this.error = f);
      }), this.run(async () => {
        var f;
        const p = await h.call("catalog/search");
        g() && (this.catalog = new Map([...p.map((v) => [v.id, v]), ...Object.entries(((f = this.snapshot) == null ? void 0 : f.catalogScenes) ?? {})]), this.requestUpdate());
      });
    }
    if (this.hass && this.target && this.option("scenes.source", "my_scenes") === "recommended" && this.recommendationTarget !== this.target.id) {
      const l = this.target.id, g = ++this.recommendationVersion;
      this.recommendationTarget = l, this.recommended = [], this.run(async () => {
        var p;
        const h = await j(this.hass).call("catalog/recommend", { target_id: l });
        g === this.recommendationVersion && ((p = this.target) == null ? void 0 : p.id) === l && (this.recommended = h);
      });
    }
    this.hass && this.target && !q(this.target.target) && this.usedTarget !== this.target.id && !this.readOnly && (this.usedTarget = this.target.id, this.run(() => j(this.hass).call("target/use", { target: this.target.target })));
  }
  connectedCallback() {
    super.connectedCallback(), this.sidebarPanel && !this.hasUpdated && (this.tab = "gallery", this.menuCollapsed = typeof matchMedia == "function" && matchMedia("(max-width: 600px)").matches), this.addEventListener("scene-library-sheet", this.onSheet), this.hass && this.requestUpdate("hass");
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), this.removeEventListener("scene-library-sheet", this.onSheet), this.subscriptionVersion++, (e = this.unsubscribe) == null || e.call(this), this.unsubscribe = void 0, this.subscription = void 0, this.cancelHold(), this.cancelGestureHold();
    for (const t of this.gestureClicks.values()) clearTimeout(t);
    this.gestureClicks.clear(), this.recommendationTarget = "", this.recommendationVersion++;
  }
  async run(e) {
    try {
      await e(), this.error = "";
    } catch (t) {
      this.error = await li(this.hass, t);
    }
  }
  async control(e) {
    this.readOnly || await this.run(e);
  }
  copyButton(e, t, n, s) {
    return this.readOnly ? u : d`<button type="button" aria-label=${e} title=${e} @click=${() => {
      var a;
      ((a = this.target) == null ? void 0 : a.id) === n.id && this.control(() => di(t, n.target, s()));
    }}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
  }
  async openSceneEditor(e) {
    var n, s, a, r;
    const t = ((s = Object.values(((n = this.snapshot) == null ? void 0 : n.savedScenes) ?? {}).find((c) => c.id === e)) == null ? void 0 : s.scene) ?? e;
    if (this.readOnly || !this.hasSection("gallery") || !((a = this.catalog) != null && a.has(t))) throw new Error($((r = this.hass) == null ? void 0 : r.locale.language, "scene_edit_unavailable"));
    this.sidebarPanel ? this.selectPanelTarget() : await this.openGallery(), this.editScene = t;
  }
  selectPanelTarget(e) {
    if ((e == null ? void 0 : e.id) !== this.selected) {
      this.cancelGestureHold();
      for (const t of this.gestureClicks.values()) clearTimeout(t);
      this.gestureClicks.clear(), this.lightSheet = "", this.editScene = "", this.sceneOptions = void 0, this.selected = (e == null ? void 0 : e.id) ?? "", this.tab = e ? "scenes" : "gallery";
    }
  }
  action(e, t) {
    const { hass: n, target: s } = this;
    !n || !s || this.readOnly || this.control(() => hi(e, {
      hass: n,
      target: s.target,
      scene: t,
      host: this,
      scenes: e.sl_action === "random-scene" ? this.randomScenes(e, s) : void 0
    }));
  }
  randomScenes(e, t) {
    var s, a, r;
    const n = Object.values(((s = this.snapshot) == null ? void 0 : s.savedScenes) ?? {}).filter((c) => bi(t.target, c.target));
    switch (e.from ?? "my_scenes") {
      case "my_scenes":
        return n.map((c) => c.id);
      case "favourites": {
        const c = new Set(((a = this.snapshot) == null ? void 0 : a.favourites) ?? []), l = n.filter((h) => c.has(h.id) || c.has(h.scene)), g = new Set(l.map((h) => h.scene));
        return [
          ...l.map((h) => h.id),
          ...[...c].filter((h) => {
            var p;
            return !g.has(h) && ((p = this.catalog) == null ? void 0 : p.has(h));
          })
        ];
      }
      case "category": {
        const c = e.category;
        return typeof c == "string" && c ? [...((r = this.catalog) == null ? void 0 : r.values()) ?? []].filter((l) => Ns(l).includes(c)).map((l) => l.id) : [];
      }
      default:
        return [];
    }
  }
  savedSceneAction(e, t, n) {
    this.action({
      action: "scene-library",
      sl_action: e,
      ...e === "activate" && Xe(n) ? { data: { dynamic: !1 } } : {}
    }, t.id);
  }
  optionsButton(e, t, n, s, a) {
    var c;
    const r = `${$((c = this.hass) == null ? void 0 : c.locale.language, "scene_options")}: ${t}`;
    return d`<button class="tile-playback" aria-label=${r} title=${r} aria-haspopup="dialog"
      @click=${(l) => this.openSceneOptions(e, n, l.currentTarget, s, a)}>
      <ha-icon icon="mdi:dots-horizontal"></ha-icon></button>`;
  }
  openSceneOptions(e, t, n, s, a) {
    this.sceneOptions = { scene: e, targetId: t.id, trigger: n, link: s, playback: a }, this.run(() => import("./gallery-C_V8AZsN.js"));
  }
  daylightActive(e) {
    const t = Ss(this.snapshot, e);
    return e.lights.some((n) => {
      var s, a;
      return t.owns(n) && ((a = (s = this.hass) == null ? void 0 : s.states[n]) == null ? void 0 : a.state) === "on";
    });
  }
  standaloneScene(e, t, n, s) {
    const a = (s == null ? void 0 : s.name) ?? B(e, t), r = this.option("tile_style", "round"), c = r === "mushroom" || r === "picture" ? r : "round", l = Xe(e), g = !this.readOnly && l && this.option("show_play", !0), h = this.option("speed", 3), p = this.option("brightness", 100), f = this.option("brightness_mode", "scene"), v = {
      speed: h === 3 ? (s == null ? void 0 : s.speed) ?? h : h,
      brightness: p === 100 ? (s == null ? void 0 : s.brightness) ?? p : p,
      brightness_mode: f === "scene" ? (s == null ? void 0 : s.brightness_mode) ?? f : f
    }, m = l && this.option("dynamic", !1), b = e.id === L, w = (S) => this.action({
      action: "scene-library",
      sl_action: S,
      ...b ? {} : { data: { ...v, ...l && S === "activate" ? { dynamic: !1 } : {} } }
    }, (s == null ? void 0 : s.id) ?? e.id);
    return d`<div class=${`scene-tile standalone-scene ${c}${g ? " has-play" : ""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${() => w(m ? "play" : "activate")}>
        <span class=${`scene-picture${b ? " daylight-artwork" : ""}`} ?data-active=${b && this.daylightActive(n)}
          style=${this.artwork(e)}>${je(e, this.imageQuality, this.images) ? u : Te(ci(e))}${b ? Qe : u}</span><span>${a}</span>
      </button>
      ${g ? d`<button class="play-overlay" aria-label=${`${$(t, "play")} ${a}`}
        @click=${() => w("play")}><ha-icon icon="mdi:play"></ha-icon></button>` : u}
      ${this.optionsButton(e.id, a, n, s, v)}
    </div>`;
  }
  recentScenesTemplate(e, t, n) {
    var l, g, h, p, f, v;
    const s = e.locale.language, a = Object.values(((l = this.snapshot) == null ? void 0 : l.savedScenes) ?? {}), r = JSON.stringify(Object.entries(t.target).sort(([m], [b]) => m.localeCompare(b))), c = /* @__PURE__ */ new Map();
    for (const m of ((g = this.snapshot) == null ? void 0 : g.recentScenes) ?? []) {
      const b = (h = this.catalog) == null ? void 0 : h.get(m);
      if (b) c.set(m, B(b, s));
      else {
        const w = a.filter((H) => H.id === m || H.custom && H.scene === m);
        if (w.length !== 1) continue;
        const S = w[0];
        if (JSON.stringify(Object.entries(S.target).sort(([H], [U]) => H.localeCompare(U))) !== r) continue;
        const k = (p = this.catalog) == null ? void 0 : p.get(S.scene), O = (v = (f = S.custom) == null ? void 0 : f.name) == null ? void 0 : v[s.startsWith("nl") ? "nl" : "en"], E = S.name || O || k && B(k, s);
        E && c.set(S.id, E);
      }
      if (c.size === 6) break;
    }
    return c.size ? d`<section class="recent-scenes" slot=${n ? u : "recent-scenes"} aria-label=${$(s, "recent_home_scenes")}>
      <h3>${$(s, "recent_home_scenes")}</h3>
      <ul class="row">${[...c].map(([m, b]) => d`<li>${n && !this.readOnly ? d`
        <button class="chip" @click=${() => {
      var w;
      ((w = this.target) == null ? void 0 : w.id) === t.id && this.action({ action: "scene-library", sl_action: "activate" }, m);
    }}>${b}</button>` : d`<span class="chip">${b}</span>`}</li>`)}</ul>
    </section>` : u;
  }
  chipsTemplate(e, t, n) {
    var f, v;
    if (!this.option("chips.show", !0)) return u;
    const s = e.locale.language, a = t.lights.map((m) => {
      var b, w;
      return (w = (b = this.snapshot) == null ? void 0 : b.lightOwner[m]) == null ? void 0 : w.kind;
    }).filter((m) => !!m), r = a.reduce((m, b) => a.filter((w) => w === b).length > a.filter((w) => w === m).length ? b : m, ""), c = a.filter((m) => m === "manual").length, l = Object.values(((f = this.snapshot) == null ? void 0 : f.daylightProfiles) ?? {}).find((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), g = Object.values(((v = this.snapshot) == null ? void 0 : v.timers) ?? {}).filter((m) => JSON.stringify(m.target) === JSON.stringify(t.target)), h = (m, b, w, S) => this.readOnly || !w ? d`<span class="chip"><ha-icon icon=${b}></ha-icon>${m}</span>` : d`<button type="button" class="chip" aria-pressed=${S === void 0 ? u : String(S)} @click=${w}><ha-icon icon=${b}></ha-icon>${m}</button>`, p = this.option("chips.items", ["mode", "now_playing"]).map((m, b, w) => {
      var S;
      switch (m) {
        case "mode":
          return d`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r ? Y(s, r) : $(s, "idle")}</span>`;
        case "now_playing":
          return Object.values(((S = this.snapshot) == null ? void 0 : S.runningState) ?? {}).filter((k) => this.option("now_playing.scope", "target") === "home" || JSON.stringify(k.target) === JSON.stringify(t.target)).map((k) => this.option("now_playing.show_stop", !0) && !this.readOnly ? d`
            <button aria-label=${`${$(s, "stop")} ${k.scene}`} @click=${() => void this.control(() => e.callService("scene_library", "stop", { target: k.target }))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${k.scene}</button>` : d`<span class="chip">${k.scene}</span>`);
        case "manual":
          return c ? h(`${Y(s, "manual")} ${c}`, "mdi:hand-back-right", () => this.action({ action: "scene-library", sl_action: "resume" })) : u;
        case "scene":
          return n ? d`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${n}</span>` : u;
        case "target":
          return d`<span class="chip"><ha-icon aria-hidden="true" icon=${te(t)}></ha-icon>${t.name}</span>`;
        case "daylight":
          return h($(s, "daylight"), "mdi:white-balance-sunny", () => this.action({ action: "scene-library", sl_action: "toggle-daylight" }), l == null ? void 0 : l.enabled);
        case "sleep":
          return h($(s, "sleep"), "mdi:weather-night", () => this.action({ action: "scene-library", sl_action: "toggle-sleep" }), l == null ? void 0 : l.sleep);
        case "effect":
          return this.hasSection("effects") ? h($(s, "effects"), "mdi:creation", () => {
            this.tab = "effects";
          }) : u;
        case "action": {
          const k = this.option("chips.action.label", "") || Y(s, "action"), O = this.option("chips.action.icon", "") || "mdi:gesture-tap", E = this.option("chips.action.tap_action", { action: "none" });
          return h(k, O, typeof E.action == "string" && E.action !== "none" ? () => this.action(E) : void 0);
        }
        case "template": {
          const k = P(this.config, "chips.template.content");
          return b === w.indexOf("template") && typeof k == "string" && k.trim() ? d`<scene-library-template-chip class="chip" .hass=${e} .source=${k} .readOnly=${this.readOnly}></scene-library-template-chip>` : u;
        }
        case "timer":
          return g.map((k) => d`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${Y(s, "timer")}: <time datetime=${k.ends_at}>${new Date(k.ends_at).toLocaleTimeString(s, { hour: "2-digit", minute: "2-digit" })}</time></span>`);
        case "lux": {
          const k = (l == null ? void 0 : l.lux_sensor) && e.states[l.lux_sensor];
          return k ? d`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${k.state} ${String(k.attributes.unit_of_measurement ?? "lx")}</span>` : u;
        }
        default:
          return u;
      }
    });
    return d`<div class=${`row chips ${this.option("chips.alignment", "start")}`}>${p}</div>`;
  }
  async openGallery() {
    this.hasSection("gallery") && (await import("./gallery-C_V8AZsN.js"), this.editScene = "", this.tab = "gallery");
  }
  async openCreate() {
    await import("./gallery-C_V8AZsN.js"), !(!this.isConnected || !this.canCreate) && (this.sidebarPanel && this.selectPanelTarget(), this.tab = "create", this.editScene = "");
  }
  timerTemplate(e, t, n) {
    var v, m;
    const s = this.option("timer.presets", [5, 15, 30, 60]), a = Array.isArray(s) ? [...new Set(s.filter(mi))] : [], r = this.option("timer.end_action", "flash");
    if (!this.showTimer || !Ti.includes(r)) return u;
    const c = e.locale.language, l = (b) => $(c, b), g = r === "scene" ? new Map([
      ...[...((v = this.catalog) == null ? void 0 : v.values()) ?? []].map((b) => [b.id, B(b, c)]),
      ...n.map((b) => {
        var S;
        const w = (S = this.catalog) == null ? void 0 : S.get(b.scene);
        return [b.id, b.name ?? (w ? B(w, c) : b.id)];
      })
    ]) : void 0, h = Object.values(((m = this.snapshot) == null ? void 0 : m.timers) ?? {}).find((b) => JSON.stringify(b.target) === JSON.stringify(t.target)), p = h ? new Date(h.ends_at) : void 0, f = (b) => l(b === "off" ? "timer_end_off" : b === "scene" ? "timer_end_scene" : b === "colour" ? "timer_end_colour" : "timer_end_flash");
    return Ee(t.id, d`<div class="timer">${G(h ? `${l("timer")} · ${l("timer_active")}` : l("timer"), "mdi:timer-outline", d`
      <form @submit=${(b) => {
      var U, oe;
      b.preventDefault();
      const w = b.currentTarget;
      if (!this.showTimer || ((U = this.target) == null ? void 0 : U.id) !== t.id) return;
      const S = w.elements.namedItem("duration");
      if (!(S instanceof HTMLInputElement) || !S.reportValidity() || !mi(S.valueAsNumber)) return;
      if (g) {
        const I = w.elements.namedItem("scene");
        if (!(I instanceof HTMLSelectElement) || !I.reportValidity() || !g.has(I.value)) return;
      }
      const k = new FormData(w), O = k.get("scene"), E = k.get("colour");
      if (r === "colour" && !dt(E)) {
        this.error = l("invalid_timer_colour");
        return;
      }
      const H = {
        minutes: S.valueAsNumber,
        end_action: r,
        ...r === "scene" && typeof O == "string" ? { scene: O } : {},
        ...r === "colour" ? { colour: E } : {}
      };
      if (((oe = b.submitter) == null ? void 0 : oe.getAttribute("name")) === "copy-custom") {
        this.control(async () => {
          await di("scene_library.light_timer", t.target, H);
          const I = w.querySelector("[data-timer-copy-status]");
          I && (I.textContent = l("timer_yaml_copied"));
        });
        return;
      }
      this.control(async () => {
        await hi(
          { action: "scene-library", sl_action: "timer", ...H },
          { hass: e, target: t.target, scene: typeof O == "string" ? O : void 0, host: this }
        );
      });
    }}>
        <p role="status">${p && h ? d`${l("timer_finishes")} <time datetime=${h.ends_at}>${p.toLocaleTimeString(c, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time> · ${f(h.end_action)}` : l("timer_not_running")}</p>
        <p>${l("timer_end_label")}: ${f(r)}</p>
        ${g != null && g.size ? d`<label>${l("scene")} <select name="scene" required>
          <option value=""></option>${[...g].map(([b, w]) => d`<option value=${b}>${w}</option>`)}
        </select></label>` : u}
        ${r === "colour" ? d`<label>${l("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour", ht)}>
        </label>` : u}
        ${g && !g.size ? d`<span>${l("no_scenes")}</span>` : d`
          <label>${l("timer_custom_duration")}
            <input name="duration" type="number" min=${Mi} max=${Pi} step="any" required>
          </label>
          ${a.length ? d`<div class="row" role="group" aria-label=${l("timer_presets")}>${a.map((b) => d`
            <button type="button" value=${b} @click=${(w) => {
      var O;
      const S = w.currentTarget, k = (O = S.form) == null ? void 0 : O.elements.namedItem("duration");
      k instanceof HTMLInputElement && (k.value = S.value);
    }}>${b} ${l("minutes")}</button>`)}</div>` : u}
          <button type="submit" name="start-custom">${l(h ? "replace_timer" : "start_timer")}</button>
          <details class="timer-copy"><summary>${l("timer_automation")}</summary>
            <button type="submit" name="copy-custom">${l("timer_copy_yaml")}</button>
            <span data-timer-copy-status role="status"></span>
          </details>`}
      </form>
    `, !1)}</div>`);
  }
  lightAction(e, t, n) {
    n === "toggle" ? this.control(() => j(this.hass).call("light/control", { target: { entity_id: [e] }, action: "toggle" })) : n === "light-sheet" && this.control(async () => {
      await import("./light-sheet-26F-Lb9c.js"), this.sheetFocus = t, this.lightSheet = e;
    });
  }
  inlineLightControls(e, t, n, s, a, r) {
    const c = n && this.option("lights.show_brightness", !0), l = s && this.option("lights.show_temperature", !0), g = a && this.option("lights.show_colour", !0);
    if (!c && !l && !g) return u;
    const h = e.states[t], p = (E) => $(e.locale.language, E), f = l && (!c || this.lightModes[t] === "temperature"), v = f ? Number(h.attributes.min_color_temp_kelvin ?? 2e3) : 1, m = f ? Number(h.attributes.max_color_temp_kelvin ?? 6500) : 100, b = Math.round((h.attributes.brightness ?? 255) / 255 * 100), w = f ? Number(h.attributes.color_temp_kelvin ?? (v + m) / 2) : h.state === "on" ? Math.max(v, b) : v, S = h.attributes.friendly_name ?? t, k = c && l, O = d`${k || g ? d`<div class="mode-actions" role="group" aria-label=${S}>
      ${k ? d`<button aria-pressed=${!f} aria-label=${p("brightness")} ?disabled=${r}
        @click=${() => {
      this.lightModes = { ...this.lightModes, [t]: "brightness" };
    }}><ha-icon icon="mdi:brightness-6"></ha-icon></button>
      <button aria-pressed=${f} aria-label=${p("temperature")} ?disabled=${r}
        @click=${() => {
      this.lightModes = { ...this.lightModes, [t]: "temperature" };
    }}><ha-icon icon="mdi:thermometer"></ha-icon></button>` : u}
      ${g ? d`<button aria-label=${p("colour")} aria-haspopup="dialog" ?disabled=${r}
        @click=${(E) => this.lightAction(t, E.currentTarget, "light-sheet")}><ha-icon icon="mdi:palette"></ha-icon></button>` : u}
    </div>` : u}
    ${c || l ? d`<input type="range" min=${v} max=${m} step=${f ? 50 : 1} ?disabled=${r || v >= m}
      aria-label=${`${S}: ${p(f ? "temperature" : "brightness")}`} .value=${String(w)}
      style=${R(w, v, m)} @input=${K}
      @change=${(E) => void this.control(() => j(e).call("light/control", {
      target: { entity_id: [t] },
      [f ? "kelvin" : "brightness"]: E.target.valueAsNumber
    }))}>` : u}`;
    return this.option("lights.collapsible_controls", !1) ? d`<details><summary>${p("controls")}</summary>${O}</details>` : O;
  }
  controlsTemplate(e, t) {
    if (!this.option("controls.show", !0) || this.readOnly) return u;
    const n = this.hasAttribute("dashboard-card") && this.option("header.show", !0) && this.option("show_header", !0) && this.option("header.show_brightness", !0) && this.option("view", "full") !== "chips", s = this.option("controls.items", ["brightness", "color_temp", "color", "speed"]).filter((m) => m !== "brightness" || !n);
    if (!s.length) return u;
    const a = this.option("controls.slider_style", "pill"), r = t.lights.map((m) => e.states[m]).filter((m) => m && (!q(t.target) || m.state === "on")), c = q(t.target) && !r.length, l = Math.max(...r.map((m) => Number(m.attributes.min_color_temp_kelvin ?? 2e3)).filter((m) => Number.isFinite(m)), 2e3), g = Math.min(...r.map((m) => Number(m.attributes.max_color_temp_kelvin ?? 6500)).filter((m) => Number.isFinite(m)), 6500), h = r.map((m) => Number(m.attributes.color_temp_kelvin)).find((m) => Number.isFinite(m)) ?? 3e3, p = d`${s.includes("brightness") ? d`<label>${$(e.locale.language, "brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${$(e.locale.language, "brightness")} .value=${String(this.brightness)} ?disabled=${c} style=${R(this.brightness, 1, 100)} @input=${K}
      @change=${(m) => {
      this.brightness = Number(m.target.value), this.control(() => j(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}></label>` : u}
      ${s.includes("color_temp") ? d`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${l} max=${g} aria-label="Kelvin" .value=${String(h)} ?disabled=${c} style=${R(h, l, g)} @input=${K}
        @change=${(m) => {
      const b = Number(m.target.value);
      this.control(() => j(e).call("light/control", { target: t.target, kelvin: b }));
    }}></label>` : u}
      ${s.includes("color") ? d`<label>${$(e.locale.language, "colour")}<input class="control-colour" type="color" aria-label=${$(e.locale.language, "colour")} .value=${this.baseColour} ?disabled=${c}
        @change=${(m) => {
      const b = m.target.value;
      this.baseColour = b, this.control(() => j(e).call("light/control", { target: t.target, colour: b }));
    }}></label>` : u}
      ${s.includes("speed") ? d`<label>${$(e.locale.language, "speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${$(e.locale.language, "speed")} .value=${String(this.speed)} style=${R(this.speed, 1, 5)} @input=${K}
        @change=${(m) => {
      this.speed = Number(m.target.value), this.control(() => j(e).call("runner/speed", { target: t.target, speed: this.speed }));
    }}></label>` : u}`, f = $(e.locale.language, "controls"), v = d`<section class=${`controls controls-${a}`} aria-label=${f}>${p}</section>`;
    return this.option("controls.collapsible_controls", !0) ? G(f, "mdi:tune-variant", v, !1, "collapsible-controls") : v;
  }
  roomGroups(e, t) {
    var s;
    const n = (a) => $(e.locale.language, a);
    return d`<div class="light-groups">${(s = t.groups) == null ? void 0 : s.map((a) => {
      const r = a.lights.map((p) => e.states[p]).filter((p) => (p == null ? void 0 : p.state) === "on"), c = r.map((p) => p.attributes.brightness).filter((p) => Number.isFinite(p)), l = c.length ? Math.max(1, Math.round(c.reduce((p, f) => p + f, 0) / c.length / 255 * 100)) : null, g = { ...t.target, area_id: a.id }, h = (p) => this.control(() => j(e).call("light/control", { target: g, ...p }));
      return d`<div class="light-group">
        <ha-icon aria-hidden="true" icon=${a.icon ?? "mdi:lightbulb-group-outline"}></ha-icon>
        <span>${a.name} <span class="muted">${r.length ? `${r.length}/${a.lights.length} ${n("lights_on")}` : n(a.lights.every((p) => {
        var f;
        return ((f = e.states[p]) == null ? void 0 : f.state) === "off";
      }) ? "lights_off" : "lights_unavailable")}</span></span>
        <button aria-label=${`${n("turn_off_room")}: ${a.name}`} class=${r.length ? "is-on" : ""}
          ?disabled=${this.readOnly || !r.length} @click=${() => void h({ action: "off" })}><ha-icon icon="mdi:power"></ha-icon></button>
        ${l !== null && !this.readOnly ? d`<input type="range" min="1" max="100" .value=${String(l)}
          aria-label=${`${n("brightness")}: ${a.name}`} style=${R(l, 1, 100)} @input=${K}
          @change=${(p) => void h({ brightness: Number(p.target.value) })}>` : u}
      </div>`;
    })}</div>`;
  }
  cancelHold() {
    this.holdTimer !== void 0 && clearTimeout(this.holdTimer), this.holdTimer = void 0, this.pointerStart = void 0;
  }
  cancelGestureHold() {
    clearTimeout(this.gestureHold), this.gestureHold = void 0, this.gestureStart = void 0;
  }
  startGesture(e, t, n) {
    var a;
    if (this.readOnly || t.button !== 0) return;
    this.cancelGestureHold(), this.suppressedGesture = "", this.gestureStart = { x: t.clientX, y: t.clientY };
    const s = (a = this.target) == null ? void 0 : a.id;
    this.gestureHold = setTimeout(() => {
      var r;
      this.suppressedGesture = e, this.cancelGestureClick(e), ((r = this.target) == null ? void 0 : r.id) === s && n(), this.gestureHold = void 0;
    }, 600);
  }
  moveGesture(e) {
    this.gestureStart && Math.hypot(e.clientX - this.gestureStart.x, e.clientY - this.gestureStart.y) > 10 && this.cancelGestureHold();
  }
  cancelGestureClick(e) {
    clearTimeout(this.gestureClicks.get(e)), this.gestureClicks.delete(e);
  }
  clickGesture(e, t, n, s) {
    var r;
    if (this.suppressedGesture === e) {
      this.suppressedGesture = "";
      return;
    }
    if (t.detail > 1) return;
    if (this.cancelGestureClick(e), !s) {
      n();
      return;
    }
    const a = (r = this.target) == null ? void 0 : r.id;
    this.gestureClicks.set(e, setTimeout(() => {
      var c;
      this.gestureClicks.delete(e), ((c = this.target) == null ? void 0 : c.id) === a && n();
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
    const n = t.currentTarget;
    this.holdTimer = setTimeout(() => {
      this.heldLight = e, this.lightAction(e, n, this.option("lights.hold_action", "light-sheet")), this.holdTimer = void 0;
    }, 600);
  }
  render() {
    var Et, zt, jt, Nt, Mt, Pt, Ht, Lt, Dt, Rt, It;
    const e = this.hass, t = this.target;
    if (!e) return u;
    const n = q(t == null ? void 0 : t.target), s = (o) => $(e.locale.language, o), a = this.option("view", "full"), r = a === "chips", c = this.hasSection("scenes") && ["scenes", "full", "room"].includes(a) && ["scenes", "room"].includes(this.tab), l = a === "scene" || c ? (Et = this.catalog) == null ? void 0 : Et.get(this.option("scene", "")) : void 0, g = Object.values(((zt = this.snapshot) == null ? void 0 : zt.runningState) ?? {}).find((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), h = g && Object.values(((jt = this.snapshot) == null ? void 0 : jt.savedScenes) ?? {}).find((o) => (o.id === g.scene || o.scene === g.scene) && JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)), p = h == null ? void 0 : h.custom, f = g && (p ?? ((Nt = this.catalog) == null ? void 0 : Nt.get((h == null ? void 0 : h.scene) ?? g.scene))), v = g && ((h == null ? void 0 : h.name) ?? (f == null ? void 0 : f.name[e.locale.language.startsWith("nl") ? "nl" : "en"]) ?? g.scene), m = ((t == null ? void 0 : t.lights) ?? []).map((o) => e.states[o]).filter((o) => o), b = this.option("header.secondary_info", "scene_state"), w = [...new Set(((t == null ? void 0 : t.lights) ?? []).map((o) => {
      var _, y;
      return (y = (_ = this.snapshot) == null ? void 0 : _.lightOwner[o]) == null ? void 0 : y.kind;
    }).filter((o) => !!o))], S = m.map((o) => Number(o.attributes.brightness)).filter((o) => Number.isFinite(o)), k = m.map((o) => Number(o.attributes.color_temp_kelvin)).filter((o) => Number.isFinite(o)), O = m.filter((o) => o.state === "on").length, E = m.length > 0 && m.length === (t == null ? void 0 : t.lights.length) && m.every((o) => o.state === "off"), H = O ? `${O}/${(t == null ? void 0 : t.lights.length) ?? 0} ${s("lights_on")}` : s(E ? "lights_off" : "lights_unavailable"), U = m.filter((o) => o.state === "on").map((o) => o.attributes.brightness).filter((o) => typeof o == "number" && Number.isFinite(o)), oe = U.length ? Math.max(1, Math.round(U.reduce((o, _) => o + _, 0) / U.length / 255 * 100)) : this.brightness, I = b === "scene_state" ? g ? `${H} · ${s("playing")}` : H : b === "owner" ? w.join(", ") : b === "brightness" && S.length ? `${Math.round(S.reduce((o, _) => o + _, 0) / S.length / 255 * 100)}%` : b === "kelvin" && k.length ? `${Math.round(k.reduce((o, _) => o + _, 0) / k.length)} K` : b === "lights_on" ? H : "", le = this.option("header.background", "gradient"), ce = (Mt = m.find((o) => Array.isArray(o.attributes.rgb_color))) == null ? void 0 : Mt.attributes.rgb_color, Hi = (ce == null ? void 0 : ce.length) === 3 && ce.every((o) => Number.isFinite(o) && o >= 0 && o <= 255) ? `rgba(${ce.join(",")},0.24)` : "var(--sl-tile)", Li = t != null && t.picture ? `background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(t.picture)});` : "", De = (f == null ? void 0 : f.palette) ?? (f != null && f.kelvin && f.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"]), Di = le === "gradient" && f ? `--sl-brightness-paint:${De.length === 1 ? De[0] : `linear-gradient(90deg,${De.join(",")})`};` : le === "tint" ? `background:linear-gradient(140deg,${Hi},var(--sl-tile));` : le === "photo" ? Li : le === "none" ? "background:none;" : "", Ri = [
      { id: "scenes", icon: "mdi:image-filter-hdr" },
      { id: "daylight", icon: "mdi:white-balance-sunny" },
      { id: "effects", icon: "mdi:creation" },
      { id: "gallery", icon: "mdi:image-multiple" },
      { id: "create", icon: "mdi:plus-circle" },
      { id: "lights", icon: "mdi:lightbulb-group" }
    ], gt = this.option("tabs.items", ["scenes", "daylight", "effects", "gallery", "create", "lights"]), Re = this.option("tabs.style", "icons"), mt = this.option("lights.include", []), Ii = this.option("lights.exclude", []), he = this.option("scenes.source", "my_scenes"), Ie = this.option("scenes.pinned", []), Ae = Object.values(((Pt = this.snapshot) == null ? void 0 : Pt.savedScenes) ?? {}).filter((o) => JSON.stringify(o.target) === JSON.stringify(t == null ? void 0 : t.target)).sort((o, _) => (o.order ?? 1 / 0) - (_.order ?? 1 / 0)), Be = he === "recommended" ? (this.recommendationTarget === (t == null ? void 0 : t.id) ? this.recommended : []).map((o) => ({ id: o.id, scene: o.id, target: t.target })) : Ae.filter((o) => {
      var _, y;
      return he === "favourites" ? ((_ = this.snapshot) == null ? void 0 : _.favourites.includes(o.scene)) || ((y = this.snapshot) == null ? void 0 : y.favourites.includes(o.id)) : he === "pinned" ? Ie.includes(o.scene) || Ie.includes(o.id) : !0;
    }).filter((o) => {
      var _;
      return !!(o.custom || (_ = this.catalog) != null && _.has(o.scene));
    }), Ue = he === "recommended" ? new Map(this.recommended.map((o) => [o.id, o])) : this.catalog;
    he === "pinned" && Be.sort((o, _) => {
      const y = (N) => Math.min(...[N.id, N.scene].map((T) => {
        const D = Ie.indexOf(T);
        return D < 0 ? 1 / 0 : D;
      }));
      return y(o) - y(_);
    });
    const de = this.option("scenes.columns", 4), bt = this.option("scenes.rows", this.hasAttribute("dashboard-card") ? 2 : 0), ft = this.option("scenes.tile_style", "round"), yt = { small: 40, medium: 56, large: 72 }[this.option("scenes.tile_size", "medium")] ?? 56, _t = this.hasAttribute("dashboard-card") && ft === "mushroom" ? 6 : 12, Bi = `--sl-scene-min:${yt + 20}px;--sl-scene-gap:${_t}px;--sl-scene-column:${de ? `calc((100% - ${_t * (de - 1)}px) / ${de})` : "0px"}`, vt = de > 0 && bt > 0 ? de * bt : 1 / 0, ue = Be.find((o) => o.scene === L), Ce = (l == null ? void 0 : l.id) !== L && !this.readOnly && this.option("scenes.show_daylight_tile", !0), $t = this.hasSection("gallery") && !this.readOnly && this.option("scenes.show_add_tile", !0) && Number(Ce) < vt, Ui = Be.filter((o) => {
      var _, y;
      return o.scene !== (l == null ? void 0 : l.id) && (!Ce || o.scene !== L) && (this.option("scenes.show_recipes", !0) || ((y = (_ = this.catalog) == null ? void 0 : _.get(o.scene)) == null ? void 0 : y.category) !== "everyday");
    }).slice(0, Math.max(0, vt - Number(Ce) - Number($t))), wt = this.option("header.icon_type", "photo"), Ge = this.option("header.icon_color", "auto"), Gi = Ge !== "auto" && /^[a-z][a-z0-9_-]*$/i.test(Ge) ? `--header-icon-rgb:var(--rgb-${Ge}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));` : "", kt = wt === "photo" && (t != null && t.picture) ? `background-image:url(${JSON.stringify(t.picture)});` : "", Vi = () => {
      var o, _, y;
      return G(s("gallery"), "mdi:image-multiple", Ee(this.sidebarPanel ? t == null ? void 0 : t.id : void 0, d`<scene-library-gallery
      .hass=${e} .target=${t} .targets=${((o = this.snapshot) == null ? void 0 : o.targets) ?? []} .savedScenes=${((_ = this.snapshot) == null ? void 0 : _.savedScenes) ?? {}}
      .roomBrowser=${this.sidebarPanel && !!t} .sharedGallery=${this.sidebarPanel && !t}
      .snapshot=${this.snapshot}
      .catalogue=${this.catalog} .images=${this.images} .requestedScene=${this.editScene} .createRequested=${this.tab === "create"}
      .readOnly=${this.readOnly} .favourites=${(y = this.snapshot) == null ? void 0 : y.favourites} .config=${this.config}
      @catalogue-request-consumed=${() => {
        this.editScene = "", this.tab === "create" && (this.tab = "gallery");
      }}></scene-library-gallery>`));
    }, St = this.option("show_target_switcher", "auto"), xt = this.option("target_switcher_style", "pills"), pe = ((Ht = this.snapshot) == null ? void 0 : Ht.targets) ?? [], Ki = !this.sidebarPanel && this.canSwitchTarget && (St === "always" || St === "auto" && pe.length > 1), At = () => pe.map((o) => d`<button class="area-button" title=${o.name}
      aria-pressed=${o.id === (t == null ? void 0 : t.id)} @click=${(_) => {
      var N;
      this.selected = o.id;
      const y = _.currentTarget.closest("details");
      y && (y.open = !1, (N = y.querySelector("summary")) == null || N.focus());
    }}><ha-icon aria-hidden="true" icon=${te(o)}></ha-icon><span class="area-name">${o.name}</span></button>`), Ve = this.option("header.icon", "mdi:lightbulb-group"), Ct = () => this.action(this.option("header.tap_action", { action: "scene-library", sl_action: "open-panel" })), qi = () => this.action(this.option("header.hold_action", { action: "more-info" })), Fi = () => this.action(this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" })), Wi = this.option("header.double_tap_action", { action: "scene-library", sl_action: "toggle-daylight" }).action !== "none", Ke = this.option("density", "comfortable"), Ji = [
      this.option("side_by_side", !1) ? "side-by-side" : "",
      Ke === "compact" || Ke === "spacious" ? Ke : "",
      this.option("appearance.shape", "circle") === "rounded_square" ? "rounded-square" : ""
    ].join(" "), Ot = d`<main class=${Ji}>
      ${Ki ? d`
      ${xt === "dropdown" ? d`<details class="target-switcher target-dropdown">
        <summary class="area-button" aria-label=${`${s("target")}: ${(t == null ? void 0 : t.name) ?? ""}`}>
          <ha-icon aria-hidden="true" icon=${te(t)}></ha-icon><span class="area-name">${(t == null ? void 0 : t.name) ?? s("target")}</span>
          <ha-icon aria-hidden="true" icon="mdi:chevron-down"></ha-icon>
        </summary><div class="target-options">${At()}</div>
      </details>` : d`<nav class=${`target-switcher target-${xt}`} aria-label=${s("target")}>${At()}</nav>`}
      ` : u}
      ${this.error ? d`<div class="error" role="alert">${this.error}</div>` : u}
      ${t ? d`${this.option("header.show", !0) && this.option("show_header", !0) ? d`<header class=${`room-header ${le}`} style=${Di}>
        <div class=${`header-content ${this.option("layout", "default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(o) => this.startGesture("header", o, qi)}
          @pointermove=${(o) => this.moveGesture(o)}
          @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
          @pointercancel=${() => {
      this.cancelGestureHold(), this.suppressedGesture = "";
    }}
          @contextmenu=${(o) => o.preventDefault()}
          @click=${(o) => this.clickGesture("header", o, Ct, Wi)}
          @dblclick=${() => this.doubleGesture("header", Fi)}
          @keydown=${(o) => {
      (o.key === "Enter" || o.key === " ") && (o.preventDefault(), Ct());
    }}>
        ${wt !== "none" ? d`<span class=${`header-shape ${kt ? "has-photo" : ""}`} style=${Gi + kt}><ha-icon aria-hidden="true" icon=${Ve && Ve !== "mdi:lightbulb-group" ? Ve : te(t)}></ha-icon></span>` : u}
        <div class="header-info">${this.option("header.primary_info", "name") !== "none" ? d`<h2>${this.option("header.primary_info", "name") === "scene" ? v ?? "" : this.option("header.name", "") || t.name}</h2>` : u}
        ${b !== "none" && I ? d`<span class="header-secondary" data-info=${b}>${I}</span>` : u}
        </div></div><div class="row header-actions">
        ${a !== "scene" && !this.readOnly && this.option("header.show_play", !0) ? d`<button aria-label=${`${s("play")} ${v ?? ""}`} ?disabled=${!g}
          @click=${() => g && this.action({ action: "scene-library", sl_action: "play" }, (h == null ? void 0 : h.id) ?? g.scene)}><ha-icon icon="mdi:play"></ha-icon></button>` : u}
        ${!this.readOnly && this.option("header.show_daylight_button", !0) ? d`<button aria-label=${s("daylight")} @click=${() => this.action({ action: "scene-library", sl_action: "activate" }, L)}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>` : u}
        ${!this.readOnly && this.option("header.show_power", !0) ? d`<button class=${O ? "is-on" : ""} aria-label=${s(n ? "turn_off_room" : "power")} aria-pressed=${O > 0} ?disabled=${n && !O} @click=${() => void this.control(() => j(e).call("light/control", { target: t.target, action: n ? "off" : "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>` : u}
        </div></div>${!this.readOnly && this.option("header.show_brightness", !0) ? d`<input class="header-brightness" type="range" min="1" max="100" aria-label=${s("brightness")} .value=${String(oe)} style=${R(oe, 1, 100)} @input=${K}
          @change=${(o) => {
      this.brightness = Number(o.target.value), this.control(() => j(e).call("light/control", { target: t.target, brightness: this.brightness }));
    }}>` : u}
        </header>` : u}
        ${this.chipsTemplate(e, t, v)}
        ${this.timerTemplate(e, t, Ae)}
        ${!r && this.option("tabs.show", !0) && ["full", "room"].includes(a) ? d`<nav class=${`tabs ${Re} ${this.option("tabs.position", "top")}`}>
          ${gt.filter((o) => this.hasSection(o)).map((o) => Ri.find((_) => _.id === o)).filter((o) => o && (o.id !== "create" || !this.sidebarPanel && this.canCreate)).map((o) => d`<button aria-label=${s(this.sidebarPanel && o.id === "gallery" ? "browse_scenes" : o.id)} aria-pressed=${this.tab === o.id}
              @click=${(_) => {
      this.sidebarPanel && o.id === "daylight" ? this.openSceneOptions(L, t, _.currentTarget, ue) : this.tab = o.id;
    }}><ha-icon icon=${o.icon}></ha-icon>
              ${Re === "icons" ? u : d`<span>${s(o.id)}</span>`}</button>`)}
          ${this.hasSection("settings") && !this.readOnly ? d`<button aria-label=${s("settings")} aria-pressed=${this.tab === "settings"}
            @click=${() => {
      this.tab = "settings";
    }}><ha-icon icon="mdi:cog"></ha-icon>
            ${Re === "icons" ? u : d`<span>${s("settings")}</span>`}</button>` : u}</nav>` : u}
        ${!this.sidebarPanel && this.canCreate && !r && ["full", "room"].includes(a) && (!this.option("tabs.show", !0) || !gt.includes("create")) ? d`<div class="row"><button aria-label=${s("create")} @click=${() => void this.run(() => this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button></div>` : u}
        ${c ? G(s("scenes"), "mdi:palette-swatch-variant", d`<div class=${`scenes ${ft}`} style=${`--scene-tile-size:${yt}px;${Bi}`}>${Ce ? d`<div class="scene-tile"><button class="scene" aria-label=${s("daylight")}
          aria-describedby=${this.daylightActive(t) ? "daylight-status" : u}
          @click=${() => this.action({ action: "scene-library", sl_action: "activate" }, (ue == null ? void 0 : ue.id) ?? L)}>
          <span class="scene-picture daylight-artwork" ?data-active=${this.daylightActive(t)} style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)">${Te("mdi:white-balance-sunny")}${Qe}</span>${this.option("scenes.show_names", !0) ? d`<span>${s("daylight")}</span>` : u}</button>
          ${this.daylightActive(t) ? d`<span id="daylight-status" hidden>${s("daylight_active")}</span>` : u}
          ${this.optionsButton(L, s("daylight"), t, ue)}</div>` : u}
          ${Ui.map((o) => {
      var fe, ye;
      const y = o.custom ?? (Ue == null ? void 0 : Ue.get(o.scene));
      if (!y) return u;
      const N = je(y, this.imageQuality, this.images), T = { ...y.playback, ...o }, D = o.name ?? B(y, e.locale.language), me = Xe(y) && this.option("scenes.show_play_overlay", !0) && !this.readOnly, be = T.brightness_mode === "only_on" ? "only_on" : "scene";
      return d`<div class="scene-tile"><button class="scene" data-scene-id=${o.id} ?disabled=${this.readOnly} aria-label=${o.name ?? B(y, e.locale.language)}
            aria-pressed=${Object.values(((fe = this.snapshot) == null ? void 0 : fe.runningState) ?? {}).some((M) => (M.scene === y.id || M.scene === o.id) && JSON.stringify(M.target) === JSON.stringify(t.target))}
            @pointerdown=${(M) => this.startGesture(`scene:${o.id}`, M, () => this.savedSceneAction(this.option("scenes.hold_action", "edit"), o, y))}
            @pointermove=${(M) => this.moveGesture(M)}
            @pointerup=${() => this.cancelGestureHold()} @pointerleave=${() => this.cancelGestureHold()}
            @pointercancel=${() => {
        this.cancelGestureHold(), this.suppressedGesture = "";
      }}
            @contextmenu=${(M) => M.preventDefault()}
            @click=${(M) => this.clickGesture(`scene:${o.id}`, M, () => this.savedSceneAction(this.option("scenes.tap_action", "activate"), o, y), this.option("scenes.double_tap_action", "play") !== "none")}
            @dblclick=${() => this.doubleGesture(`scene:${o.id}`, () => this.savedSceneAction(this.option("scenes.double_tap_action", "play"), o, y))}>
            <span class=${`scene-picture${y.id === L ? " daylight-artwork" : ""}`} ?data-active=${y.id === L && this.daylightActive(t)}
              style=${this.artwork(y)}>${N ? u : Te(ci(y))}${y.id === L ? Qe : u}</span>
            ${this.option("scenes.show_names", !0) ? d`<span>${o.name ?? B(y, e.locale.language)}</span>` : u}
          </button>${me ? d`
            <button class="play-overlay" aria-label=${`${s("play")} ${o.name ?? B(y, e.locale.language)}`}
              @click=${() => this.action({ action: "scene-library", sl_action: "play" }, o.id)}><ha-icon icon="mdi:play"></ha-icon></button>` : u}
            ${this.optionsButton(
        y.id,
        D,
        t,
        Ae.includes(o) ? o : void 0,
        { speed: T.speed ?? 3, brightness: T.brightness ?? y.brightness, brightness_mode: be }
      )}
            ${(ye = this.snapshot) != null && ye.favourites.includes(y.id) && this.option("scenes.show_favourite_badge", !0) ? d`
              <span class="favourite-badge" role="img" aria-label=${s("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>` : u}</div>`;
    })}${$t ? d`<button class="scene" aria-label=${s("add")}
          @click=${() => void this.run(() => this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)">${Te("mdi:plus")}</span>${this.option("scenes.show_names", !0) ? d`<span>${s("add")}</span>` : u}</button>` : u}</div>
          ${this.recentScenesTemplate(e, t, !0)}`) : u}
        ${l ? this.standaloneScene(l, e.locale.language, t, c ? Ae.find((o) => o.scene === l.id) : void 0) : u}
        ${this.hasSection("daylight") && this.tab === "daylight" ? G(s("daylight"), "mdi:white-balance-sunny", Ee(t.id, d`<scene-library-daylight-view .hass=${e} .target=${t} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`)) : u}
        ${this.hasSection("settings") && this.tab === "settings" && !this.readOnly ? G(s("settings"), "mdi:cog", d`<scene-library-settings-view .hass=${e} .target=${t} .scenes=${(Lt = this.snapshot) == null ? void 0 : Lt.savedScenes}
          .catalogue=${this.catalog}
          .hideAdminSettings=${this.option("access.hide_admin_settings_for_non_admins", !0) !== !1}></scene-library-settings-view>`) : u}
        ${this.hasSection("effects") && this.tab === "effects" ? G(s("effects"), "mdi:creation", d`<div class=${this.option("layout", "default") === "grid" ? "effects-grid" : "row effects-strip"}>${this.effects.filter((o) => !this.option("effects.items", []).length || this.option("effects.items", []).includes(o.id)).map((o) => {
      const _ = o.name[e.locale.language.startsWith("nl") ? "nl" : "en"], y = (T) => ({
        effect: o.id,
        ...T ? { variant: T } : {},
        base_colour: this.baseColour,
        speed: this.speed,
        brightness: this.brightness
      }), N = (T) => void this.control(() => e.callService("scene_library", "effect", {
        target: t.target,
        ...y(T)
      }));
      return d`<div><button ?disabled=${this.readOnly} @click=${() => N()}><ha-icon icon="mdi:creation"></ha-icon>${_}</button>
            ${this.copyButton(`${s("copy_effect")}: ${_}`, "scene_library.effect", t, () => y())}
            ${this.option("effects.show_variants", !0) && o.variants.length ? d`<details><summary>${s("variants")}</summary>${o.variants.map((T) => {
        const D = Y(e.locale.language, T);
        return d`<button ?disabled=${this.readOnly} @click=${() => N(T)}>${D}</button>
                ${this.copyButton(`${s("copy_effect")}: ${_} - ${D}`, "scene_library.effect", t, () => y(T))}`;
      })}</details>` : u}</div>`;
    })}</div>
          ${!this.readOnly && this.option("effects.show_base_colour", !0) ? d`<input type="color" aria-label=${s("colour")} .value=${this.baseColour} @input=${(o) => {
      this.baseColour = o.target.value;
    }}>` : u}
          ${!this.readOnly && this.option("effects.show_speed", !0) ? d`<label>${s("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} style=${R(this.speed, 1, 5)} @input=${(o) => {
      this.speed = Number(o.target.value);
    }}></label>` : u}
          ${!this.readOnly && this.option("effects.show_brightness", !0) ? d`<label>${s("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} style=${R(this.brightness, 1, 100)} @input=${(o) => {
      this.brightness = Number(o.target.value);
    }}></label>` : u}`) : u}
        ${this.hasSection("lights") && (this.tab === "lights" || a === "room" || (this.sidebarPanel || n) && c) && this.option("lights.show", !0) && this.option("show_lights", !0) ? G(s("lights"), "mdi:lightbulb-group", n ? this.roomGroups(e, t) : d`
        <div class=${`lights ${this.option("lights.style", "mushroom")}`}>${t.lights.filter((o) => (!mt.length || mt.includes(o)) && !Ii.includes(o)).map((o) => {
      var qt, Ft;
      const _ = e.states[o];
      if (!_) return u;
      const y = _.attributes.rgb_color, N = this.option("lights.use_light_color", !0) && Array.isArray(y) && y.length === 3 && y.every((z) => Number.isFinite(z) && z >= 0 && z <= 255) ? `rgb(${y.join(",")})` : "var(--sl-accent)", T = (Ft = (qt = this.snapshot) == null ? void 0 : qt.lightOwner[o]) == null ? void 0 : Ft.kind, D = _.attributes.supported_color_modes ?? [], me = D.some((z) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(z)), be = D.includes("color_temp"), fe = me || be || D.some((z) => z === "brightness" || z === "white"), ye = me ? "colour" : be ? "temperature" : fe ? "brightness" : "power", M = { colour: "mdi:palette", temperature: "mdi:thermometer", brightness: "mdi:lightbulb-outline", power: "mdi:power" }[ye], Fe = this.option("lights.style", "mushroom") === "mushroom", Oe = _.state === "on", Bt = this.readOnly || !["on", "off"].includes(_.state), Yi = this.option("lights.tap_action", "toggle") === "toggle", Ut = d`<ha-icon icon=${Oe ? "mdi:lightbulb" : "mdi:lightbulb-outline"}></ha-icon>`, Gt = _.attributes.friendly_name ?? o, Vt = Oe || _.state === "off" ? Y(e.locale.language, _.state) : s("lights_unavailable"), Kt = d`<button class="light" ?disabled=${Bt} style=${Fe ? "" : `border:2px solid ${N}`}
            aria-pressed=${Yi ? String(Oe) : u}
            @pointerdown=${(z) => this.startHold(o, z)}
            @pointermove=${(z) => {
        this.pointerStart && Math.hypot(z.clientX - this.pointerStart.x, z.clientY - this.pointerStart.y) > 10 && this.cancelHold();
      }}
            @pointerup=${() => this.cancelHold()} @pointercancel=${() => {
        this.cancelHold(), this.heldLight = "";
      }}
            @pointerleave=${() => this.cancelHold()} @contextmenu=${(z) => z.preventDefault()}
            @click=${(z) => {
        if (this.heldLight === o) {
          this.heldLight = "";
          return;
        }
        this.lightAction(o, z.currentTarget, this.option("lights.tap_action", "toggle"));
      }}>
            ${Fe ? d`<span class="lamp-icon">${Ut}</span><span class="light-name"><strong>${Gt}</strong><span class="muted">${Vt}</span></span>` : d`${Ut}<span>${Gt}</span><span class="muted">${Vt}</span>
            ${T && this.option("lights.show_owner_badge", !0) ? d`<span class="light-badge owner" role="img" aria-label=${`${s("owner")}: ${Y(e.locale.language, T)}`}><ha-icon icon=${{ daylight: "mdi:white-balance-sunny", scene: "mdi:palette", dynamic: "mdi:play-circle", effect: "mdi:creation", manual: "mdi:hand-back-right" }[T] ?? "mdi:information-outline"}></ha-icon></span>` : u}
            ${this.option("lights.show_capability_badge", !0) ? d`<span class="light-badge capability" role="img" aria-label=${s(ye)}><ha-icon icon=${M}></ha-icon></span>` : u}`}</button>`;
      return Fe ? d`<article class=${`light-control${Oe ? " is-on" : ""}`} style=${`--lamp-accent:${N}`}>
            ${Kt}${this.readOnly ? u : this.inlineLightControls(e, o, fe, be, me, Bt)}
          </article>` : Kt;
    })}</div>`) : u}` : this.sidebarPanel ? u : d`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>
          ${this.hasSection("gallery") && this.tab !== "gallery" && this.tab !== "create" && ["full", "room", "gallery"].includes(a) ? d`<button aria-label=${s("gallery")} @click=${() => void this.run(() => this.openGallery())}><ha-icon icon="mdi:image-multiple"></ha-icon></button>` : u}`}
        ${this.tab === "gallery" && this.hasSection("gallery") || this.tab === "create" && this.canCreate ? Vi() : u}
        ${t && ((Dt = this.sceneOptions) == null ? void 0 : Dt.targetId) === t.id ? Ee(this.sceneOptions, d`<scene-library-gallery
          .hass=${e} .target=${t} .catalogue=${this.catalog} .images=${this.images} .snapshot=${this.snapshot}
          .detailsOnly=${!0} .roomBrowser=${!0} .requestedScene=${this.sceneOptions.scene} .sceneLink=${this.sceneOptions.link}
          .playbackOverride=${this.sceneOptions.playback} .readOnly=${this.readOnly}
          .favourites=${((Rt = this.snapshot) == null ? void 0 : Rt.favourites) ?? []} .config=${this.config}
          @scene-options-close=${() => {
      var _;
      const o = (_ = this.sceneOptions) == null ? void 0 : _.trigger;
      this.sceneOptions = void 0, o == null || o.focus();
    }}></scene-library-gallery>`) : u}
        ${n ? d`<p class="muted">${s("all_lights_on_only")}</p>` : u}
        ${t ? this.controlsTemplate(e, t) : u}
      ${t && this.lightSheet && !this.readOnly ? d`<scene-library-light-sheet .hass=${e} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours", !0) ? ((It = this.snapshot) == null ? void 0 : It.recentColours) ?? [] : []} @sheet-close=${() => {
      var o;
      this.lightSheet = "", (o = this.sheetFocus) == null || o.focus();
    }}>${this.recentScenesTemplate(e, t, !1)}</scene-library-light-sheet>` : u}
    </main>`;
    if (!this.sidebarPanel) return Ot;
    const ge = pe.find((o) => q(o.target)), Tt = (o, _) => _.length ? d`<section aria-label=${o}><h3>${o}</h3>
      ${_.map((y) => qe(y.name, te(y), y))}</section>` : u, qe = (o, _, y) => d`<button class="area-button" title=${o}
      aria-label=${o} aria-current=${(y ? y.id === (t == null ? void 0 : t.id) : !t) ? "page" : "false"}
      @click=${() => this.selectPanelTarget(y)}><ha-icon aria-hidden="true" icon=${_}></ha-icon><span class="area-name">${o}</span></button>`;
    return d`<div class="panel-layout"><nav class=${`panel-menu ${this.menuCollapsed ? "collapsed" : ""}`} aria-label=${s("scene_navigation")}>
      <button class="area-button" aria-label=${s("toggle_navigation")} title=${s("toggle_navigation")}
        aria-expanded=${!this.menuCollapsed} @click=${() => {
      this.menuCollapsed = !this.menuCollapsed;
    }}>
        <ha-icon aria-hidden="true" icon="mdi:menu"></ha-icon></button>
      <section>${qe(s("gallery"), "mdi:image-multiple")}
        ${ge ? qe(ge.name, te(ge), ge) : u}</section>
      ${Tt(s("rooms"), pe.filter((o) => o.target.area_id))}
      ${Tt(s("other_targets"), pe.filter((o) => o !== ge && !o.target.area_id))}
    </nav>${Ot}</div>`;
  }
};
Pe.properties = { hass: { attribute: !1 }, config: { attribute: !1 }, snapshot: { state: !0 }, selected: { state: !0 }, error: { state: !0 }, tab: { state: !0 }, effects: { state: !0 }, speed: { state: !0 }, brightness: { state: !0 }, baseColour: { state: !0 }, images: { state: !0 }, editScene: { state: !0 }, sceneOptions: { state: !0 }, lightSheet: { state: !0 }, lightModes: { state: !0 }, recommended: { state: !0 }, menuCollapsed: { state: !0 } }, Pe.styles = [ys, fs, qs, bs, ae`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    :host(:not([dashboard-card])) main { padding-inline:max(16px,var(--sl-spacing)) }
    .panel-layout { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:start }
    .panel-menu {
      display:grid; gap:8px; align-content:start; position:sticky; inset-block-start:0;
      box-sizing:border-box; inline-size:clamp(7rem,30cqi,14rem);
      max-block-size:calc(100dvh - var(--header-height,56px)); overflow:auto;
      border-inline-end:1px solid var(--sl-divider); padding:8px;
    }
    .panel-menu.collapsed { inline-size:61px }
    .panel-menu section { display:grid; gap:4px; min-inline-size:0 }
    .panel-menu section + section { border-block-start:1px solid var(--sl-divider); padding-block-start:8px }
    .panel-menu h3 { font:inherit; font-size:.8rem; color:var(--secondary-text-color); margin:0 10px 4px }
    .panel-menu .area-button { inline-size:100%; min-inline-size:0 }
    .panel-menu .area-button[aria-current=page] { border-color:var(--sl-accent); background:var(--sl-active) }
    .panel-menu.collapsed .area-button { justify-content:center; padding:0 }
    .panel-menu.collapsed :is(h3,.area-name) { display:none }
    @container(max-width:399px) {
      :host([sidebar-panel]) main { padding-inline:8px }
    }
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
    .room-header { margin-block:8px }
    .room-header input.header-brightness { display:block; margin-block-start:12px }
    .room-header.gradient input.header-brightness {
      background:var(--sl-brightness-paint,linear-gradient(var(--sl-accent),var(--sl-accent))) 0 0/var(--sl-fill,0%) 100% no-repeat,
        var(--addition-track-background,var(--sl-active));
    }
    .header-content { display:flex; align-items:center; gap:12px }
    .header-content.vertical { flex-direction:column; align-items:center; text-align:center }
    .header-info { flex:1; min-width:0 }
    .header-identity { display:flex; align-items:center; gap:12px; flex:1; min-width:0; cursor:pointer }
    .header-identity:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .header-content.vertical .header-identity { flex-direction:column }
    .header-info { overflow-wrap:anywhere }
    .header-info h2 { margin:0 }
    .header-actions { flex:none; flex-wrap:wrap; max-width:100%; overflow:visible }
    @container(max-width:399px) {
      .header-content:not(.vertical) { flex-wrap:wrap }
      .header-content:not(.vertical) .header-identity { flex-basis:100% }
    }
    .header-shape { flex:none; width:var(--sl-icon-size); height:var(--sl-icon-size); border-radius:var(--sl-shape-radius); display:grid; place-items:center; color:var(--header-icon-color,var(--sl-accent)); background:rgba(var(--header-icon-rgb,var(--rgb-primary-color, 3, 169, 244)),.2); background-position:center; background-size:cover }
    .header-shape.has-photo { border:2px solid var(--sl-accent) }
    .header-shape.has-photo ha-icon { background:var(--sl-scrim); color:white; border-radius:50%; padding:2px }
    main.rounded-square .header-shape { border-radius:var(--sl-radius) }
    main.compact { padding:calc(var(--sl-spacing) * .67) }
    main.spacious { padding:calc(var(--sl-spacing) * 1.5) }
    .timer { margin-block:8px }
    .timer form { display:grid; gap:8px; justify-items:start }
    .timer p { margin:0 }
    .timer select { max-inline-size:100% }
    .timer-copy { color:var(--sl-text-2); cursor:pointer }
    .timer input[name="duration"] { width:7em }
    :host([fill-container]) { height:100% }
    :host([fill-container]) main { min-height:100% }
    .header-secondary { color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .lights { display:flex; flex-wrap:wrap; gap:12px; padding:8px 0 }
    .light-groups { display:grid; gap:8px }
    .light-group { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:8px; align-items:center;
      padding:8px 12px; background:var(--sl-tile); border-radius:var(--sl-radius) }
    .light-group input { grid-column:2 / -1; width:100%; min-width:0 }
    .light-group .is-on { color:var(--sl-accent); background:var(--sl-active) }
    .effects-strip > div { flex:none }
    .effects-strip { align-items:start }
    .effects-strip > div { min-width:0; max-width:100% }
    .effects-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr)); align-items:start; gap:8px }
    .effects-grid > div { min-width:0 }
    .effects-grid button { max-width:100%; overflow-wrap:anywhere }
    .light { position:relative; min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .lights.avatars .light { min-width:72px; min-height:72px; border-radius:50% }
    .lights.mushroom { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr)) }
    .light-control { min-width:0; align-self:start; padding:10px; border:1px solid var(--sl-divider);
      border-radius:var(--sl-radius); background:var(--sl-tile); display:grid; gap:8px }
    .lights.mushroom .light { border:0; background:none; padding:0; min-width:0; min-height:44px;
      max-width:none; width:100%; display:flex; gap:8px; text-align:start; border-radius:var(--sl-radius) }
    .light-control .light-name { min-width:0; display:grid; gap:3px; overflow-wrap:anywhere }
    .light-control .lamp-icon { flex:none; width:38px; height:38px; border-radius:50%; display:grid; place-items:center;
      background:var(--sl-surface); color:var(--secondary-text-color) }
    .light-control.is-on .lamp-icon { color:var(--lamp-accent); background:color-mix(in srgb,var(--lamp-accent) 20%,var(--sl-tile)) }
    .light-control .mode-actions { display:flex; gap:6px; flex-wrap:wrap }
    .light-control .mode-actions button[aria-pressed=true] { color:var(--sl-accent); background:var(--sl-active) }
    .light-control details > summary { cursor:pointer; padding:4px 0 }
    .light-control details[open] > summary { margin-bottom:8px }
    .light-control input[type=range] { width:100%; min-width:0; --sl-brightness-paint:var(--lamp-accent) }
    .light-control:not(.is-on) input[type=range] { --sl-brightness-paint:var(--sl-muted,var(--secondary-text-color)) }
    .light-badge { position:absolute; display:grid; place-items:center; background:var(--sl-surface); border-radius:50%; width:24px; height:24px }
    .light-badge.owner { top:2px; right:2px } .light-badge.capability { bottom:2px; left:2px }
    .light-badge ha-icon { --mdc-icon-size:16px }
    .controls { display:flex; gap:12px; align-items:end; padding:12px 0 }
    .controls label { flex:1; min-width:120px; display:grid; gap:6px; color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .controls input[type=range] { height:var(--sl-control-h); border-radius:var(--sl-control-r) }
    .controls input.control-colour { width:100%; height:var(--sl-control-h); padding:4px; border-radius:var(--sl-control-r) }
    .controls-mushroom input.control-range { border-radius:999px }
    .controls-hue input.control-kelvin { --sl-range-color:#ffb35c }
    @container(max-width:499px) { .controls { flex-wrap:wrap } .controls label { flex-basis:140px } }
    .scenes { display:grid;align-items:start;grid-template-columns:repeat(auto-fill,minmax(min(100%,max(var(--sl-scene-min),var(--sl-scene-column))),1fr));gap:var(--sl-scene-gap);padding:8px 0 }
    .scene { min-width:0; max-width:100%; overflow-wrap:anywhere; text-align:center; align-content:start }
    .header-actions button.is-on { background:var(--sl-active); color:var(--sl-accent); border-color:var(--sl-accent) }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:var(--scene-tile-size,56px);height:var(--scene-tile-size,56px);border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scenes.square .scene-picture { border-radius:var(--sl-radius) }
    .scenes.mushroom .scene-tile { justify-items:stretch }
    .scenes.mushroom .scene { display:flex; justify-items:initial; align-items:center; text-align:start; width:100%; padding:8px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .scenes.mushroom .scene-picture { flex:none }
    .scenes.mushroom .scene-tile { inline-size:100% }
    :host(:not([dashboard-card])) .scenes.mushroom .scene-tile > .play-overlay {
      inset-inline-start:calc(8px + var(--scene-tile-size) / 2); top:calc(8px + var(--scene-tile-size) / 2);
    }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .scenes:not(.mushroom) .scene-tile > .tile-playback,
    .standalone-scene:not(.mushroom,.picture) > .tile-playback {
      inset-inline-end:max(4px,calc(50% - var(--scene-tile-size,56px) / 2 - 8px));
    }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .scenes .scene-tile > .play-overlay {
      left:auto; inset-inline-start:50%; top:calc(10px + var(--scene-tile-size) / 2);
      translate:-50% -50%; transform:none; display:grid; place-items:center;
    }
    :host(:dir(rtl)) .scenes .scene-tile > .play-overlay { translate:50% -50% }
    .standalone-scene > .scene { width:100% }
    .standalone-scene.mushroom > .scene { display:flex; text-align:start; align-items:center; background:var(--sl-tile); border-radius:var(--sl-radius); padding:8px }
    .standalone-scene.mushroom .scene-picture { flex:none }
    .standalone-scene.mushroom.has-play > .scene { padding-inline-end:52px }
    .standalone-scene.mushroom .play-overlay,.standalone-scene.picture .play-overlay { top:14px; left:auto; inset-inline-end:14px; transform:none }
    .standalone-scene.picture .scene-picture { width:100%;height:auto;aspect-ratio:3/2;border-radius:var(--sl-radius) }
    .recent-scenes ul { margin-block:8px; padding:0; list-style:none; flex-wrap:wrap }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
    .chip { display:inline-flex; align-items:center; gap:6px; min-height:var(--sl-chip-h); border-radius:var(--sl-chip-r); padding:0 10px; background:var(--sl-tile) }
    .chips.center { justify-content:center }
    .chips.end { justify-content:flex-end }
    .chips.justify { justify-content:space-between }
    .target-avatars .area-button ha-icon { padding:2px; border-radius:50%; background:var(--sl-active) }
    .target-dropdown summary { list-style:none }
    .target-dropdown summary::-webkit-details-marker { display:none }
    .target-dropdown summary:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .target-dropdown summary .area-name { flex:1 }
    .target-options { display:flex; flex-wrap:wrap; gap:8px; padding-block:8px }
    nav.tabs.bottom { order:10 }
    nav.tabs.icons_label_active button:not([aria-pressed=true]) span { display:none }
    nav.tabs.icons_labels button,nav.tabs.segmented button { display:flex; align-items:center; justify-content:center; gap:6px }
    nav.tabs.segmented { padding:4px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    nav.tabs.segmented button[aria-pressed=true] { border-radius:var(--sl-radius); background:var(--sl-surface) }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
    :host([dashboard-card]) {
      --sl-icon-size:var(--mush-icon-size,36px);
      --sl-icon-symbol-size:var(--mush-icon-symbol-size,calc(var(--sl-icon-size) * .667));
      --sl-scene-surface:var(--ha-card-background,var(--sl-surface));
      --sl-scene-shadow:0 2px 7px rgba(0,0,0,.12);
    }
    :host([dashboard-card][dark]) {
      --sl-scene-surface:color-mix(in srgb,var(--sl-text) 7%,var(--ha-card-background,var(--sl-surface)));
      --sl-scene-shadow:0 3px 8px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.09);
    }
    :host([ha-theme-tokens]) {
      --mush-icon-symbol-size:initial!important;
      --mush-card-primary-color:initial!important; --mush-card-secondary-color:initial!important;
      --mush-card-primary-font-weight:initial!important; --mush-card-secondary-font-weight:initial!important;
      --mush-card-primary-line-height:initial!important; --mush-card-secondary-line-height:initial!important;
      --mush-card-primary-letter-spacing:initial!important; --mush-card-secondary-letter-spacing:initial!important;
    }
    :host([dashboard-card]) header { padding:8px; }
    :host([dashboard-card]) header.none { background:none; padding:0; }
    :host([dashboard-card]) .header-shape ha-icon { --mdc-icon-size:var(--sl-icon-symbol-size) }
    :host([dashboard-card]) .header-info :is(h2,.header-secondary) {
      display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    }
    :host([dashboard-card]) .header-info h2 {
      color:var(--mush-card-primary-color,var(--sl-text)); font-size:var(--sl-title-size);
      font-weight:var(--mush-card-primary-font-weight,500); line-height:var(--mush-card-primary-line-height,20px);
      letter-spacing:var(--mush-card-primary-letter-spacing,.1px);
    }
    :host([dashboard-card]) .header-secondary {
      color:var(--mush-card-secondary-color,var(--sl-text-2)); font-size:var(--sl-sub-size);
      font-weight:var(--mush-card-secondary-font-weight,400); line-height:var(--mush-card-secondary-line-height,16px);
      letter-spacing:var(--mush-card-secondary-letter-spacing,.4px);
    }
    :host([dashboard-card]) button { touch-action:manipulation }
    :host([dashboard-card]) .header-actions button {
      display:grid; place-items:center; inline-size:var(--sl-control-h); block-size:var(--sl-control-h); padding:0;
    }
    @container(min-width:320px) {
      :host([dashboard-card]) .header-content:not(.vertical) .header-identity { flex-basis:0 }
    }
    :host([dashboard-card]) nav.tabs { flex-wrap:wrap }
    :host([dashboard-card]) .scenes.mushroom {
      grid-template-columns:repeat(auto-fill,minmax(min(100%,max(var(--sl-scene-min),var(--sl-scene-column))),1fr));
      align-items:start; padding-block:12px;
    }
    :host([dashboard-card]) .scenes.mushroom .scene {
      display:grid; align-content:start; justify-items:center; min-inline-size:0; min-block-size:92px;
      border-radius:25px; padding:9px 5px; background:var(--sl-scene-surface); box-shadow:var(--sl-scene-shadow);
    }
    :host([dashboard-card]) .scenes.mushroom .scene-tile > .play-overlay { top:calc(9px + var(--scene-tile-size) / 2) }
    :host([dashboard-card]) .scenes.mushroom .scene > span:not(.scene-picture) {
      display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;
      overflow:hidden; overflow-wrap:anywhere; text-align:center; font-size:var(--sl-sub-size); line-height:16px;
    }
    :host([dashboard-card]) .standalone-scene.mushroom .scene-picture { --scene-tile-size:var(--sl-icon-size) }
    :host([dashboard-card]) .standalone-scene.mushroom .scene { min-width:0; overflow-wrap:anywhere; }
    :host([dashboard-card]) .lights.mushroom { padding-block:12px; flex-wrap:wrap }
    :host([dashboard-card]) .lights.mushroom .light { min-width:0; max-width:100%; min-height:48px; overflow-wrap:anywhere }
    :host([dashboard-card]) .controls { flex-wrap:wrap }
    :host([dashboard-card]) .controls label { min-width:min(100%,120px) }
    :host([dashboard-card]) .controls-mushroom :is(.control-range,.control-colour) {
      margin:0; min-width:0; border:0; border-radius:var(--sl-control-r);
    }
  `];
let at = Pe;
xi("scene-library-room-view", at);
export {
  ci as $,
  u as A,
  en as B,
  Gs as C,
  ht as D,
  Xs as E,
  sn as F,
  se as G,
  ks as H,
  qs as I,
  bs as J,
  fs as K,
  L,
  tn as M,
  Us as N,
  ln as O,
  js as P,
  cn as Q,
  mn as R,
  Ci as S,
  Ti as T,
  on as U,
  te as V,
  Ss as W,
  Xe as X,
  je as Y,
  Is as Z,
  Te as _,
  ae as a,
  di as a0,
  Ee as a1,
  bn as a2,
  Qe as a3,
  an as a4,
  K as a5,
  R as a6,
  rn as a7,
  q as a8,
  Hs as a9,
  Js as aa,
  d as b,
  j as c,
  xi as d,
  Le as e,
  hn as f,
  P as g,
  $ as h,
  we as i,
  fn as j,
  Y as k,
  li as l,
  Ns as m,
  un as n,
  nn as o,
  B as p,
  gn as q,
  dn as r,
  V as s,
  ys as t,
  Vs as u,
  pn as v,
  yn as w,
  _s as x,
  vs as y,
  Zs as z
};
