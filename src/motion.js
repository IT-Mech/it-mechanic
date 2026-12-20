/*
 * Noticeable, still-credible motion for itmech.nz.
 *
 * Progressive enhancement:
 * - CSS hides reveal targets only while <html class="motion"> is set.
 * - The inline head script sets that class, and only when the visitor has
 *   not asked for reduced motion. With JS disabled the class is never set,
 *   so nothing is hidden.
 * - The hero logo and h1 are never hidden, so they stay paintable for LCP.
 * - If this module fails to run, the head script removes .motion.
 * - Only compositor properties are animated: translate, scale, rotate,
 *   transform, opacity, and (via --line) scaleX on the heading rules.
 *
 * Load it as a deferred module so it runs after /js/main.js, which paints
 * the "Why call us" cards this file reveals.
 */

import { animate } from "motion/mini";
import { hover, inView, press, scroll, spring } from "motion";

var REVEAL = [
  ".hero .eyebrow",
  ".page-hero .eyebrow",
  ".page-hero .crumbs",
  ".hero .lede",
  ".page-hero .lede",
  ".hero-actions",
  ".ticket",
  ".pride",
  ".consult-panel",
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

var MASKS = ".mask-reveal > :is(.eyebrow, .crumbs, .lede)";

var SCROLL = [
  ".pride",
  ".consult-panel",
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

var REST = { scale: 1, translate: "0px 0px" };
var SPRING = { stiffness: 520, damping: 36, mass: 0.7 };
var PRESS_SPRING = { stiffness: 700, damping: 40, mass: 0.55 };
var REVEAL_SPRING = { stiffness: 480, damping: 30, mass: 0.66 };
var TICKET_SPRING = { stiffness: 640, damping: 34, mass: 0.55 };

var revealed = new WeakSet();
var alive = true;
var watch = [];
var finePointer = false;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clearInlineMotion(el) {
  ["opacity", "transform", "translate", "scale", "rotate", "clipPath"].forEach(function (prop) {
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
    document.querySelectorAll(".hero-logo, .hero-glow, .section-head h2, .prose h2, .consult-copy h2, .card-link").forEach(function (el) {
      el.style.transform = "";
      el.style.removeProperty("--line");
      el.style.removeProperty("--sx");
      el.style.removeProperty("--sy");
    });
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
  var physics = options.physics || REVEAL_SPRING;
  var step = options.stagger == null ? 0.06 : options.stagger;
  if (list.length > 8 && options.stagger == null) step = 0.028;
  list.forEach(function (el, index) {
    revealed.add(el);
    var distance = options.distance || "32px";
    var scaleFrom = options.scale == null ? 0.96 : options.scale;
    if (el.classList.contains("pride")) scaleFrom = 1;
    animate(el, {
      opacity: [0, 1],
      translate: ["0 " + distance, "0 0"],
      scale: [scaleFrom, 1]
    }, {
      type: spring,
      stiffness: physics.stiffness,
      damping: physics.damping,
      mass: physics.mass,
      delay: step * index + (options.delay || 0)
    });
  });
}

function springTo(el, props, physics) {
  animate(el, props, {
    type: spring,
    stiffness: physics.stiffness,
    damping: physics.damping,
    mass: physics.mass
  });
}

function inSight(el) {
  var rect = el.getBoundingClientRect();
  return rect.height > 0 && rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
}

function revealHero() {
  play(document.querySelectorAll(MASKS), {
    distance: "120%",
    scale: 1,
    physics: { stiffness: 520, damping: 33, mass: 0.6 },
    stagger: 0.08
  });
  play(document.querySelectorAll(".hero .hero-actions, .page-hero .hero-actions"), {
    distance: "32px",
    scale: 0.96,
    physics: { stiffness: 540, damping: 32, mass: 0.58 },
    delay: 0.14
  });
  revealTicket();
}

function revealTicket() {
  var ticket = document.querySelector(".ticket");
  if (!ticket) return;
  var options = {
    distance: "36px",
    scale: 0.94,
    physics: TICKET_SPRING,
    stagger: 0
  };
  if (inSight(ticket)) {
    play([ticket], options);
    return;
  }
  inView(ticket, function () {
    play([ticket], options);
  }, { margin: "0px 0px 10% 0px" });
}

function rescueEntered() {
  if (!alive || !watch.length) return;
  var found = [];
  var still = [];
  var limit = window.innerHeight * 0.96;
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
    distance: "32px",
    scale: 0.96,
    physics: found.length > 8
      ? { stiffness: 520, damping: 34, mass: 0.6 }
      : REVEAL_SPRING,
    stagger: found.length > 8 ? 0.02 : 0.045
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
        play(group, {
          distance: "32px",
          scale: 0.96,
          physics: REVEAL_SPRING,
          stagger: group.length > 6 ? 0.04 : 0.07
        });
      });
    }, { margin: "0px 0px 12% 0px" });
  }

  document.querySelectorAll(".prose ul").forEach(function (list) {
    var items = Array.from(list.querySelectorAll(":scope > li"));
    if (!items.length) return;
    inView(list, function () {
      play(items, {
        distance: "28px",
        scale: 0.97,
        physics: REVEAL_SPRING,
        stagger: 0.04
      });
    }, { margin: "0px 0px 12% 0px" });
  });

  watch = Array.from(document.querySelectorAll(SCROLL + ", .prose li, .ticket"));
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
    el.style.scale = "1";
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

