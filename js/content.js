/* =========================================================================
   EDIT YOUR STORY HERE  
   This is the ONLY file you need to touch to personalize the site.
   - Replace the text in quotes with your own words.
   - "img" is the color name used for this dumpling's images:
        images/d-<img>.png       (the dumpling)
        images/open-<img>.png    (the opened dumpling with the scroll)
        images/memory-<img>.png  (the memory photo)
     So to swap a memory photo, just replace memory-<img>.png in /images.
   - "caption" is the short line shown under the memory photo.
   - "dialog" is the little speech bubble shown on the home basket.
   - Keep the quotes and commas where they are. :)
   ========================================================================= */

/* The 9 dumplings, in the order she will squeeze them.
   The last one (golden / amber) is the legendary finale. */
const DUMPLINGS = [
  {
    color: "pink",
    img: "pink",
    name: "Pink Glitter Dumpling",
    theme: "Pink Blossom",
    dialog: "Ti amo 🩷",
    fortune: "A gentle reminder: You are loved deeply and\nmy baby is my favorite part of every day.",
    caption: "How happy I am with you baby 🌸",
  },
  {
    color: "pearl",
    img: "pearl",
    name: "Pearl Dumpling",
    theme: "Moon Pearl",
    dialog: "Aishiteiru 🤍",
    fortune: "Distance can not dim what our heart remember.\nWe are always close, just one blink away.",
    caption: "Baby, my safe place when I close my eyes",
  },
  {
    color: "matcha",
    img: "jade",
    name: "Matcha Dumpling",
    theme: "Lucky Jade",
    dialog: "Mahal Kita 💚",
    fortune: "May your worries grow smaller, your smile grow brighter and wherever life leads, I am always with you.",
    caption: "With you, I'm not afraid of anything 🐉",
  },
  {
    color: "lemon",
    img: "sunshine",
    name: "Lemon Dumpling",
    theme: "My Sunshine",
    dialog: "Cinta Kamu ❤️‍🔥",
    fortune: "Every day is sunshine. Not the sky is brighter,\nbut you make ordinary moments feel golden.",
    caption: "You are my sunshine, my only sunshine ☀️",
    special: "confetti",
  },
  {
    color: "coral",
    img: "olive",
    name: "Coral Dumpling",
    theme: "Evergreen Promise",
    dialog: "Toi yeu ban 💚",
    fortune: "Years from now, we will look back and smile,\nknowing that all our tomorrows began here.",
    caption: "We sign up for...forever baby 🌿",
  },
  {
    color: "crystal",
    img: "marble-blue",
    name: "Crystal Dumpling",
    theme: "Cloud Marble",
    dialog: "Eu te amo 💖",
    fortune: "No matter how things are messy and uncertain,\none thing remains clear, I keep choosing you.",
    caption: "It's you, always been and always will be ☁️",
  },
  {
    color: "midnight",
    img: "sapphire",
    name: "Midnight Dumpling",
    theme: "Ocean Wish",
    dialog: "Wo ai ni 💙",
    fortune: "The stars change each night, yet my favorite place in the universe remains beside you.",
    caption: "The sparkling eyes, ones i fell hard for 💫",
  },
  {
    color: "lavender",
    img: "lavender",
    name: "Lavender Dumpling",
    theme: "Lavender Dream",
    dialog: "Saranghaeyo 💜",
    fortune: "Sleep peacefully tonight. If dreams can travel, I hope mine find their way to you.",
    caption: "Dream comes true the moment I met you",
  },
  {
    color: "golden",
    img: "amber",
    name: "Golden Dumpling",
    theme: "My Amber",
    dialog: "Chan rak khun 💛",
    fortune: "A treasure is discovered every second with another memory with you. You are my ember.",
    caption: "everytime I look at you, I feel so lucky ✨",

    letter: [
      "Out of billions of people, somehow I found you",
      "These past six months have been the happiest chapter of my life. You turned ordinary days into something I look forward to, something I hold onto. You made me feel like home I never have.",
      "Thank you for your patience, your silliness, your kindness, and for every single moment together, thank you for choosing me everyday baby.",
      "I choose you today, tomorrow, every day, and forever, I love you so much my baby",
    ],
  },
];

/* =========================================================================
   ALL THE OTHER ON-SCREEN TEXT (edit freely)
   These are every fixed message in the site, gathered in one place.
   ========================================================================= */
const UI = {
  // browser tab title
  pageTitle: "Dumpling Fortune",

  // Scene 1 — landing / home
  logoLine1: "Dumpling",
  logoLine2: "Fortune",
  tagline: "Every dumpling holds a piece of our story\nSqueeze them to unlock the memories",
  startButton: "Start Journey baby",
  basketDialog: "squish me!",          // first bubble before any dumpling is tapped

  // Scene 2 — steamer
  steamerTitle: "Baby's Steamer",
  steamerInstruction: "Tap a dumpling to squeeze it baby",

  // Scene 3 — fortune
  fortuneLabel: "Fortune",             // the little word under each header

  // Scene 3b — memory
  memoryBackButton: "Back to steamer",

  // Scene 4 — golden / legendary
  goldenTitle: "You found the Golden Dumpling!",
  goldenSub: "Ultra-rare fortune unlocked…",
  goldenOpenButton: "Open it baby 💛",
  letterHeading: "Legendary Fortune",
  goldenSquishLabel: "squish me!",

  // Scene 5 — final golden memory + secret cake
  finalMessage: "Happy 6 month, my baby 💜",   // shows when she squishes the golden dumpling
  cardHeading: "Happy Birthday, my love 🎂",
  cardMessage: [
    "Twenty-nine looks beautiful on you.",
    "Thank you for being my forever favorite person, my home, and my every wish that comes true. May this year feels special, kind, and loved, I'm with you forever baby.",
  ],
};
