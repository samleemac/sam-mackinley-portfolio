"use client";

import { gbpLabel, useUkVisitor } from "@/lib/money";

/** For UK visitors, " (about £1,080)" after a euro price. Nothing for everyone else. */
export function AboutGbp({ from }: { from: string }) {
  const uk = useUkVisitor();
  const gbp = uk ? gbpLabel(from) : null;
  return gbp ? <span className="about-gbp"> (about {gbp})</span> : null;
}
