"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

type MetricCardProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

function MetricCard({ value, prefix = "", suffix = "", label }: MetricCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    if (!inView) return;

    const controls = animate(count, value, {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1],
    });

    return () => controls.stop();
  }, [count, inView, value]);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg shadow-black/20"
    >
      <p className="text-4xl font-bold tracking-tight text-white">
        {prefix}
        <motion.span>{rounded}</motion.span>
        {suffix}
      </p>
      <p className="mt-2 text-sm text-slate-300">{label}</p>
    </div>
  );
}

export function MetricsGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard value={5} prefix="$" suffix="M+" label="Managed Client Portfolio" />
      <MetricCard value={10} suffix="M+" label="Website Impressions Delivered" />
      <MetricCard value={40} suffix="%" label="Feature Adoption Increase" />
      <MetricCard value={95} suffix="%" label="Technical Issue Resolution Rate" />
    </div>
  );
}