function bindPointer(selector, hovered, pressed) {
  if (finePointer) {
    hover(selector, function (el) {
      if (!alive) return;
      springTo(el, hovered, SPRING);
      return function () {
        if (!alive) return;
        springTo(el, REST, SPRING);
      };
    });
  }
  press(selector, function (el) {
    if (!alive) return;
    springTo(el, pressed, PRESS_SPRING);
    return function () {
      if (!alive) return;
      var over = finePointer && el.matches(":hover");
      springTo(el, over ? hovered : REST, SPRING);
    };
  });
}

function bindGestures() {
  bindPointer(
    ".btn, .call",
    { scale: 1.03, translate: "0px 0px" },
    { scale: 0.968, translate: "0px 1px" }
  );
  bindPointer(
    ".card-link",
    { scale: 1.02, translate: "0px -5px" },
    { scale: 0.972, translate: "0px 3px" }
  );
}

function bindCardSheen() {
  if (!finePointer) return;
  document.querySelectorAll(".card-link").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      if (!alive) return;
      var rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dx = event.clientX - rect.left - rect.width / 2;
      var dy = event.clientY - rect.top - rect.height / 2;
      var maxX = rect.width * 0.22;
      var maxY = rect.height * 0.28;
      if (dx > maxX) dx = maxX;
      if (dx < -maxX) dx = -maxX;
      if (dy > maxY) dy = maxY;
      if (dy < -maxY) dy = -maxY;
      card.style.setProperty("--sx", dx.toFixed(1) + "px");
      card.style.setProperty("--sy", dy.toFixed(1) + "px");
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--sx", "0px");
      card.style.setProperty("--sy", "0px");
    });
  });
}

function drawLine(heading) {
  heading.style.setProperty("--line", "0");
  try {
    var anim = heading.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      {
        duration: 680,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
        pseudoElement: "::after",
        delay: 90
      }
    );
    anim.onfinish = function () {
      heading.style.setProperty("--line", "1");
      anim.cancel();
    };
  } catch (err) {
    heading.style.setProperty("--line", "1");
  }
}

function bindAccentLines() {
  document.querySelectorAll(".section-head h2, .prose h2, .consult-copy h2").forEach(function (heading) {
    var seen = false;
    var locked = false;
    scroll(function (progress) {
      if (!alive || locked) return;
      if (!seen) {
        seen = true;
        if (progress >= 0.98) {
          locked = true;
          drawLine(heading);
          return;
        }
      }
      heading.style.setProperty("--line", progress.toFixed(4));
    }, {
      target: heading,
      offset: ["start 90%", "start 60%"]
    });
  });
}

function bindHeroParallax() {
  var hero = document.querySelector(".hero, .page-hero");
  if (!hero) return;
  var logo = hero.querySelector(".hero-logo");
  var glow = hero.querySelector(".hero-glow");
  scroll(function (progress) {
    if (!alive) return;
    var glowY = (-68 * progress).toFixed(2);
    if (glow) glow.style.transform = "translate3d(0, " + glowY + "px, 0)";
    if (logo) logo.style.transform = "translate3d(0, " + (-44 * progress).toFixed(2) + "px, 0)";
  }, {
    target: hero,
    offset: ["start start", "end start"]
  });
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
  finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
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
  bindAccentLines();
  bindHeroParallax();
  bindGestures();
  bindCardSheen();
  bindChrome();
}

try {
  start();
} catch (err) {
  showEverything();
  console.error(err);
}
