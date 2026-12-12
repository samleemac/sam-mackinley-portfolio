"use client";

import { gbpLabel, useCurrency } from "@/lib/money";

/** When the visitor has chosen pounds, " (about £1,000)" after a euro price. Nothing otherwise. */
export function AboutGbp({ from }: { from: string }) {
  const { currency } = useCurrency();
  const gbp = currency === "gbp" ? gbpLabel(from) : null;
  return gbp ? <span className="about-gbp"> (about {gbp})</span> : null;
}
