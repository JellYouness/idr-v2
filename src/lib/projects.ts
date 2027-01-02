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
      "An Eid ad in Darija for a perfume pack, from childhood memories to the offer.",
    info: [
      { label: "Type", value: "Vertical ad for social media" },
      { label: "Role", value: "Editing, animated captions" },
      { label: "Language", value: "Darija" },
      { label: "Length", value: "38 seconds" },
    ],
    video: "/projects/eid-pack.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It starts with a memory everyone here has: Eid is close, and the children are given money. Lanterns and a family scene frame the presenter, then the gift becomes a box of perfumes, two packs for 249 DH.",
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
  {
    slug: "showreel-2026",
    title: "Showreel 2026",
    kind: "Motion design",
    about:
      "A thirty-second tour of my year, staged as if you were sitting at my desk.",
    info: [
      { label: "Type", value: "Personal showreel" },
      { label: "Role", value: "Motion design, editing" },
      { label: "Length", value: "30 seconds" },
    ],
    video: "/projects/showreel-2026.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "It opens on a green cutting mat, with a camera, a pencil and a few prints. The title is moved and resized with a cursor, like a layer in a design file, until 2026 drops into place.",
      },
      {
        title: "Interface",
        text: "Then the work turns into software. A prompt bar asks for a 3D animation, a sound wave runs through a circle, and the last shot is a full desktop with every project open in its own window.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "new-flacons",
    title: "New flacons",
    kind: "Motion design",
    about:
      "Five new perfume bottles, found one by one in the dark by a firefly.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Motion design" },
      { label: "Length", value: "20 seconds" },
    ],
    video: "/projects/new-flacons.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The bottles wait on a branch at night, and all you see is their shape. A firefly lands on each one, and its light brings out the color, the flowers and the name.",
      },
      {
        title: "From night to day",
        text: "Every bottle adds its own paint: white, yellow, pink, mint, then deep red. With the last one the color takes over the whole frame, and the night becomes the white page of the logo.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "new-products",
    title: "New products",
    kind: "Motion design",
    about:
      "A launch film for the new body care line, delivered to the door of Maison Prince.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Motion design" },
      { label: "Length", value: "25 seconds" },
    ],
    video: "/projects/new-products.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "One courtyard, one fixed camera, three deliveries. A horse pulls the first jar in a carriage, a pink car brings the second on its roof, and two doves fly in with the rest.",
      },
      {
        title: "The basket",
        text: "The doves lower a wicker basket until it fills the frame, and the whole line is inside. Blue butterflies cross the picture and leave only the logo.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "maison-prince-door",
    title: "Maison Prince door",
    kind: "Motion design",
    about:
      "A logo animation: the house draws itself, the door opens, and the name comes out of the light.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Motion design" },
      { label: "Length", value: "7 seconds" },
    ],
    video: "/projects/maison-prince-door.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The door of the house is part of the brand, so it does the work of the logo. Stone, flowers and steps gather out of the fog while birds cross above the arch.",
      },
      {
        title: "The light",
        text: "When the two iron doors open, the light behind them covers everything. What stays on the white is the name.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "landify",
    title: "Landify",
    kind: "Motion design",
    about:
      "An ad in Darija for Landify, a service that builds landing pages for online shops.",
    info: [
      { label: "Client", value: "Landify" },
      { label: "Role", value: "Motion design, animated type" },
      { label: "Language", value: "Darija" },
      { label: "Length", value: "34 seconds" },
    ],
    video: "/projects/landify.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It starts with what shop owners worry about: you have a vacuum cleaner, a mortar or olive oil to sell, so how do you sell it? Every line of the voice-over gets one object and a few words.",
      },
      {
        title: "The product",
        text: "The answer comes in a hand holding a phone. Real pages scroll on the screen, orders arrive as notifications, and the brand’s purple marks the words that matter.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "going-viral",
    title: "Going viral",
    kind: "Motion design",
    about:
      "Ten seconds of 3D type and objects about what makes a video spread.",
    info: [
      { label: "Type", value: "Self-promotion" },
      { label: "Role", value: "Motion design" },
      { label: "Length", value: "10 seconds" },
    ],
    video: "/projects/going-viral.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "“Going viral isn’t luck, it’s about strategy.” Each word becomes a thing with weight and a shadow: a phone, a torn page, a brain, an eye.",
      },
      {
        title: "Light",
        text: "Everything happens on one grey wall with light moving across it. The eye throws a beam, and the sentence is read inside it, word by word.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "perception",
    title: "Perception",
    kind: "Video editing",
    about:
      "A vertical essay on image and first impressions, told through the business card scene in American Psycho.",
    info: [
      { label: "Type", value: "Short-form video essay" },
      { label: "Role", value: "Editing, motion design" },
      { label: "Language", value: "English" },
      { label: "Length", value: "54 seconds" },
    ],
    video: "/projects/perception.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The film scene is the hook. From there the video leaves the cinema and talks about work: people judge what they see before they see what you can do.",
      },
      {
        title: "Look",
        text: "Paper texture, cut-out figures and black ink keep forty different images in one world. Red appears only at the hardest moments.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "virality",
    title: "Virality wasn’t an accident",
    kind: "Video editing",
    about:
      "A breakdown of how the clothing brand Mertra makes videos people can’t scroll past.",
    info: [
      { label: "Type", value: "Short-form brand analysis" },
      { label: "Role", value: "Editing, motion design" },
      { label: "Language", value: "English" },
      { label: "Length", value: "57 seconds" },
    ],
    video: "/projects/virality.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Three ideas hold the video together: the zero-click hook, identity mirroring and the pattern interrupt. They come back as a simple list, and each one comes into focus when its turn arrives.",
      },
      {
        title: "Rhythm",
        text: "Loud street footage is followed by a quiet white grid. The empty space lets each point land before the next clip starts.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "winners",
    title: "Winners don’t wait",
    kind: "Video editing",
    about:
      "A short essay on attention: people don’t lack time, they choose where to spend it.",
    info: [
      { label: "Type", value: "Short-form video essay" },
      { label: "Role", value: "Editing, motion design" },
      { label: "Language", value: "English" },
      { label: "Length", value: "35 seconds" },
    ],
    video: "/projects/winners.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It takes a line everyone repeats, “your attention span is getting shorter”, and argues with it. Brain scans, clocks and view counts are the evidence.",
      },
      {
        title: "Type",
        text: "Heavy sans-serif carries the facts and a light italic carries the feeling, so you can hear the change of tone with the sound off.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "your-brand",
    title: "Your brand is the dot",
    kind: "Motion design",
    about:
      "A lesson in white space, explained with one black dot.",
    info: [
      { label: "Type", value: "Design explainer" },
      { label: "Role", value: "Motion design" },
      { label: "Language", value: "English" },
      { label: "Length", value: "44 seconds" },
    ],
    video: "/projects/your-brand.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "A single dot holds your eye. Then more dots arrive, and you no longer know where to look. The video shows the idea before it gives it a name.",
      },
      {
        title: "The quick game",
        text: "Two shops and two watch posters are put side by side: one crowded, one almost empty. You pick the luxury one yourself, and the ending gives the advice in three words: let it breathe.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "australia",
    title: "Australia",
    kind: "Video editing",
    about:
      "A documentary opening about the rental crisis in Australia, from a family home to an empty one.",
    info: [
      { label: "Type", value: "Documentary edit" },
      { label: "Role", value: "Editing, motion graphics" },
      { label: "Language", value: "English" },
      { label: "Length", value: "1 minute 28" },
    ],
    video: "/projects/australia.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "It begins with houses drawn in pencil and family scenes in warm, old film colors. Then the year 2024 appears, and the picture turns cold.",
      },
      {
        title: "Map and numbers",
        text: "The state of Victoria is built as a relief map on black. Small fires light up on it while the number of lost rental homes appears, so a statistic has a place.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "build-a-brand",
    title: "Build a brand",
    kind: "Video editing",
    about:
      "A short video about the difference between buying edits and building a brand.",
    info: [
      { label: "Type", value: "Short-form brand video" },
      { label: "Role", value: "Editing, motion design" },
      { label: "Language", value: "English" },
      { label: "Length", value: "34 seconds" },
    ],
    video: "/projects/build-a-brand.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The story is told through things we use every day: a photo gallery, a text message asking for “30 edits in a month”, a calendar that fills with results.",
      },
      {
        title: "Type",
        text: "Words stack tightly in the middle of the frame, mixing sizes and a handwritten style, and the background stays pale grey so nothing competes with them.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "dsp",
    title: "DSP",
    kind: "Video editing",
    about:
      "The opening of a six-minute YouTube documentary about the streamer DarksydePhil.",
    info: [
      { label: "Type", value: "YouTube documentary" },
      { label: "Role", value: "Editing, motion graphics" },
      { label: "Language", value: "English" },
      { label: "Length", value: "50-second excerpt" },
    ],
    video: "/projects/dsp.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "The first seconds set the tone: an old television, red circles, scratched-out words. It looks like a case file, and that is how the story is told.",
      },
      {
        title: "On paper",
        text: "Facts are shown as printed pages, filmed up close. The camera moves from line to line and a marker highlights the words as the narrator says them.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "jack",
    title: "Jack",
    kind: "Video editing",
    about:
      "The opening of a ten-minute YouTube video about the creator Jack Doherty.",
    info: [
      { label: "Type", value: "YouTube documentary" },
      { label: "Role", value: "Editing, motion graphics" },
      { label: "Language", value: "English" },
      { label: "Length", value: "40-second excerpt" },
    ],
    video: "/projects/jack.mp4",
    ratio: 16 / 9,
    notes: [
      {
        title: "Concept",
        text: "The video follows a creator from harmless early clips to the pranks that made him famous, so his own pages and thumbnails are the main material.",
      },
      {
        title: "Screens in space",
        text: "Profiles, comments and videos float in the dark like objects. The camera tilts and pulls focus between them, which keeps a story made of screenshots moving.",
      },
    ],
    heroes: 1,
    loops: 4,
  },
  {
    slug: "teaser-emballage",
    title: "Teaser emballage",
    kind: "Filming and editing",
    about:
      "A teaser for new packaging, filmed from above on a light table.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Videographer, video editor" },
      { label: "Length", value: "16 seconds" },
    ],
    video: "/projects/teaser-emballage.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "I filmed and edited this one. Labels, stickers and box templates are laid on a glowing white surface, and hands work on them in silhouette, so you see the packaging before it is a package.",
      },
      {
        title: "The edit",
        text: "Real paper and digital layers share the same table. A printed label gets the selection box of a design program, and the letters of the logo slide in between the sheets.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "mikhmaria",
    title: "Mikhmaria",
    kind: "Video editing",
    about:
      "A product teaser for a perfumed body cream, cut fast and almost entirely in black and white.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Video editing, animated type" },
      { label: "Length", value: "8 seconds" },
    ],
    video: "/projects/mikhmaria.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Texture first. A drop of oil, a hand, wet black plastic, thick cream: every shot is close enough to feel, and the jar appears between them.",
      },
      {
        title: "Type",
        text: "The words from the label, “soin corporel, made in Morocco”, are stretched and bent like liquid, then the film lands on a calm sheet of white paper.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "beurre",
    title: "Beurre",
    kind: "Video editing",
    about:
      "A teaser for a coconut body butter, in soft whites from start to finish.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Video editing, animated type" },
      { label: "Length", value: "7 seconds" },
    ],
    video: "/projects/beurre.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Swirls of cream fill the frame before you know what you are looking at. The jar arrives, and the texture finally has a name.",
      },
      {
        title: "White on white",
        text: "With almost no color, movement does the work: a drop rising out of the cream, a finger touching the surface, two hands at the end.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "brume",
    title: "Brume",
    kind: "Video editing",
    about:
      "A teaser for a line of perfumed mists, built around water, glass and a black label.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Video editing" },
      { label: "Length", value: "9 seconds" },
    ],
    video: "/projects/brume.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Water breaks across a white frame and the bottle stands where it was. The cuts go from the whole object to its smallest parts: the cap, the nozzle, the label.",
      },
      {
        title: "Notes",
        text: "For a moment the scent is shown by what is in it, coconut, orchid and spices, in three small pictures on an empty page.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "story-products",
    title: "Story products",
    kind: "Video editing",
    about:
      "A vertical story that presents the whole body care line on one white page.",
    info: [
      { label: "Client", value: "Maison Prince Fragrance" },
      { label: "Role", value: "Video editing, animation" },
      { label: "Length", value: "11 seconds" },
    ],
    video: "/projects/story-products.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It starts as a pattern: dozens of tiny products in moving rows. The camera comes closer until the pattern becomes a shelf, and the shelf becomes three products.",
      },
      {
        title: "Pace",
        text: "The rows slide in opposite directions and slow down one after the other. The line under the last frame says it simply: more than a perfume, a ritual.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "signature-scent",
    title: "Signature scent",
    kind: "UGC ad",
    about:
      "An ad for people still looking for the perfume that will be theirs.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "39 seconds" },
    ],
    video: "/projects/signature-scent.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "“Looking for a signature perfume?” The presenter describes what you want, musk, vanilla, something unique, and each note appears above as she says it.",
      },
      {
        title: "Cutaways",
        text: "The talking shots are broken by still lifes: a bottle among petals, flowers climbing a branch, a phone turning to show the shop. They give the eye a rest in a long ad.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "exclusivite",
    title: "Exclusivité",
    kind: "UGC ad",
    about:
      "A Darija ad built on neon light, an old television and one price drop.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "20 seconds" },
    ],
    video: "/projects/exclusivite.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The first line is a wish, to be different. The camera then pulls back and the presenter is inside an old wooden television, with perfume bottles floating around it.",
      },
      {
        title: "The offer",
        text: "The price is a gesture: 100 is crossed out in red and 75 takes its place, right above her head while she says it.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "first-order",
    title: "First order",
    kind: "UGC ad",
    about:
      "An ad for first-time customers that turns into a live video halfway through.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "23 seconds" },
    ],
    video: "/projects/first-order.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It begins with doubt, big drawn question marks around the presenter, because a first order online is always a small risk.",
      },
      {
        title: "The live",
        text: "Then the frame becomes an Instagram live, with its comment bar and a stream of red hearts. The bottle appears there, held up to the camera like in a real one.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "match-day",
    title: "Match day",
    kind: "UGC ad",
    about:
      "A perfume ad for the Africa Cup of Nations, in the red shirt of Morocco.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "15 seconds" },
    ],
    video: "/projects/match-day.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "It opens in the stands, with thousands of people in red, and cuts to one supporter in the dark with something to say: be ready for every match.",
      },
      {
        title: "Captions",
        text: "The key words sit on the shirt itself, in a mix of bold and handwritten type. The two packs come up in his hands exactly when the price does.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "cup-box",
    title: "Cup box",
    kind: "UGC ad",
    about:
      "A box of three perfumes for the Africa Cup of Nations, in the green of Morocco.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "24 seconds" },
    ],
    video: "/projects/cup-box.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "The light, the sweater and the set all take the green and red of the flag, so the theme is clear before the first word.",
      },
      {
        title: "Crowd",
        text: "A crowd of red silhouettes jumps up at the bottom of the frame when she talks about the matches. Then the box opens, and everything calms down for the price.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "all-day-long",
    title: "All day long",
    kind: "UGC ad",
    about:
      "A football ad about a perfume that lasts longer than the match.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "16 seconds" },
    ],
    video: "/projects/all-day-long.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "A player fills the screen, then the official ball flies at the camera. When it clears, the presenter is there and the subject has changed from football to perfume.",
      },
      {
        title: "The point",
        text: "One idea, said close to the lens: it stays with you all day. The two boxes, the price and the last caption, “order now”, follow in a few seconds.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "press-release",
    title: "Press release",
    kind: "UGC ad",
    about:
      "A perfume ad in Darija that starts as breaking news.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "21 seconds" },
    ],
    video: "/projects/press-release.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "“Did you know?” The presenter walks into an empty room and a press release swings into the frame, with one line highlighted in yellow. Curiosity comes first, the product second.",
      },
      {
        title: "Paper",
        text: "The same paper idea returns when a newspaper page is torn open and the bottle rises out of the hole. Drawn stickers then show what is inside: caramel and vanilla.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "smell-expensive",
    title: "Smell expensive",
    kind: "UGC ad",
    about:
      "A perfume ad with a simple argument: you don’t need expensive clothes.",
    info: [
      { label: "Client", value: "Prince Fragrance" },
      { label: "Role", value: "Editing, color, animated captions" },
      { label: "Languages", value: "Darija, French" },
      { label: "Length", value: "26 seconds" },
    ],
    video: "/projects/smell-expensive.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "Banknotes, designer clothes and makeup fly past the presenter and are waved away. Only one thing stays on the list, and the picture cuts to a bottle floating over black stone.",
      },
      {
        title: "Light",
        text: "Green and warm orange replace the usual neon. At the end the lights go down, and “daba”, now, is written again and again behind her.",
      },
    ],
    heroes: 3,
    loops: 4,
  },
  {
    slug: "agency-ad",
    title: "Agency ad",
    kind: "Video editing",
    about:
      "A French ad for a digital agency, made for managers who are short on results and time.",
    info: [
      { label: "Type", value: "B2B ad for social media" },
      { label: "Role", value: "Editing, motion design, captions" },
      { label: "Language", value: "French" },
      { label: "Length", value: "1 minute 9" },
    ],
    video: "/projects/agency-ad.mp4",
    ratio: 9 / 16,
    notes: [
      {
        title: "Concept",
        text: "One person, one chair, one calm purple room. In more than a minute of talking, the screen has to keep giving you a reason to stay, so each argument takes its own form.",
      },
      {
        title: "Interface",
        text: "Objections appear as glass buttons, the three usual solutions turn around a white circle, and the website opens in the air when it is finally named.",
      },
    ],
    heroes: 3,
    loops: 4,
    card: 2,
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
      "Brand stories, documentaries and promos built from type, drawings and collage, where the movement tells the story.",
    info: [
      { label: "I do", value: "Brand stories, documentaries, YouTube videos, promos" },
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
    includes: [
      "showreel-2026",
      "new-flacons",
      "prince",
      "save-reminder",
      "new-products",
      "showreel",
      "mpf-signature",
      "landify",
      "perception",
      "going-viral",
      "australia",
      "virality",
      "maison-prince-door",
      "promo",
      "ronaldo",
      "winners",
      "your-brand",
      "dsp",
      "mrbeast",
      "build-a-brand",
      "jack",
    ],
  },
  {
    slug: "video-editing",
    media: "ugc-ad",
    title: "Video editing",
    kind: "Case",
    about:
      "Ads and product films, cut from raw footage and finished with color, sound and animated captions.",
    info: [
      { label: "I do", value: "UGC ads, product teasers, short-form" },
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
    includes: [
      "teaser-emballage",
      "exclusivite",
      "agency-ad",
      "mikhmaria",
      "signature-scent",
      "smell-expensive",
      "brume",
      "clinic-ad",
      "press-release",
      "cup-box",
      "story-products",
      "first-order",
      "eid-pack",
      "beurre",
      "match-day",
      "football-giveaway",
      "all-day-long",
    ],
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
