export const starters = [
  [
    "Animation",
    "shinto",
    "amaterasu",
    "city-of-last-festivals",
    "paper-theater",
    "The last lantern",
    "A city goes dark one window at a time. Who keeps the last light?",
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
    "In a harbor built from mirrors, nobody can look directly at an arriving ship.",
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
    "A clerk discovers that someone has crossed an hour out of history. Only one witness remembers it.",
    "The Met · An Egyptian Bestiary, entry 29",
    "https://resources.metmuseum.org/resources/metpublications/pdf/An_Egyptian_Bestiary_The_Metropolitan_Museum_of_Art_Bulletin_v_52_no_4_Spring_1995.pdf#page=32",
  ],
];
export const approaches = {
  Animation:
    "What changes between the first pose and the last? Try sketching both in Storyboard.",
  "Concept art":
    "What detail would give this place away in silhouette? Try a version with just two values.",
  Screenplay:
    "Let two characters want different things from the same conversation. What goes unsaid?",
  Fiction:
    "Who notices the first sign of trouble? Try telling the scene in their voice.",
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
  draft: {
    brief: "What I want to explore",
    response: "Rough draft",
    feedback: "What’s working",
    revision: "Where to pick up next",
  },
};
export const uid = () => crypto.randomUUID();
const blank = (key) =>
  Object.fromEntries(Object.keys(fields[key]).map((k) => [k, ""]));
export const item = (key, name = "") => ({ ...blank(key), name, id: uid() });
// Keep version 1 keys so existing projects and backups retain their notes.
export function originalWorld() {
  return {
    version: 1,
    id: uid(),
    title: "",
    seed: "",
    spread: "",
    origin: "",
    figureId: "",
    ...blank("overview"),
    ...blank("research"),
    ...blank("draft"),
    course: "Fiction",
    cast: [],
    links: [],
    notes: [],
    scenes: [],
    shots: [],
  };
}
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
    shots: [],
    notes: [],
    ...blank("research"),
    ...blank("draft"),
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
  check(w?.version === 1 && Object.hasOwn(approaches, w.course));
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
    ...Object.keys(fields.draft),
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
  if (w.shots !== undefined) {
    check(Array.isArray(w.shots));
    for (const shot of w.shots) {
      strings(shot, ["id", "seconds", "camera", "action"]);
      check(shot.id && /^(?:[0-9]{1,4}(?:\.\d{1,2})?)?$/.test(shot.seconds));
      check(
        Array.isArray(shot.lines) &&
          shot.lines.every(
            (line) =>
              Array.isArray(line) &&
              line.every(
                (p) =>
                  Array.isArray(p) &&
                  p.length === 2 &&
                  p.every(
                    (n, i) =>
                      Number.isInteger(n) && n >= 0 && n <= (i ? 360 : 640),
                  ),
              ),
          ),
      );
    }
    check(new Set(w.shots.map((s) => s.id)).size === w.shots.length);
  }
  const ids = new Set(w.cast.map((r) => r.id));
  check(w.links.every((r) => ids.has(r.a) && ids.has(r.b) && r.a !== r.b));
  return w;
}
export const person = (w, id) =>
  w.cast.find((c) => c.id === id)?.name || "Unnamed";
export function sections(w, includeDrafts = false) {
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
  return [
    ...(w.seed ? [start] : []),
    ["World", list("overview", w)],
    ["Research", list("research", w)],
    ...w.cast.map((c, i) => ["Character " + (i + 1), list("cast", c)]),
    [
      "Relationships",
      w.links.map((l) => [person(w, l.a) + " → " + person(w, l.b), l.label]),
    ],
    ...w.scenes.map((s, i) => ["Scene " + (i + 1), list("scenes", s)]),
    ...(w.shots || []).map((s, i) => [
      "Shot " + (i + 1),
      [
        ["Duration", (s.seconds || 0) + "s"],
        ["Camera", s.camera],
        ["Action", s.action],
      ],
    ]),
    ...(includeDrafts
      ? [
          ...w.notes.map((n) => ["Journal", list("notes", n)]),
          ["Draft • " + w.course, list("draft", w)],
        ]
      : []),
  ];
}
export function markdown(w, includeDrafts = false) {
  const escape = (s) =>
    s
      .replace(/[&]/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/([\\`*_{}[\]()#+.!|>~-])/g, "\\$1");
  return (
    "# " +
    escape(w.title) +
    "\n\n" +
    sections(w, includeDrafts)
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
