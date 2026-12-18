/*
 * Tasteful entrance, scroll and press motion for itmech.nz.
 *
 * Progressive enhancement:
 * - CSS hides [the reveal list] only while <html class="motion"> is set.
 * - The inline head script sets that class, and only when the visitor has
 *   not asked for reduced motion. With JS disabled the class is never set,
 *   so nothing is hidden.
 * - If this module fails to run, that script removes the class.
 * - This file only animates transform and opacity.
 *
 * Load it as a deferred module so it runs after /js/main.js, which paints
 * the "Why call us" cards this file reveals.
 */

import { animate } from "motion/mini";
import { hover, inView, press, scroll, spring, stagger } from "motion";

var EASE = [0.22, 1, 0.36, 1];
var REVEAL = [
  ".hero .eyebrow",
  ".page-hero .eyebrow",
  ".page-hero .crumbs",
  ".hero .lede",
  ".page-hero .lede",
  ".hero-actions",
  ".ticket",
  ".pride",
  ".section-head",
  ".cards .card",
  ".reasons .card",
  ".visit-grid .panel",
  ".contact-grid .panel",
  ".cta .panel",
  ".prose h2",
  ".prose h3",
  ".prose p",
  ".prose li"
].join(", ");

var HERO = [
  ".hero .eyebrow",
  ".page-hero .crumbs",
  ".page-hero .eyebrow",
  ".hero .lede",
  ".page-hero .lede",
  ".hero .hero-actions",
  ".page-hero .hero-actions",
  ".ticket"
].join(", ");

var SCROLL = [
  ".pride",
  ".section-head",
  ".cards .card",
  ".reasons .card",
  ".visit-grid .panel",
  ".contact-grid .panel",
  ".cta .panel",
  ".prose h2",
  ".prose h3",
  ".prose p"
].join(", ");

var SPRING = { stiffness: 520, damping: 36, mass: 0.7 };
var PRESS_SPRING = { stiffness: 700, damping: 40, mass: 0.55 };

var revealed = new WeakSet();
var alive = true;
var watch = [];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clearInlineMotion(el) {
  ["opacity", "transform", "translate", "scale", "rotate"].forEach(function (prop) {
    el.style[prop] = "";
  });
}

function showEverything() {
  alive = false;
  document.documentElement.classList.remove("motion", "motion-on");
  var header = document.querySelector(".site-header");
  if (header) header.classList.remove("is-scrolled");
  var bar = document.querySelector(".scroll-progress");
  if (bar) bar.remove();
  try {
    document.getAnimations().forEach(function (anim) { anim.cancel(); });
  } catch (err) { /* Older browsers without getAnimations. */ }
  var clear = function () {
    document.querySelectorAll(REVEAL).forEach(clearInlineMotion);
  };
  clear();
  window.requestAnimationFrame(clear);
}

function play(elements, options) {
  if (!alive) return;
  var list = Array.from(elements).filter(function (el) {
    return el && !revealed.has(el) && !el.closest("[hidden]");
  });
  if (!list.length) return;
  list.forEach(function (el) { revealed.add(el); });
  var distance = options.distance == null ? 12 : options.distance;
  animate(list, {
    opacity: [0, 1],
    translate: ["0px " + distance + "px", "0px 0px"]
  }, {
    duration: options.duration == null ? 0.5 : options.duration,
    ease: EASE,
    delay: stagger(options.stagger || 0)
  });
}

function springTo(el, scale, physics) {
  animate(el, { scale: String(scale) }, {
    type: spring,
    stiffness: physics.stiffness,
    damping: physics.damping,
    mass: physics.mass
  });
}

function revealHero() {
  play(document.querySelectorAll(HERO), {
    distance: 10,
    duration: 0.42,
    stagger: 0.05
  });
}

function rescueEntered() {
  if (!alive || !watch.length) return;
  var found = [];
  var still = [];
  var limit = window.innerHeight * 0.92;
  for (var i = 0; i < watch.length; i++) {
    var el = watch[i];
    if (revealed.has(el)) continue;
    var rect = el.getBoundingClientRect();
    if (rect.height === 0 || el.closest("[hidden]")) {
      still.push(el);
      continue;
    }
    var onScreen = rect.top < limit && rect.bottom > 0;
    var passed = rect.bottom <= 0;
    if (onScreen || passed) found.push(el);
    else still.push(el);
  }
  watch = still;
  if (!found.length) return;
  play(found, {
    distance: 12,
    duration: found.length > 8 ? 0.35 : 0.48,
    stagger: found.length > 8 ? 0.015 : 0.05
  });
}

function revealOnScroll() {
  var blocks = Array.from(document.querySelectorAll(SCROLL));
  if (blocks.length) {
    var queue = [];
    var queued = false;
    inView(blocks, function (el) {
      if (!alive || revealed.has(el)) return;
      queue.push(el);
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        var group = queue;
        queue = [];
        queued = false;
        play(group, { distance: 12, duration: 0.5, stagger: 0.055 });
      });
    }, { margin: "0px 0px -8% 0px" });
  }

  document.querySelectorAll(".prose ul").forEach(function (list) {
    var items = Array.from(list.querySelectorAll(":scope > li"));
    if (!items.length) return;
    inView(list, function () {
      play(items, { distance: 8, duration: 0.4, stagger: 0.035 });
    }, { margin: "0px 0px -8% 0px" });
  });

  watch = Array.from(document.querySelectorAll(SCROLL + ", .prose li"));
  rescueEntered();
  window.addEventListener("resize", rescueEntered);
  window.addEventListener("hashchange", rescueEntered);
}

function showNow(elements) {
  Array.from(elements).forEach(function (el) {
    if (!el || revealed.has(el) || el.closest("[hidden]")) return;
    revealed.add(el);
    el.style.opacity = "1";
    el.style.translate = "0px 0px";
  });
}

function revealOnFocus() {
  document.addEventListener("focusin", function (event) {
    if (!alive) return;
    var node = event.target;
    if (!node || !node.closest) return;
    var item = node.closest(".prose li");
    if (item && item.parentElement) {
      showNow(item.parentElement.querySelectorAll(":scope > li"));
      return;
    }
    var block = node.closest(REVEAL);
    if (block) showNow([block]);
  });
}

function bindPress(selector, hovered, pressed) {
  hover(selector, function (el) {
    if (!alive) return;
    springTo(el, hovered, SPRING);
    return function () {
      if (!alive) return;
      springTo(el, 1, SPRING);
    };
  });
  press(selector, function (el) {
    if (!alive) return;
    springTo(el, pressed, PRESS_SPRING);
    return function () {
      if (!alive) return;
      springTo(el, el.matches(":hover") ? hovered : 1, SPRING);
    };
  });
}

function bindGestures() {
  bindPress(".btn, .call", 1.028, 0.972);
  bindPress(".card-link", 1.015, 0.986);
}

function bindChrome() {
  var header = document.querySelector(".site-header");
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  scroll(function (progress) {
    if (!alive) return;
    bar.style.transform = "scaleX(" + progress + ")";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    rescueEntered();
  });
}

function start() {
  if (prefersReducedMotion()) {
    document.documentElement.classList.remove("motion");
    return;
  }
  document.documentElement.classList.add("motion", "motion-on");
  var media = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (media.addEventListener) {
    media.addEventListener("change", function () {
      if (media.matches) showEverything();
    });
  }
  revealOnFocus();
  revealHero();
  revealOnScroll();
  bindGestures();
  bindChrome();
}

try {
  start();
} catch (err) {
  showEverything();
  console.error(err);
}
