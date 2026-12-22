"use client";

import { ReasonXDemo } from "../tenx/ReasonX";
import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { CallContactDemo, ChatContactDemo, MapContactDemo, QuestionContactDemo, WhatsAppContactDemo } from "./ContactDemos";
import { LetterContactDemo } from "./LetterDemo";
import { SentenceContactDemo } from "../toolparts/SentenceContact";
import { PointContactDemo } from "./PointDemo";

const DEMOS: Demo[] = [
  {
    id: "point",
    group: "lead",
    title: "Point at the problem",
    tags: ["Helps first", "One field"],
    desc: "Someone with water coming through the ceiling won't fill in a form. They point at it on a doll's house, and the page tells them what to turn off before it asks for anything. The water stops, and it says who's coming, when and for how much. All that's left to type is a phone number.",
    who: "Fontela, made-up plumbers",
    Component: PointContactDemo,
    tryHint: { kind: "click", mouse: "Click what's leaking", touch: "Tap what's leaking" },
  },
  {
    id: "chat",
    group: "talk",
    title: "Chat",
    tags: ["One question at a time"],
    desc: "The form is a conversation: one question at a time, taps for the easy answers, and a last bubble that says exactly when they'll hear back. People finish these more often than a block of fields.",
    who: "Sendero, a made-up trips company",
    Component: ChatContactDemo,
    tryHint: { kind: "click", mouse: "Answer the questions", touch: "Answer the questions" },
  },
  {
    id: "reasons",
    group: "talk",
    title: "Pick a reason",
    tags: ["Forms that fit", "Honest reply times"],
    desc: "Choose why you're in touch and the tile opens into a form made for exactly that: a price asks what and how big, with photos; a visit offers the real free days; a question tries to answer itself as you type; a problem goes straight to a call-back. The photo beside it changes with your reason and says who will reply and how fast today. Sending shows what happens next, with real times.",
    who: "Terra, a made-up groundworks firm",
    Component: ReasonXDemo,
    tryHint: { kind: "click", mouse: "Pick a reason, fill it in, send it", touch: "Tap a reason, fill it in, send it" },
  },
  {
    id: "call",
    group: "talk",
    title: "Book a call",
    tags: ["Calendar", "No form"],
    desc: "For services that start with a chat: pick a day, a time, add a name and number. The side says what the call is, free and 15 minutes, so it feels safe to book. You keep a ticket.",
    who: "Lattice, a made-up interiors studio",
    Component: CallContactDemo,
    tryHint: { kind: "click", mouse: "Pick a day and a time, then book", touch: "Tap a day and a time, then book" },
  },
  {
    id: "whatsapp",
    group: "talk",
    title: "WhatsApp first",
    tags: ["Messaging", "Written for you"],
    desc: "Most people here would rather message than email, so this page leads with it. Pick what it's about and the message is already written in a real-looking chat; one tap sends it from your own phone. Phone and email sit underneath.",
    who: "Hoja, a made-up café",
    Component: WhatsAppContactDemo,
    tryHint: { kind: "click", mouse: "Pick a topic, then send", touch: "Tap a topic, then send" },
  },
  {
    id: "question",
    group: "talk",
    title: "One big question",
    tags: ["One field first", "Smart"],
    desc: "Before names and emails, the page asks the one thing that matters, huge, over a full photo: what are you hoping for? As you type it recognises what you mean and suggests the right trip, and only then asks where to reply.",
    who: "Sendero, a made-up trips company",
    Component: QuestionContactDemo,
    tryHint: { kind: "click", mouse: "Type what you're after, like a day kayaking", touch: "Type what you're after" },
  },
  {
    id: "map",
    group: "visit",
    title: "Map and hours",
    tags: ["Visit us", "Open now"],
    desc: "For places people come to. The route draws along real streets, the card says open or closed in plain words, and call, WhatsApp and email are big buttons, not a form.",
    who: "Hoja, a made-up café",
    Component: MapContactDemo,
    tryHint: { kind: "click", mouse: "Switch between walk, bike and drive", touch: "Tap walk, bike or drive" },
  },
  {
    id: "letter",
    group: "visit",
    title: "Write a letter",
    tags: ["Fill the gaps", "3D fold"],
    desc: "The form is a letter with four gaps. Send it and the same sheet, with your words on it, folds in thirds, drops into an envelope and turns over to show today's postmark. Miss a gap and the letter says which one, in plain words.",
    who: "Casa Lume, a made-up farmhouse stay",
    Component: LetterContactDemo,
    tryHint: { kind: "click", mouse: "Fill in the gaps and send it", touch: "Fill in the gaps and send it" },
  },
  {
    id: "sentence",
    group: "talk",
    title: "Just tell us",
    tags: ["One box", "Undo"],
    desc: "One box: write the booking the way you'd say it. As you type, the restaurant shows how it read you, your words marked up and the booking as it'll be sent, with guesses labelled as guesses. Problems show beside the part they're about, with a fix, and for a few seconds after sending, Undo takes it back.",
    who: "Casa Brétema, a made-up restaurant",
    Component: SentenceContactDemo,
    tryHint: { kind: "click", mouse: "Write your booking in the box, then send it", touch: "Write your booking, then send it" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "For when it's urgent. It's useful before it's a form, so people have a reason to finish it.",
  },
  {
    id: "talk",
    title: "Start a conversation",
    text: "Three to five things to ask at most, one at a time when there's more, and an honest reply time on every form.",
  },
  {
    id: "visit",
    title: "Come and see us",
    text: "For places people visit or stay: the way there, the hours and the quickest ways to reach you, or a letter that feels personal.",
  },
];

export function ContactGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="contacts"
      noun="Contact page"
      heading="Contact pages people actually use"
      intro="Nine ways to be contacted, each built on what makes people finish: few questions, a clear reply time and the real ways to reach you. Watch them, or fill one in yourself."
      note="Businesses are made up. The doll's house was made with Higgsfield; the photos are from Sam's projects."
      endTitle="Want one on your site?"
      endText="Your contact page gets built around how your customers like to reach you, and every message lands in your inbox or phone."
      endNote="I'd like a contact page like the ones on /contact-pages."
      idPrefix="ct"
      fontClass={fontClass}
    />
  );
}
