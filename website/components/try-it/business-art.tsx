"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { BusinessId } from "@/lib/demo";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

/*
  Flat, architectural ink-bronze-cream drawings for each business type:
  - Sign: live business front directly below the name field (<=150px tall at 375px, instant name updates)
  - Banner: 98px header band for the example website (no text)
  - Motif: compact 36px emblem for the social post and visiting card in Stage 1

  Each drawing is a CSS @container: base details sit safely inside the narrowest width (280px Sign, 238px Banner),
  and symmetrical pairs of windows, lamps, and pillars appear only once the drawing's own width leaves clean margin.
*/

const INK = "#16181b";
const BRONZE = "#8a5f24";
const GOLD = "#c68b40";
const WASH = "#f3e6cf";
const CREAM = "#fdfaf4";
const SURFACE = "#f1e9da";
const LINE_STRONG = "#d6c6a8";

function SignRoof({ id }: { id: BusinessId }) {
  const scallops = Array.from({ length: 20 }, (_, i) => i * 39);
  const sawtooths = Array.from({ length: 7 }, (_, i) => i * 112);

  return (
    <svg viewBox="0 0 780 44" preserveAspectRatio="xMidYMid slice" className="block h-[42px] w-full" aria-hidden="true">
      {id === "shop" && (
        <g>
          <line x1="0" y1="6" x2="780" y2="6" stroke={INK} strokeWidth="2" />
          {scallops.map((x, i) => (
            <path
              key={x}
              d={`M ${x} 6 L ${x + 39} 6 L ${x + 39} 29 A 19.5 12 0 0 1 ${x} 29 Z`}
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
          <rect x="0" y="32" width="780" height="12" fill={SURFACE} />
          <line x1="0" y1="32" x2="780" y2="32" stroke={INK} strokeWidth="1.75" />
          <line x1="0" y1="38" x2="780" y2="38" stroke={LINE_STRONG} strokeWidth="1.5" />
          <path d="M 302 32 L 318 18 L 462 18 L 478 32 Z" fill={CREAM} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <circle cx="390" cy="22" r="16" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <circle cx="390" cy="22" r="12.5" fill={WASH} />
          <path d="M 387 14 h 6 v 5 h 5 v 6 h -5 v 5 h -6 v -5 h -5 v -6 h 5 z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
        </g>
      )}

      {id === "restaurant" && (
        <g>
          <line x1="0" y1="8" x2="780" y2="8" stroke={INK} strokeWidth="2" />
          <path d="M 0 8 L 780 8 L 780 16 L 0 16 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
          {[292, 390, 488].map((cx) => (
            <g key={cx}>
              <path d={`M ${cx - 12} 28 L ${cx + 12} 28 L ${cx + 22} 44 L ${cx - 22} 44 Z`} fill={WASH} opacity="0.85" />
              <line x1={cx} y1="16" x2={cx} y2="23" stroke={INK} strokeWidth="1.75" />
              <path d={`M ${cx - 14} 30 A 14 10 0 0 1 ${cx + 14} 30 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
              <circle cx={cx} cy="32" r="3" fill={CREAM} stroke={INK} strokeWidth="1.25" />
            </g>
          ))}
          <g className="hidden @[470px]:inline">
            {[200, 580].map((cx) => (
              <g key={cx}>
                <path d={`M ${cx - 12} 28 L ${cx + 12} 28 L ${cx + 22} 44 L ${cx - 22} 44 Z`} fill={WASH} opacity="0.85" />
                <line x1={cx} y1="16" x2={cx} y2="23" stroke={INK} strokeWidth="1.75" />
                <path d={`M ${cx - 14} 30 A 14 10 0 0 1 ${cx + 14} 30 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <circle cx={cx} cy="32" r="3" fill={CREAM} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
          </g>
          <g className="hidden @[620px]:inline">
            {[114, 666].map((cx) => (
              <g key={cx}>
                <path d={`M ${cx - 12} 28 L ${cx + 12} 28 L ${cx + 22} 44 L ${cx - 22} 44 Z`} fill={WASH} opacity="0.85" />
                <line x1={cx} y1="16" x2={cx} y2="23" stroke={INK} strokeWidth="1.75" />
                <path d={`M ${cx - 14} 30 A 14 10 0 0 1 ${cx + 14} 30 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <circle cx={cx} cy="32" r="3" fill={CREAM} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
          </g>
        </g>
      )}

      {id === "school" && (
        <g>
          <path d="M 0 38 L 310 38 L 350 26 L 430 26 L 470 38 L 780 38 L 780 44 L 0 44 Z" fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <line x1="390" y1="2" x2="390" y2="10" stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M 390 3 L 402 6 L 390 9 Z" fill={GOLD} stroke={INK} strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M 356 22 L 390 9 L 424 22 Z" fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
          <rect x="364" y="22" width="52" height="21" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <path d="M 377 43 L 377 32 A 13 10 0 0 1 403 32 L 403 43 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
          <path d="M 383 38 C 383 31, 397 31, 397 38 L 399 40 L 381 40 Z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
        </g>
      )}

      {id === "factory" && (
        <g>
          <rect x="478" y="4" width="16" height="26" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="476" y="4" width="20" height="5" fill={GOLD} stroke={INK} strokeWidth="1.5" />
          {sawtooths.map((x) => (
            <g key={x}>
              <path d={`M ${x} 36 L ${x + 82} 12 L ${x + 82} 36 Z`} fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
              <rect x={x + 82} y="12" width="30" height="24" fill={WASH} stroke={INK} strokeWidth="1.75" />
              <line x1={x + 92} y1="12" x2={x + 92} y2="36" stroke={INK} strokeWidth="1.25" />
              <line x1={x + 102} y1="12" x2={x + 102} y2="36" stroke={INK} strokeWidth="1.25" />
            </g>
          ))}
          <rect x="0" y="36" width="780" height="8" fill={CREAM} stroke={INK} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

function SignLower({ id }: { id: BusinessId }) {
  const gateBars = Array.from({ length: 13 }, (_, i) => 294 + i * 16);

  return (
    <svg viewBox="0 0 780 34" preserveAspectRatio="xMidYMid slice" className="block h-[32px] w-full" aria-hidden="true">
      <line x1="0" y1="33" x2="780" y2="33" stroke={INK} strokeWidth="2" />

      {id === "shop" && (
        <g>
          <rect x="0" y="21" width="780" height="12" fill={SURFACE} />
          <line x1="0" y1="21" x2="780" y2="21" stroke={LINE_STRONG} strokeWidth="1.5" />

          {/* Base symmetrical windows around centered shop door (safe at 280px) */}
          <rect x="268" y="4" width="80" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="278" y="13" width="16" height="14" fill={GOLD} stroke={INK} strokeWidth="1.35" />
          <line x1="286" y1="13" x2="286" y2="27" stroke={INK} strokeWidth="1.2" />
          <rect x="300" y="10" width="18" height="17" fill={WASH} stroke={INK} strokeWidth="1.35" />
          <rect x="324" y="15" width="14" height="12" fill={SURFACE} stroke={INK} strokeWidth="1.35" />

          <rect x="364" y="2" width="52" height="31" fill={WASH} stroke={INK} strokeWidth="1.75" />
          <rect x="371" y="7" width="38" height="14" fill={CREAM} stroke={INK} strokeWidth="1.25" />
          <circle cx="406" cy="24" r="2.2" fill={GOLD} stroke={INK} strokeWidth="1" />

          <rect x="432" y="4" width="80" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="442" y="15" width="14" height="12" fill={SURFACE} stroke={INK} strokeWidth="1.35" />
          <rect x="462" y="10" width="18" height="17" fill={WASH} stroke={INK} strokeWidth="1.35" />
          <rect x="486" y="13" width="16" height="14" fill={GOLD} stroke={INK} strokeWidth="1.35" />
          <line x1="494" y1="13" x2="494" y2="27" stroke={INK} strokeWidth="1.2" />

          {/* Outer pair 1 (>= 470px) */}
          <g className="hidden @[470px]:inline">
            {[174, 530].map((wx, idx) => (
              <g key={wx}>
                <rect x={wx} y="4" width="76" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.6" />
                <rect x={wx + (idx === 0 ? 12 : 46)} y="13" width="18" height="14" fill={GOLD} stroke={INK} strokeWidth="1.3" />
                <rect x={wx + (idx === 0 ? 38 : 14)} y="10" width="22" height="17" fill={WASH} stroke={INK} strokeWidth="1.3" />
              </g>
            ))}
          </g>

          {/* Outer pair 2 (>= 620px) */}
          <g className="hidden @[620px]:inline">
            {[86, 622].map((wx, idx) => (
              <g key={wx}>
                <rect x={wx} y="4" width="72" height="23" rx="3" fill={CREAM} stroke={INK} strokeWidth="1.6" />
                <rect x={wx + (idx === 0 ? 12 : 38)} y="11" width="20" height="16" fill={WASH} stroke={INK} strokeWidth="1.25" />
                <rect x={wx + (idx === 0 ? 40 : 12)} y="14" width="18" height="13" fill={SURFACE} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
          </g>
        </g>
      )}

      {id === "clinic" && (
        <g>
          <line x1="0" y1="12" x2="780" y2="12" stroke={LINE_STRONG} strokeWidth="1.4" />
          <line x1="0" y1="24" x2="780" y2="24" stroke={LINE_STRONG} strokeWidth="1.4" />

          {/* Base centered clinic doors + planters (plenty of space at 280px) */}
          <rect x="344" y="2" width="92" height="28" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <rect x="350" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <rect x="393" y="6" width="37" height="24" fill={WASH} stroke={INK} strokeWidth="1.25" />
          <line x1="384" y1="14" x2="384" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <line x1="396" y1="14" x2="396" y2="22" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
          <rect x="328" y="30" width="124" height="3" fill={SURFACE} stroke={INK} strokeWidth="1.25" />
          {[312, 468].map((px) => (
            <g key={px}>
              <rect x={px - 8} y="22" width="16" height="11" fill={GOLD} stroke={INK} strokeWidth="1.35" />
              <circle cx={px} cy="16" r="6.5" fill={WASH} stroke={INK} strokeWidth="1.35" />
            </g>
          ))}

          {/* Window pair 1 (>= 340px) */}
          <g className="hidden @[340px]:inline">
            {[236, 492].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="6" width="52" height="19" rx="2" fill={CREAM} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 26} y1="6" x2={wx + 26} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
              </g>
            ))}
          </g>

          {/* Window pair 2 (>= 480px) */}
          <g className="hidden @[480px]:inline">
            {[160, 568].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="6" width="52" height="19" rx="2" fill={CREAM} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 26} y1="6" x2={wx + 26} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
              </g>
            ))}
          </g>

          {/* Window pair 3 (>= 620px) */}
          <g className="hidden @[620px]:inline">
            {[86, 642].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="6" width="52" height="19" rx="2" fill={CREAM} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 26} y1="6" x2={wx + 26} y2="25" stroke={LINE_STRONG} strokeWidth="1.25" />
              </g>
            ))}
          </g>
        </g>
      )}

      {id === "restaurant" && (
        <g>
          <rect x="0" y="22" width="780" height="11" fill={SURFACE} />
          <line x1="0" y1="22" x2="780" y2="22" stroke={LINE_STRONG} strokeWidth="1.5" />

          {/* Base symmetrical arched windows around centered cafe door */}
          {[268, 434].map((ax) => (
            <g key={ax}>
              <path d={`M ${ax} 27 L ${ax} 14 A 39 11 0 0 1 ${ax + 78} 14 L ${ax + 78} 27 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
              <line x1={ax + 39} y1="4" x2={ax + 39} y2="27" stroke={INK} strokeWidth="1.2" />
              <line x1={ax + 20} y1="6" x2={ax + 20} y2="14" stroke={INK} strokeWidth="1.1" />
              <line x1={ax + 58} y1="6" x2={ax + 58} y2="14" stroke={INK} strokeWidth="1.1" />
              <path d={`M ${ax + 14} 16 A 6 5 0 0 1 ${ax + 26} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
              <path d={`M ${ax + 52} 16 A 6 5 0 0 1 ${ax + 64} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
            </g>
          ))}
          <rect x="364" y="3" width="52" height="30" fill={CREAM} stroke={INK} strokeWidth="1.75" />
          <path d="M 372 22 L 372 13 A 18 7 0 0 1 408 13 L 408 22 Z" fill={WASH} stroke={INK} strokeWidth="1.3" />
          <circle cx="400" cy="26" r="2" fill={GOLD} stroke={INK} strokeWidth="1" />

          {/* Window pair 1 (>= 470px) */}
          <g className="hidden @[470px]:inline">
            {[164, 538].map((ax) => (
              <g key={ax}>
                <path d={`M ${ax} 27 L ${ax} 14 A 39 11 0 0 1 ${ax + 78} 14 L ${ax + 78} 27 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
                <line x1={ax + 39} y1="4" x2={ax + 39} y2="27" stroke={INK} strokeWidth="1.2" />
                <line x1={ax + 20} y1="6" x2={ax + 20} y2="14" stroke={INK} strokeWidth="1.1" />
                <line x1={ax + 58} y1="6" x2={ax + 58} y2="14" stroke={INK} strokeWidth="1.1" />
                <path d={`M ${ax + 14} 16 A 6 5 0 0 1 ${ax + 26} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
                <path d={`M ${ax + 52} 16 A 6 5 0 0 1 ${ax + 64} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
              </g>
            ))}
          </g>

          {/* Window pair 2 (>= 620px) */}
          <g className="hidden @[620px]:inline">
            {[82, 628].map((ax) => (
              <g key={ax}>
                <path d={`M ${ax} 27 L ${ax} 14 A 35 10 0 0 1 ${ax + 70} 14 L ${ax + 70} 27 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
                <line x1={ax + 35} y1="5" x2={ax + 35} y2="27" stroke={INK} strokeWidth="1.2" />
                <line x1={ax + 18} y1="7" x2={ax + 18} y2="14" stroke={INK} strokeWidth="1.1" />
                <line x1={ax + 52} y1="7" x2={ax + 52} y2="14" stroke={INK} strokeWidth="1.1" />
                <path d={`M ${ax + 12} 16 A 6 5 0 0 1 ${ax + 24} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
                <path d={`M ${ax + 46} 16 A 6 5 0 0 1 ${ax + 58} 16 Z`} fill={GOLD} stroke={INK} strokeWidth="1.1" />
              </g>
            ))}
          </g>
        </g>
      )}

      {id === "school" && (
        <g>
          <rect x="0" y="14" width="270" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          <rect x="510" y="14" width="270" height="19" fill={SURFACE} stroke={INK} strokeWidth="1.5" />
          <line x1="0" y1="19" x2="270" y2="19" stroke={LINE_STRONG} strokeWidth="1.3" />
          <line x1="510" y1="19" x2="780" y2="19" stroke={LINE_STRONG} strokeWidth="1.3" />

          {/* Base gate pillars and wrought-iron gate */}
          {[270, 494].map((px) => (
            <g key={px}>
              <rect x={px} y="6" width="16" height="27" fill={CREAM} stroke={INK} strokeWidth="1.6" />
              <rect x={px - 2} y="3" width="20" height="4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            </g>
          ))}
          <line x1="286" y1="12" x2="494" y2="12" stroke={INK} strokeWidth="1.6" />
          <line x1="286" y1="26" x2="494" y2="26" stroke={INK} strokeWidth="1.5" />
          <path d="M 358 12 A 32 9 0 0 1 422 12" fill="none" stroke={GOLD} strokeWidth="2.2" />
          {gateBars.map((bx) => (
            <line key={bx} x1={bx} y1={bx >= 358 && bx <= 422 ? 7 : 10} x2={bx} y2="33" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          ))}

          {/* Wall pillars + classroom arched windows pair 1 (>= 450px) */}
          <g className="hidden @[450px]:inline">
            {[178, 586].map((px) => (
              <g key={px}>
                <rect x={px} y="6" width="16" height="27" fill={CREAM} stroke={INK} strokeWidth="1.6" />
                <rect x={px - 2} y="3" width="20" height="4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
              </g>
            ))}
            {[212, 528].map((wx) => (
              <path key={wx} d={`M ${wx} 27 L ${wx} 10 A 20 8 0 0 1 ${wx + 40} 10 L ${wx + 40} 27 Z`} fill={CREAM} stroke={INK} strokeWidth="1.5" />
            ))}
          </g>

          {/* Wall pillars + classroom arched windows pair 2 (>= 600px) */}
          <g className="hidden @[600px]:inline">
            {[94, 670].map((px) => (
              <g key={px}>
                <rect x={px} y="6" width="16" height="27" fill={CREAM} stroke={INK} strokeWidth="1.6" />
                <rect x={px - 2} y="3" width="20" height="4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
              </g>
            ))}
            {[124, 616].map((wx) => (
              <path key={wx} d={`M ${wx} 27 L ${wx} 10 A 20 8 0 0 1 ${wx + 40} 10 L ${wx + 40} 27 Z`} fill={CREAM} stroke={INK} strokeWidth="1.5" />
            ))}
          </g>
        </g>
      )}

      {id === "factory" && (
        <g>
          <line x1="0" y1="12" x2="780" y2="12" stroke={LINE_STRONG} strokeWidth="1.3" />
          <line x1="0" y1="23" x2="780" y2="23" stroke={LINE_STRONG} strokeWidth="1.3" />

          {/* Base symmetrical grid windows around centered shutter */}
          {[268, 456].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="4" width="56" height="22" fill={CREAM} stroke={INK} strokeWidth="1.5" />
              <line x1={wx + 19} y1="4" x2={wx + 19} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx + 37} y1="4" x2={wx + 37} y2="26" stroke={INK} strokeWidth="1.2" />
              <line x1={wx} y1="15" x2={wx + 56} y2="15" stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
          <rect x="336" y="2" width="108" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
          {[9, 15, 21, 27].map((ry) => (
            <line key={ry} x1="336" y1={ry} x2="444" y2={ry} stroke={INK} strokeWidth="1.2" />
          ))}
          <rect x="378" y="27" width="24" height="3" fill={GOLD} />

          {/* Window pair 1 (>= 460px) */}
          <g className="hidden @[460px]:inline">
            {[184, 536].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="4" width="60" height="22" fill={CREAM} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 20} y1="4" x2={wx + 20} y2="26" stroke={INK} strokeWidth="1.2" />
                <line x1={wx + 40} y1="4" x2={wx + 40} y2="26" stroke={INK} strokeWidth="1.2" />
                <line x1={wx} y1="15" x2={wx + 60} y2="15" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
          </g>

          {/* Window pair 2 (>= 600px) */}
          <g className="hidden @[600px]:inline">
            {[96, 624].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="4" width="60" height="22" fill={CREAM} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 20} y1="4" x2={wx + 20} y2="26" stroke={INK} strokeWidth="1.2" />
                <line x1={wx + 40} y1="4" x2={wx + 40} y2="26" stroke={INK} strokeWidth="1.2" />
                <line x1={wx} y1="15" x2={wx + 60} y2="15" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
          </g>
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
  // the first drawing is simply there, with scripts off too; only a change of business fades in
  const [seen, setSeen] = useState({ id, changed: false });
  if (seen.id !== id) setSeen({ id, changed: true });
  const from = still || !seen.changed ? false : { opacity: 0.35 };

  return (
    <div
      aria-hidden="true"
      className="@container relative w-full overflow-hidden rounded-inner border border-line-strong bg-bg shadow-[0_6px_18px_-14px_rgb(60_40_10/0.3)]"
    >
      <motion.div
        key={`roof-${id}`}
        initial={from}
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
          <p className="min-w-0 font-display text-[14.5px] leading-[1.2] font-bold tracking-[-0.015em] [overflow-wrap:anywhere] sm:text-[17px]">
            {name}
          </p>
        </div>
      </div>

      <motion.div
        key={`lower-${id}`}
        initial={from}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        <SignLower id={id} />
      </motion.div>
    </div>
  );
}

export function Banner({ id }: { id: BusinessId }) {
  const scallops = Array.from({ length: 18 }, (_, i) => i * 40);
  const sawtooths = Array.from({ length: 6 }, (_, i) => i * 120);

  return (
    <div aria-hidden="true" className="@container w-full overflow-hidden border-b border-line bg-surface/65">
      <svg viewBox="0 0 720 100" preserveAspectRatio="xMidYMid slice" className="block h-[98px] w-full">
        <line x1="0" y1="99" x2="720" y2="99" stroke={INK} strokeWidth="2" />

        {id === "shop" && (
          <g>
            <rect x="0" y="0" width="720" height="99" fill={WASH} opacity="0.35" />
            <rect x="0" y="74" width="720" height="25" fill={SURFACE} />
            <line x1="0" y1="74" x2="720" y2="74" stroke={LINE_STRONG} strokeWidth="1.5" />

            {/* Base shopfront (safe at 238px) */}
            <rect x="256" y="42" width="68" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="264" y="64" width="20" height="26" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            <line x1="274" y1="64" x2="274" y2="90" stroke={INK} strokeWidth="1.2" />
            <rect x="290" y="56" width="26" height="34" fill={WASH} stroke={INK} strokeWidth="1.4" />

            <rect x="334" y="42" width="52" height="57" fill={WASH} stroke={INK} strokeWidth="1.75" />
            <rect x="342" y="50" width="36" height="22" fill={CREAM} stroke={INK} strokeWidth="1.3" />
            <circle cx="377" cy="80" r="2.4" fill={GOLD} stroke={INK} strokeWidth="1" />

            <rect x="396" y="42" width="68" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="404" y="56" width="26" height="34" fill={WASH} stroke={INK} strokeWidth="1.4" />
            <rect x="436" y="64" width="20" height="26" fill={GOLD} stroke={INK} strokeWidth="1.4" />
            <line x1="446" y1="64" x2="446" y2="90" stroke={INK} strokeWidth="1.2" />

            {/* Outer display bay pair (>= 410px) */}
            <g className="hidden @[410px]:inline">
              {[164, 480].map((wx, idx) => (
                <g key={wx}>
                  <rect x={wx} y="42" width="76" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
                  <rect x={wx + (idx === 0 ? 12 : 42)} y="60" width="22" height="30" fill={GOLD} stroke={INK} strokeWidth="1.4" />
                  <line x1={wx + (idx === 0 ? 23 : 53)} y1="60" x2={wx + (idx === 0 ? 23 : 53)} y2="90" stroke={INK} strokeWidth="1.2" />
                  <rect x={wx + (idx === 0 ? 40 : 12)} y="66" width="24" height="24" fill={WASH} stroke={INK} strokeWidth="1.4" />
                </g>
              ))}
            </g>

            {/* Far outer display bay pair (>= 580px) */}
            <g className="hidden @[580px]:inline">
              {[76, 572].map((wx, idx) => (
                <g key={wx}>
                  <rect x={wx} y="42" width="72" height="48" fill={CREAM} stroke={INK} strokeWidth="1.75" />
                  <rect x={wx + (idx === 0 ? 12 : 36)} y="58" width="24" height="32" fill={WASH} stroke={INK} strokeWidth="1.4" />
                  <rect x={wx + (idx === 0 ? 42 : 12)} y="68" width="18" height="22" fill={SURFACE} stroke={INK} strokeWidth="1.4" />
                </g>
              ))}
            </g>

            <line x1="0" y1="6" x2="720" y2="6" stroke={INK} strokeWidth="2" />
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
            <rect x="0" y="28" width="720" height="71" fill={CREAM} />
            <line x1="0" y1="28" x2="720" y2="28" stroke={INK} strokeWidth="1.75" />
            <line x1="0" y1="35" x2="720" y2="35" stroke={LINE_STRONG} strokeWidth="1.5" />
            <line x1="0" y1="74" x2="720" y2="74" stroke={LINE_STRONG} strokeWidth="1.25" />

            {/* Base centered entrance + cross pediment (safe at 238px) */}
            <path d="M 272 28 L 294 12 L 426 12 L 448 28 Z" fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <rect x="314" y="42" width="92" height="57" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <rect x="322" y="50" width="35" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <rect x="363" y="50" width="35" height="44" fill={CREAM} stroke={INK} strokeWidth="1.35" />
            <circle cx="360" cy="24" r="18" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <circle cx="360" cy="24" r="14" fill={WASH} />
            <path d="M 356.5 15 h 7 v 5.5 h 5.5 v 7 h -5.5 v 5.5 h -7 v -5.5 h -5.5 v -7 h 5.5 z" fill={GOLD} stroke={INK} strokeWidth="1.35" strokeLinejoin="round" />
            {[290, 430].map((px) => (
              <g key={px}>
                <rect x={px - 9} y="82" width="18" height="17" fill={GOLD} stroke={INK} strokeWidth="1.4" />
                <circle cx={px} cy="75" r="8" fill={WASH} stroke={INK} strokeWidth="1.4" />
              </g>
            ))}

            {/* Window pair 1 (>= 340px) */}
            <g className="hidden @[340px]:inline">
              {[210, 458].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="48" width="52" height="36" rx="3" fill={WASH} stroke={INK} strokeWidth="1.6" />
                  <line x1={wx + 26} y1="48" x2={wx + 26} y2="84" stroke={INK} strokeWidth="1.25" />
                </g>
              ))}
            </g>

            {/* Window pair 2 (>= 460px) */}
            <g className="hidden @[460px]:inline">
              {[138, 530].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="48" width="52" height="36" rx="3" fill={WASH} stroke={INK} strokeWidth="1.6" />
                  <line x1={wx + 26} y1="48" x2={wx + 26} y2="84" stroke={INK} strokeWidth="1.25" />
                </g>
              ))}
            </g>

            {/* Window pair 3 (>= 600px) */}
            <g className="hidden @[600px]:inline">
              {[66, 602].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="48" width="52" height="36" rx="3" fill={WASH} stroke={INK} strokeWidth="1.6" />
                  <line x1={wx + 26} y1="48" x2={wx + 26} y2="84" stroke={INK} strokeWidth="1.25" />
                </g>
              ))}
            </g>
          </g>
        )}

        {id === "restaurant" && (
          <g>
            <rect x="0" y="0" width="720" height="99" fill={SURFACE} opacity="0.6" />
            <rect x="0" y="76" width="720" height="23" fill={WASH} opacity="0.55" />
            <line x1="0" y1="76" x2="720" y2="76" stroke={LINE_STRONG} strokeWidth="1.5" />

            {/* Base dining windows & lamps (safe at 238px) */}
            {[304, 416].map((ax) => (
              <g key={ax}>
                <path d={`M ${ax - 42} 99 L ${ax - 42} 64 A 42 18 0 0 1 ${ax + 42} 64 L ${ax + 42} 99 Z`} fill={CREAM} stroke={INK} strokeWidth="1.75" />
                <line x1={ax} y1="46" x2={ax} y2="99" stroke={LINE_STRONG} strokeWidth="1.3" />
                <path d={`M ${ax - 22} 92 L ${ax + 22} 92`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                <path d={`M ${ax - 11} 92 C ${ax - 11} 80, ${ax + 11} 80, ${ax + 11} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.35" />
              </g>
            ))}
            {[286, 360, 434].map((cx) => (
              <g key={cx}>
                <path d={`M ${cx - 16} 34 L ${cx + 16} 34 L ${cx + 32} 99 L ${cx - 32} 99 Z`} fill={WASH} opacity="0.65" />
                <line x1={cx} y1="0" x2={cx} y2="24" stroke={INK} strokeWidth="1.8" />
                <path d={`M ${cx - 18} 36 A 18 13 0 0 1 ${cx + 18} 36 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <circle cx={cx} cy="38" r="3.2" fill={CREAM} stroke={INK} strokeWidth="1.25" />
              </g>
            ))}

            {/* Outer arched windows & hanging lamps pair 1 (>= 420px) */}
            <g className="hidden @[420px]:inline">
              {[200, 520].map((ax) => (
                <g key={ax}>
                  <path d={`M ${ax - 42} 99 L ${ax - 42} 64 A 42 18 0 0 1 ${ax + 42} 64 L ${ax + 42} 99 Z`} fill={CREAM} stroke={INK} strokeWidth="1.75" />
                  <line x1={ax} y1="46" x2={ax} y2="99" stroke={LINE_STRONG} strokeWidth="1.3" />
                  <path d={`M ${ax - 22} 92 L ${ax + 22} 92`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                  <path d={`M ${ax - 11} 92 C ${ax - 11} 80, ${ax + 11} 80, ${ax + 11} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.35" />
                </g>
              ))}
              {[204, 516].map((cx) => (
                <g key={cx}>
                  <path d={`M ${cx - 16} 34 L ${cx + 16} 34 L ${cx + 32} 99 L ${cx - 32} 99 Z`} fill={WASH} opacity="0.65" />
                  <line x1={cx} y1="0" x2={cx} y2="24" stroke={INK} strokeWidth="1.8" />
                  <path d={`M ${cx - 18} 36 A 18 13 0 0 1 ${cx + 18} 36 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                  <circle cx={cx} cy="38" r="3.2" fill={CREAM} stroke={INK} strokeWidth="1.25" />
                </g>
              ))}
            </g>

            {/* Outer arched windows & lamps pair 2 (>= 600px) */}
            <g className="hidden @[600px]:inline">
              {[96, 624].map((ax) => (
                <g key={ax}>
                  <path d={`M ${ax - 38} 99 L ${ax - 38} 64 A 38 16 0 0 1 ${ax + 38} 64 L ${ax + 38} 99 Z`} fill={CREAM} stroke={INK} strokeWidth="1.75" />
                  <line x1={ax} y1="48" x2={ax} y2="99" stroke={LINE_STRONG} strokeWidth="1.3" />
                  <path d={`M ${ax - 20} 92 L ${ax + 20} 92`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                  <path d={`M ${ax - 10} 92 C ${ax - 10} 80, ${ax + 10} 80, ${ax + 10} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.35" />
                </g>
              ))}
              {[104, 616].map((cx) => (
                <g key={cx}>
                  <path d={`M ${cx - 16} 34 L ${cx + 16} 34 L ${cx + 32} 99 L ${cx - 32} 99 Z`} fill={WASH} opacity="0.65" />
                  <line x1={cx} y1="0" x2={cx} y2="24" stroke={INK} strokeWidth="1.8" />
                  <path d={`M ${cx - 18} 36 A 18 13 0 0 1 ${cx + 18} 36 Z`} fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                  <circle cx={cx} cy="38" r="3.2" fill={CREAM} stroke={INK} strokeWidth="1.25" />
                </g>
              ))}
            </g>
          </g>
        )}

        {id === "school" && (
          <g>
            <path d="M 0 54 L 292 54 L 292 38 L 360 12 L 428 38 L 428 54 L 720 54 L 720 99 L 0 99 Z" fill={CREAM} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <line x1="0" y1="74" x2="332" y2="74" stroke={LINE_STRONG} strokeWidth="1.3" />
            <line x1="388" y1="74" x2="720" y2="74" stroke={LINE_STRONG} strokeWidth="1.3" />
            <line x1="360" y1="3" x2="360" y2="12" stroke={INK} strokeWidth="1.75" />
            <path d="M 360 4 L 374 7.5 L 360 11 Z" fill={GOLD} stroke={INK} strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 312 34 L 360 14 L 408 34 Z" fill={GOLD} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
            <path d="M 344 60 L 344 46 A 16 12 0 0 1 376 46 L 376 60 Z" fill={WASH} stroke={INK} strokeWidth="1.5" />
            <path d="M 352 54 C 352 44, 368 44, 368 54 L 370 57 L 350 57 Z" fill={GOLD} stroke={INK} strokeWidth="1.3" />
            {[256, 424].map((wx) => (
              <path key={wx} d={`M ${wx} 92 L ${wx} 70 A 20 10 0 0 1 ${wx + 40} 70 L ${wx + 40} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
            ))}
            <rect x="332" y="68" width="56" height="31" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            <line x1="360" y1="68" x2="360" y2="99" stroke={INK} strokeWidth="1.4" />

            {/* Classroom arch pair 1 (>= 400px) */}
            <g className="hidden @[400px]:inline">
              {[180, 494].map((wx) => (
                <path key={wx} d={`M ${wx} 92 L ${wx} 70 A 23 10 0 0 1 ${wx + 46} 70 L ${wx + 46} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
              ))}
            </g>

            {/* Classroom arch pair 2 (>= 560px) */}
            <g className="hidden @[560px]:inline">
              {[104, 570].map((wx) => (
                <path key={wx} d={`M ${wx} 92 L ${wx} 70 A 23 10 0 0 1 ${wx + 46} 70 L ${wx + 46} 92 Z`} fill={WASH} stroke={INK} strokeWidth="1.6" />
              ))}
            </g>
          </g>
        )}

        {id === "factory" && (
          <g>
            <rect x="444" y="6" width="16" height="32" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <rect x="442" y="6" width="20" height="6" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            {sawtooths.map((x) => (
              <g key={x}>
                <path d={`M ${x} 46 L ${x + 86} 14 L ${x + 86} 46 Z`} fill={SURFACE} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
                <rect x={x + 86} y="14" width="34" height="32" fill={WASH} stroke={INK} strokeWidth="1.75" />
                <line x1={x + 97} y1="14" x2={x + 97} y2="46" stroke={INK} strokeWidth="1.25" />
                <line x1={x + 109} y1="14" x2={x + 109} y2="46" stroke={INK} strokeWidth="1.25" />
              </g>
            ))}
            <rect x="0" y="46" width="720" height="53" fill={CREAM} stroke={INK} strokeWidth="1.75" />
            <line x1="0" y1="72" x2="720" y2="72" stroke={LINE_STRONG} strokeWidth="1.25" />

            {/* Base inner windows + loading shutter (safe at 238px) */}
            {[256, 420].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="56" width="44" height="30" fill={WASH} stroke={INK} strokeWidth="1.5" />
                <line x1={wx + 22} y1="56" x2={wx + 22} y2="86" stroke={INK} strokeWidth="1.2" />
                <line x1={wx} y1="71" x2={wx + 44} y2="71" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
            <rect x="310" y="54" width="100" height="45" fill={SURFACE} stroke={INK} strokeWidth="1.75" />
            {[64, 73, 82, 91].map((ry) => (
              <line key={ry} x1="310" y1={ry} x2="410" y2={ry} stroke={INK} strokeWidth="1.2" />
            ))}
            <rect x="322" y="75" width="22" height="24" fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <rect x="348" y="79" width="20" height="20" fill={CREAM} stroke={INK} strokeWidth="1.5" />
            <rect x="333" y="57" width="18" height="18" fill={WASH} stroke={INK} strokeWidth="1.4" />

            {/* Grid window pair 1 (>= 410px) */}
            <g className="hidden @[410px]:inline">
              {[172, 484].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="56" width="64" height="30" fill={WASH} stroke={INK} strokeWidth="1.5" />
                  <line x1={wx + 21} y1="56" x2={wx + 21} y2="86" stroke={INK} strokeWidth="1.2" />
                  <line x1={wx + 43} y1="56" x2={wx + 43} y2="86" stroke={INK} strokeWidth="1.2" />
                  <line x1={wx} y1="71" x2={wx + 64} y2="71" stroke={INK} strokeWidth="1.2" />
                </g>
              ))}
            </g>

            {/* Grid window pair 2 (>= 580px) */}
            <g className="hidden @[580px]:inline">
              {[86, 570].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="56" width="64" height="30" fill={WASH} stroke={INK} strokeWidth="1.5" />
                  <line x1={wx + 21} y1="56" x2={wx + 21} y2="86" stroke={INK} strokeWidth="1.2" />
                  <line x1={wx + 43} y1="56" x2={wx + 43} y2="86" stroke={INK} strokeWidth="1.2" />
                  <line x1={wx} y1="71" x2={wx + 64} y2="71" stroke={INK} strokeWidth="1.2" />
                </g>
              ))}
            </g>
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
