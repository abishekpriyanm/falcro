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
          {scallops.map((x, i) => {
            const fill = i % 2 === 0 ? GOLD : CREAM;
            return (
              <g key={x}>
                <path
                  d={`M ${x} 6 L ${x + 40} 6 L ${x + 40} 29 A 20 12 0 0 1 ${x} 29 Z`}
                  fill={fill}
                  stroke={INK}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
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
          {[140, 265, 360, 455, 580].map((cx) => (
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
          <rect x="508" y="4" width="16" height="26" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="506" y="4" width="20" height="5" fill={GOLD} stroke={INK} strokeWidth="1.5" />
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
          {[68, 548].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="4" width="104" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <rect x={wx + 12} y="14" width="16" height="13" fill={WASH} stroke={INK} strokeWidth="1.25" />
              <rect x={wx + 34} y="11" width="18" height="16" fill={GOLD} stroke={INK} strokeWidth="1.25" />
            </g>
          ))}
          <rect x="234" y="4" width="114" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="248" y="13" width="20" height="14" fill={GOLD} stroke={INK} strokeWidth="1.35" />
          <line x1="258" y1="13" x2="258" y2="27" stroke={INK} strokeWidth="1.2" />
          <rect x="276" y="10" width="22" height="17" fill={WASH} stroke={INK} strokeWidth="1.35" />
          <rect x="306" y="15" width="18" height="12" fill={SURFACE} stroke={INK} strokeWidth="1.35" />
          <rect x="366" y="2" width="52" height="31" fill={WASH} stroke={INK} strokeWidth="1.75" />
          <rect x="373" y="7" width="38" height="14" fill={CREAM} stroke={INK} strokeWidth="1.25" />
          <circle cx="408" cy="24" r="2.2" fill={GOLD} stroke={INK} strokeWidth="1" />
        </g>
      )}

      {id === "clinic" && (
        <g>
          {[62, 546].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="5" width="112" height="20" rx="2" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <line x1={wx + 37} y1="5" x2={wx + 37} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
              <line x1={wx + 75} y1="5" x2={wx + 75} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
            </g>
          ))}
          <rect x="314" y="2" width="92" height="28" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="320" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <rect x="363" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <line x1="354" y1="14" x2="354" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <line x1="366" y1="14" x2="366" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <rect x="298" y="30" width="124" height="3" fill={SURFACE} stroke={INK} strokeWidth="1.25" />
          {[278, 442].map((px) => (
            <g key={px}>
              <rect x={px - 9} y="22" width="18" height="11" fill={GOLD} stroke={INK} strokeWidth="1.35" />
              <circle cx={px} cy="16" r="7" fill={WASH} stroke={INK} strokeWidth="1.35" />
            </g>
          ))}
        </g>
      )}

      {id === "restaurant" && (
        <g>
          {[90, 224, 412, 546].map((ax) => (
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
          <rect x="0" y="14" width="240" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          <rect x="480" y="14" width="240" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          {[112, 240, 464, 592].map((px) => (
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
          {[76, 198, 452, 566].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="4" width="70" height="22" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <line x1={wx + 23} y1="4" x2={wx + 23} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx + 47} y1="4" x2={wx + 47} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx} y1="15" x2={wx + 70} y2="15" stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
          <rect x="292" y="2" width="136" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
          {[9, 15, 21, 27].map((ry) => (
            <line key={ry} x1="292" y1={ry} x2="428" y2={ry} stroke={INK} strokeWidth="1.2" />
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
            {/* Shop awning across the top + display shelf and wrapped parcels below */}
            <rect x="0" y="0" width="640" height="99" fill={WASH} opacity="0.35" />
            <rect x="44" y="42" width="166" height="57" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="234" y="42" width="172" height="57" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="430" y="42" width="166" height="57" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="66" y="66" width="30" height="24" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <line x1="81" y1="66" x2="81" y2="90" stroke={INK} strokeWidth="1.3" />
            <rect x="108" y="58" width="34" height="32" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <rect x="152" y="70" width="24" height="20" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
            <rect x="260" y="60" width="42" height="30" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <line x1="281" y1="60" x2="281" y2="90" stroke={GOLD} strokeWidth="2" />
            <rect x="314" y="52" width="34" height="38" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <rect x="358" y="66" width="26" height="24" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
            <rect x="456" y="64" width="32" height="26" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <rect x="500" y="56" width="36" height="34" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <rect x="546" y="68" width="26" height="22" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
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
            {/* Calm clinic facade with central medical emblem and clean window bays */}
            <rect x="0" y="28" width="640" height="71" fill={CREAM} />
            <line x1="0" y1="28" x2="640" y2="28" stroke={INK} strokeWidth="1.75" />
            <line x1="0" y1="35" x2="640" y2="35" stroke={LINE_STRONG} strokeWidth="1.5" />
            {[40, 128, 432, 520].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="48" width="76" height="38" rx="3" fill={WASH} stroke={INK} strokeWidth="1.6" />
                <line x1={wx + 38} y1="48" x2={wx + 38} y2="86" stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
            <path d="M 224 28 L 246 12 L 394 12 L 416 28 Z" fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <rect x="262" y="42" width="116" height="57" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <rect x="272" y="50" width="44" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <rect x="324" y="50" width="44" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <circle cx="320" cy="24" r="18" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <circle cx="320" cy="24" r="14" fill={WASH} />
            <path d="M 316.5 15 h 7 v 5.5 h 5.5 v 7 h -5.5 v 5.5 h -7 v -5.5 h -5.5 v -7 h 5.5 z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
          </g>
        )}

        {id === "restaurant" && (
          <g>
            {/* Hanging brass lamps and warm arched dining windows */}
            <rect x="0" y="0" width="640" height="99" fill={SURFACE} opacity="0.6" />
            {[116, 254, 386, 524].map((ax) => (
              <g key={ax}>
                <path d={`M ${ax - 44} 99 L ${ax - 44} 64 A 44 20 0 0 1 ${ax + 44} 64 L ${ax + 44} 99 Z`} fill={CREAM} stroke={INK} strokeWidth="1.75" />
                <line x1={ax} y1="44" x2={ax} y2="99" stroke={LINE_STRONG} strokeWidth="1.3" />
                <path d={`M ${ax - 24} 92 L ${ax + 24} 92`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                <path d={`M ${ax - 12} 92 C ${ax - 12} 80, ${ax + 12} 80, ${ax + 12} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.35" />
              </g>
            ))}
            {[180, 320, 460].map((cx) => (
              <g key={cx}>
                <path d={`M ${cx - 18} 34 L ${cx + 18} 34 L ${cx + 38} 99 L ${cx - 38} 99 Z`} fill={WASH} opacity="0.65" />
                <line x1={cx} y1="0" x2={cx} y2="24" stroke={INK} strokeWidth="1.8" />
                <path d={`M ${cx - 20} 36 A 20 14 0 0 1 ${cx + 20} 36 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <circle cx={cx} cy="38" r="3.5" fill={CREAM} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
          </g>
        )}

        {id === "school" && (
          <g>
            {/* Bell tower and arched classroom wings */}
            <path d="M 0 54 L 252 54 L 252 38 L 320 12 L 388 38 L 388 54 L 640 54 L 640 99 L 0 99 Z" fill={CREAM} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <line x1="320" y1="3" x2="320" y2="12" stroke={INK} strokeWidth="1.75" />
            <path d="M 320 4 L 334 7.5 L 320 11 Z" fill={GOLD} stroke={INK} strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 272 34 L 320 14 L 368 34 Z" fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <path d="M 304 60 L 304 46 A 16 12 0 0 1 336 46 L 336 60 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <path d="M 312 54 C 312 44, 328 44, 328 54 L 330 57 L 310 57 Z" fill={GOLD} stroke={INK} strokeWidth="1.3" />
            {[56, 134, 466, 544].map((wx) => (
              <path key={wx} d={`M ${wx} 92 L ${wx} 70 A 20 10 0 0 1 ${wx + 40} 70 L ${wx + 40} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
            ))}
            <rect x="292" y="68" width="56" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <line x1="320" y1="68" x2="320" y2="99" stroke={INK} strokeWidth="1.4" />
          </g>
        )}

        {id === "factory" && (
          <g>
            {/* Saw-tooth bays, chimney stack, grid windows and stacked boxes */}
            <rect x="520" y="6" width="18" height="32" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="518" y="6" width="22" height="6" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            {sawtooths.map((x) => (
              <g key={x}>
                <path d={`M ${x} 46 L ${x + 92} 14 L ${x + 92} 46 Z`} fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <rect x={x + 92} y="14" width="36" height="32" fill={WASH} stroke={INK} strokeWidth="1.75" />
                <line x1={x + 104} y1="14" x2={x + 104} y2="46" stroke={INK} strokeWidth="1.25" />
                <line x1={x + 116} y1="14" x2={x + 116} y2="46" stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
            <rect x="0" y="46" width="640" height="53" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            {[46, 152, 412, 518].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="56" width="76" height="32" fill={WASH} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 25} y1="56" x2={wx + 25} y2="88" stroke={INK} strokeWidth="1.2" />
                <line x1={wx + 51} y1="56" x2={wx + 51} y2="88" stroke={INK} strokeWidth="1.2" />
                <line x1={wx} y1="72" x2={wx + 76} y2="72" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
            <rect x="256" y="54" width="128" height="45" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            {[64, 73, 82, 91].map((ry) => (
              <line key={ry} x1="256" y1={ry} x2="384" y2={ry} stroke={INK} strokeWidth="1.2" />
            ))}
            <rect x="272" y="75" width="24" height="24" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <rect x="300" y="79" width="22" height="20" fill={CREAM} stroke={INK} strokeWidth="1.5" />
            <rect x="284" y="57" width="20" height="18" fill={WASH} stroke={INK} strokeWidth="1.4" />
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
