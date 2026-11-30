"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney, formatMonth } from "@/features/garage";
import type { BuildMod } from "../types";
import { investmentByMonth, modCategory, totalInvested } from "../utils";

// Colores fijos por orden de categoría (la leyenda dice el nombre y el número, no solo el color)
const CATEGORY_COLORS = [
  "#e8001c",
  "#ff8a00",
  "#4d94ff",
  "#d4ff1e",
  "#a78bfa",
  "#2dd4bf",
  "#f5f5f7",
  "#8b8d98",
];

const LABEL =
  "text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase";

// true la primera vez que el elemento entra en pantalla (las gráficas se animan al hacer scroll)
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || inView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView]);
  return { ref, inView };
}

// Número que sube de 0 al valor final cuando la sección aparece
function useCountUp(target: number, start: boolean, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const progress = reduce ? 1 : Math.min(1, (now - begin) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, start, duration]);
  return value;
}

// Figma: Stats band del Build. Resumen, mejoras por categoría e inversión en el tiempo.
// Todo se anima la primera vez que aparece en pantalla
export default function BuildStats({ mods }: { mods: BuildMod[] }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const installed = mods.filter((mod) => mod.status === "installed");
  const planned = mods.length - installed.length;
  const invested = totalInvested(mods);
  const shownInvested = useCountUp(invested, inView);
  const lastUpdate = [...mods].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )[0];
  const total = Math.max(mods.length, 1);

  return (
    <div
      ref={ref}
      className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-base-300"
    >
      <section className="flex flex-col gap-4 lg:pr-10">
        <h3 className={LABEL}>Build summary</h3>
        <p className="text-sm leading-5 font-semibold tracking-[0.14px] uppercase">
          {installed.length} installed · {planned} planned
        </p>
        <p className="flex items-baseline gap-2">
          <span className="font-display text-5xl leading-[52px] font-bold tabular-nums">
            {formatMoney(shownInvested)}
          </span>
          <span className={LABEL}>Invested</span>
        </p>
        {/* Barra: verde instaladas, morada planeadas; se llena al aparecer */}
        <div
          className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-base-300"
          aria-hidden
        >
          <span
            className="rounded-full bg-installed transition-[width] duration-1000 ease-out motion-reduce:transition-none"
            style={{
              width: inView ? `${(installed.length / total) * 100}%` : "0%",
            }}
          />
          <span
            className="rounded-full bg-planned transition-[width] delay-300 duration-1000 ease-out motion-reduce:transition-none"
            style={{ width: inView ? `${(planned / total) * 100}%` : "0%" }}
          />
        </div>
        {lastUpdate && (
          <p className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
            Last update {formatMonth(lastUpdate.created_at)}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4 lg:px-10">
        <h3 className={LABEL}>Mods by category</h3>
        <CategoryDonut mods={mods} animate={inView} />
      </section>

      <section className="flex flex-col gap-4 lg:pl-10">
        <h3 className={LABEL}>Investment over time</h3>
        <InvestmentChart mods={mods} animate={inView} />
      </section>
    </div>
  );
}

function CategoryDonut({
  mods,
  animate,
}: {
  mods: BuildMod[];
  animate: boolean;
}) {
  const counts = new Map<string, number>();
  for (const mod of mods)
    counts.set(modCategory(mod), (counts.get(modCategory(mod)) ?? 0) + 1);
  const slices = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, CATEGORY_COLORS.length);
  const total = mods.length;
  const shownTotal = useCountUp(total, animate, 900);
  const [hovered, setHovered] = useState<number | null>(null);

  // Círculo de circunferencia 100: cada tramo es su porcentaje, con un espacio entre tramos
  const radius = 15.9155;
  const gap = slices.length > 1 ? 2.5 : 0;
  const starts = slices.map((_, index) =>
    slices
      .slice(0, index)
      .reduce((sum, [, count]) => sum + (count / total) * 100, 0),
  );

  return (
    <div className="flex items-center gap-6">
      <svg
        viewBox="0 0 42 42"
        className="size-36 shrink-0"
        role="img"
        aria-label={`${total} mods by category`}
      >
        <g transform="rotate(-90 21 21)">
          <circle
            cx="21"
            cy="21"
            r={radius}
            fill="none"
            stroke="var(--color-base-300)"
            strokeWidth="4"
          />
          {slices.map(([category, count], index) => {
            const length = Math.max((count / total) * 100 - gap, 0.5);
            return (
              <circle
                key={category}
                cx="21"
                cy="21"
                r={radius}
                fill="none"
                stroke={CATEGORY_COLORS[index]}
                strokeWidth={hovered === index ? 5.5 : 4}
                strokeLinecap="round"
                // Cada tramo crece desde 0 cuando la sección aparece, uno detrás del otro
                strokeDasharray={
                  animate ? `${length} ${100 - length}` : "0 100"
                }
                strokeDashoffset={-starts[index]}
                opacity={hovered === null || hovered === index ? 1 : 0.35}
                className="cursor-pointer transition-[stroke-dasharray,stroke-width,opacity] duration-700 ease-out motion-reduce:transition-none"
                style={{
                  transitionDelay:
                    animate && hovered === null ? `${index * 120}ms` : "0ms",
                }}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
              >
                <title>
                  {category}: {count}
                </title>
              </circle>
            );
          })}
        </g>
        <text
          x="21"
          y="22.5"
          textAnchor="middle"
          className="fill-base-content font-display text-[10px] font-semibold"
        >
          {hovered === null ? shownTotal : slices[hovered][1]}
        </text>
        <text
          x="21"
          y="27.5"
          textAnchor="middle"
          className="fill-base-content/70 text-[3px] font-semibold uppercase"
        >
          {hovered === null ? "mods" : slices[hovered][0]}
        </text>
      </svg>
      <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
        {slices.map(([category, count], index) => (
          <li
            key={category}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
            className={`flex items-center gap-2 rounded-sm px-1 text-sm leading-5 transition-opacity ${
              hovered === null || hovered === index ? "" : "opacity-50"
            }`}
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: CATEGORY_COLORS[index] }}
            />
            <span className="min-w-0 flex-1 truncate">{category}</span>
            <span className="font-semibold tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier)
function smoothPath(points: (readonly [number, number])[]) {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i - 1] ?? points[i];
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const [x3, y3] = points[i + 2] ?? points[i + 1];
    const c1 = [x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6];
    const c2 = [x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return d;
}

function InvestmentChart({
  mods,
  animate,
}: {
  mods: BuildMod[];
  animate: boolean;
}) {
  const months = investmentByMonth(mods);
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...months.map((month) => month.total), 1);
  const width = 300;
  const height = 110;
  const baseline = height - 6;
  const step = width / (months.length - 1);
  // Las curvas no bajan del piso aunque el mes anterior haya sido alto
  const points = months.map(
    (month, index) =>
      [index * step, baseline - (month.total / max) * (height - 18)] as const,
  );
  const line = smoothPath(points);
  const area = `${line} L ${width} ${baseline} L 0 ${baseline} Z`;
  const lastWithData = [...months.keys()]
    .reverse()
    .find((index) => months[index].total > 0);
  const focus = hovered ?? lastWithData ?? null;

  return (
    <div className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${width} ${height + 20}`}
        className="w-full overflow-visible"
        role="img"
        aria-label="Money invested per month"
      >
        <defs>
          <linearGradient id="investment-fill" x1="0" x2="0" y1="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-primary)"
              stopOpacity="0.35"
            />
            <stop
              offset="100%"
              stopColor="var(--color-primary)"
              stopOpacity="0"
            />
          </linearGradient>
          <clipPath id="investment-floor">
            <rect x="0" y="0" width={width} height={baseline} />
          </clipPath>
        </defs>
        {/* Líneas guía muy tenues */}
        {[0.33, 0.66].map((level) => (
          <line
            key={level}
            x1="0"
            x2={width}
            y1={baseline * level}
            y2={baseline * level}
            stroke="var(--color-base-300)"
            strokeDasharray="2 4"
          />
        ))}
        <line
          x1="0"
          x2={width}
          y1={baseline}
          y2={baseline}
          stroke="var(--color-base-300)"
        />

        <g clipPath="url(#investment-floor)">
          <path
            d={area}
            fill="url(#investment-fill)"
            opacity={animate ? 1 : 0}
            className="transition-opacity delay-500 duration-1000 motion-reduce:transition-none"
          />
          {/* La línea se dibuja de izquierda a derecha al aparecer */}
          <path
            d={line}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={animate ? 0 : 1}
            className="transition-[stroke-dashoffset] duration-[1400ms] ease-out motion-reduce:transition-none"
          />
        </g>

        {points.map(([x, y], index) => (
          <g
            key={months[index].key}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
          >
            {/* Zona amplia para pasar el mouse */}
            <rect
              x={x - step / 2}
              y="0"
              width={step}
              height={height}
              fill="transparent"
            />
            {focus === index && (
              <line
                x1={x}
                x2={x}
                y1={y}
                y2={baseline}
                stroke="var(--color-primary)"
                strokeOpacity="0.4"
                strokeDasharray="2 3"
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={focus === index ? 5 : months[index].total > 0 ? 3.5 : 2.5}
              fill={
                months[index].total > 0
                  ? "var(--color-primary)"
                  : "var(--color-base-300)"
              }
              stroke="var(--color-base-100)"
              strokeWidth="2"
              opacity={animate ? 1 : 0}
              className="transition-all duration-300"
              style={{
                transitionDelay:
                  animate && hovered === null
                    ? `${400 + index * 150}ms`
                    : "0ms",
              }}
            />
            <text
              x={x}
              y={height + 14}
              textAnchor={
                index === 0
                  ? "start"
                  : index === months.length - 1
                    ? "end"
                    : "middle"
              }
              className={`text-[10px] ${focus === index ? "fill-base-content font-semibold" : "fill-base-content/60"}`}
            >
              {months[index].label}
            </text>
          </g>
        ))}
      </svg>
      <p className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
        {focus !== null
          ? `${formatMoney(months[focus].total)} invested in ${months[focus].label}`
          : "Nothing installed in the last 6 months"}
      </p>
    </div>
  );
}
