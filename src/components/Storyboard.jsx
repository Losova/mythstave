import { useRef, useState } from "react";
import { uid } from "../lib/worlds.js";

function Sketch({ shot, update }) {
  const drawing = useRef(null);
  const [preview, show] = useState([]);
  const point = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.round(
        Math.max(0, Math.min(640, ((e.clientX - r.left) * 640) / r.width)),
      ),
      Math.round(
        Math.max(0, Math.min(360, ((e.clientY - r.top) * 360) / r.height)),
      ),
    ];
  };
  function start(e) {
    if (e.button !== 0 || drawing.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    drawing.current = { pointer: e.pointerId, points: [p, p] };
    show([p, p]);
  }
  function move(e) {
    const stroke = drawing.current;
    if (stroke?.pointer !== e.pointerId) return;
    const p = point(e),
      last = stroke.points.at(-1);
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2) return;
    stroke.points.push(p);
    show([...stroke.points]);
  }
  function finish(e) {
    if (drawing.current?.pointer !== e.pointerId) return;
    move(e);
    const line = drawing.current.points;
    drawing.current = null;
    show([]);
    update({ lines: [...shot.lines, line] });
  }
  return (
    <svg
      className="sketch"
      viewBox="0 0 640 360"
      aria-label={
        update ? "Sketch this shot" : shot.action || "Storyboard frame"
      }
      role="img"
      {...(update
        ? {
            onPointerDown: start,
            onPointerMove: move,
            onPointerUp: finish,
            onLostPointerCapture: finish,
            onPointerCancel: finish,
          }
        : {})}
    >
      {[...shot.lines, preview].map(
        (l, i) =>
          l.length > 0 && (
            <polyline
              key={i}
              points={l.join(" ")}
              fill="none"
              stroke="#23382e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ),
      )}
    </svg>
  );
}
export function BoardPrint({ w }) {
  return (
    <article className="paper boards">
      <h1>{w.title || "Untitled"} · Storyboard</h1>
      {w.shots?.map((s, i) => (
        <figure key={s.id}>
          <Sketch shot={s} />
          <figcaption>
            <b>
              Shot {i + 1} · {s.seconds || 0}s
            </b>
            <p>{s.camera}</p>
            <p>{s.action}</p>
          </figcaption>
        </figure>
      ))}
    </article>
  );
}
export function Storyboard({ w, patch, print }) {
  const shots = w.shots || [];
  const [active, select] = useState(null);
  const shot = shots.find((s) => s.id === active) || shots[0];
  const index = shots.indexOf(shot);
  const total = shots.reduce((n, s) => n + Number(s.seconds), 0);
  const update = (p) =>
    patch({ shots: shots.map((s) => (s === shot ? { ...s, ...p } : s)) });
  function add() {
    const next = { id: uid(), lines: [], camera: "", action: "", seconds: "3" };
    patch({ shots: [...shots, next] });
    select(next.id);
  }
  function reorder(delta) {
    const next = shots.slice();
    next.splice(index + delta, 0, ...next.splice(index, 1));
    patch({ shots: next });
  }
  return (
    <>
      <div className="row">
        <small className="grow">
          {shots.length} {shots.length === 1 ? "shot" : "shots"} ·{" "}
          {Math.round(total * 100) / 100}s
        </small>
        <button className="gold" onClick={add}>
          Add shot
        </button>
        <button disabled={!shot} onClick={() => print(true)}>
          Print storyboard
        </button>
      </div>
      {!shot ? (
        <p>
          Start with the image you can already see. Sketch a frame or describe
          it in words, then build the sequence around it.
        </p>
      ) : (
        <>
          <div className="filmstrip" aria-label="Shot order">
            {shots.map((s, i) => (
              <button
                key={s.id}
                aria-label={"Shot " + (i + 1)}
                aria-pressed={shot === s}
                onClick={() => select(s.id)}
              >
                <Sketch shot={s} />
                {i + 1} · {s.seconds || 0}s
              </button>
            ))}
          </div>
          <div className="row">
            <small className="grow">Shot {index + 1}</small>
            <button disabled={index === 0} onClick={() => reorder(-1)}>
              Earlier
            </button>
            <button
              disabled={index === shots.length - 1}
              onClick={() => reorder(1)}
            >
              Later
            </button>
            <button
              disabled={!shot.lines.length}
              onClick={() => update({ lines: shot.lines.slice(0, -1) })}
            >
              Undo stroke
            </button>
          </div>
          <div className="drawing">
            <Sketch key={shot.id} shot={shot} update={update} />
            {!shot.lines.length && (
              <span>Sketch with a finger, mouse or pen</span>
            )}
          </div>
          <div className="row">
            <label className="grow">
              Camera and framing
              <input
                placeholder="Wide shot, slow push in"
                value={shot.camera}
                onChange={(e) => update({ camera: e.target.value })}
              />
            </label>
            <label>
              Seconds
              <input
                type="number"
                min="0"
                max="9999"
                step="0.1"
                value={shot.seconds}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "" || /^[0-9]{1,4}(\.\d{1,2})?$/.test(v))
                    update({ seconds: v });
                }}
              />
            </label>
          </div>
          <label>
            Action and sound
            <textarea
              rows={2}
              value={shot.action}
              onChange={(e) => update({ action: e.target.value })}
            />
          </label>
          <button
            onClick={() => {
              if (confirm("Remove shot " + (index + 1) + " and its sketch?")) {
                patch({ shots: shots.filter((s) => s !== shot) });
                select(shots[index + 1]?.id || shots[index - 1]?.id);
              }
            }}
          >
            Remove shot
          </button>
        </>
      )}
    </>
  );
}
