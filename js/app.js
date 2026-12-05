/* ======================= KAMINSSSKYI — логіка ======================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => n.toLocaleString("uk-UA").replace(/ /g, " ") + " ₴";
const byId = id => PRODUCTS.find(p => p.id === id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CART_KEY = "kaminssskyi-cart";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canAnimate = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined" && !reduced;
if (canAnimate) document.documentElement.classList.add("js-anim");

let lenis = null;
let cart = loadCart();

/* ===================== Товари ===================== */
const available = () => PRODUCTS.filter(p => !p.sold);

function priceHTML(p, cls) {
  return p.price
    ? `<span class="${cls}">${money(p.price)}</span>`
    : `<span class="${cls} ${cls}--ask">Ціна в Telegram</span>`;
}

function renderProducts() {
  const cards = PRODUCTS.map(p => `
    <article class="card${p.sold ? " is-sold" : ""}" data-open="${p.id}" tabindex="0" aria-label="${esc(p.brand + " " + p.name)}">
      <div class="card__media" data-clip>
        <img class="card__img" src="${p.photos[0]}" alt="${esc(p.brand + " — " + p.name)}" loading="lazy">
        ${p.photos[1] ? `<img class="card__img card__img--alt" src="${p.photos[1]}" alt="" loading="lazy">` : ""}
        <span class="card__tag${p.sold ? " card__tag--sold" : ""}">${p.sold ? "Продано" : "1 шт."}</span>
      </div>
      <div class="card__body">
        <div>
          <p class="card__brand">${esc(p.brand)}</p>
          <h3 class="card__name">${esc(p.name)}</h3>
        </div>
        ${priceHTML(p, "card__price")}
        <div class="card__meta">
          <span class="chip">Розмір: ${esc(p.size || "уточнюйте")}</span>
          ${p.condition ? `<span class="chip">Стан: ${esc(p.condition)}</span>` : ""}
        </div>
      </div>
    </article>`).join("");

  const tgCard = `
    <a class="card--tg" href="${SHOP.channel}" target="_blank" rel="noopener" data-reveal>
      <div>
        <h3>Нові речі <em>спершу</em> в каналі</h3>
        <p>Продане видаляється, а свіжі позиції з'являються в Telegram раніше, ніж тут.</p>
      </div>
      <span class="arrow">↗</span>
    </a>`;

  $("#productsGrid").innerHTML = cards + tgCard;
  $("#stockCount").textContent = String(available().length).padStart(2, "0");
  const n = available().length, m10 = n % 10, m100 = n % 100;
  $("#stockWord").textContent = (m10 === 1 && m100 !== 11) ? "позиція" : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? "позиції" : "позицій";
}

/* ===================== Картка товару ===================== */
let current = null;

function openProduct(id) {
  const p = byId(id);
  if (!p) return;
  current = { p, idx: 0 };
  renderDetail();
  openLayer($("#productModal"));
}

function renderDetail() {
  const { p, idx } = current;
  const inCart = cart.includes(p.id);
  $("#productDetail").innerHTML = `
    <div class="pd__gallery">
      <div class="pd__main"><img src="${p.photos[idx]}" alt="${esc(p.brand + " — " + p.name + ", фото " + (idx + 1))}"></div>
      ${p.photos.length > 1 ? `<div class="pd__thumbs">${p.photos.map((ph, i) =>
        `<button class="pd__thumb${i === idx ? " is-active" : ""}" data-thumb="${i}" aria-label="Фото ${i + 1}"><img src="${ph}" alt=""></button>`).join("")}</div>` : ""}
    </div>
    <div class="pd__info">
      <div>
        <p class="pd__brand">${esc(p.brand)}${p.type ? " · " + esc(p.type) : ""}</p>
        <h3 class="pd__name">${esc(p.name)}</h3>
      </div>
      ${priceHTML(p, "pd__price")}
      <div class="pd__specs">
        <div><span>Розмір</span><b>${esc(p.size || "Уточнюйте")}</b></div>
        <div><span>Стан</span><b>${esc(p.condition || "Уточнюйте")}</b></div>
        <div><span>Наявність</span><b>${p.sold ? "Продано" : "1 шт."}</b></div>
      </div>
      <p class="pd__desc">${esc(p.desc)}</p>
      <div class="pd__actions">
        ${p.sold
          ? `<button class="btn btn--light" disabled><span>Продано</span></button>`
          : `<a class="btn btn--light" href="https://t.me/${SHOP.manager}" target="_blank" rel="noopener" data-order="${p.id}"><span>Замовити в Telegram</span></a>
             <button class="btn btn--line" data-cart-toggle="${p.id}"><span>${inCart ? "Прибрати з кошика" : "Додати в кошик"}</span></button>`}
        <p class="pd__note">Текст замовлення скопіюється — встав його в чат з @${SHOP.manager}</p>
      </div>
    </div>`;
}

