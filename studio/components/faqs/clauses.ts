// The small print, both ways round. A word marked with the same number in the
// clause and in the plain version is the same word: it travels from one to the
// other, so you can see nothing was made up on the way.

export type Clause = {
  q: string;
  /** Lines of legalese. {n:word} is kept, and flies to its place below. */
  small: string;
  plain: string;
};

export const CLAUSES: Clause[] = [
  {
    q: "Can I leave early?",
    small:
      "4.2 Notwithstanding the provisions of clause 3 above, the Member may {1:cancel} this Agreement {2:at any time} by giving to the Company not less than thirty (30) {3:days’} {4:notice}, in which event no further sums shall fall due from the expiry thereof, and the Company shall levy {5:no fee} in respect of such termination howsoever arising.",
    plain: "{1:Cancel} {2:at any time}. Give us 30 {3:days’} {4:notice}. There’s {5:no fee}.",
  },
  {
    q: "Will the price go up?",
    small:
      "7.1 The Company may revise the Subscription {1:once a year} and on no other occasion, the quantum of such revision to be capped by reference to the published rate of {2:inflation}, and shall {3:tell you} in writing {4:six weeks} prior to the same taking effect, whereupon clause 4.2 shall apply if you {5:don’t like it}.",
    plain: "Maybe {1:once a year}, never by more than {2:inflation}. We’ll {3:tell you} {4:six weeks} before, and if you {5:don’t like it}, go.",
  },
  {
    q: "What if I get hurt?",
    small:
      "11.6 In the event of illness, {1:injury} or incapacity preventing use of the Facilities, and on production of such evidence as may reasonably be required (a photograph of the plaster being sufficient), all sums otherwise payable are {2:frozen} for the duration, and {3:nobody} shall {4:ring you} in connection therewith.",
    plain: "Send a photo of the {1:injury}. Your payments are {2:frozen} till you’re better, and {3:nobody} will {4:ring you}.",
  },
  {
    q: "Can I bring a friend?",
    small:
      "14.3 The Member may on any {1:Sunday} introduce {2:one friend} to the Premises {3:free} of charge, such person to be supervised throughout, save that the {4:same friend} may not be so introduced on more than four occasions, after which they are deemed to be {5:coming anyway} and ought to join.",
    plain: "{2:One friend}, {3:free}, every {1:Sunday}. After four goes the {4:same friend} is {5:coming anyway} and should join.",
  },
];

/** What goes round them, so it's a real page of it. */
export const FILLER = [
  "4.1 The Term shall commence on the Commencement Date and shall continue thereafter until determined in accordance with the provisions hereof, time being of the essence only where expressly so stated and not otherwise.",
  "5.1 The Member shall at all times comply with the Rules, a copy of which is displayed at the Premises and which may be amended by the Company from time to time by displaying a different copy in the same place.",
  "5.4 Towels remain the property of the Company. A towel shall be deemed returned when it is in the basket and not when it is near the basket.",
  "6.3 Lockers are provided for the convenience of Members. The Company accepts no liability for combinations forgotten, however obvious they may have seemed at the time.",
  "7.4 Save as provided in this clause 7 no variation to the Subscription shall be effective unless made in writing and signed by a person who understands it.",
  "8.2 Music shall be played at a level to be determined by whoever is nearest the dial, subject always to the right of any three Members acting together to have it turned down.",
  "9.1 For the avoidance of doubt nothing in this Agreement shall oblige the Member to attend, and the Company undertakes to pass no remark upon the Member’s return after an absence.",
  "10.5 The Company processes personal data for the purpose of opening the door and for no other purpose, and shall delete the same within one month of the Member ceasing to come through it.",
  "11.2 Weights shall be put back. The expression “put back” means where they were and not where there was room.",
  "12.1 These terms are governed by the law of the place where the Premises are, and by ordinary good manners in respect of anything that law has not thought of.",
  "13.7 Headings are for convenience only and shall not affect interpretation, which may be why there are none.",
  "15.1 If any provision is found to be unenforceable the remainder shall carry on regardless, as shall we.",
];
