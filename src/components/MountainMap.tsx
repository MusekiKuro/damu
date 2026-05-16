"use client";

import { motion } from "framer-motion";
import type { Step } from "@/types/domain";

export function MountainMap({ steps }: { steps: Step[] }) {
  const sorted = [...steps].sort((a, b) => a.order_num - b.order_num);
  const completed = sorted.filter((step) => step.completed_at).length;
  const points = sorted.map((step, index) => {
    const progress = sorted.length === 1 ? 0 : index / (sorted.length - 1);
    const x = 72 + Math.sin(progress * Math.PI * 2.4) * 58 + progress * 214;
    const y = 440 - progress * 315;
    return { step, x, y };
  });
  const current = points[Math.min(completed, points.length - 1)];

  return (
    <div className="relative min-h-[500px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
      <svg viewBox="0 0 420 520" className="absolute inset-0 h-full w-full" role="img" aria-label="Карта горы DAMU">
        <path d="M34 474 L170 112 L234 252 L311 154 L397 474 Z" fill="#dfe8ef" />
        <path d="M170 112 L205 190 L145 190 Z" fill="#fff" opacity="0.9" />
        <path d="M311 154 L342 226 L282 226 Z" fill="#fff" opacity="0.9" />
        <path
          d={points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ")}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="4 16"
        />
        <path
          d={points.slice(0, Math.max(1, completed)).map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ")}
          fill="none"
          stroke="#6d5dfc"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {points.map(({ step, x, y }) => {
          const done = Boolean(step.completed_at);
          return (
            <g key={step.id}>
              <circle cx={x} cy={y} r="13" fill={done ? "#6d5dfc" : "#ffffff"} stroke={done ? "#6d5dfc" : "#94a3b8"} strokeWidth="4" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="12" fontWeight="800" fill={done ? "#fff" : "#64748b"}>
                {step.order_num}
              </text>
            </g>
          );
        })}
      </svg>
      {current ? (
        <motion.div
          className="absolute grid h-16 w-16 place-items-center rounded-full bg-damu-mint text-3xl shadow-soft"
          initial={false}
          animate={{ left: `${(current.x / 420) * 100}%`, top: `${(current.y / 520) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
          style={{ transform: "translate(-50%, -50%)" }}
        >
          🧗
        </motion.div>
      ) : null}
      <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-white/92 p-4 shadow-sm backdrop-blur">
        <p className="text-sm font-semibold text-slate-500">Прогресс</p>
        <p className="text-2xl font-black text-damu-ink">
          {completed} из {sorted.length} шагов
        </p>
      </div>
    </div>
  );
}
