export const clinicalQuotes = [
  { text: "I don't need to feel anything. All people are nothing but tools. It doesn't matter how it's done. It doesn't matter what needs to be sacrificed. In this world, winning is everything.", author: "Kiyotaka Ayanokoji" },
  { text: "To win, you must be willing to sacrifice everything. Your emotions are just a hindrance.", author: "Kiyotaka Ayanokoji" },
  { text: "Push through the pain. Giving up hurts more.", author: "Vegeta" },
  { text: "If you don't fight, you can't win. Fight. Fight.", author: "Eren Yeager" },
  { text: "The weak are destined to lie beneath the boots of the strong.", author: "Esdeath" },
  { text: "There is no such thing as 'fair' in this world.", author: "Kiyotaka Ayanokoji" },
  { text: "You must unlearn what you have been taught to believe about yourself.", author: "Kiyotaka Ayanokoji" },
  { text: "If you want to win, do what needs to be done.", author: "Kiyotaka Ayanokoji" },
  { text: "Meaningless pride will only destroy you.", author: "Vegeta" },
  { text: "Nothing can be achieved without sacrifice.", author: "Armin Arlert" },
];

export function getRandomQuote() {
  const randomIndex = Math.floor(Math.random() * clinicalQuotes.length);
  return clinicalQuotes[randomIndex];
}
