"use client";

import { REST, useResting } from "@/lib/rest";

const LINES: Record<string, string> = {
  hours: `Relaxing for Christmas and New Year, back ${REST.back}`,
  replies: `Relaxing for Christmas and New Year. I’ll reply when I’m back on ${REST.back}`,
};

/** Opening hours, or that I'm off. */
export function Hours({ usual }: { usual: string }) {
  return useResting() ? LINES.hours : usual;
}

/** Copy that promises a reply within a day, which isn't true on holiday. */
export function Replies({ children }: { children: string }) {
  const off = useResting();
  if (!off) return children;
  if (children.startsWith("Within a day")) return LINES.replies;
  return children.replace("I reply within a day.", `I’m off for Christmas and New Year, so I’ll reply when I’m back on ${REST.back}.`);
}
