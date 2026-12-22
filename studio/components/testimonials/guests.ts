// Reviews for the made-up Casa Mareira, one sentence at a time, and a small
// search over them. Each sentence says whether it's good news (1), bad (-1)
// or neither (0), so an honest count can sit above the quotes.

export type Line = [text: string, mood: -1 | 0 | 1, about?: string];
export type Review = { who: string; when: string; lines: Line[] };

export const REVIEWS: Review[] = [
  { who: "Helen, Leeds", when: "October", lines: [["We slept with the windows open and heard nothing but the sea.", 1, "noise|rooms"], ["Rosa's breakfast is worth getting up for, and I don't get up for anything.", 1, "food"], ["Bring a torch, the lane is properly dark.", 0, "arriving"]] },
  { who: "Marcos, Vigo", when: "August", lines: [["The parking is tight if you've got a big car, but Rosa came out and guided us in.", 0, "parking"], ["Room 4 has the view.", 1, "rooms"], ["We've already booked it for next year.", 1]] },
  { who: "Ana and Luis, Madrid", when: "July", lines: [["Our two kids had the run of the garden and slept like stones.", 1, "kids"], ["There's a cot and a high chair, both spotless.", 1, "kids"], ["The beach is eight minutes on foot, ten with a three-year-old.", 1, "beach|kids"]] },
  { who: "Pieter, Ghent", when: "September", lines: [["The wifi reached the room but not the garden, so I did no work at all.", 0, "wifi"], ["Perfect, in the end.", 1]] },
  { who: "Joana, Porto", when: "January", lines: [["We came in January and the room was warm before we'd put the bags down.", 1, "cold"], ["The stone floors are cold on bare feet, so take slippers.", -1, "cold"], ["Best fish of my life at the harbour.", 1, "food"]] },
  { who: "Tom, Bristol", when: "May", lines: [["The church bell goes at eight, every morning, whether you like it or not.", -1, "noise"], ["After day two I liked it.", 1], ["Dog-friendly in a real way: there was a bowl and a biscuit waiting.", 1, "dogs"]] },
  { who: "Inés, Santiago", when: "June", lines: [["My mother uses a stick and the ground-floor room was easy for her.", 1, "stairs"], ["The stairs to the others are steep.", -1, "stairs"], ["Rosa carried every bag herself and wouldn't hear a word about it.", 1, "host|stairs"]] },
  { who: "Greg, Dublin", when: "August", lines: [["August is busy and you hear people coming back late from the bars.", -1, "noise"], ["Ask for a room at the back, it's silent.", 1, "noise|rooms"]] },
  { who: "Clara, Valencia", when: "April", lines: [["I'm coeliac and she baked me my own bread.", 1, "diet|food"], ["Nobody has ever done that.", 1]] },
  { who: "Sofie, Aarhus", when: "June", lines: [["We walked to the lighthouse, the beach and dinner, and never touched the car.", 1, "beach|parking"], ["The bed was big and firm, just how I like it.", 1, "rooms"]] },
  { who: "Rui, Braga", when: "March", lines: [["It rained for three days and we didn't mind.", 1, "rain"], ["There's a fire, a shelf of books in four languages and a cat who chooses you.", 1, "rain|cold|dogs"]] },
  { who: "Beth, Cardiff", when: "July", lines: [["Not the cheapest round here, but we'd have paid more.", 1, "price"], ["Free parking in front, which in July is a miracle.", 1, "parking|price"], ["Our spaniel has asked to go back.", 1, "dogs"]] },
  { who: "Nacho, Gijón", when: "November", lines: [["The shower is small but it's hot and it doesn't stop.", 0, "rooms"], ["Breakfast ran till eleven, bless her.", 1, "food"]] },
  { who: "Yuki, Osaka", when: "October", lines: [["Rosa speaks slowly and kindly in English and drew us a map.", 1, "host"], ["The view at sunrise made me cry a little.", 1, "rooms"]] },
];

