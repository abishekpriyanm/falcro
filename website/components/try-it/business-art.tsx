"use client";

import { motion } from "motion/react";
import type { BusinessId } from "@/lib/demo";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

/*
  Flat, architectural ink-bronze-cream drawings for each business type:
  - Sign: live business front directly below the name field (<=150px tall at 375px, instant name updates)
  - Banner: 96-104px header band for the example website (no text)
  - Motif: compact 36px emblem for the social post and visiting card in Stage 1

  All discrete windows, doors, lamps, pillars, and boxes stay inside the 320px-safe central band,
  while continuous roofs, awnings, cornices, walls, and ground lines run edge-to-edge cleanly.
*/

const INK = "#16181b";
const BRONZE = "#8a5f24";
const GOLD = "#c68b40";
const WASH = "#f3e6cf";
const CREAM = "#fdfaf4";
const SURFACE = "#f1e9da";
const LINE_STRONG = "#d6c6a8";

function SignRoof({ id }: { id: BusinessId }) {
  const scallops = Array.from({ length: 18 }, (_, i) => i * 40);
  const sawtooths = Array.from({ length: 6 }, (_, i) => i * 120);

  return (
    <svg viewBox="0 0 720 44" preserveAspectRatio="xMidYMid slice" className="block h-[40px] w-full sm:h-[44px]" aria-hidden="true">
      {id === "shop" && (
        <g>
          <line x1="0" y1="6" x2="720" y2="6" stroke={INK} strokeWidth="2" />
          {scallops.map((x, i) => (
            <path
              key={x}
              d={`M ${x} 6 L ${x + 40} 6 L ${x + 40} 29 A 20 12 0 0 1 ${x} 29 Z`}
              fill={i % 2 === 0 ? GOLD : CREAM}
              stroke={INK}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}

      {id === "clinic" && (
        <g>
          <rect x="0" y="32" width="720" height="12" fill={SURFACE} />
          <line x1="0" y1="32" x2="720" y2="32" stroke={INK} strokeWidth="1.75" />
          <line x1="0" y1="38" x2="720" y2="38" stroke={LINE_STRONG} strokeWidth="1.5" />
          <path d="M 272 32 L 288 18 L 432 18 L 448 32 Z" fill={CREAM} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <circle cx="360" cy="22" r="16" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <circle cx="360" cy="22" r="12.5" fill={WASH} />
          <path d="M 357 14 h 6 v 5 h 5 v 6 h -5 v 5 h -6 v -5 h -5 v -6 h 5 z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
        </g>
      )}

      {id === "restaurant" && (
        <g>
          <line x1="0" y1="8" x2="720" y2="8" stroke={INK} strokeWidth="2" />
          <path d="M 0 8 L 720 8 L 720 16 L 0 16 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
          {[256, 360, 464].map((cx) => (
            <g key={cx}>
              <path d={`M ${cx - 12} 28 L ${cx + 12} 28 L ${cx + 22} 44 L ${cx - 22} 44 Z`} fill={WASH} opacity="0.85" />
              <line x1={cx} y1="16" x2={cx} y2="23" stroke={INK} strokeWidth="1.75" />
              <path d={`M ${cx - 14} 30 A 14 10 0 0 1 ${cx + 14} 30 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
              <circle cx={cx} cy="32" r="3" fill={CREAM} stroke={INK} strokeWidth="1.25" />
            </g>
          ))}
        </g>
      )}

      {id === "school" && (
        <g>
          <path d="M 0 38 L 280 38 L 320 26 L 400 26 L 440 38 L 720 38 L 720 44 L 0 44 Z" fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <line x1="360" y1="2" x2="360" y2="10" stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M 360 3 L 372 6 L 360 9 Z" fill={GOLD} stroke={INK} strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M 326 22 L 360 9 L 394 22 Z" fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <rect x="334" y="22" width="52" height="21" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <path d="M 347 43 L 347 32 A 13 10 0 0 1 373 32 L 373 43 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
          <path d="M 353 38 C 353 31, 367 31, 367 38 L 369 40 L 351 40 Z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
        </g>
      )}

      {id === "factory" && (
        <g>
          <rect x="444" y="4" width="16" height="26" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="442" y="4" width="20" height="5" fill={GOLD} stroke={INK} strokeWidth="1.5" />
          {sawtooths.map((x) => (
            <g key={x}>
              <path d={`M ${x} 36 L ${x + 88} 12 L ${x + 88} 36 Z`} fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
              <rect x={x + 88} y="12" width="32" height="24" fill={WASH} stroke={INK} strokeWidth="1.75" />
              <line x1={x + 99} y1="12" x2={x + 99} y2="36" stroke={INK} strokeWidth="1.25" />
              <line x1={x + 110} y1="12" x2={x + 110} y2="36" stroke={INK} strokeWidth="1.25" />
            </g>
          ))}
          <rect x="0" y="36" width="720" height="8" fill={CREAM} stroke={INK} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

function SignLower({ id }: { id: BusinessId }) {
  const gateBars = Array.from({ length: 13 }, (_, i) => 264 + i * 16);

  return (
    <svg viewBox="0 0 720 34" preserveAspectRatio="xMidYMid slice" className="block h-[30px] w-full sm:h-[34px]" aria-hidden="true">
      <line x1="0" y1="33" x2="720" y2="33" stroke={INK} strokeWidth="2" />

      {id === "shop" && (
        <g>
          {/* Continuous shopfront wainscoting + symmetrical windows around a centered door */}
          <rect x="0" y="21" width="720" height="12" fill={SURFACE} />
          <line x1="0" y1="21" x2="720" y2="21" stroke={LINE_STRONG} strokeWidth="1.5" />
          <rect x="224" y="4" width="92" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="236" y="13" width="18" height="14" fill={GOLD} stroke={INK} strokeWidth="1.35" />
          <line x1="245" y1="13" x2="245" y2="27" stroke={INK} strokeWidth="1.2" />
          <rect x="260" y="10" width="20" height="17" fill={WASH} stroke={INK} strokeWidth="1.35" />
          <rect x="286" y="15" width="18" height="12" fill={SURFACE} stroke={INK} strokeWidth="1.35" />

          <rect x="334" y="2" width="52" height="31" fill={WASH} stroke={INK} strokeWidth="1.75" />
          <rect x="341" y="7" width="38" height="14" fill={CREAM} stroke={INK} strokeWidth="1.25" />
          <circle cx="376" cy="24" r="2.2" fill={GOLD} stroke={INK} strokeWidth="1" />

          <rect x="404" y="4" width="92" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="416" y="15" width="18" height="12" fill={SURFACE} stroke={INK} strokeWidth="1.35" />
          <rect x="440" y="10" width="20" height="17" fill={WASH} stroke={INK} strokeWidth="1.35" />
          <rect x="466" y="13" width="18" height="14" fill={GOLD} stroke={INK} strokeWidth="1.35" />
          <line x1="475" y1="13" x2="475" y2="27" stroke={INK} strokeWidth="1.2" />
        </g>
      )}

      {id === "clinic" && (
        <g>
          {/* Continuous architectural band + centered clinic entrance, planters, and side windows */}
          <line x1="0" y1="12" x2="720" y2="12" stroke={LINE_STRONG} strokeWidth="1.4" />
          <line x1="0" y1="24" x2="720" y2="24" stroke={LINE_STRONG} strokeWidth="1.4" />
          {[220, 456].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="6" width="44" height="19" rx="2" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <line x1={wx + 22} y1="6" x2={wx + 22} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
            </g>
          ))}
          <rect x="314" y="2" width="92" height="28" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="320" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <rect x="363" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <line x1="354" y1="14" x2="354" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <line x1="366" y1="14" x2="366" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <rect x="298" y="30" width="124" height="3" fill={SURFACE} stroke={INK} strokeWidth="1.25" />
          {[282, 438].map((px) => (
            <g key={px}>
              <rect x={px - 8} y="22" width="16" height="11" fill={GOLD} stroke={INK} strokeWidth="1.35" />
              <circle cx={px} cy="16" r="6.5" fill={WASH} stroke={INK} strokeWidth="1.35" />
            </g>
          ))}
        </g>
      )}

      {id === "restaurant" && (
        <g>
          {/* Continuous dado wainscoting + symmetric arched dining windows around centered door */}
          <rect x="0" y="22" width="720" height="11" fill={SURFACE} />
          <line x1="0" y1="22" x2="720" y2="22" stroke={LINE_STRONG} strokeWidth="1.5" />
          {[224, 412].map((ax) => (
            <g key={ax}>
              <path d={`M ${ax} 27 L ${ax} 14 A 42 12 0 0 1 ${ax + 84} 14 L ${ax + 84} 27 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
              <line x1={ax + 42} y1="4" x2={ax + 42} y2="27" stroke={INK} strokeWidth="1.2" />
              <line x1={ax + 22} y1="6" x2={ax + 22} y2="14" stroke={INK} strokeWidth="1.1" />
              <line x1={ax + 62} y1="6" x2={ax + 62} y2="14" stroke={INK} strokeWidth="1.1" />
              <path d={`M ${ax + 16} 16 A 6 5 0 0 1 ${ax + 28} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
              <path d={`M ${ax + 56} 16 A 6 5 0 0 1 ${ax + 68} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
            </g>
          ))}
          <rect x="334" y="3" width="52" height="30" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <path d="M 342 22 L 342 13 A 18 7 0 0 1 378 13 L 378 22 Z" fill={WASH} stroke={INK} strokeWidth="1.3" />
          <circle cx="370" cy="26" r="2" fill={GOLD} stroke={INK} strokeWidth="1" />
        </g>
      )}

      {id === "school" && (
        <g>
          {/* Continuous boundary wall extending outward + centered gate pillars and bars */}
          <rect x="0" y="14" width="240" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          <rect x="480" y="14" width="240" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          <line x1="0" y1="19" x2="240" y2="19" stroke={LINE_STRONG} strokeWidth="1.3" />
          <line x1="480" y1="19" x2="720" y2="19" stroke={LINE_STRONG} strokeWidth="1.3" />
          {[240, 464].map((px) => (
            <g key={px}>
              <rect x={px} y="6" width="16" height="27" fill={CREAM} stroke={INK} strokeWidth="1.6" />
              <rect x={px - 2} y="3" width="20" height="4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            </g>
          ))}
          <line x1="256" y1="12" x2="464" y2="12" stroke={INK} strokeWidth="1.6" />
          <line x1="256" y1="26" x2="464" y2="26" stroke={INK} strokeWidth="1.5" />
          <path d="M 328 12 A 32 9 0 0 1 392 12" fill="none" stroke={GOLD} strokeWidth="2.2" />
          {gateBars.map((bx) => (
            <line key={bx} x1={bx} y1={bx >= 328 && bx <= 392 ? 7 : 10} x2={bx} y2="33" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          ))}
        </g>
      )}

      {id === "factory" && (
        <g>
          {/* Continuous industrial cladding lines + safe-zone grid windows and centered shutter */}
          <line x1="0" y1="12" x2="720" y2="12" stroke={LINE_STRONG} strokeWidth="1.3" />
          <line x1="0" y1="23" x2="720" y2="23" stroke={LINE_STRONG} strokeWidth="1.3" />
          {[222, 434].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="4" width="64" height="22" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <line x1={wx + 21} y1="4" x2={wx + 21} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx + 43} y1="4" x2={wx + 43} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx} y1="15" x2={wx + 64} y2="15" stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
          <rect x="302" y="2" width="116" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
          {[9, 15, 21, 27].map((ry) => (
            <line key={ry} x1="302" y1={ry} x2="418" y2={ry} stroke={INK} strokeWidth="1.2" />
          ))}
          <rect x="348" y="27" width="24" height="3" fill={GOLD} />
        </g>
      )}
    </svg>
  );
}

const boardStyles: Record<BusinessId, string> = {
  shop: "bg-ink text-[#f7f1e6] border border-champagne/80",
  clinic: "bg-raised text-ink border-[1.75px] border-ink shadow-[inset_0_0_0_2px_#fdfaf4,inset_0_0_0_3px_#c68b40]",
  restaurant: "bg-ink text-[#f7f1e6] border border-champagne/80",
  school: "bg-champagne-wash text-ink border-[1.75px] border-ink",
  factory: "bg-ink text-[#f7f1e6] border border-champagne/60",
};

export function Sign({ id, name }: { id: BusinessId; name: string }) {
  const still = useStill();

  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden rounded-inner border border-line-strong bg-bg shadow-[0_6px_18px_-14px_rgb(60_40_10/0.3)]"
    >
      <motion.div
        key={`roof-${id}`}
        initial={still ? false : { opacity: 0.35 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        <SignRoof id={id} />
      </motion.div>

      <div className="px-2.5 py-1.5 sm:px-5 sm:py-2">
        <div
          className={cn(
            "relative mx-auto flex min-h-[40px] max-w-[34rem] items-center justify-center rounded-[8px] px-3 py-1.5 text-center transition-colors duration-200 sm:min-h-[44px] sm:px-5 sm:py-2",
            boardStyles[id],
          )}
        >
          {id === "factory" ? (
            <>
              <span className="absolute top-1.5 left-1.5 size-1 rounded-full bg-champagne" />
              <span className="absolute top-1.5 right-1.5 size-1 rounded-full bg-champagne" />
              <span className="absolute bottom-1.5 left-1.5 size-1 rounded-full bg-champagne" />
              <span className="absolute right-1.5 bottom-1.5 size-1 rounded-full bg-champagne" />
            </>
          ) : null}
          <p className="font-display text-[14.5px] leading-[1.2] font-bold tracking-[-0.015em] break-words sm:text-[17px]">
            {name}
          </p>
        </div>
      </div>

      <motion.div
        key={`lower-${id}`}
        initial={still ? false : { opacity: 0.35 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        <SignLower id={id} />
      </motion.div>
    </div>
  );
}

export function Banner({ id }: { id: BusinessId }) {
  const scallops = Array.from({ length: 16 }, (_, i) => i * 40);
  const sawtooths = Array.from({ length: 5 }, (_, i) => i * 128);

  return (
    <div aria-hidden="true" className="w-full overflow-hidden border-b border-line bg-surface/65">
      <svg viewBox="0 0 640 100" preserveAspectRatio="xMidYMid slice" className="block h-[96px] w-full sm:h-[104px]">
        <line x1="0" y1="99" x2="640" y2="99" stroke={INK} strokeWidth="2" />

        {id === "shop" && (
          <g>
            {/* Continuous awning & dado wainscot; symmetrical shop windows and doorway inside 320px-safe core */}
            <rect x="0" y="0" width="640" height="99" fill={WASH} opacity="0.35" />
            <rect x="0" y="74" width="640" height="25" fill={SURFACE} />
            <line x1="0" y1="74" x2="640" y2="74" stroke={LINE_STRONG} strokeWidth="1.5" />

            <rect x="214" y="42" width="70" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="222" y="64" width="20" height="26" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            <line x1="232" y1="64" x2="232" y2="90" stroke={INK} strokeWidth="1.2" />
            <rect x="248" y="56" width="26" height="34" fill={WASH} stroke={INK} strokeWidth="1.4" />

            <rect x="294" y="42" width="52" height="57" fill={WASH} stroke={INK} strokeWidth="1.75" />
            <rect x="302" y="50" width="36" height="22" fill={CREAM} stroke={INK} strokeWidth="1.3" />
            <circle cx="337" cy="80" r="2.4" fill={GOLD} stroke={INK} strokeWidth="1" />

            <rect x="356" y="42" width="70" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="366" y="56" width="26" height="34" fill={WASH} stroke={INK} strokeWidth="1.4" />
            <rect x="398" y="64" width="20" height="26" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            <line x1="408" y1="64" x2="408" y2="90" stroke={INK} strokeWidth="1.2" />

            <line x1="0" y1="6" x2="640" y2="6" stroke={INK} strokeWidth="2" />
            {scallops.map((x, i) => (
              <path
                key={x}
                d={`M ${x} 6 L ${x + 40} 6 L ${x + 40} 32 A 20 13 0 0 1 ${x} 32 Z`}
                fill={i % 2 === 0 ? GOLD : CREAM}
                stroke={INK}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
            ))}
          </g>
        )}

        {id === "clinic" && (
          <g>
            {/* Continuous cornice & calm horizontal facade lines; doors and windows inside 320px-safe core */}
            <rect x="0" y="28" width="640" height="71" fill={CREAM} />
            <line x1="0" y1="28" x2="640" y2="28" stroke={INK} strokeWidth="1.75" />
            <line x1="0" y1="35" x2="640" y2="35" stroke={LINE_STRONG} strokeWidth="1.5" />
            <line x1="0" y1="74" x2="640" y2="74" stroke={LINE_STRONG} strokeWidth="1.25" />

            {[214, 378].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="48" width="48" height="36" rx="3" fill={WASH} stroke={INK} strokeWidth="1.6" />
                <line x1={wx + 24} y1="48" x2={wx + 24} y2="84" stroke={INK} strokeWidth="1.25" />
              </g>
            ))}

            <path d="M 224 28 L 246 12 L 394 12 L 416 28 Z" fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <rect x="274" y="42" width="92" height="57" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <rect x="282" y="50" width="35" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <rect x="323" y="50" width="35" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <circle cx="320" cy="24" r="18" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <circle cx="320" cy="24" r="14" fill={WASH} />
            <path d="M 316.5 15 h 7 v 5.5 h 5.5 v 7 h -5.5 v 5.5 h -7 v -5.5 h -5.5 v -7 h 5.5 z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
          </g>
        )}

        {id === "restaurant" && (
          <g>
            {/* Continuous ceiling trim & dado rail; lamps and arched dining windows inside 320px-safe core */}
            <rect x="0" y="0" width="640" height="99" fill={SURFACE} opacity="0.6" />
            <rect x="0" y="76" width="640" height="23" fill={WASH} opacity="0.55" />
            <line x1="0" y1="76" x2="640" y2="76" stroke={LINE_STRONG} strokeWidth="1.5" />

            {[256, 384].map((ax) => (
              <g key={ax}>
                <path d={`M ${ax - 44} 99 L ${ax - 44} 64 A 44 19 0 0 1 ${ax + 44} 64 L ${ax + 44} 99 Z`} fill={CREAM} stroke={INK} strokeWidth="1.75" />
                <line x1={ax} y1="45" x2={ax} y2="99" stroke={LINE_STRONG} strokeWidth="1.3" />
                <path d={`M ${ax - 24} 92 L ${ax + 24} 92`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                <path d={`M ${ax - 12} 92 C ${ax - 12} 80, ${ax + 12} 80, ${ax + 12} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.35" />
              </g>
            ))}

            {[246, 320, 394].map((cx) => (
              <g key={cx}>
                <path d={`M ${cx - 16} 34 L ${cx + 16} 34 L ${cx + 32} 99 L ${cx - 32} 99 Z`} fill={WASH} opacity="0.65" />
                <line x1={cx} y1="0" x2={cx} y2="24" stroke={INK} strokeWidth="1.8" />
                <path d={`M ${cx - 18} 36 A 18 13 0 0 1 ${cx + 18} 36 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <circle cx={cx} cy="38" r="3.2" fill={CREAM} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
          </g>
        )}

        {id === "school" && (
          <g>
            {/* Continuous campus facade & plinth; bell tower, entrance, and classroom arches inside 320px-safe core */}
            <path d="M 0 54 L 252 54 L 252 38 L 320 12 L 388 38 L 388 54 L 640 54 L 640 99 L 0 99 Z" fill={CREAM} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <line x1="0" y1="74" x2="292" y2="74" stroke={LINE_STRONG} strokeWidth="1.3" />
            <line x1="348" y1="74" x2="640" y2="74" stroke={LINE_STRONG} strokeWidth="1.3" />
            <line x1="320" y1="3" x2="320" y2="12" stroke={INK} strokeWidth="1.75" />
            <path d="M 320 4 L 334 7.5 L 320 11 Z" fill={GOLD} stroke={INK} strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 272 34 L 320 14 L 368 34 Z" fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <path d="M 304 60 L 304 46 A 16 12 0 0 1 336 46 L 336 60 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <path d="M 312 54 C 312 44, 328 44, 328 54 L 330 57 L 310 57 Z" fill={GOLD} stroke={INK} strokeWidth="1.3" />
            {[212, 384].map((wx) => (
              <path key={wx} d={`M ${wx} 92 L ${wx} 70 A 22 10 0 0 1 ${wx + 44} 70 L ${wx + 44} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
            ))}
            <rect x="292" y="68" width="56" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <line x1="320" y1="68" x2="320" y2="99" stroke={INK} strokeWidth="1.4" />
          </g>
        )}

        {id === "factory" && (
          <g>
            {/* Continuous saw-tooth bays & cladding lines; chimney, grid windows, and loading bay inside 320px-safe core */}
            <rect x="406" y="6" width="16" height="32" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="404" y="6" width="20" height="6" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            {sawtooths.map((x) => (
              <g key={x}>
                <path d={`M ${x} 46 L ${x + 92} 14 L ${x + 92} 46 Z`} fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <rect x={x + 92} y="14" width="36" height="32" fill={WASH} stroke={INK} strokeWidth="1.75" />
                <line x1={x + 104} y1="14" x2={x + 104} y2="46" stroke={INK} strokeWidth="1.25" />
                <line x1={x + 116} y1="14" x2={x + 116} y2="46" stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
            <rect x="0" y="46" width="640" height="53" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <line x1="0" y1="72" x2="640" y2="72" stroke={LINE_STRONG} strokeWidth="1.25" />
            {[208, 384].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="56" width="48" height="30" fill={WASH} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 24} y1="56" x2={wx + 24} y2="86" stroke={INK} strokeWidth="1.2" />
                <line x1={wx} y1="71" x2={wx + 48} y2="71" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
            <rect x="270" y="54" width="100" height="45" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            {[64, 73, 82, 91].map((ry) => (
              <line key={ry} x1="270" y1={ry} x2="370" y2={ry} stroke={INK} strokeWidth="1.2" />
            ))}
            <rect x="282" y="75" width="22" height="24" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <rect x="308" y="79" width="20" height="20" fill={CREAM} stroke={INK} strokeWidth="1.5" />
            <rect x="293" y="57" width="18" height="18" fill={WASH} stroke={INK} strokeWidth="1.4" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function Motif({ id, dark = false }: { id: BusinessId; dark?: boolean }) {
  const stroke = dark ? WASH : INK;
  const accent = GOLD;
  const fillSoft = dark ? BRONZE : CREAM;

  return (
    <svg viewBox="0 0 36 36" className="size-8 shrink-0" aria-hidden="true">
      {id === "shop" && (
        <g>
          <path d="M 4 8 L 32 8 L 32 16 Q 27 20 22 16 Q 18 20 14 16 Q 9 20 4 16 Z" fill={accent} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="7" y="18" width="22" height="12" rx="1.5" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
          <line x1="18" y1="18" x2="18" y2="30" stroke={stroke} strokeWidth="1.4" />
        </g>
      )}
      {id === "clinic" && (
        <g>
          <circle cx="18" cy="18" r="13" fill={fillSoft} stroke={stroke} strokeWidth="1.6" />
          <path d="M 15.5 11 h 5 v 4.5 h 4.5 v 5 h -4.5 v 4.5 h -5 v -4.5 h -4.5 v -5 h 4.5 z" fill={accent} stroke={stroke} strokeWidth="1.35" strokeLinejoin="round" />
        </g>
      )}
      {id === "restaurant" && (
        <g>
          <line x1="18" y1="4" x2="18" y2="11" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 8 22 A 10 10 0 0 1 28 22 Z" fill={accent} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="18" cy="24" r="2.2" fill={fillSoft} stroke={stroke} strokeWidth="1.2" />
          <path d="M 10 29 Q 18 33 26 29" fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
      {id === "school" && (
        <g>
          <path d="M 8 15 L 18 6 L 28 15 Z" fill={accent} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="10" y="15" width="16" height="15" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
          <path d="M 14 25 C 14 19, 22 19, 22 25 L 23 27 L 13 27 Z" fill={accent} stroke={stroke} strokeWidth="1.3" />
        </g>
      )}
      {id === "factory" && (
        <g>
          <rect x="24" y="6" width="5" height="10" fill={fillSoft} stroke={stroke} strokeWidth="1.4" />
          <path d="M 4 20 L 14 11 L 14 20 L 24 11 L 24 20 L 32 20 L 32 30 L 4 30 Z" fill={fillSoft} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="10" y="23" width="16" height="7" fill={accent} stroke={stroke} strokeWidth="1.3" />
        </g>
      )}
    </svg>
  );
}
