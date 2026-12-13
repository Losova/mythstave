import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createWorld,
  originalWorld,
  validate,
  item,
  starters,
  sections,
  markdown,
} from "../src/lib/worlds.js";
import {
  DECK_KEYS,
  buildShareUrl,
  resolveCardsFromQuery,
  parseImportedDecks,
} from "../src/lib/decks.js";
const decks = Object.fromEntries(
  DECK_KEYS.map((k) => [
    k,
    JSON.parse(readFileSync("src/data/" + k + "s.json", "utf8")),
  ]),
);
const draw = (s) =>
  Object.fromEntries(
    DECK_KEYS.map((k, i) => [k, decks[k].find((c) => c.id === s[i + 1])]),
  );
const fixture = () => createWorld(draw(starters[0]), "A spark", starters[0]);
test("Each studio brief resolves to a complete draw and opens as its own world", () => {
  for (const s of starters) {
    const w = createWorld(draw(s), "Story", s);
    assert.equal(validate(w).course, s[0]);
    assert.ok(w.cast[0].name);
    assert.notEqual(w.id, fixture().id);
  }
});
test("Original worlds have no deck data and keep drawings in the backup", () => {
  const w = originalWorld();
  assert.equal(w.seed, "");
  assert.equal(w.cast.length, 0);
  w.shots.push({
    id: "one",
    camera: "wide",
    action: "Lantern",
    seconds: "1.5",
    lines: [
      [
        [0, 0],
        [640, 360],
      ],
    ],
  });
  assert.deepEqual(validate(JSON.parse(JSON.stringify(w))), w);
  assert.match(markdown(w), /Lantern/);
  w.shots[0].lines[0][1][1] = 361;
  assert.throws(() => validate(w));
});
test("Legacy drafts survive import and stay out of story bibles by default", () => {
  const w = {
    ...fixture(),
    response: "original draft",
    feedback: "private",
    brief: "private",
    revision: "private",
    notes: [item("notes", "private")],
  };
  delete w.shots;
  assert.equal(validate(w).response, "original draft");
  assert.doesNotMatch(markdown(w), /private|original draft/);
  assert.doesNotMatch(JSON.stringify(sections(w)), /private|original draft/);
  assert.match(markdown(w, true), /original draft/);
  assert.match(JSON.stringify(sections(w, true)), /private/);
});
test("Backups preserve a cast and reject dangling links, malformed entries and unknown versions", () => {
  const w = fixture();
  w.cast.push(item("cast", "Ally"));
  w.links.push({
    id: "connection",
    a: w.cast[0].id,
    b: w.cast[1].id,
    label: "saves",
  });
  assert.deepEqual(validate(JSON.parse(JSON.stringify(w))), w);
  for (const bad of [
    { cast: [] },
    { version: 2 },
    { notes: [null] },
    { title: {} },
    { course: "__proto__" },
  ])
    assert.throws(() => validate({ ...w, ...bad }));
});
test("Static project links preserve voice and strip unrelated parameters", () => {
  const u = new URL(
    buildShareUrl(
      draw(starters[1]),
      { href: "https://example.org/project/?private=1#/admin" },
      "visual",
    ),
  );
  assert.equal(u.pathname, "/project/");
  assert.equal(u.hash, "");
  assert.equal(u.searchParams.has("private"), false);
  assert.equal(u.searchParams.get("mode"), "visual");
  assert.deepEqual(resolveCardsFromQuery(decks, u.search), draw(starters[1]));
  assert.equal(
    resolveCardsFromQuery(decks, "?figure=deleted&style=ink-wash"),
    null,
  );
});
test("Malformed custom entries cannot introduce an object as rendered text", () => {
  assert.equal(
    parseImportedDecks('{"styles":[{"name":"invalid","blurb":{}}]}', decks)
      .addedCount,
    0,
  );
});
