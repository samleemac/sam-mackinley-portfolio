"use client";

import { useEffect, useRef } from "react";
import { MARKUP } from "./markup";
import { mountStack } from "./stack-app";
import "./stack.css";

// The builder is plain DOM code (stack-app.js) running inside a server-rendered
// shell. React renders the shell once and never touches what's inside it again.
export function StackBuilder() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const stop = mountStack();
    return () => {
      stop();
      // Put the shell back as it was, so a remount starts clean.
      root.innerHTML = MARKUP;
    };
  }, []);

  return <div ref={ref} className="sk" dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
