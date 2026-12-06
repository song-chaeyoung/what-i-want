import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export function AdminMetricGroup({ children }: { children: ReactNode }) {
  return (
    <Card variant="admin" className="grid divide-y divide-line overflow-hidden sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
      {children}
    </Card>
  );
}

export function AdminMetric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="min-w-0 px-3.5 py-3">
      <p className="text-xs font-semibold text-ink-hint">{label}</p>
      <p className="mt-1 truncate text-xl font-extrabold text-ink">{value}</p>
      {detail ? (
        <p className="mt-1 text-xs leading-5 text-ink-hint">{detail}</p>
      ) : null}
    </div>
  );
}

export function AdminField({
  label,
  htmlFor,
  required = false,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={htmlFor}
        className="inline-flex items-center gap-1 text-sm font-semibold text-ink-mid"
      >
        {label}
        {required ? (
          <span aria-label="필수" className="text-required-mark">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? <p className="text-xs leading-5 text-ink-hint">{hint}</p> : null}
    </div>
  );
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(amount);
}
