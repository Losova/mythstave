export const PROMPT_MODES = [
  { id: "omen", label: "Omen" },
  { id: "story", label: "Story Hook" },
  { id: "visual", label: "Visual Brief" },
];

// Fictional starting situations, keyed by stable period IDs, including shared draws.
export const situations = new Map(
  Object.entries({
    "bronze-age": "A bell rings inside a mold that has yet to be opened.",
    "classical-antiquity":
      "The audience knows the last line of a play nobody has seen.",
    "medieval-era":
      "A stranger lays a warm loaf on the doorstep of every empty house.",
    renaissance:
      "Beneath a finished portrait, a restorer finds a map of the room.",
    "age-of-sail":
      "The lighthouse goes dark. A second light rises from the seabed.",
    "industrial-era":
      "The factory whistle blows on a Sunday. Every locked gate swings open.",
    "jazz-age":
      "A photographer develops a picture of the club as it will look after the fire.",
    "cold-war": "Both sides of the border receive the same handwritten letter.",
    "eighties-retrofuturism":
      "An arcade cabinet prints directions to a town that vanished years ago.",
    "modern-diaspora":
      "A suitcase arrives at the right address forty years late.",
    "near-future":
      "Every driverless cab in town stops outside the same apartment.",
    "distant-future":
      "A museum receives a living specimen of its oldest fossil.",
    "post-collapse":
      "The first train in twenty years pulls in with every seat reserved.",
    "dreamtime-city":
      "By morning, every staircase in the city leads to the same roof.",
    "underworld-bureaucracy":
      "A clerk finds a death certificate signed by the person waiting in line.",
    "solarpunk-antiquity":
      "At noon, a single olive tree casts a shadow across the entire market.",
    "lunar-empire": "A gardener finds bare footprints outside the airlock.",
    "mycelial-middle-ages":
      "A message grows across the castle floor in pale mushrooms.",
    "oceanic-renaissance":
      "The tide leaves a ship balanced on the rooftops. Someone aboard is knocking.",
    "desert-radio-age":
      "A weather report gives the exact hour the dunes will uncover a door.",
    "clockwork-baroque":
      "The palace clock strikes thirteen. A servant sets one more place at dinner.",
    "silk-road-noir":
      "An innkeeper recognizes a stolen seal in the wax on a guest’s luggage.",
    "garden-after-time":
      "A gardener cuts open a pear and finds a tiny winter landscape inside.",
    "archive-of-first-dawn":
      "A clerk finds an hour crossed out of every calendar in the archive.",
    "city-of-last-festivals":
      "The lanterns go out one by one until a single flame lights the whole parade.",
    "neolithic-dawn":
      "A footprint appears in wet clay on the inside of a sealed jar.",
    "axial-age":
      "Two teachers tell the same parable. Only one listener remembers a different ending.",
    "viking-age": "A boat returns under full sail with its entire crew asleep.",
    "heian-court":
      "The ink disappears from a letter, leaving one name and a perfume nobody wears anymore.",
    "silk-road-zenith":
      "Two caravans arrive from opposite directions carrying halves of the same mirror.",
    "black-atlantic-modernity":
      "At the docks, a typesetter spots tomorrow’s headline stitched into a coat.",
    "post-internet-myth":
      "A deleted street reappears in every photograph taken after midnight.",
    "space-colony-baroque":
      "A crack in the ballroom ceiling reveals a second ballroom turning overhead.",
    "quantum-bronze-age":
      "Two smiths pull the same ring from different molds at the same instant.",
    "last-ice-memory":
      "A thawing lake releases the sound of a vanished village.",
  }),
);
export function getPromptSegments(cards, modeId = "omen") {
  const figure = { text: cards.figure.name, strong: true };
  const scene =
    situations.get(cards.period.id) ||
    "A sealed envelope arrives with tomorrow’s date.";
  const task =
    modeId === "visual"
      ? [
          { text: "Frame " },
          figure,
          {
            text: " at the instant of discovery. What can you show in silhouette?",
          },
        ]
      : modeId === "story"
        ? [
            { text: "Write the scene where " },
            figure,
            {
              text: " tries to keep a witness quiet. What does the witness want in return?",
            },
          ]
        : [
            { text: "What does " },
            figure,
            { text: " recognize in this sign, and who refuses to believe it?" },
          ];
  const context = [
    cards.period.name,
    cards.style.name,
    cards.pantheon.name + " tradition",
    "Figure origin: " + (cards.figure.trueOrigin || "unspecified"),
  ].join(" · ");
  return [
    { text: scene + " " },
    ...task,
    { text: "\n" + context, context: true },
  ];
}
export function formatPromptText(cards, modeId = "omen") {
  return getPromptSegments(cards, modeId)
    .map((s) => s.text)
    .join("");
}
