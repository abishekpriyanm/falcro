"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { createBird, LOGO_POSE, MARK_CX, MARK_CY, MARK_H, type BirdPose, type TrailPoint } from "@/lib/bird";
import { along, RING_AT, ringIntro, type Key } from "@/lib/intro";

gsap.registerPlugin(useGSAP);

/*
  The opening, once per visit. The logo builds itself, its ring becomes the ring of the hero, and its bird flies one loop
  around that ring and lands in the menu's logo.
  - The cover is gone within 3 seconds, counted from the first paint. The flight that follows never blocks the page.
  - Any tap, scroll or key ends it: the page opens, and the bird goes straight to the menu's logo.
  - lib/intro.ts decides in <head> whether it plays at all. Not playing it needs nothing from here.
*/
const COVER = 3; // s, the longest the page stays covered
const FLIGHT = 3.5; // s

type Box = { x: number; y: number; size: number }; // where the logo picture's (255, 215) is, and the picture's height

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  const s = r.height / MARK_H;
  return { x: r.left + MARK_CX * s, y: r.top + MARK_CY * s, size: r.height };
};

// One loop: in from the bottom left close to us, along under the ring, up its right side, away behind its top, forward
// through the middle, and home. Yaw past 90 is the bird flying to the left.
function route(home: Box): Key[] {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const ring = ringIntro.hero ?? { x: W / 2, y: H / 2, a: W * 0.4, b: H * 0.35 };
  const { x, y, a, b } = ring;
  const end = { t: FLIGHT, ...home, yaw: 0, climb: 0, roll: 0, tilt: 0 };
  if (W < 640)
    return [
      { t: 0, x: -W * 0.5, y: H * 0.93, size: H * 0.36, yaw: -14, climb: 10, roll: 12, tilt: 12 },
      { t: 0.75, x: W * 0.42, y: H * 0.79, size: H * 0.27, yaw: 14, climb: 16, roll: -10, tilt: 14 },
      { t: 1.4, x: W * 0.83, y: H * 0.5, size: H * 0.175, yaw: 52, climb: 44, roll: -26, tilt: 14 },
      { t: 1.95, x: x + a * 0.92, y: y - b * 0.62, size: H * 0.105, yaw: 112, climb: 34, roll: -30, tilt: 12 },
      { t: 2.4, x: x + a * 0.22, y: y - b * 0.96, size: H * 0.082, yaw: 172, climb: -6, roll: -14, tilt: 12 },
      { t: 2.8, x: x - a * 0.16, y: y - b * 0.06, size: H * 0.08, yaw: 204, climb: -8, roll: 8, tilt: 12 },
      { t: 3.14, x: home.x + W * 0.13, y: home.y + 44, size: home.size * 1.45, yaw: 138, climb: 26, roll: 16, tilt: 12 },
      end,
    ];
  return [
    { t: 0, x: -W * 0.2, y: y + b * 0.98, size: H * 0.62, yaw: -14, climb: 4, roll: 14, tilt: 12 },
    { t: 0.8, x: x - a * 0.22, y: y + b * 0.86, size: H * 0.4, yaw: 10, climb: 6, roll: -8, tilt: 16 },
    { t: 1.4, x: x + a * 0.62, y: y + b * 0.42, size: H * 0.29, yaw: 40, climb: 32, roll: -26, tilt: 16 },
    { t: 1.9, x: x + a * 0.92, y: y - b * 0.56, size: H * 0.2, yaw: 104, climb: 40, roll: -34, tilt: 12 },
    { t: 2.35, x: x + a * 0.36, y: y - b * 0.98, size: H * 0.145, yaw: 168, climb: -2, roll: -18, tilt: 12 },
    { t: 2.78, x: x - a * 0.14, y: y - b * 0.68, size: H * 0.12, yaw: 206, climb: -10, roll: 12, tilt: 14 },
    { t: 3.16, x: home.x + Math.min(150, W * 0.11), y: home.y + 58, size: home.size * 1.9, yaw: 140, climb: 22, roll: 18, tilt: 12 },
    end,
  ];
}
// When the bird is further away than the ring (seconds into the flight).
const BEHIND = [1.92, 2.66];

