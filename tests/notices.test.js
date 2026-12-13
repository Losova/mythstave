import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8").trim();

test("published notices retain the installed library licenses", () => {
  const notices = read("public/notices.txt");
  for (const name of ["react", "react-dom", "scheduler", "lucide-react"]) {
    assert.ok(
      notices.includes(read("node_modules/" + name + "/LICENSE")),
      name,
    );
  }
  assert.ok(notices.includes("Cole Bemis"));
});

test("privacy page explains host logging and classroom export boundaries", () => {
  const page = read("public/privacy.html").replace(/\s+/g, " ");
  for (const phrase of [
    "IP addresses",
    "instructor notes",
    "student responses",
    "www.duatrealmstudio.com/contact",
    "notices.txt",
  ]) {
    assert.ok(page.includes(phrase), phrase);
  }
});
