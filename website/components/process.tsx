"use client";

import { useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type ProcessStep = {
  name: string;
  body: string;
};

const SVG_SIZE = 560;
const CENTER = SVG_SIZE / 2;
const RING_RADIUS = 168;

const EXPO_EASE = [0.16, 1, 0.3, 1] as const;
const QUART_EASE = [0.25, 1, 0.5, 1] as const;

function getRingPoint(angleRad: number, radius = RING_RADIUS) {
  return {
    x: Number((CENTER + radius * Math.cos(angleRad)).toFixed(2)),
    y: Number((CENTER + radius * Math.sin(angleRad)).toFixed(2)),
  };
}

function getLabelPlacement(index: number, count: number, x: number, y: number) {
  const angleDeg = (((index * 360) / count - 90) % 360 + 360) % 360;

  if (Math.abs(angleDeg - 270) < 12) {
    return {
      x,
      y: y - 40,
      textAnchor: "middle" as const,
      dominantBaseline: "auto" as const,
    };
  }
  if (Math.abs(angleDeg - 90) < 12) {
    return {
      x,
      y: y + 42,
      textAnchor: "middle" as const,
      dominantBaseline: "hanging" as const,
    };
  }
  if (angleDeg > 270 || angleDeg < 90) {
    return {
      x: x + 38,
      y,
      textAnchor: "start" as const,
      dominantBaseline: "central" as const,
    };
  }
  return {
    x: x - 38,
    y,
    textAnchor: "end" as const,
    dominantBaseline: "central" as const,
  };
}

export default function Process({ steps }: { steps: ProcessStep[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const count = steps.length;
  const safeActive = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const shouldShowRing = Boolean(shouldReduceMotion) || isInView;
  const progress = count > 1 ? safeActive / count : 0;

  // Two clockwise 180-degree arcs starting from 12 o'clock so pathLength draws from top clockwise.
  const ringPath = `M ${CENTER} ${CENTER - RING_RADIUS} A ${RING_RADIUS} ${RING_RADIUS} 0 1 1 ${CENTER} ${CENTER + RING_RADIUS} A ${RING_RADIUS} ${RING_RADIUS} 0 1 1 ${CENTER} ${CENTER - RING_RADIUS}`;

  const ariaLabel =
    count > 0
      ? `How we work: ${steps.map((step, i) => `${i + 1}. ${step.name}`).join(", ")}`
      : "How we work process ring";

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
    >
      <ol className="space-y-1.5 lg:col-span-6" aria-label="Process steps">
        {steps.map((step, index) => {
          const isActive = index === safeActive;
          return (
            <li key={`${step.name}-${index}`}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "group flex w-full items-start gap-4 rounded-card px-4 py-3.5 text-left transition-colors duration-200",
                  isActive
                    ? "bg-champagne-wash"
                    : "bg-transparent hover:bg-champagne-wash/50"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular transition-colors duration-200",
                    isActive
                      ? "border-champagne bg-champagne text-ink"
                      : "border-line-strong bg-raised text-slate group-hover:border-champagne/60 group-hover:text-ink"
                  )}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-base font-medium leading-snug text-ink">
                    {step.name}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
                    {step.body}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* phones read the list; the ring is the desktop picture of the same six steps */}
      <div className="hidden justify-center lg:col-span-6 lg:flex">
        <div className="w-full max-w-[560px]">
          <svg
            viewBox={`-90 -10 ${SVG_SIZE + 180} ${SVG_SIZE + 20}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={ariaLabel}
          >
            {/* Base track */}
            <motion.path
              d={ringPath}
              fill="none"
              stroke="var(--color-champagne)"
              strokeOpacity={0.35}
              strokeWidth={2}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: shouldShowRing ? 1 : 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 1.1, ease: EXPO_EASE }
              }
              onAnimationComplete={() => {
                if (shouldShowRing) {
                  setIntroDone(true);
                }
              }}
            />

            {/* Active progress arc from step 1 to current step */}
            <motion.path
              d={ringPath}
              fill="none"
              stroke="var(--color-champagne)"
              strokeWidth={2.5}
              strokeLinecap="butt"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: shouldShowRing ? progress : 0,
                opacity: shouldShowRing && safeActive > 0 ? 1 : 0,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.32,
                      ease: QUART_EASE,
                      delay: introDone ? 0 : 0.9,
                    }
              }
            />

            {/* Directional chevrons between nodes */}
            {count > 1 &&
              steps.map((step, index) => {
                const midAngle =
                  -Math.PI / 2 + ((index + 0.5) * 2 * Math.PI) / count;
                const { x, y } = getRingPoint(midAngle);
                const rotationDeg = Number(
                  ((midAngle * 180) / Math.PI + 90).toFixed(2)
                );
                const isCompletedSegment = index < safeActive;

                return (
                  <motion.g
                    key={`${uid}-chevron-${step.name}-${index}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: shouldShowRing ? 1 : 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.3,
                            ease: QUART_EASE,
                            delay: introDone ? 0 : 0.2 + index * 0.08,
                          }
                    }
                  >
                    <circle cx={x} cy={y} r={8} fill="var(--color-bg)" />
                    <path
                      d="M -3.2 -4.2 L 2.4 0 L -3.2 4.2"
                      transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}
                      fill="none"
                      stroke="var(--color-champagne)"
                      strokeOpacity={isCompletedSegment ? 1 : 0.5}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.g>
                );
              })}

            {/* Center label */}
            <text
              x={CENTER}
              y={CENTER - 10}
              textAnchor="middle"
              className="font-display fill-ink text-[30px]"
              style={{ letterSpacing: "-0.025em" }}
            >
              From idea
            </text>
            <text
              x={CENTER}
              y={CENTER + 28}
              textAnchor="middle"
              className="font-display fill-ink text-[30px]"
              style={{ letterSpacing: "-0.025em" }}
            >
              to support
            </text>

            {/* Step nodes */}
            {steps.map((step, index) => {
              const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
              const { x, y } = getRingPoint(angle);
              const labelPos = getLabelPlacement(index, count, x, y);
              const isActive = index === safeActive;

              return (
                <g
                  key={`${uid}-node-${step.name}-${index}`}
                  onClick={() => setActiveIndex(index)}
                  className="cursor-pointer"
                >
                  <g transform={`translate(${x}, ${y})`}>
                    <motion.g
                      initial={{ opacity: 0, scale: 0.84 }}
                      animate={
                        shouldShowRing
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 0.84 }
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.35,
                              ease: QUART_EASE,
                              delay: introDone ? 0 : 0.15 + index * 0.08,
                            }
                      }
                    >
                      {/* Subtle state ring for the active node */}
                      <motion.circle
                        cx={0}
                        cy={0}
                        r={32}
                        fill="var(--color-champagne)"
                        initial={false}
                        animate={{
                          opacity: isActive ? 0.22 : 0,
                          scale: isActive ? 1 : 0.85,
                        }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.3, ease: QUART_EASE }
                        }
                      />

                      <circle
                        cx={0}
                        cy={0}
                        r={23}
                        fill={
                          isActive
                            ? "var(--color-champagne)"
                            : "var(--color-raised)"
                        }
                        stroke={
                          isActive
                            ? "var(--color-champagne)"
                            : "var(--color-line-strong)"
                        }
                        strokeWidth={1.5}
                        className="transition-[fill,stroke] duration-300"
                      />

                      <text
                        x={0}
                        y={0}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={
                          isActive ? "var(--color-ink)" : "var(--color-slate)"
                        }
                        className="font-sans text-[16px] font-medium tabular transition-[fill] duration-300"
                      >
                        {index + 1}
                      </text>
                    </motion.g>
                  </g>

                  <motion.text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor={labelPos.textAnchor}
                    dominantBaseline={labelPos.dominantBaseline}
                    fill={
                      isActive ? "var(--color-ink)" : "var(--color-slate)"
                    }
                    initial={{ opacity: 0 }}
                    animate={{ opacity: shouldShowRing ? 1 : 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.35,
                            ease: QUART_EASE,
                            delay: introDone ? 0 : 0.22 + index * 0.08,
                          }
                    }
                    className="font-sans text-[18px] font-medium transition-[fill] duration-300"
                  >
                    {step.name}
                  </motion.text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
