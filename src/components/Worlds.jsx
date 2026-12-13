import { Storyboard, BoardPrint } from "./Storyboard.jsx";
import { useState, useEffect, useRef } from "react";
import { Download, Printer } from "lucide-react";
import {
  approaches,
  originalWorld,
  fields,
  item,
  person,
  sections,
  starters,
  uid,
  validate,
  markdown,
} from "../lib/worlds.js";

const prefix = "mythology-rolodex:world:";
export function useWorlds() {
  const [library, setLibrary] = useState(() => {
    const rows = [];
    let warning = "";
    try {
      for (const k of Object.keys(localStorage).filter((k) =>
        k.startsWith(prefix),
      )) {
        try {
          const raw = localStorage.getItem(k),
            w = validate(JSON.parse(raw));
          if (k !== prefix + w.id) throw Error();
          rows.push({ w, raw });
        } catch {
          warning =
            "Some local data could not be read and has been left untouched.";
        }
      }
    } catch {
      warning = "Storage blocked. Download backups before leaving.";
    }
    return { rows, warning };
  });
  const [error, alert] = useState("");
  const [active, select] = useState(null);
  function save(w) {
    const prev = library.rows.find((r) => r.w.id === w.id);
    let raw = prev?.raw ?? null;
    try {
      if (localStorage.getItem(prefix + w.id) !== raw)
        throw Error("Another tab changed this world.");
      const next = JSON.stringify(w);
      localStorage.setItem(prefix + w.id, next);
      raw = next;
    } catch {}
    setLibrary({
      ...library,
      rows: [{ w, raw }, ...library.rows.filter((r) => r !== prev)],
    });
    select(w.id);
  }
  function remove(r) {
    if (
      !confirm(
        "Delete " +
          r.w.title +
          " from this browser? Download a backup first if you want to keep it.",
      )
    )
      return;
    try {
      if (localStorage.getItem(prefix + r.w.id) !== r.raw) throw Error();
      localStorage.removeItem(prefix + r.w.id);
      setLibrary({ ...library, rows: library.rows.filter((x) => x !== r) });
    } catch {
      alert("Unable to delete. Check browser storage and other open tabs.");
    }
  }
  const worlds = library.rows.map((r) => r.w);
  const unsaved = library.rows.filter((r) => r.raw !== JSON.stringify(r.w));
  useEffect(() => {
    if (!unsaved.length) return;
    function warn(e) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved.length]);
  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 10000000) throw Error();
      const copy = validate(JSON.parse(await file.text()));
      save({ ...copy, id: uid() });
      alert("");
    } catch {
      alert(
        "Choose a valid Mythstave world backup under 10 MB. Your projects are unchanged.",
      );
    }
  }
  return {
    worlds,
    w: worlds.find((x) => x.id === active),
    select,
    save,
    restore,
    remove: (id) => remove(library.rows.find((r) => r.w.id === id)),
    warning: [
      library.warning,
      error,
      unsaved.length
        ? "Unsaved changes. Check storage or other tabs. Download a backup for " +
          unsaved.map((r) => r.w.title).join(", ")
        : "",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

function download(text, filename) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/octet-stream" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function LibraryView({ store, build }) {
  const picker = useRef();
  return (
    <>
      <div className="row">
        <h1>My worlds</h1>
        <button className="gold" onClick={() => store.save(originalWorld())}>
          Start blank
        </button>
        <button onClick={() => picker.current.click()}>Import backup</button>
        <input
          hidden
          type="file"
          ref={picker}
          accept=".json"
          onChange={store.restore}
        />
        <button onClick={build}>Build from current draw</button>
      </div>
      <p>
        Worlds live in this browser. Back them up before clearing site data or
        changing devices. Imports open as separate copies.
      </p>
      {store.worlds.map((w) => (
        <div className="panel row" key={w.id}>
          <div className="grow">
            <h2>{w.title || "Untitled world"}</h2>
            {w.spread || "Original world"} · {w.cast.length} characters ·{" "}
            {w.scenes.length} scenes · {w.shots?.length || 0} shots
          </div>
          <button onClick={() => store.remove(w.id)}>Delete</button>
          <button className="gold" onClick={() => store.select(w.id)}>
            Open world
          </button>
        </div>
      ))}
    </>
  );
}

function Fields({ group, obj, patch }) {
  return (
    <div className="fields">
      {Object.entries(fields[group]).map(([k, label]) => (
        <label key={k}>
          {label}
          {k === "name" ? (
            <input
              value={obj[k]}
              onChange={(e) => patch({ [k]: e.target.value })}
            />
          ) : (
            <textarea
              rows={["action", "body", "response"].includes(k) ? 8 : 2}
              value={obj[k]}
              onChange={(e) => patch({ [k]: e.target.value })}
            />
          )}
        </label>
      ))}
    </div>
  );
}

function Collection({ group, w, patch }) {
  const rows = w[group],
    noun = { cast: "character", notes: "entry", scenes: "scene" }[group];
  const [selected, pick] = useState(null);
  const row = rows.find((r) => r.id === selected) || rows[0];
  function move(index, delta) {
    const next = rows.slice();
    next.splice(index + delta, 0, ...next.splice(index, 1));
    patch({ [group]: next });
  }
  function remove() {
    if (
      !confirm(
        "Delete this " +
          noun +
          (group === "cast" ? " and its connections" : "") +
          "?",
      )
    )
      return;
    patch({
      [group]: rows.filter((x) => x !== row),
      ...(group === "cast"
        ? { links: w.links.filter((l) => ![l.a, l.b].includes(row.id)) }
        : {}),
    });
  }
  return (
    <>
      <div className="row">
        {rows.map((r, i) => (
          <button
            key={r.id}
            aria-pressed={r === row}
            onClick={() => pick(r.id)}
          >
            {i + 1}. {r.name || "Untitled"}
          </button>
        ))}
        <button
          className="gold"
          onClick={() => {
            const r = item(group);
            patch({ [group]: [...rows, r] });
            pick(r.id);
          }}
        >
          Add {noun}
        </button>
      </div>
      {row && (
        <>
          <Fields
            group={group}
            obj={row}
            patch={(changes) =>
              patch({
                [group]: rows.map((x) =>
                  x === row ? { ...row, ...changes } : x,
                ),
              })
            }
          />
          <div className="row">
            <button
              disabled={row === rows[0]}
              onClick={() => move(rows.indexOf(row), -1)}
            >
              Move earlier
            </button>
            <button
              disabled={row === rows.at(-1)}
              onClick={() => move(rows.indexOf(row), 1)}
            >
              Move later
            </button>
            <button onClick={remove}>Delete {noun}</button>
          </div>
        </>
      )}
    </>
  );
}

function MapView({ w, patch, openCast }) {
  const [a, from] = useState(w.cast[0]?.id),
    [b, to] = useState(w.cast[1]?.id),
    [label, write] = useState("");
  if (w.cast.length < 2)
    return (
      <button onClick={openCast}>Add another character to start mapping</button>
    );
  const height = Math.ceil(w.cast.length / 2) * 110;
  const pos = new Map(
    w.cast.map((c, i) => [
      c.id,
      [i % 2 ? 460 : 100, 55 + Math.floor(i / 2) * 100],
    ]),
  );
  const options = w.cast.map((c, i) => (
    <option key={c.id} value={c.id}>
      {i + 1}. {c.name || "Unnamed"}
    </option>
  ));
  return (
    <>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (label.trim() && a !== b) {
            patch({
              links: [...w.links, { a, b, label: label.trim(), id: uid() }],
            });
            write("");
          }
        }}
      >
        <label>
          From
          <select value={a} onChange={(e) => from(e.target.value)}>
            {options}
          </select>
        </label>
        <label className="grow">
          Relationship
          <input
            value={label}
            onChange={(e) => write(e.target.value)}
            placeholder="protects, betrayed, owes a debt to…"
          />
        </label>
        <label>
          To
          <select value={b} onChange={(e) => to(e.target.value)}>
            {options}
          </select>
        </label>
        <button className="gold" disabled={!label.trim() || a === b}>
          Connect
        </button>
      </form>
      <svg
        className="graph"
        viewBox={"0 0 560 " + height}
        role="img"
        aria-label="Cast connections listed below"
      >
        {w.links.map((l, i) => {
          const [x, y] = pos.get(l.a),
            [u, v] = pos.get(l.b);
          const cx = x === u ? (x === 100 ? 202 : 358) : (x + u) / 2,
            cy = (y + v) / 2 + ((i % 3) - 1) * 55;
          return (
            <g key={l.id}>
              <path
                d={`M${x} ${y} Q${cx} ${cy} ${u} ${v}`}
                strokeWidth="1.5"
                stroke="#99432a"
                fill="none"
              />
              <text x={(x + u + 2 * cx) / 4} y={(y + v + 2 * cy) / 4}>
                {i + 1}
              </text>
            </g>
          );
        })}
        {w.cast.map((c, i) => {
          const [x, y] = pos.get(c.id);
          return (
            <g key={c.id}>
              <rect
                x={x - 86}
                y={y - 22}
                width="172"
                height="44"
                rx="2"
                fill="#f8f4e9"
                stroke="#24493d"
              />
              <text x={x} y={y}>
                {i + 1}. {(c.name || "Unnamed").slice(0, 14)}
              </text>
            </g>
          );
        })}
      </svg>
      {w.links.map((l, i) => (
        <p className="row" key={l.id}>
          {i + 1}. {person(w, l.a)} → {l.label} → {person(w, l.b)}{" "}
          <button
            onClick={() => patch({ links: w.links.filter((x) => x !== l) })}
          >
            Disconnect
          </button>
        </p>
      ))}
    </>
  );
}