/** What people ask about, in the words they'd use. "about" above uses the ids. */
const TOPICS: { id: string; name: string; words: string[] }[] = [
  { id: "noise", name: "noise", words: ["noise", "noisy", "loud", "quiet", "silent", "sleep", "bell", "hear", "peaceful", "party"] },
  { id: "parking", name: "the car", words: ["park", "parking", "car", "drive", "garage", "van"] },
  { id: "kids", name: "kids", words: ["kid", "child", "children", "baby", "cot", "toddler", "family", "daughter", "son"] },
  { id: "dogs", name: "animals", words: ["dog", "pet", "puppy", "spaniel", "cat", "animal"] },
  { id: "food", name: "the food", words: ["breakfast", "food", "eat", "bread", "dinner", "restaurant", "fish"] },
  { id: "diet", name: "special diets", words: ["coeliac", "celiac", "gluten", "vegan", "vegetarian", "allergy", "allergies", "allergic", "dairy", "diet"] },
  { id: "cold", name: "keeping warm", words: ["cold", "warm", "heating", "winter", "january", "freezing"] },
  { id: "beach", name: "getting about on foot", words: ["beach", "sea", "swim", "walk", "far", "lighthouse", "near", "close", "distance"] },
  { id: "stairs", name: "the stairs", words: ["stairs", "steep", "stick", "wheelchair", "ground-floor", "accessible", "mobility", "lift", "knee", "bags", "luggage"] },
  { id: "wifi", name: "the wifi", words: ["wifi", "wi-fi", "internet", "work", "laptop", "signal"] },
  { id: "price", name: "the price", words: ["price", "cheap", "expensive", "paid", "cost", "money", "value", "worth"] },
  { id: "host", name: "Rosa", words: ["rosa", "host", "owner", "friendly", "staff", "welcome", "english", "speak"] },
  { id: "rooms", name: "the rooms", words: ["room", "bed", "shower", "bathroom", "view", "clean", "comfortable"] },
  { id: "rain", name: "the rain", words: ["rain", "weather", "wet"] },
  { id: "arriving", name: "finding it", words: ["dark", "find", "arrive", "torch", "lane"] },
];
const EMPTY = new Set("a an and any are at be been bring can could do does did for from get go had have how i if in is it its just like me my much need night of on or our place really so stay take than that the their there they this to too up us very was we what when where which will with would you your".split(" "));
const cut = (s: string) => s.toLowerCase().replace(/[\u2019']/g, "").match(/[a-zñáéíóú]+(?:-[a-z]+)*/g) ?? [];
const stem = (w: string) => (w.length > 3 ? w.replace(/(ing|ed|es|s|y)$/, "") : w);

export type Found = { r: number; l: number; score: number };
export type Answer = { topic: string; id: string; hits: Found[]; people: number; bad: number; asked: boolean };

/** Finds the sentences that answer a question, best first. */
export function ask(q: string): Answer {
  const words = cut(q).filter((w) => !EMPTY.has(w));
  const none = { topic: "", id: "", hits: [], people: 0, bad: 0, asked: cut(q).length > 2 };
  if (!words.length) return none;
  const stems = new Set(words.map(stem));
  let topic: (typeof TOPICS)[number] | null = null;
  let most = 0;
  for (const t of TOPICS) {
    const n = t.words.filter((w) => stems.has(stem(w))).length;
    if (n > most) {
      most = n;
      topic = t;
    }
  }
  const hits: Found[] = [];
  REVIEWS.forEach((rev, r) => {
    rev.lines.forEach(([text, , about], l) => {
      const said = cut(text).map(stem).filter((w) => stems.has(w)).length;
      const on = topic ? (about ?? "").split("|").indexOf(topic.id) : -1;
      // With a topic, only sentences about it count. Without one, the words themselves do.
      const score = topic ? (on < 0 ? 0 : 2 - on + said) : said;
      if (score > 0) hits.push({ r, l, score });
    });
  });
  if (!hits.length) return { ...none, asked: true };
  hits.sort((a, b) => b.score - a.score);
  return { id: topic?.id ?? "", topic: topic?.name ?? `\u201c${words[0]}\u201d`, hits, people: new Set(hits.map((h) => h.r)).size, bad: new Set(hits.filter((h) => REVIEWS[h.r].lines[h.l][1] < 0).map((h) => h.r)).size, asked: true };
}

/** The three to lift out. If anyone was unhappy, one of them is always in. */
export function choose(a: Answer): Found[] {
  const top = a.hits.slice(0, 3);
  const bad = (h: Found) => REVIEWS[h.r].lines[h.l][1] < 0;
  const one = a.hits.find(bad);
  if (one && !top.some(bad)) top[Math.min(2, top.length - 1)] = one;
  return top;
}
