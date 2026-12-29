// The films on the table of the demo page. The first one gets the biggest card.
// To add one, put its files in public/films and write it here.

export type DemoFilm = {
  /** Its files are public/films/<film>.mp4 and <film>.jpg, the cover. */
  film: string;
  title: string;
  /** Which day, when a book has more than one film. */
  part?: string;
  /** An old folk story has none. */
  author?: string;
  note: string;
  language: string;
  /** The same language as a code, so the browser picks the right letters. */
  lang: string;
  /** Exactly what the reader said. */
  words: string;
  english?: string;
  seconds: number;
};

/** Stands on the table between day 1 and day 2 of the first book. */
export const questionOfDayOne = "Day 1 ended with a question: what did Hardy do?";

export const demoFilms: DemoFilm[] = [
  {
    film: "ramanujan-day-1",
    title: "The Man Who Knew Infinity",
    part: "Day 1",
    author: "Robert Kanigel",
    note: "A true story, so it's cut paper. Day 1 ends on a question. Day 2 answers it.",
    language: "English",
    lang: "en",
    words:
      "so ramanujan is a clerk in madras. he has no degree, he failed college, because he only wanted to do maths. he fills notebooks with formulas that nobody around him understands. in 1913 he writes a letter to hardy, a professor in cambridge. pages and pages of maths. hardy thinks maybe it’s a joke. i stopped right there, i don’t know what hardy did.",
    seconds: 51,
  },
  {
    film: "ramanujan-day-2",
    title: "The Man Who Knew Infinity",
    part: "Day 2",
    author: "Robert Kanigel",
    note: "A true story, so it's cut paper. Day 1 ends on a question. Day 2 answers it.",
    language: "English",
    lang: "en",
    words:
      "so hardy decided it had to be real, because nobody could make that up. ramanujan took a ship to england, and they worked together for years. my favourite bit is the taxi. hardy says his taxi had a really boring number, 1729. and ramanujan goes no, it’s a very interesting number. it’s the smallest one you can make by adding two cubes in two different ways. he just knew that. he was only 32 when he died, and people are still working on his notebooks.",
    seconds: 51,
  },
  {
    film: "five-point-someone",
    title: "Five Point Someone",
    author: "Chetan Bhagat",
    note: "Hindi and English mixed, the way people really talk.",
    language: "Hinglish",
    lang: "hi-Latn",
    words:
      "toh teen dost hain IIT mein, hari, ryan aur alok. pehle hi test mein teeno ke bohot kam marks aate hain. ryan bolta hai ye system hi bakwaas hai. phir hari ko neha pasand aa jaati hai, aur neha sabse strict professor ki beti hai. bhai, dhundha bhi toh kisko. wo chhup chhup ke milte hain. mujhe nahi pata professor ko kab pata chalega.",
    english:
      "Three friends at IIT all do badly in their first test. Hari falls for Neha, whose father is the strictest professor. They meet in secret. When will the professor find out?",
    seconds: 42,
  },
  {
    film: "tuntuni",
    title: "টুনটুনির বই",
    author: "উপেন্দ্রকিশোর রায়চৌধুরী",
    note: "A tiny bird annoys a king.",
    language: "Bengali",
    lang: "bn",
    words:
      "টুনটুনি পাখি রাজার একটা টাকা কুড়িয়ে পেল। সে বাসায় টাকাটা রেখে গান গাইতে লাগল, রাজার যা আছে, আমারও তা আছে! রাজা রেগে গিয়ে টাকাটা কেড়ে নিলেন। তখন টুনটুনি গাইল, রাজা কত গরিব, আমার টাকা নিয়ে নিল! রাজা লজ্জা পেয়ে টাকাটা ফিরিয়ে দিলেন। টুনটুনি আবার গাইল, রাজা ভয় পেয়েছে, টাকা ফিরিয়ে দিয়েছে! সবাই হাসতে লাগল, আর রাজা চুপ করে বসে রইলেন।",
    english:
      "A little bird finds the king’s coin and sings that she’s as rich as him. He takes it, so she sings that he’s poor. He gives it back, so she sings that he’s scared. Everybody laughs.",
    seconds: 35,
  },
  {
    film: "naranathu",
    title: "നാറാണത്ത് ഭ്രാന്തൻ",
    note: "An old story from Kerala.",
    language: "Malayalam",
    lang: "ml",
    words:
      "നാറാണത്ത് ഭ്രാന്തൻ എന്നൊരാൾ ഉണ്ടായിരുന്നു. എല്ലാ ദിവസവും അയാൾ ഒരു വലിയ കല്ല് മലയുടെ മുകളിലേക്ക് ഉരുട്ടിക്കയറ്റും. രാവിലെ മുതൽ വൈകുന്നേരം വരെ കഷ്ടപ്പെടും. മുകളിൽ എത്തുമ്പോൾ അയാൾ കല്ല് താഴേക്ക് തള്ളിവിടും. കല്ല് ഉരുണ്ട് താഴെ വീഴും. അത് കണ്ട് അയാൾ കൈകൊട്ടി ഉറക്കെ ചിരിക്കും. ആളുകൾ പറഞ്ഞു, ഇയാൾക്ക് ഭ്രാന്താണ്! അയാൾ പിന്നെയും ചിരിച്ചു. അടുത്ത ദിവസം അയാൾ വീണ്ടും കല്ല് ഉരുട്ടാൻ തുടങ്ങി.",
    english:
      "Every day a man rolls a huge rock up a hill. At the top he lets it go, claps and laughs. People say he’s mad. He laughs again, and the next day he starts over.",
    seconds: 38,
  },
  {
    film: "idgah",
    title: "ईदगाह",
    author: "प्रेमचंद",
    note: "A small boy with three coins.",
    language: "Hindi",
    lang: "hi",
    words:
      "हामिद छोटा सा लड़का है, और अपनी बूढ़ी दादी के साथ रहता है। ईद के दिन सब बच्चे मेले जाते हैं। सबके पास बहुत पैसे हैं, हामिद के पास सिर्फ़ तीन पैसे। बाकी बच्चे मिठाई और खिलौने खरीदते हैं। हामिद का भी बहुत मन करता है। लेकिन उसे याद आता है कि रोटी बनाते समय दादी के हाथ जल जाते हैं। तो वह एक चिमटा खरीद लेता है। सब उस पर हँसते हैं। घर आकर दादी गुस्सा होती है, यह क्या ले आया? हामिद धीरे से कहता है, तुम्हारी उँगलियाँ जल जाती थीं ना। और दादी रोने लगती है।",
    english:
      "Hamid has only three coins at the Eid fair. The other children buy sweets and toys. He buys tongs, because his grandmother burns her fingers making roti.",
    seconds: 48,
  },
];
