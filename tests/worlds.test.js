import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createWorld,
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
test("Worksheet keeps the assignment and excludes private work", () => {
  const w = {
    ...fixture(),
    brief: "Turn in three drawings",
    feedback: "private",
    response: "private",
    revision: "private",
    premise: "private",
  };
  const sheet = JSON.stringify(sections(w, true));
  assert.ok(sheet.includes(w.brief));
  assert.ok(!sheet.includes("private"));
  assert.ok(markdown(w).includes("private"));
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
