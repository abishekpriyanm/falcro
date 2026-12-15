"use client";

import { useEffect, useRef } from "react";
import {
  clamp01,
  CONVEYOR_FLAT_K,
  CONVEYOR_SPACING_RAD,
  DEFAULT_VIEW,
  ELLIPSE_RX,
  ELLIPSE_RY,
  HALF_THICKNESS,
  HALF_WIDTH,
  mix,
  publishBeltPose,
  RAIL_HALF_THICKNESS,
  RAIL_HALF_WIDTH,
  smootherstep,
  type MobiusPose,
} from "@/lib/ribbon";
import { GLIDE_END, GLIDE_START } from "@/lib/belt-steps";
import { RING_AT, ringIntro } from "@/lib/intro";
import HeroRibbon from "./hero-ribbon";

/*
  Persistent full-viewport WebGL2 stage for the Möbius sculpture.
  - Hero (scrollY = 0): wide, bold, uncut architectural oval filling the viewport between <Nav> and Facts strip.
  - Morph (#top -> #work): pivots smoothly backward into a STATIONARY horizontal stadium Möbius conveyor belt.
  - Showcase (#work): the Möbius frame stays completely still (rotY = 0); only its brushed-bronze surface ribs,
    edge sheen, and project cards glide smoothly along loop parameter u inside the belt's broad flat width.
  - Exit: coils gently inward and dissolves into cream past #work, pausing rAF to save GPU.
*/
export default function MobiusStage() {
  const layerRef = useRef<HTMLDivElement>(null);
  const hazeRef = useRef<HTMLDivElement>(null);
  const wakeRibbonRef = useRef<(() => void) | null>(null);
  const poseRef = useRef<MobiusPose>({
    morph: 0,
    exit: 0,
    beltPos: 0,
    beltOffset: 0,
    rotY: DEFAULT_VIEW.rotY,
    ellipseRx: ELLIPSE_RX,
    ellipseRy: ELLIPSE_RY,
    halfWidth: HALF_WIDTH,
    halfThick: HALF_THICKNESS,
    planeTilt: 0,
    camTiltX: DEFAULT_VIEW.rotX,
    camTiltZ: 0,
    cameraDistance: DEFAULT_VIEW.distance,
    centerX: 720,
    centerY: 430,
    pxScale: 300,
    cardHeightPx: 340,
    cardWidthPx: 450,
    filamentS: 0,
    active: true,
    isDesktop: true,
    projectCount: 3,
  });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target: MobiusPose = { ...poseRef.current };
    const cur: MobiusPose = { ...poseRef.current }; // glides after the target; poseRef is what is drawn
    let raf = 0;
    let last = 0;

    const measureTarget = () => {
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const isDesktop = vpW >= 768;
      const isPhone = vpW < 640;

      const heroEl = document.getElementById("top");
      const workEl = document.getElementById("work");
      const countAttr = workEl?.getAttribute("data-belt-count");
      const projectCount = Math.max(1, countAttr ? Number(countAttr) || 3 : 3);

      // Safe hero box strictly between sticky navbar (72px) and facts divider so zero edge clips
      const heroRect = heroEl?.getBoundingClientRect();
      const navH = 72;
      const padY = isDesktop ? 10 : 12;
      const padX = isDesktop ? 22 : 16;
      const visibleHeroH = heroRect
        ? Math.min(heroRect.height, vpH - navH - (isDesktop ? 52 : 52))
        : vpH - navH - 52;
      const safeH = Math.max(220, visibleHeroH - padY * 2);
      const safeW = Math.max(240, vpW - padX * 2);

      // Desktop/tablet: monumental wide oval framing headline (a touch larger). Phone: clean uncut crown above headline.
      const baseScaleY = (safeH * 0.5) / 1.11;
      const desiredHalfW = isDesktop ? Math.min(safeW * 0.49, safeH * 1.02) : safeW * 0.46;
      const heroRx = isPhone
        ? 1.42
        : isDesktop
          ? Math.max(1.28, Math.min(2.16, desiredHalfW / Math.max(120, baseScaleY) - 0.15))
          : 1.38;
      const heroPxScale = isPhone
        ? Math.min(96, (safeW * 0.45) / (heroRx + 0.18))
        : Math.min(baseScaleY, (safeW * 0.5) / (heroRx + 0.17));
      const heroCx = vpW * 0.5;
      const heroCy = isPhone
        ? (heroRect ? heroRect.top : navH) + 126
        : heroRect
          ? heroRect.top + heroRect.height * 0.5
          : navH + visibleHeroH * 0.5;

      ringIntro.hero = { x: heroCx, y: heroCy, a: (heroRx + 0.17) * heroPxScale, b: 1.11 * heroPxScale };

      // Generous project cards nestled comfortably inside the wide golden conveyor belt
      const cardWidthPx = Math.round(Math.max(310, Math.min(548, vpW * 0.375)));
      const cardHeightPx = Math.round(Math.max(280, Math.min(402, cardWidthPx * 0.54 + 108)));

      target.isDesktop = isDesktop;
      target.projectCount = projectCount;
      target.cardWidthPx = cardWidthPx;
      target.cardHeightPx = cardHeightPx;

      // Phones: as the hero leaves, the ring lies down and widens into a band behind the row of cards, and from there it
      // travels with the page. Nothing is held.
      const row = !reduce && !isDesktop ? workEl?.querySelector("[data-belt-row]")?.getBoundingClientRect() : null;
      if (row && heroRect) {
        const k = smootherstep(vpH * 0.94, vpH * 0.4, row.top);
        const tilt = 0.08;
        const rz = 0.5;
        const front = rz * (1 - CONVEYOR_FLAT_K) * Math.cos(tilt);
        const persp = DEFAULT_VIEW.distance / (DEFAULT_VIEW.distance - front);
        const halfW = 0.84;
        const scale = (row.height + 56) / (2 * halfW * persp);
        const drop = rz * (1 - CONVEYOR_FLAT_K) * Math.sin(tilt) * scale * persp;
        target.morph = k;
        target.exit = 0;
        target.beltPos = 0;
        target.beltOffset = 0;
        target.rotY = mix(DEFAULT_VIEW.rotY, 0, k);
        target.ellipseRx = mix(heroRx, 2.2, k);
        target.ellipseRy = mix(ELLIPSE_RY, rz, k);
        target.halfWidth = mix(HALF_WIDTH, halfW, k);
        target.halfThick = mix(HALF_THICKNESS, RAIL_HALF_THICKNESS, k);
        target.planeTilt = -Math.PI * 0.5 * k;
        target.camTiltX = mix(DEFAULT_VIEW.rotX, tilt, k);
        target.camTiltZ = Math.sin(k * Math.PI) * 0.05;
        target.cameraDistance = DEFAULT_VIEW.distance;
        target.centerX = heroCx;
        target.centerY = mix(heroCy, row.top + row.height * 0.5 - drop, k);
        target.pxScale = mix(heroPxScale, scale, k);
        target.filamentS = 0;
        target.active = row.bottom > -80;
        return;
      }

      // Reduced motion: the ring stays as it is in the hero and is gone before #work.
      if (reduce || !isDesktop || !workEl) {
        const heroExit = heroRect ? smootherstep(vpH * 0.55, vpH * 0.08, heroRect.bottom) : 0;
        target.morph = 0;
        target.exit = heroExit;
        target.beltPos = 0;
        target.beltOffset = 0;
        target.rotY = DEFAULT_VIEW.rotY;
        target.ellipseRx = heroRx;
        target.ellipseRy = ELLIPSE_RY;
        target.halfWidth = HALF_WIDTH;
        target.halfThick = HALF_THICKNESS;
        target.planeTilt = 0;
        target.camTiltX = DEFAULT_VIEW.rotX;
        target.camTiltZ = 0;
        target.cameraDistance = DEFAULT_VIEW.distance;
        target.centerX = heroCx;
        target.centerY = heroCy;
        target.pxScale = heroPxScale;
        target.filamentS = 0;
        target.active = heroExit < 0.996;
        return;
      }

      const workRect = workEl.getBoundingClientRect();
      const workTop = workRect.top;
      const workBottom = workRect.bottom;
      const workH = workRect.height;

      // Hold the hero oval intact as copy exits, then morph smoothly into the full-width horizontal belt
      const morphRaw = smootherstep(vpH * 0.72, vpH * 0.02, workTop);

      const trackSpan = Math.max(1, workH - vpH);
      const trackProgress = clamp01(-workTop / trackSpan);

      // lib/belt-steps.ts moves the page from one project's resting place to the next; the belt follows it
      const maxIdx = Math.max(0, projectCount - 1);
      const beltProgress = clamp01((trackProgress - GLIDE_START) / (GLIDE_END - GLIDE_START));
      const beltPos = beltProgress * maxIdx;

      // Clean decisive exit right as #work unpins so #try slides in spotless
      const exitRaw = smootherstep(vpH * 0.98, vpH * 0.58, workBottom);

      // Full-width horizontal brushed-bronze conveyor belt with back return tucked cleanly behind (zero peeking bumps)
      const beltPxScale = Math.max(206, Math.min(282, vpH * 0.31));
      const beltRz = 0.56;
      const camTiltXConveyor = 0.08;
      const frontZ = beltRz * (1 - CONVEYOR_FLAT_K) * Math.cos(camTiltXConveyor);
      const perspFront = DEFAULT_VIEW.distance / Math.max(0.4, DEFAULT_VIEW.distance - frontZ);

      const lipPaddingPx = 88;
      const beltHalfWidth = Math.max(0.56, Math.min(0.92, ((cardHeightPx + lipPaddingPx) * 0.5) / (beltPxScale * perspFront)));
      const beltHalfThick = RAIL_HALF_THICKNESS;

      // Stretch the single main conveyor belt fully edge-to-edge past both screen sides (zero corner notch)
      const beltRxFull = Math.max(2.6, Math.min(4.0, (vpW * 0.63) / beltPxScale));
      const beltRx = beltRxFull * (1 - exitRaw * 0.2);

      // Center the broad golden belt cleanly between header and minimal bottom typographic tabs
      const frontDropPx = beltRz * (1 - CONVEYOR_FLAT_K) * Math.sin(camTiltXConveyor) * beltPxScale * perspFront;
      const workCenterY = vpH * 0.535 - frontDropPx;

      // Key constraint: the Möbius belt stays STILL (rotY -> 0); beltOffset carries surface sheen & cards along u
      const beltOffset = beltPos * CONVEYOR_SPACING_RAD + exitRaw * 0.25;

      target.morph = morphRaw;
      target.exit = exitRaw;
      target.beltPos = beltPos;
      target.beltOffset = beltOffset;
      target.rotY = mix(DEFAULT_VIEW.rotY, 0, morphRaw);
      target.ellipseRx = mix(heroRx, beltRx, morphRaw);
      target.ellipseRy = mix(ELLIPSE_RY, beltRz, morphRaw);
      target.halfWidth = mix(HALF_WIDTH, Math.min(RAIL_HALF_WIDTH + 0.24, beltHalfWidth), morphRaw);
      target.halfThick = mix(HALF_THICKNESS, beltHalfThick, morphRaw);
      target.planeTilt = (-Math.PI * 0.5) * morphRaw;
      target.camTiltX = mix(DEFAULT_VIEW.rotX, camTiltXConveyor, morphRaw);
      target.camTiltZ = Math.sin(morphRaw * Math.PI) * 0.04;
      target.cameraDistance = DEFAULT_VIEW.distance;
      target.centerX = heroCx;
      target.centerY = mix(heroCy, workCenterY, morphRaw) + exitRaw * 24;
      target.pxScale = mix(heroPxScale, beltPxScale, morphRaw);
      target.filamentS = trackProgress * Math.PI * 4.0;
      target.active = exitRaw < 0.996;
    };

    // What to draw: the gliding pose, or during the opening a pose on its way from the logo's small round ring.
    const show = () => {
      const p = poseRef.current;
      Object.assign(p, cur);
      const { k, alpha, logo } = ringIntro;
      if (layerRef.current) layerRef.current.style.opacity = String(alpha);
      if (k >= 1 || !logo) return;
      const ringR = ((RING_AT.outer + RING_AT.inner) / 2) * logo.scale;
      p.ellipseRx = mix(ELLIPSE_RY, cur.ellipseRx, k);
      p.ellipseRy = mix(ELLIPSE_RY, cur.ellipseRy, k);
      p.pxScale = mix(ringR / ELLIPSE_RY, cur.pxScale, k);
      p.centerX = mix(logo.x, cur.centerX, k);
      p.centerY = mix(logo.y, cur.centerY, k);
      p.rotY = mix(0, cur.rotY, k) + Math.sin(k * Math.PI) * 0.5;
      p.camTiltX = mix(0, cur.camTiltX, k);
      p.camTiltZ = cur.camTiltZ - Math.sin(k * Math.PI) * 0.16;
    };

    const applyHaze = () => {
      show();
      if (!hazeRef.current) return;
      const p = poseRef.current;
      const opacity = clamp01((1 - p.morph * 0.78) * (1 - p.exit)) * ringIntro.k;
      hazeRef.current.style.opacity = opacity.toFixed(3);
      hazeRef.current.style.transform = `translate3d(0, ${(p.centerY - window.innerHeight * 0.5).toFixed(1)}px, 0)`;
    };

    const step = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      // Silky unhurried continuous glide harmonizing cleanly with Lenis lerp 0.085
      const k = reduce ? 1 : 1 - Math.exp(-(dt * 0.001) * 14.0);

      cur.morph += (target.morph - cur.morph) * k;
      cur.exit += (target.exit - cur.exit) * k;
      cur.beltPos += (target.beltPos - cur.beltPos) * k;
      cur.beltOffset += (target.beltOffset - cur.beltOffset) * k;
      cur.rotY += (target.rotY - cur.rotY) * k;
      cur.ellipseRx += (target.ellipseRx - cur.ellipseRx) * k;
      cur.ellipseRy += (target.ellipseRy - cur.ellipseRy) * k;
      cur.halfWidth += (target.halfWidth - cur.halfWidth) * k;
      cur.halfThick += (target.halfThick - cur.halfThick) * k;
      cur.planeTilt += (target.planeTilt - cur.planeTilt) * k;
      cur.camTiltX += (target.camTiltX - cur.camTiltX) * k;
      cur.camTiltZ += (target.camTiltZ - cur.camTiltZ) * k;
      cur.cameraDistance += (target.cameraDistance - cur.cameraDistance) * k;
      cur.centerX += (target.centerX - cur.centerX) * k;
      // a band under cards that the finger moves must not trail behind them
      cur.centerY += (target.centerY - cur.centerY) * (target.isDesktop ? k : mix(k, 1, target.morph));
      cur.pxScale += (target.pxScale - cur.pxScale) * k;
      cur.filamentS += (target.filamentS - cur.filamentS) * k;
      cur.cardWidthPx = target.cardWidthPx;
      cur.cardHeightPx = target.cardHeightPx;
      cur.isDesktop = target.isDesktop;
      cur.projectCount = target.projectCount;

      const settled =
        Math.abs(target.morph - cur.morph) < 0.0007 &&
        Math.abs(target.exit - cur.exit) < 0.0007 &&
        Math.abs(target.beltPos - cur.beltPos) < 0.0007 &&
        Math.abs(target.beltOffset - cur.beltOffset) < 0.0007 &&
        Math.abs(target.centerY - cur.centerY) < 0.2 &&
        Math.abs(target.pxScale - cur.pxScale) < 0.2 &&
        Math.abs(target.cameraDistance - cur.cameraDistance) < 0.002 &&
        Math.abs(target.ellipseRx - cur.ellipseRx) < 0.001;

      cur.active = target.active || cur.exit < 0.992;
      applyHaze();
      publishBeltPose(poseRef.current);

      if (cur.active) {
        wakeRibbonRef.current?.();
      }

      if (settled) {
        Object.assign(cur, target);
        applyHaze();
        publishBeltPose(poseRef.current);
        raf = 0;
        last = 0;
        return;
      }

      raf = requestAnimationFrame(step);
    };

    const kick = () => {
      measureTarget();
      if (reduce) {
        Object.assign(cur, target);
        applyHaze();
        publishBeltPose(poseRef.current);
        wakeRibbonRef.current?.();
        return;
      }
      if (target.active) {
        cur.active = true;
        poseRef.current.active = true;
        wakeRibbonRef.current?.();
      }
      if (!raf) raf = requestAnimationFrame(step);
    };

    measureTarget();
    Object.assign(cur, target);
    ringIntro.redraw = kick;
    applyHaze();
    publishBeltPose(poseRef.current);
    wakeRibbonRef.current?.();

    const ro = new ResizeObserver(kick);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ringIntro.redraw = null;
      ro.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" data-ring-layer className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <div
        ref={hazeRef}
        className="hero-haze pointer-events-none absolute inset-0 will-change-transform"
      />
      <HeroRibbon poseRef={poseRef} wakeRef={wakeRibbonRef} className="relative z-10 h-full w-full" />
    </div>
  );
}