/* ===================== Кошик ===================== */
function loadCart() {
  try {
    return (JSON.parse(localStorage.getItem(CART_KEY)) || []).filter(id => { const p = byId(id); return p && !p.sold; });
  } catch { return []; }
}
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} }

function toggleCart(id) {
  if (cart.includes(id)) {
    cart = cart.filter(x => x !== id);
  } else {
    cart.push(id);
    const c = $("#cartCount");
    c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    toast("Додано в кошик");
  }
  saveCart();
  renderCart();
}

function renderCart() {
  const items = cart.map(byId);
  $("#cartCount").textContent = items.length;
  const known = items.filter(p => p.price).reduce((s, p) => s + p.price, 0);
  const unknown = items.some(p => !p.price);
  $("#cartTotal").textContent = !items.length ? money(0)
    : (known ? money(known) : "") + (unknown ? (known ? " + уточнити" : "Уточнити") : "");
  $("#orderCart").classList.toggle("is-disabled", !items.length);

  $("#cartItems").innerHTML = items.length
    ? items.map(p => `
      <div class="citem">
        <img src="${p.photos[0]}" alt="">
        <div>
          <p class="citem__brand">${esc(p.brand)}</p>
          <p class="citem__name">${esc(p.name)}</p>
          <p class="citem__meta">Розмір: ${esc(p.size || "уточнюйте")}</p>
        </div>
        <div>
          <p class="citem__price">${p.price ? money(p.price) : "—"}</p>
          <button class="citem__rm" data-rm="${p.id}">Прибрати</button>
        </div>
      </div>`).join("")
    : `<div class="cart-empty"><p>Кошик порожній</p><a class="btn btn--dark" href="#shop"><span>До наявності</span></a></div>`;
}

/* ===================== Замовлення через Telegram ===================== */
function orderText(items) {
  const lines = items.map(p => `• ${p.brand} — ${p.name}${p.size ? ` (${p.size})` : ""}${p.price ? ` — ${money(p.price)}` : ""}`);
  return `Привіт! Хочу замовити з сайту KAMINSSSKYI:\n${lines.join("\n")}`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch {}
  const ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
  document.body.appendChild(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  ta.remove();
  return ok;
}

async function order(items) {
  const ok = await copyText(orderText(items));
  toast(ok ? "Текст замовлення скопійовано — встав його в чат" : "Напиши в чат, яку річ хочеш замовити");
}

/* ===================== Шари: модалка, кошик, меню ===================== */
const menu = $("#menu"), burger = $("#burger");

function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start();
  document.body.classList.toggle("locked", on);
}
function openLayer(el) {
  el.classList.add("is-open");
  el.setAttribute("aria-hidden", "false");
  if (el.id === "cartDrawer") $("#overlay").classList.add("is-on");
  lockScroll(true);
}
function closeLayers() {
  $$(".modal.is-open, .drawer.is-open").forEach(el => { el.classList.remove("is-open"); el.setAttribute("aria-hidden", "true"); });
  $("#overlay").classList.remove("is-on");
  if (!menu.classList.contains("is-open")) lockScroll(false);
}
function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-hidden", String(!open));
  burger.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  lockScroll(open);
}

