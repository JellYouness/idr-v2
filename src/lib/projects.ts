import type { Case, Project } from "./types";

/**
 * One entry per project page (/work/<slug>). Pictures and short loops live in
 * public/projects as <slug>-hero-1.webp, <slug>-still-1.webp, <slug>-loop-1.mp4
 * (with a .webp poster); `heroes` and `loops` say how many there are.
 * Every project belongs to one of the cases at the bottom.
 */
export const projects: Project[] = [
  {
    slug: "showreel",
    title: "Showreel",
    kind: "Motion design",
    year: "2026",
    about:
      "Nineteen seconds of my work in one piece: edits, product animations and motion graphics, held together by animated type.",
    info: [
      { label: "Type", value: "Personal showreel" },
      { label: "Role", value: "Motion design, editing" },
      { label: "Tools", value: "After Effects" },
      { label: "Length", value: "19 seconds" },
    ],
    video: "/videos/title/showreel-full.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "The word Showreel builds itself letter by letter, then the projects fly in and settle into one wall. A cursor with my name on it picks a project, the way a client would.",
      },
      {
        title: "Type",
        text: "The second half runs on words alone. “Raw footage to Motion” opens up to let a strip of work through, and Editing, Grading, Modeling and Animating roll past like a dial before my name closes it.",
      },
    ],
    heroes: 1,
    loops: 4,
    card: 2,
  },
  {
    slug: "ronaldo",
    title: "Ronaldo",
    kind: "Video editing",
    year: "2025",
    about:
      "A short documentary-style edit about Ronaldo, from his 47 goals in one season at Barcelona to the UEFA trophy with Inter.",
    info: [
      { label: "Type", value: "Sports documentary edit" },
      { label: "Role", value: "Editing, motion graphics" },
      { label: "Length", value: "30 seconds" },
    ],
    video: "/videos/title/ronaldo-full.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "Old match footage and still photos had to feel like one film. The photos are cut out and layered so they move with depth, and grain and scan lines bring them closer to the 1990s broadcast.",
      },
      {
        title: "Type",
        text: "The big numbers and the quote sit inside the picture, partly behind the player, and break apart letter by letter to hand over to the next shot.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "like-a-dream",
    title: "Like a dream",
    kind: "3D product animation",
    year: "2026",
    about:
      "A 3D film for the Like a dream gift box by Prince Fragrance, from the closed box to every piece inside it.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "3D animation, editing" },
      { label: "Tools", value: "Blender" },
      { label: "Length", value: "16 seconds" },
    ],
    video: "/videos/title/like-a-dream-full.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The box floats among soft pink spheres, then opens by itself. From there the camera moves in close, as if you were the one unpacking the gift.",
      },
      {
        title: "Details",
        text: "Close-ups stay on what you would touch first: the gold ornament on the lid, the perfume bottle, the flower-painted heart and the printed card, where the name lights up in gold.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "save-reminder",
    title: "Save reminder",
    kind: "Motion design",
    year: "2026",
    about:
      "What if Instagram reminded you about the posts you save? An unofficial concept, shown as a product film.",
    info: [
      { label: "Type", value: "Unofficial concept for Instagram" },
      { label: "Role", value: "Idea, interface design, motion design" },
      { label: "Tools", value: "After Effects" },
      { label: "Length", value: "39 seconds" },
    ],
    video: "/videos/title/save-reminder-full.mp4",
    ratio: 4 / 3,
    notes: [
      {
        title: "Concept",
        text: "We save posts and never open them again. Here the save button gets a small clock: pick a month, a day and a time, and the post comes back to you as a notification.",
      },
      {
        title: "Story",
        text: "The film starts with the problem, a saved post lost in a collection, shows the feature in use, and ends on a joke: one post with a reminder set to every day, forever.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "mpf-signature",
    title: "MPF signature",
    kind: "Motion design",
    year: "2026",
    about:
      "Three Prince Fragrance perfumes, Like a dream, Spartan and a black-label bottle, in a garden that is alive around them.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Motion design" },
      { label: "Length", value: "16 seconds" },
    ],
    video: "/videos/title/mpf-signature-full.mp4",
    ratio: 1280 / 534,
    notes: [
      {
        title: "Concept",
        text: "One wide scene and one slow camera move. Palm leaves part, a blue butterfly crosses the lens, and the three bottles are waiting on a mossy stone ledge.",
      },
      {
        title: "Life in the scene",
        text: "The bottles never move. Everything else does: a bee hovers over the middle one, butterflies cross the arches, clouds drift, and a peacock walks in front of the last bottle.",
      },
    ],
    heroes: 1,
    loops: 2,
    card: 2,
  },
  {
    slug: "promo",
    title: "Promo",
    kind: "Motion design",
    year: "2026",
    about: "A fourteen-second ad for my own work, told through the interface of a phone.",
    info: [
      { label: "Type", value: "Self-promotion" },
      { label: "Role", value: "Motion design" },
      { label: "Tools", value: "After Effects" },
      { label: "Length", value: "14 seconds" },
    ],
    video: "/videos/title/promo-full.mp4",
    ratio: 1,
    notes: [
      {
        title: "Concept",
        text: "It asks a question, “Still looking for an editor?”, and answers it the way people really look for one: a search, a profile, a few projects, a message.",
      },
      {
        title: "Motion",
        text: "One shape carries the whole film. Two small dots become the question, then the search bar, and each step grows out of the one before it until “Let’s work together” is sent.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "mrbeast",
    title: "MrBeast",
    kind: "Video editing",
    year: "2025",
    about:
      "A commentary edit about the MrBeast video that paid for 1,000 people to see again, and how the internet reacted to it.",
    info: [
      { label: "Type", value: "YouTube commentary edit" },
      { label: "Role", value: "Editing, motion graphics" },
      { label: "Length", value: "30 seconds" },
    ],
    video: "/videos/title/mrbeast-full.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "Most of the story lives on screens: a YouTube page, a news article, posts. Each one is filmed like a real object, with a camera that tilts, glides and pulls focus to the line that matters.",
      },
      {
        title: "The turn",
        text: "The praise is highlighted line by line on a white page. Then the page shatters like glass, and the critical posts appear in the dark behind it.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "clinic-ad",
    media: "clinic",
    title: "Clinic ad",
    kind: "UGC ad",
    year: "2026",
    about:
      "A vertical ad for a dental clinic: one person, one camera, and Arabic captions that do half the talking.",
    info: [
      { label: "Type", value: "Vertical ad for social media" },
      { label: "Role", value: "Editing, animated captions" },
      { label: "Language", value: "Arabic" },
      { label: "Length", value: "16 seconds" },
    ],
    video: "/videos/title/clinic-full.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The ad opens on a feeling patients know, having tried one dentist after another, and ends on a simple offer: book now, pay later.",
      },
      {
        title: "Captions",
        text: "Many people watch with the sound off, so the key words are set large in the clinic’s turquoise. Small drawn elements, a tooth and a check mark, appear behind the speaker as the words are said.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "prince",
    title: "Prince",
    kind: "Motion design",
    year: "2025",
    about:
      "An animated brand story for Prince Fragrance: a door opens, and a perfume grows out of the earth.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Motion design, editing" },
      { label: "Language", value: "Arabic" },
      { label: "Length", value: "30 seconds" },
    ],
    video: "/videos/title/prince-full.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "The voice-over speaks of a world between dream and reality, so the pictures sit there too: half ink drawing, half photo collage, on a paper-white background.",
      },
      {
        title: "From earth to bottle",
        text: "A single drawn line becomes an open hand. The hand holds soil, flowers grow from it, and a bee follows them to the bottle they bloom into.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "football-giveaway",
    title: "Football giveaway",
    kind: "Motion design",
    about:
      "A vertical video announcing a Prince Fragrance giveaway to Moroccan football fans, from the stadium to the prizes.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Motion design, editing" },
      { label: "Languages", value: "Darija, Arabic" },
      { label: "Length", value: "20 seconds" },
    ],
    video: "/projects/football-giveaway.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It starts as a match: the national team, the crowd, the noise. The picture shrinks into a phone, and the phone hands over to the perfume boxes and the scratch card inside them.",
      },
      {
        title: "The reveal",
        text: "A gloved hand presents the red card, confetti falls, and the camera moves in to read it. Then a gift box opens and the prizes jump out, on a zellige pattern in the team’s red and green.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "eid-pack",
    title: "Eid pack",
    kind: "UGC ad",
    about:
      "An eight-second ad in Darija for a perfume pack: one person, one box, and the price said out loud.",
    info: [
      { label: "Type", value: "Vertical ad for social media" },
      { label: "Role", value: "Editing, animated captions" },
      { label: "Language", value: "Darija" },
      { label: "Length", value: "8 seconds" },
    ],
    video: "/projects/eid-pack.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Short ads have no time for an introduction. The box is already open in the first frame, and the offer, two packs for 249 DH, lands within seconds.",
      },
      {
        title: "Look",
        text: "Deep blue light keeps the evening mood while the presenter stays warm and clear. Elegant serif captions sit in the dark space above, and only the price gets a green highlight.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "spartan",
    title: "Spartan",
    kind: "3D product animation",
    about:
      "Product shots for the Spartan perfume: a bronze helmet, a warrior in white stone, and a bottle in warm dust.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "3D modeling, lighting, animation" },
      { label: "Tools", value: "Blender" },
      { label: "Length", value: "5 seconds" },
    ],
    video: "/projects/spartan.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The name sets the scene. A helmet lifts through floating dust and uncovers the gold cap, so the bottle appears the way a warrior would.",
      },
      {
        title: "Details",
        text: "Two moods share one idea: hot bronze light for the bottle, cool white marble for the warrior. The Greek key pattern on the strap answers the border of the label.",
      },
    ],
    heroes: 3,
    loops: 0,
  },
  {
    slug: "frosted-bottles",
    title: "Frosted bottles",
    kind: "3D product animation",
    about: "One bottle shape, several colors: a floating product animation in frosted glass.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "3D modeling, lighting, animation" },
      { label: "Tools", value: "Blender" },
      { label: "Length", value: "5 seconds" },
    ],
    video: "/projects/frosted-bottles.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The bottles take turns in front of the camera, and the background takes the color of each one, so the whole range reads as a family.",
      },
      {
        title: "Material",
        text: "Frosted glass lives or dies by its light. Soft sources behind the bottle make the edges glow and let the liquid show through without losing the matte finish.",
      },
    ],
    heroes: 3,
    loops: 0,
  },
  {
    slug: "vanilla-flower",
    title: "Vanilla flower",
    kind: "3D product animation",
    about: "A perfume among the things it is made to smell like: vanilla flowers, fruit, dry wood and sand.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "3D modeling, lighting, animation" },
      { label: "Tools", value: "Blender" },
      { label: "Length", value: "3 seconds" },
    ],
    video: "/projects/vanilla-flower.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "A scent can’t be filmed, so the scene shows its world instead. Flowers drift around the bottle, smoke moves through the branches, and the ground is bare sand.",
      },
      {
        title: "Close-up",
        text: "The second shot leaves the bottle for a single flower against the dark wood, lit from the side so every petal has its own shadow.",
      },
    ],
    heroes: 3,
    loops: 0,
  },
];

