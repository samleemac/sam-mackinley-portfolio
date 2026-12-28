import { LandingShell } from "@/components/landing/Shell";

// Stays put while you move between the eight pages, so the picture that grows
// from one into the next can carry on across the change.
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <LandingShell>{children}</LandingShell>;
}