function goTo(hash) {
  const target = hash === "#top" ? 0 : $(hash);
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
  else target.scrollIntoView({ behavior: "smooth" });
}

let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-on"), 2600);
}

/* ===================== Обробники ===================== */
document.addEventListener("click", e => {
  const anchor = e.target.closest('a[href^="#"]');
  if (anchor) {
    e.preventDefault();
    const hash = anchor.getAttribute("href");
    const wasLayer = menu.classList.contains("is-open") || $(".drawer.is-open, .modal.is-open");
    if (menu.classList.contains("is-open")) setMenu(false);
    closeLayers();
    setTimeout(() => goTo(hash), wasLayer ? 350 : 0);
    return;
  }
  const t = e.target;
  const thumb = t.closest("[data-thumb]");
  if (thumb) { current.idx = Number(thumb.dataset.thumb); renderDetail(); return; }
  const orderBtn = t.closest("[data-order]");
  if (orderBtn) { if (orderBtn.dataset.order === "cart") order(cart.map(byId)); else order([byId(orderBtn.dataset.order)]); return; }
  const cartBtn = t.closest("[data-cart-toggle]");
  if (cartBtn) { toggleCart(cartBtn.dataset.cartToggle); renderDetail(); return; }
  const rm = t.closest("[data-rm]");
  if (rm) { toggleCart(rm.dataset.rm); return; }
  const open = t.closest("[data-open]");
  if (open) { openProduct(open.dataset.open); return; }
  if (t.closest("[data-close]") || t.classList.contains("modal") || t.id === "overlay") closeLayers();
});

$("#productsGrid").addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches(".card")) { e.preventDefault(); openProduct(e.target.dataset.open); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeLayers(); if (menu.classList.contains("is-open")) setMenu(false); }
});
$("#cartOpen").addEventListener("click", () => { if (menu.classList.contains("is-open")) setMenu(false); openLayer($("#cartDrawer")); });
burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));

/* ===================== Великі слова на всю ширину ===================== */
function fitAll() {
  $$("[data-fit]").forEach(el => {
    const box = el.parentElement, cs = getComputedStyle(box);
    const width = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.width = "max-content";
    el.style.fontSize = "100px";
    const natural = el.getBoundingClientRect().width;
    el.style.width = "";
    el.style.fontSize = (100 * width / natural) + "px";
  });
}