export default function Intro() {
  const [over, setOver] = useState(false);
  const cover = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = document.documentElement;
      const mark = cover.current?.querySelector(".intro-mark");
      const homeMark = document.querySelector("[data-home-mark]");
      if (!root.classList.contains("intro-on") || !mark || !homeMark || !canvas.current || !contextSafe) {
        setOver(true);
        return;
      }
      root.classList.add("intro-live");

      const c = canvas.current;
      let cancelled = false;
      let bird: ReturnType<typeof createBird> = null;
      let phase: "cover" | "flight" | "home" = "cover";
      const start = boxOf(mark);
      const pose: BirdPose = { ...start, ...LOGO_POSE, alpha: 0 };
      const clock = { t: 0 };
      let keys: Key[] = [];
      let trail: (TrailPoint & { at: number })[] = [];
      let lastWing = 0;
      let lastAt = 0;

      ringIntro.k = 0;
      ringIntro.alpha = 0;
      const s = start.size / MARK_H;
      ringIntro.logo = { x: start.x + (RING_AT.x - MARK_CX) * s, y: start.y + (RING_AT.y - MARK_CY) * s, scale: s };
      const ring = () => ringIntro.redraw?.();
      ring();

      const draw = () => {
        if (!bird) return;
        const now = performance.now() / 1000;
        const dt = Math.min(0.05, now - lastAt) || 0.016;
        if (keys.length) Object.assign(pose, along(keys, clock.t));
        // the wing tips trail behind the beat
        const bend = Math.max(-42, Math.min(42, ((lastWing - pose.wing) / dt) * 0.075));
        pose.bend += (bend - pose.bend) * Math.min(1, dt * 16);
        if (pose.wing < 1) pose.bend = 0;
        lastWing = pose.wing;
        lastAt = now;
        trail = trail.filter((p) => now - p.at < 0.85);
        if (phase !== "cover" && pose.lit > 0.4) trail.push({ x: pose.x, y: pose.y + pose.size * 0.06, w: 0, a: 0, at: now });
        trail.forEach((p) => {
          const age = 1 - (now - p.at) / 0.85;
          p.w = 0.3 + age * Math.min(2.2, pose.size * 0.012);
          p.a = age * age * 0.5 * pose.lit;
        });
        bird.draw(pose, trail);
      };

      const beat = (tl: gsap.core.Timeline, at: number, len: number, down = 112, up = 36) =>
        tl.to(pose, { wing: down, duration: len * 0.44, ease: "sine.inOut" }, at).to(pose, { wing: up, duration: len * 0.56, ease: "sine.inOut" }, at + len * 0.44);

      const landed = contextSafe(() => {
        root.classList.remove("bird-away");
        root.classList.add("bird-home");
        gsap.to(pose, { alpha: 0, duration: 0.3, delay: 0.12, onUpdate: draw, onComplete: () => setOver(true) });
        stopListening();
      });

      // Opens the page. The ring goes back to its own layer, and the headline comes in.
      const uncover = () => {
        root.classList.remove("intro-on");
        ringIntro.k = 1;
        ringIntro.alpha = 1;
        ring();
      };

      const fly = contextSafe(() => {
        phase = "flight";
        clock.t = 0;
        trail = [];
        keys = route(boxOf(homeMark));
        Object.assign(pose, { alpha: 1, lit: 1, tail: 0, wing: 50 });
        const tl = gsap.timeline({ onUpdate: draw, onComplete: landed });
        tl.to(clock, { t: FLIGHT, duration: FLIGHT, ease: "none" }, 0);
        beat(tl, 0, 0.46, 116, 32);
        beat(tl, 0.46, 0.46, 114, 34);
        beat(tl, 0.92, 0.48, 108, 46);
        tl.to(pose, { wing: 68, duration: 0.4, ease: "sine.out" }, 1.4) // the glide
          .to(pose, { wing: 60, duration: 0.9, ease: "sine.inOut" }, 1.8)
          .to(pose, { wing: 84, duration: 0.2, ease: "sine.inOut" }, 2.72)
          .to(pose, { wing: 40, duration: 0.24, ease: "sine.inOut" }, 2.92) // brakes
          .to(pose, { wing: 0, duration: 0.34, ease: "sine.out" }, 3.16)
          .to(pose, { tail: -10, duration: 0.5, ease: "sine.inOut" }, 1.3)
          .to(pose, { tail: 0, duration: 0.5, ease: "sine.inOut" }, 2.9)
          .to(pose, { lit: 0, duration: 0.3, ease: "sine.in" }, 3.18)
          .set(c, { zIndex: 30 }, 0)
          .set(c, { zIndex: 0 }, BEHIND[0])
          .set(c, { zIndex: 50 }, BEHIND[1]);
        return tl;
      });

      let master: gsap.core.Timeline | null = null;

      // The visitor has touched something: open the page at once, and bring the bird home by the shortest way.
      const hurry = contextSafe(() => {
        if (phase === "home") return;
        const covered = phase === "cover";
        phase = "home";
        stopListening();
        master?.kill();
        gsap.killTweensOf([pose, clock, c, ringIntro]);
        if (covered) {
          gsap.set(light.current, { autoAlpha: 0 });
          gsap.to(ringIntro, { k: 1, alpha: 1, duration: 0.55, ease: "power3.out", onUpdate: ring, onComplete: uncover });
          gsap.to(cover.current, { autoAlpha: 0, duration: 0.3, ease: "power1.out" });
        }
        if (!bird || pose.alpha < 0.05) {
          root.classList.remove("bird-away");
          if (!covered) setOver(true);
          else gsap.delayedCall(0.6, () => setOver(true));
          return;
        }
        const home = boxOf(homeMark);
        const { x, y, size, yaw, climb, roll, tilt } = pose;
        const far = yaw > 180;
        const left = home.x < x;
        keys = [
          { t: 0, x, y, size, yaw, climb, roll, tilt },
          { t: 0.4, x: x + (home.x - x) * 0.72, y: y + (home.y - y) * 0.6, size: Math.sqrt(size * home.size), yaw: far ? 214 : left ? 136 : 40, climb: 24, roll: -14, tilt: 12 },
          { t: 0.8, ...home, yaw: far ? 360 : 0, climb: 0, roll: 0, tilt: 0 },
        ];
        clock.t = 0;
        c.style.zIndex = "62";
        const tl = gsap.timeline({ onUpdate: draw, onComplete: landed });
        tl.to(clock, { t: 0.8, duration: 0.8, ease: "none" }, 0).to(pose, { lit: 1, alpha: 1, duration: 0.1 }, 0);
        beat(tl, 0, 0.42, 108, 48);
        tl.to(pose, { wing: 0, tail: 0, duration: 0.34, ease: "sine.out" }, 0.44).to(pose, { lit: 0, duration: 0.28 }, 0.5);
      });

      const EVENTS = ["pointerdown", "wheel", "touchmove", "keydown", "resize"] as const;
      const stopListening = () => EVENTS.forEach((e) => window.removeEventListener(e, hurry));
      EVENTS.forEach((e) => window.addEventListener(e, hurry, { passive: true }));

      const play = contextSafe(() => {
        const since = (performance.now() - (performance.getEntriesByName("falcro-intro")[0]?.startTime ?? 0)) / 1000;
        if (document.visibilityState === "visible" && since > COVER - 0.5) {
          // the script came too late for the opening: open the page now, and let the bird fly
          gsap.to(cover.current, { autoAlpha: 0, duration: 0.3, onComplete: uncover });
          gsap.to(ringIntro, { k: 1, alpha: 1, duration: 0.5, ease: "power2.out", onUpdate: ring });
          fly();
          return;
        }
        const ringPic = cover.current!.querySelector(".intro-ring");
        const arcsPic = cover.current!.querySelector(".intro-arcs");
        const band = light.current!.querySelector(".shine > i");
        const W = window.innerWidth;
        const away = { x: start.x, y: start.y, size: start.size };

        // Times below are seconds from the first paint. The bird folds in from 0.4 s.
        const FROM = 0.4;
        const tl = gsap.timeline({ onUpdate: draw });
        master = tl;
        Object.assign(pose, { ...start, wing: 78, yaw: 48, climb: 26, roll: -22, tilt: 14, lit: 1, size: start.size * 1.35, x: start.x - start.size * 0.5, y: start.y + start.size * 0.42 });
        tl.addLabel("fold", 0)
          .to(pose, { alpha: 1, duration: 0.22, ease: "none" }, "fold")
          .to(pose, { x: start.x, y: start.y, size: start.size, yaw: 0, climb: 0, roll: 0, tilt: 0, duration: 0.72, ease: "power3.out" }, "fold")
          .to(pose, { wing: 0, duration: 0.66, ease: "power2.inOut" }, "fold")
          .to(pose, { lit: 0, duration: 0.3, ease: "none" }, "fold+=0.4")
          .to(arcsPic, { opacity: 1, duration: 0.2, ease: "none" }, "fold+=0.5")
          .to(ringPic, { opacity: 0, duration: 0.2, ease: "none" }, "fold+=0.58")
          .fromTo(band, { x: 0, xPercent: -130, skewX: -18 }, { xPercent: 330, skewX: -18, duration: 0.85, ease: "power1.inOut" }, 1 - FROM)
          .set(light.current, { autoAlpha: 0 }, 1.9 - FROM)

          .addLabel("lift", 1.95 - FROM)
          .to(ringPic, { opacity: 1, duration: 0.12, ease: "none" }, "lift")
          .to(ringIntro, { alpha: 1, duration: 0.26, ease: "none", onUpdate: ring }, "lift+=0.1")
          .to([ringPic, arcsPic], { opacity: 0, duration: 0.2, ease: "none" }, "lift+=0.28")
          .to(ringIntro, { k: 1, duration: 0.95, ease: "power3.inOut", onUpdate: ring }, "lift+=0.1")
          .to(pose, { lit: 1, duration: 0.2, ease: "none" }, "lift")
          .to(pose, { yaw: -24, climb: 26, roll: 12, tilt: 14, duration: 0.5, ease: "sine.inOut" }, "lift")
          .to(away, { x: W + start.size * 2.2, y: -start.size * 1.5, size: start.size * 2.5, duration: 0.92, ease: "power2.in", onUpdate: () => void Object.assign(pose, away) }, "lift");
        beat(tl, 1.95 - FROM, 0.4, 112, 34);
        beat(tl, 2.35 - FROM, 0.4, 110, 40);
        tl.to(cover.current, { autoAlpha: 0, duration: 0.42, ease: "power1.inOut" }, COVER - 0.5 - FROM)
          .add(() => {
            uncover();
            fly();
          }, COVER - FROM);
        // late by a little: go a little faster, so the page still opens on time
        const left = Math.max(1.2, COVER - Math.max(FROM, since));
        tl.timeScale((COVER - FROM) / left);
        if (since < FROM) tl.delay(FROM - since);
      });

      const pic = new Image();
      pic.src = "/intro/bird.webp";
      pic
        .decode()
        .then(() => {
          if (cancelled || phase === "home") return;
          bird = createBird(c, pic);
          if (bird) play();
          else hurry();
        })
        .catch(() => !cancelled && hurry());

      return () => {
        cancelled = true;
        stopListening();
        bird?.destroy();
        Object.assign(ringIntro, { k: 1, alpha: 1, logo: null });
        ring();
      };
    },
    { scope: cover },
  );

  if (over) return null;
  return (
    <>
      <div ref={cover} aria-hidden="true" className="intro">
        <div className="intro-mark">
          <div className="intro-ring" />
          <div className="intro-arcs" />
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" className="intro-bird" />
      <div ref={light} aria-hidden="true" className="intro intro-light">
        <div className="intro-mark">
          <div className="shine">
            <i />
          </div>
        </div>
      </div>
    </>
  );
}