/**
 * The three cases in the Projects section. Each has the same kind of page,
 * with its projects on it and a selection video under them.
 */
export const cases: Case[] = [
  {
    slug: "motion-graphics",
    title: "Motion graphics",
    kind: "Case",
    about:
      "Brand stories, concepts and promos built from type, drawings and collage, where the movement tells the story.",
    info: [
      { label: "I do", value: "Brand stories, product films, showreels, promos" },
      { label: "Tools", value: "After Effects, Illustrator, Photoshop" },
      { label: "Made for", value: "Instagram, TikTok, Facebook, YouTube" },
    ],
    video: "/videos/Motion%20graphic.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "More in ten seconds",
        text: "Still pictures, cut apart and put back together as small worlds. A horse and a pink car cross the same courtyard, and flowers light up around the bottles at night.",
      },
    ],
    heroes: 3,
    loops: 0,
    includes: ["showreel", "save-reminder", "prince", "promo", "mpf-signature", "football-giveaway"],
  },
  {
    slug: "video-editing",
    media: "ugc-ad",
    title: "Video editing",
    kind: "Case",
    about:
      "Ads, commentary and documentary edits, cut from raw footage and finished with color, sound and animated captions.",
    info: [
      { label: "I do", value: "UGC ads, YouTube videos, podcasts, short-form" },
      { label: "Tools", value: "Premiere Pro, DaVinci Resolve, After Effects" },
      { label: "Languages", value: "Arabic, French, English" },
    ],
    video: "/videos/ugc_1.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "More vertical videos",
        text: "One person talking to a camera is easy to scroll past. In this selection of ads in Darija and French, the words, the light and the frame keep changing with what is being said.",
      },
    ],
    heroes: 3,
    loops: 0,
    includes: ["ronaldo", "mrbeast", "clinic-ad", "eid-pack"],
  },
  {
    slug: "3d",
    media: "3d-product-animation",
    title: "3D",
    kind: "Case",
    about:
      "Products modeled, lit and animated in Blender, so they can go where no camera could follow.",
    info: [
      { label: "I do", value: "Product modeling, lighting, animation" },
      { label: "Tools", value: "Blender" },
      { label: "Made for", value: "Prince Fragrance" },
    ],
    video: "/videos/3d.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "All in one",
        text: "Perfumes, a gift box and body care, each in a world that says what it smells like: pink blossom for Like a dream, warm dust for Spartan, vanilla flowers opening in the dark.",
      },
    ],
    heroes: 3,
    loops: 0,
    includes: ["like-a-dream", "spartan", "frosted-bottles", "vanilla-flower"],
  },
];

export const caseOf = (slug: string) => cases.find((c) => c.includes.includes(slug))!;