/* ===================== Анімації ===================== */
function splitChars(el) {
  el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c}</span>`).join("");
}
function splitWords(el, cls) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        const outer = document.createElement("span"); outer.className = cls;
        const inner = document.createElement("span"); inner.textContent = part;
        outer.appendChild(inner); frag.appendChild(outer);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el);
}

function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Плавний скрол
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  // Розбивка тексту
  $$(".hero .word").forEach(splitChars);
  $$("[data-split]").forEach(el => splitWords(el, "sw"));
  $$("[data-words]").forEach(el => splitWords(el, "wd"));

  // Початкові стани
  gsap.set(".hero__img", { scale: 1.25 });
  gsap.set(".hero__title .line > span", { y: 0, yPercent: 110 });
  gsap.set(".hero .word .ch", { y: 0, yPercent: 105 });
  gsap.set("[data-hero]", { y: 30, opacity: 0 });

  // Головний екран: паралакс при скролі
  const heroST = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__media", { yPercent: 18, ease: "none", scrollTrigger: heroST });
  gsap.to(".hero__content", { y: -100, opacity: 0, ease: "none", scrollTrigger: { ...heroST, end: "70% top" } });
  gsap.to(".hero__word-wrap", { yPercent: 40, opacity: .2, ease: "none", scrollTrigger: heroST });

  // Заголовки по словах
  $$("[data-split]").forEach(el => {
    gsap.fromTo($$(".sw > span", el), { y: 0, yPercent: 110 }, {
      yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 85%" }
    });
  });

  // Текст «Про нас» засвічується під час скролу
  $$("[data-words]").forEach(el => {
    gsap.fromTo($$(".wd", el), { opacity: 0.15 }, {
      opacity: 1, ease: "none", stagger: 0.05,
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: true }
    });
  });

  // Поява блоків
  $$("[data-reveal]").forEach(el => {
    gsap.fromTo(el, { y: 30, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.2, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 90%" }
    });
  });

  // Фото відкриваються «шторкою»
  $$("[data-clip]").forEach(el => {
    const inner = el.querySelector("[data-inner]") || el.querySelector(".card__img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%" } });
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out" });
    if (inner) tl.fromTo(inner, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "expo.out", clearProps: "transform" }, 0);
  });

  // Колаж відправок рухається з різною швидкістю
  $$("[data-speed]").forEach(el => {
    gsap.to(el, {
      yPercent: Number(el.dataset.speed) * 2, ease: "none",
      scrollTrigger: { trigger: ".ships", start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  // Біжучий рядок прискорюється від швидкості скролу
  const loop = gsap.to("#marqueeTrack", { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate(self) {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
      gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true });
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 });
    }
  });

  // Шапка ховається при скролі вниз
  const header = $("#header");
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", self.direction === 1 && y > 400);
    }
  });

  // «Магнітні» кнопки — тільки для миші
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-magnetic]").forEach(b => {
      const bx = gsap.quickTo(b, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      const by = gsap.quickTo(b, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      b.addEventListener("mousemove", e => {
        const r = b.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * 0.25);
        by((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener("mouseleave", () => { bx(0); by(0); });
    });
  }

  runLoader(playIntro);
}

/* Прелоадер показує справжній прогрес завантаження фото й шрифтів */
function runLoader(done) {
  const urls = [
    matchMedia("(max-width: 700px)").matches ? "images/hero-mobile.jpg" : "images/hero.jpg",
    "images/rack.jpg",
    ...PRODUCTS.map(p => p.photos[0])
  ];
  const total = urls.length + 1;
  let loaded = 0, finished = false;
  const counter = { v: 0 };
  const countEl = $("#loaderCount"), bar = $("#loaderBar");
  const show = () => { countEl.textContent = Math.round(counter.v); bar.style.width = counter.v + "%"; };
  const finish = () => { if (!finished) { finished = true; done(); } };
  const step = () => {
    loaded = Math.min(total, loaded + 1);
    gsap.to(counter, {
      v: loaded / total * 100, duration: 0.7, ease: "power2.out", overwrite: true, onUpdate: show,
      onComplete: () => { if (loaded >= total) finish(); }
    });
  };
  urls.forEach(u => { const im = new Image(); im.onload = im.onerror = step; im.src = u; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(step);
  setTimeout(() => { loaded = total; gsap.to(counter, { v: 100, duration: 0.4, overwrite: true, onUpdate: show, onComplete: finish }); }, 7000);
}

function playIntro() {
  fitAll();
  ScrollTrigger.refresh();
  const tl = gsap.timeline({ onComplete: () => lenis.start() });
  tl.to(".loader__count, .loader__top", { yPercent: -40, opacity: 0, duration: 0.6, ease: "power3.in" })
    .to("#loader", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, "-=0.15")
    .set("#loader", { display: "none" })
    .to(".hero__img", { scale: 1, duration: 2.4, ease: "expo.out" }, "-=0.75")
    .to(".hero__title .line > span", { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.1 }, "<0.15")
    .to(".hero .word .ch", { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.035 }, "<0.1")
    .to("[data-hero]", { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: 0.08 }, "<0.3");
}

/* ===================== Старт ===================== */
$("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();

if (canAnimate) {
  initAnimations();
} else {
  $("#loader").remove();
  fitAll();
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { fitAll(); if (canAnimate) ScrollTrigger.refresh(); }, 150);
});
if (document.fonts) document.fonts.ready.then(() => { fitAll(); if (canAnimate) ScrollTrigger.refresh(); });