function Timer() {
  const [minutes, set] = useState(10),
    [left, tick] = useState(600),
    [end, run] = useState(0);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const t = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      tick(t);
      if (!t) run(0);
    }, 250);
    return () => clearInterval(id);
  }, [end]);
  return (
    <div className="row">
      <select
        aria-label="Session length"
        value={minutes}
        disabled={!!end}
        onChange={(e) => {
          set(+e.target.value);
          tick(+e.target.value * 60);
        }}
      >
        {[1, 5, 10, 15, 30, 45].map((m) => (
          <option value={m} key={m}>
            {m} min
          </option>
        ))}
      </select>
      <h2 role="timer">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </h2>
      <button
        className="gold"
        disabled={!left}
        onClick={() => run(end ? 0 : Date.now() + left * 1000)}
      >
        {end ? "Pause" : "Start"}
      </button>
      <button
        onClick={() => {
          run(0);
          tick(minutes * 60);
        }}
      >
        Reset
      </button>
      <span role="status">
        {!left ? "Time’s up. Leave yourself a note for next time." : ""}
      </span>
    </div>
  );
}
const tabs = {
  overview: "World guide",
  cast: "Characters",
  map: "Relationships",
  scenes: "Scenes",
  board: "Storyboard",
  notes: "Journal",
  research: "Sources",
  draft: "Drafts",
};
export function Editor({ w, save, back, warning }) {
  const [includeDrafts, include] = useState(false);
  const [tab, go] = useState("overview");
  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.classList.remove("printing-board");
  }, []);
  const patch = (p) => save({ ...w, ...p });
  const seed = w.seed.split("\n").map((line, i) => (
    <span className={i ? "prompt-context" : undefined} key={i}>
      {line}
    </span>
  ));
  const source = starters.find((s) => s[2] === w.figureId);
  const file =
    (w.title.trim() || "World")
      .replace(/[^\p{Letter}\p{Number} _-]/gu, "")
      .slice(0, 70) || "World";
  function print(board) {
    document.body.classList.toggle("printing-board", board);
    window.print();
    document.body.classList.remove("printing-board");
  }
  return (
    <>
      <div className="row world-title">
        <button onClick={back}>‹ My worlds</button>
        <input
          className="title grow"
          aria-label="World title"
          placeholder="Name your world"
          value={w.title}
          onChange={(e) => patch({ title: e.target.value })}
        />
        {!warning && <small>Saved in this browser</small>}
      </div>
      <div className="desk">
        <aside>
          <small>Contents</small>
          {Object.entries(tabs).map(([k, title], i) => (
            <button key={k} aria-pressed={tab === k} onClick={() => go(k)}>
              <span aria-hidden="true" className="chapter">
                {String(i + 1).padStart(2, "0")}
              </span>
              {title}
            </button>
          ))}
          <hr />
          <small>Export</small>
          <label className="include-drafts">
            <input
              type="checkbox"
              checked={includeDrafts}
              onChange={(e) => include(e.target.checked)}
            />{" "}
            Include journal and drafts in story bible
          </label>
          <button
            onClick={() => download(markdown(w, includeDrafts), file + ".md")}
          >
            <Download size={16} />
            Story bible (.md)
          </button>
          <button onClick={() => print(false)}>
            <Printer size={16} />
            Print story bible
          </button>
          <button
            onClick={() => download(JSON.stringify(w, null, 2), file + ".json")}
          >
            <Download size={16} />
            Backup (.json)
          </button>
          <p className="export-note">
            JSON backups include all notes and sketches.
          </p>
        </aside>
        <section className="panel">
          <small>{w.spread || "Original world"}</small>
          <h2>{tabs[tab]}</h2>
          {tab === "overview" &&
            (w.seed ? (
              <blockquote>{seed}</blockquote>
            ) : (
              <p>
                Start with a place, a character or a single rule. You can leave
                the rest open.
              </p>
            ))}
          {tab === "research" && (
            <p>
              {w.origin && (
                <>
                  Figure origin from the deck • {w.origin}. This pairing is
                  fictional.{" "}
                </>
              )}
              Check community sources and permissions before adapting a living
              tradition. Record which account you consulted and where versions
              differ.
              <br />
              {source && (
                <a href={source[8]} target="_blank" rel="noreferrer">
                  {source[7]} ↗
                </a>
              )}
            </p>
          )}
          {["overview", "research"].includes(tab) && (
            <Fields group={tab} obj={w} patch={patch} />
          )}
          {["cast", "scenes", "notes"].includes(tab) && (
            <Collection key={tab} group={tab} w={w} patch={patch} />
          )}
          {tab === "map" && (
            <MapView w={w} patch={patch} openCast={() => go("cast")} />
          )}
          {tab === "board" && <Storyboard w={w} patch={patch} print={print} />}
          <div hidden={tab !== "draft"}>
            <div className="row">
              <select
                aria-label="Creative focus"
                value={w.course}
                onChange={(e) => patch({ course: e.target.value })}
              >
                {Object.keys(approaches).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <Timer />
            </div>
            <blockquote>{approaches[w.course]}</blockquote>
            <Fields group="draft" obj={w} patch={patch} />
            <button
              disabled={!w.response.trim()}
              onClick={() => {
                patch({
                  notes: [
                    {
                      ...item(
                        "notes",
                        w.course + " draft " + (w.notes.length + 1),
                      ),
                      body: w.response,
                    },
                    ...w.notes,
                  ],
                });
                go("notes");
              }}
            >
              Save a copy to journal
            </button>
          </div>
        </section>
      </div>
      <BoardPrint w={w} />
      <article className="paper full">
        <h1>{w.title || "Untitled world"}</h1>
        {sections(w, includeDrafts).map(([h, rows], i) => (
          <section key={i}>
            <h2>{h}</h2>
            {rows.map(([k, v], j) => (
              <div key={j}>
                <b>{k}</b>
                <p>{v || " "}</p>
              </div>
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
