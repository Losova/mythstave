export const starters = [
  [
    "Animation",
    "shinto",
    "amaterasu",
    "city-of-last-festivals",
    "paper-theater",
    "The last lantern",
    "Show a city going dark in three shots. Who keeps the last light?",
    "Cleveland Museum of Art · The Cave Door of Spring",
    "https://www.clevelandart.org/print/art/1940.990.2",
  ],
  [
    "Concept art",
    "greek",
    "medusa",
    "oceanic-renaissance",
    "ink-wash",
    "The mirror port",
    "Design a harbor where nobody can meet the gaze of an arriving ship.",
    "The Met · Medusa in Ancient Greek Art",
    "https://www.metmuseum.org/essays/medusa-in-ancient-greek-art",
  ],
  [
    "Screenplay",
    "egyptian",
    "thoth",
    "archive-of-first-dawn",
    "comic-noir",
    "The missing hour",
    "A clerk discovers that someone has crossed an hour out of history. Write the confrontation.",
    "The Met · An Egyptian Bestiary, entry 29",
    "https://resources.metmuseum.org/resources/metpublications/pdf/An_Egyptian_Bestiary_The_Metropolitan_Museum_of_Art_Bulletin_v_52_no_4_Spring_1995.pdf#page=32",
  ],
];
export const assignments = {
  Animation:
    "Sketch three shots. Establish the space, change one rule, then hold on a reaction. Label the duration of each shot. Can a partner follow the action without dialogue?",
  "Concept art":
    "Design a prop in three silhouettes. Choose one and draw it in use. Which material or mark explains the world to a viewer?",
  Screenplay:
    "Write one page starting with INT. or EXT., a location and time of day. Give two characters opposing goals. End with an action that changes their relationship.",
  Fiction:
    "Write 200 words from the perspective of a witness. Reveal a rule through its cost. Underline the moment your reader can infer the rule.",
};
export const fields = {
  overview: {
    premise: "Logline",
    rules: "World rules and their cost",
    places: "Locations and landmarks",
    history: "Timeline and turning points",
    look: "Visual direction",
  },
  cast: {
    name: "Character name",
    role: "Role in this world",
    desire: "What do they want?",
    fear: "What will they risk?",
    design: "Silhouette, movement and props",
  },
  scenes: {
    name: "Scene title",
    setting: "Where and when",
    action: "Action and dialogue",
    change: "What changes?",
  },
  notes: { name: "Entry title", body: "Ideas, questions and revisions" },
  research: {
    source: "Source, author or collection and URL",
    context: "What does the source actually show?",
    invention: "What have you changed or invented?",
  },
  class: {
    brief: "Instructor notes",
    response: "Student response",
    feedback: "Peer critique",
    revision: "Next revision",
  },
};
export const uid = () => crypto.randomUUID();
const blank = (key) =>
  Object.fromEntries(Object.keys(fields[key]).map((k) => [k, ""]));
export const item = (key, name = "") => ({ ...blank(key), name, id: uid() });
export function createWorld(cards, prompt, starter) {
  const { figure: f, pantheon: p, period: t, style: s } = cards;
  return {
    version: 1,
    id: uid(),
    title: starter?.[5] || "The world of " + f.name,
    seed: prompt,
    origin: f.name + " · " + f.trueOrigin,
    spread: [p.name, f.name, t.name, s.name].join("  /  "),
    figureId: f.id,
    ...blank("overview"),
    premise: starter?.[6] || "",
    places: t.name,
    look: [s.name, s.blurb].filter(Boolean).join(" • "),
    cast: [{ ...item("cast", f.name), role: f.role || "" }],
    links: [],
    scenes: [],
    notes: [],
    ...blank("research"),
    ...blank("class"),
    course: starter?.[0] || "Fiction",
  };
}
export function validate(w) {
  function check(ok) {
    if (!ok)
      throw Error(
        "Invalid Mythstave world file. Choose a version 1 JSON backup.",
      );
  }
  function strings(obj, keys) {
    check(keys.every((k) => typeof obj?.[k] === "string"));
  }
  check(w?.version === 1 && Object.hasOwn(assignments, w.course));
  strings(w, [
    "id",
    "title",
    "origin",
    "seed",
    "spread",
    "figureId",
    "course",
    ...Object.keys(fields.overview),
    ...Object.keys(fields.research),
    ...Object.keys(fields.class),
  ]);
  for (const group of ["cast", "scenes", "notes", "links"]) {
    const rows = w[group];
    check(Array.isArray(rows));
    for (const r of rows)
      strings(r, [
        "id",
        ...(group === "links"
          ? ["a", "b", "label"]
          : Object.keys(fields[group])),
      ]);
    check(
      rows.every((r) => r.id) &&
        new Set(rows.map((r) => r.id)).size === rows.length,
    );
  }
  const ids = new Set(w.cast.map((r) => r.id));
  check(w.links.every((r) => ids.has(r.a) && ids.has(r.b) && r.a !== r.b));
  return w;
}
export const person = (w, id) =>
  w.cast.find((c) => c.id === id)?.name || "Unnamed";
export function sections(w, worksheet = false) {
  const list = (key, obj) =>
    Object.entries(fields[key]).map(([k, title]) => [title, obj[k]]);
  const start = [
    "Story seed",
    [
      ["Spread", w.spread],
      ["Figure origin", w.origin],
      ["Prompt", w.seed],
    ],
  ];
  const task = [
    "Classroom • " + w.course,
    [["Assignment", assignments[w.course]], ...list("class", w)],
  ];
  if (worksheet)
    return [
      start,
      [
        task[0],
        [
          ["Name and date", ""],
          ...task[1].map(([k, v], i) => [k, i < 2 ? v : ""]),
        ],
      ],
    ];
  return [
    start,
    ["World", list("overview", w)],
    ["Research", list("research", w)],
    ...w.cast.map((c, i) => ["Character " + (i + 1), list("cast", c)]),
    [
      "Relationships",
      w.links.map((l) => [person(w, l.a) + " → " + person(w, l.b), l.label]),
    ],
    ...w.scenes.map((s, i) => ["Scene " + (i + 1), list("scenes", s)]),
    ...w.notes.map((n) => ["Journal", list("notes", n)]),
    task,
  ];
}
export function markdown(w) {
  const escape = (s) =>
    s
      .replace(/[&]/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/([\\`*_{}[\]()#+.!|>~-])/g, "\\$1");
  return (
    "# " +
    escape(w.title) +
    "\n\n" +
    sections(w)
      .map(
        ([h, rows]) =>
          "## " +
          h +
          "\n\n" +
          rows
            .filter((r) => r[1])
            .map(([k, v]) => "**" + escape(k) + "**\n\n" + escape(v))
            .join("\n\n"),
      )
      .join("\n\n")
  );
}
