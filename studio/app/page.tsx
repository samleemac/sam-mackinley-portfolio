import dynamic from "next/dynamic";
import { About } from "@/components/About";
import { Collaborate } from "@/components/Collaborate";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Plans } from "@/components/Plans";
import { Process } from "@/components/Process";
import { Work } from "@/components/Work";

const Quote = dynamic(
  () => import("@/components/Quote").then((mod) => mod.Quote),
  { ssr: true },
);

// Ordered as a buyer's questions, one section each:
// what is it and is it for me (hero, with a one-tap start by line of work) →
// can he do it (live client sites) → what is it like (the chat) → who is he →
// do people like him (reviews) → what does it cost → when would I have it →
// what's the catch (FAQ) → start (footer).
export default function HomePage() {
  return (
    <>
      <main id="main">
        <div className="container">
          <Hero />
        </div>
        <Work />
        <Collaborate />
        <About />
        <Quote />
        <Plans />
        <Process />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
