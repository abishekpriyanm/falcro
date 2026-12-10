"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  BarChart3,
  CheckCheck,
  FileText,
  MessageCircle,
  MessageSquareReply,
  Receipt,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NodeItem = {
  id: string;
  label: string;
  short: string; // used when the diagram is narrower than 420px, so each group fits on one row
  Icon: typeof MessageCircle;
};

type MeasuredPath = {
  id: string;
  kind: "input" | "output";
  index: number;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type DiagramMetrics = {
  width: number;
  height: number;
  paths: MeasuredPath[];
};

const INPUTS: NodeItem[] = [
  { id: "whatsapp", label: "WhatsApp messages", short: "WhatsApp", Icon: MessageCircle },
  { id: "forms", label: "Forms", short: "Forms", Icon: FileText },
  { id: "bills", label: "Bills", short: "Bills", Icon: Receipt },
];

const OUTPUTS: NodeItem[] = [
  { id: "answers", label: "Answers", short: "Answers", Icon: MessageSquareReply },
  { id: "data-entry", label: "Data entry done", short: "Data entry", Icon: CheckCheck },
  { id: "reports", label: "Reports", short: "Reports", Icon: BarChart3 },
];

const STACK_BREAKPOINT = 420;
const BEAM_EASE = [0.25, 1, 0.5, 1] as const;
const BEAM_DURATION = 0.95;
const INPUT_STAGGER = 0.18;
const OUTPUT_OFFSET = 1.05;
const OUTPUT_STAGGER = 0.18;

function buildCurve(
  fromRect: DOMRect,
  toRect: DOMRect,
  containerRect: DOMRect,
  isVertical: boolean
) {
  if (isVertical) {
    const x1 = Number(
      (fromRect.left + fromRect.width / 2 - containerRect.left).toFixed(2)
    );
    const y1 = Number((fromRect.bottom - containerRect.top).toFixed(2));
    const x2 = Number(
      (toRect.left + toRect.width / 2 - containerRect.left).toFixed(2)
    );
    const y2 = Number((toRect.top - containerRect.top).toFixed(2));
    const midY = Number(((y1 + y2) / 2).toFixed(2));
    return {
      d: `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`,
      x1,
      y1,
      x2,
      y2,
    };
  }

  const x1 = Number((fromRect.right - containerRect.left).toFixed(2));
  const y1 = Number(
    (fromRect.top + fromRect.height / 2 - containerRect.top).toFixed(2)
  );
  const x2 = Number((toRect.left - containerRect.left).toFixed(2));
  const y2 = Number(
    (toRect.top + toRect.height / 2 - containerRect.top).toFixed(2)
  );
  const midX = Number(((x1 + x2) / 2).toFixed(2));
  return {
    d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
    x1,
    y1,
    x2,
    y2,
  };
}

function NodePill({
  item,
  pillRef,
}: {
  item: NodeItem;
  pillRef: (el: HTMLDivElement | null) => void;
}) {
  const { Icon, label, short } = item;
  return (
    <div
      ref={pillRef}
      className="relative z-10 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-raised px-2.5 py-1.5 shadow-soft @[480px]:gap-2 @[480px]:px-3"
    >
      <Icon
        className="h-4 w-4 shrink-0 text-slate @max-[340px]:hidden"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="truncate text-sm text-ink">
        <span className="@[420px]:hidden">{short}</span>
        <span className="hidden @[420px]:inline">{label}</span>
      </span>
    </div>
  );
}

export default function AiFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<(HTMLDivElement | null)[]>([]);
  const outputRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [metrics, setMetrics] = useState<DiagramMetrics>({
    width: 0,
    height: 0,
    paths: [],
  });
  const [imgFailed, setImgFailed] = useState(false);
  const [beamsFinished, setBeamsFinished] = useState(false);

  const isInView = useInView(containerRef, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    const measure = () => {
      if (cancelled || !containerRef.current || !hubRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const hubRect = hubRef.current.getBoundingClientRect();

      if (containerRect.width === 0 || containerRect.height === 0) return;

      const isVertical = containerRect.width < STACK_BREAKPOINT;
      const nextPaths: MeasuredPath[] = [];

      INPUTS.forEach((item, index) => {
        const el = inputRefs.current[index];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const curve = buildCurve(rect, hubRect, containerRect, isVertical);
        nextPaths.push({
          id: `in-${item.id}`,
          kind: "input",
          index,
          ...curve,
        });
      });

      OUTPUTS.forEach((item, index) => {
        const el = outputRefs.current[index];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const curve = buildCurve(hubRect, rect, containerRect, isVertical);
        nextPaths.push({
          id: `out-${item.id}`,
          kind: "output",
          index,
          ...curve,
        });
      });

      setMetrics({
        width: containerRect.width,
        height: containerRect.height,
        paths: nextPaths,
      });
    };

    const rafId = window.requestAnimationFrame(measure);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(container);
    } else {
      window.addEventListener("resize", measure);
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener("resize", measure);
      }
    };
  }, []);

  const showBeams =
    isInView && !shouldReduceMotion && !beamsFinished && metrics.paths.length > 0;

  return (
    <div
      ref={containerRef}
      className="@container relative w-full max-w-[560px] overflow-hidden px-1 py-2 @[480px]:px-2 @[480px]:py-3"
    >
      {/* SVG connection lines and animated champagne beams */}
      <svg
        width={metrics.width || undefined}
        height={metrics.height || undefined}
        viewBox={
          metrics.width > 0 && metrics.height > 0
            ? `0 0 ${metrics.width} ${metrics.height}`
            : undefined
        }
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        role="img"
        aria-label="Messages, forms and bills go into AI, which returns answers, finished data entry and reports"
      >
        <defs>
          {showBeams &&
            metrics.paths.map((path) => {
              const dx = path.x2 - path.x1;
              const dy = path.y2 - path.y1;
              const len = Math.hypot(dx, dy) || 1;
              const ux = dx / len;
              const uy = dy / len;
              const beamLen = Math.max(36, Math.min(64, len * 0.36));

              const delay =
                path.kind === "input"
                  ? path.index * INPUT_STAGGER
                  : OUTPUT_OFFSET + path.index * OUTPUT_STAGGER;

              const isLastBeam =
                path.kind === "output" && path.index === OUTPUTS.length - 1;

              return (
                <motion.linearGradient
                  key={`${uid}-grad-${path.id}`}
                  id={`${uid}-grad-${path.id}`}
                  gradientUnits="userSpaceOnUse"
                  initial={{
                    x1: path.x1 - beamLen * ux,
                    y1: path.y1 - beamLen * uy,
                    x2: path.x1,
                    y2: path.y1,
                  }}
                  animate={{
                    x1: path.x2,
                    y1: path.y2,
                    x2: path.x2 + beamLen * ux,
                    y2: path.y2 + beamLen * uy,
                  }}
                  transition={{
                    duration: BEAM_DURATION,
                    delay,
                    ease: BEAM_EASE,
                  }}
                  onAnimationComplete={
                    isLastBeam ? () => setBeamsFinished(true) : undefined
                  }
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-champagne)"
                    stopOpacity={0}
                  />
                  <stop
                    offset="30%"
                    stopColor="var(--color-champagne)"
                    stopOpacity={0.85}
                  />
                  <stop
                    offset="60%"
                    stopColor="var(--color-champagne-ink)"
                    stopOpacity={1}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-champagne)"
                    stopOpacity={0}
                  />
                </motion.linearGradient>
              );
            })}
        </defs>

        {metrics.paths.map((path) => (
          <g key={`${uid}-path-${path.id}`}>
            <path
              d={path.d}
              fill="none"
              stroke="var(--color-line-strong)"
              strokeWidth={1}
            />
            {showBeams && (
              <path
                d={path.d}
                fill="none"
                stroke={`url(#${uid}-grad-${path.id})`}
                strokeWidth={2}
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
      </svg>

      {/* Real DOM nodes measured by ResizeObserver */}
      <div className="relative z-10 flex flex-col items-stretch gap-7 @[420px]:flex-row @[420px]:items-center @[420px]:justify-between @[420px]:gap-2 @[480px]:gap-4">
        <div className="flex flex-nowrap items-center justify-center gap-1.5 @[420px]:flex-col @[420px]:items-start @[420px]:gap-3">
          {INPUTS.map((item, index) => (
            <NodePill
              key={item.id}
              item={item}
              pillRef={(el) => {
                inputRefs.current[index] = el;
              }}
            />
          ))}
        </div>

        <div className="flex justify-center">
          <div
            ref={hubRef}
            className={cn(
              "relative z-10 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-champagne bg-raised shadow-soft @[480px]:h-16 @[480px]:w-16"
            )}
          >
            {imgFailed ? (
              <Sparkles
                className="h-5 w-5 text-champagne-ink"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <img
                src="/falcro-mark.png"
                alt=""
                width={28}
                height={24}
                onError={() => setImgFailed(true)}
                className="h-6 w-6 object-contain @[480px]:h-7 @[480px]:w-7"
              />
            )}
            <span className="mt-0.5 text-[11px] font-medium leading-none tracking-wide text-ink">
              AI
            </span>
          </div>
        </div>

        <div className="flex flex-nowrap items-center justify-center gap-1.5 @[420px]:flex-col @[420px]:items-end @[420px]:gap-3">
          {OUTPUTS.map((item, index) => (
            <NodePill
              key={item.id}
              item={item}
              pillRef={(el) => {
                outputRefs.current[index] = el;
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
