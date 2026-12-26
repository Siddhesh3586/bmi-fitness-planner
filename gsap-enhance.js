/* VitalFit — "Gym Chalkboard" animation personality: REP-COUNT POP.
   Numbers and panels pop in one after another like counting reps
   (elastic back.out scale, slight chalk-stamp rotation), distinct
   from slide/fade/step personalities on other sites.
   Safe by design:
   - No GSAP (CDN fail / offline)  -> does nothing, page works as-is.
   - prefers-reduced-motion        -> does nothing.
   - Never hides content via CSS; initial states are set by GSAP only.
   - Transform/opacity only. No pinning, no scroll-jacking, no blur.
   - Never animates inputs, selects, the gauge needle, or macro bars
     (script.js owns those). Idempotent: a second run is a no-op. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__vitalFitChalkDone) return;
  window.__vitalFitChalkDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: leave the page exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  var CLEAR = "transform,opacity,visibility";
  var animated = [];

  function track(list) {
    for (var i = 0; i < list.length; i++) animated.push(list[i]);
    return list;
  }
  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function pick(sel) {
    return track(Array.prototype.slice.call(document.querySelectorAll(sel)).filter(visible));
  }

  /* One rep: pop from small + tilted to full size, chalk-stamp style. */
  function repPop(targets, opts) {
    if (!targets.length) return;
    var vars = {
      scale: 0.82,
      y: 16,
      rotation: -1.6,
      autoAlpha: 0,
      duration: 0.55,
      ease: "back.out(2.4)",
      stagger: 0.11, /* one rep at a time: 1… 2… 3… */
      clearProps: CLEAR
    };
    if (opts) for (var k in opts) vars[k] = opts[k];
    if (hasST && vars.scrollTrigger !== false) {
      vars.scrollTrigger = {
        trigger: vars.trigger || targets[0],
        start: "top 92%",
        once: true
      };
    }
    delete vars.trigger;
    gsap.from(targets, vars);
  }

  function run() {
    /* Hero: brand, headline, sub, then preset buttons as reps. */
    repPop(pick(".hero .brand, .hero h1, .hero .sub"), { scrollTrigger: false, scale: 0.9, y: 20 });
    repPop(pick(".presets button"), { scrollTrigger: false, scale: 0.6, y: 10, rotation: -4, delay: 0.35, stagger: 0.1 });

    /* Each chalkboard panel pops in on scroll. */
    pick(".card").forEach(function (card) {
      repPop([card], { trigger: card, scale: 0.965, y: 22, rotation: -0.5, duration: 0.6, ease: "back.out(1.5)" });
    });

    /* Result numbers stamped in like chalk reps: BMI first, big. */
    repPop(pick(".bmiBig"), { scale: 1.7, y: 0, rotation: -4, duration: 0.6, ease: "back.out(2)" });
    repPop(pick(".cat, .healthy"), { scale: 0.85, y: 8, delay: 0.15 });
    repPop(pick(".stat b"), { scale: 0.35, y: 6, rotation: -7, duration: 0.5, stagger: 0.13, ease: "back.out(3)" });
    repPop(pick(".macro"), { scale: 0.97, x: -16, y: 0, rotation: 0, stagger: 0.1 });
    repPop(pick("#copyBtn"), { scale: 0.9, y: 12, rotation: -1, delay: 0.1 });

    /* Workout days count in like a set list; log rows the same. */
    repPop(pick("#week .day"), { scale: 0.96, x: -20, y: 0, rotation: -0.6, stagger: 0.08 });
    repPop(pick("#logList li, .chart .empty"), { scale: 0.94, y: 12, stagger: 0.08 });
    repPop(pick("footer"), { scale: 0.95, y: 10, rotation: 0 });

    /* Safety net: anything in view still hidden after 4s is force-shown.
       Content must never stay invisible. */
    setTimeout(function () {
      animated.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var inView = r.bottom > 0 && r.top < window.innerHeight;
        if (inView && gsap.getProperty(el, "opacity") === 0) {
          gsap.set(el, { clearProps: CLEAR });
        }
      });
    }, 4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
