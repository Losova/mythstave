import CardIndex from "./CardIndex.jsx";
import { Lock, LockOpen, RotateCw } from "lucide-react";

// Four symbolic landscapes for the deck types. No figure is a historical likeness.
export function Plate({ i }) {
  return (
    <svg
      className="plate"
      aria-hidden="true"
      viewBox="0 0 280 148"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <defs>
        <pattern
          id={"lines" + i}
          width="4"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <path d="M0 0V5" />
        </pattern>
      </defs>
      {Array.from({ length: 26 }, (_, j) => (
        <circle
          key={j}
          cx={(j * 127 + 47) % 276}
          cy={9 + ((j * 31) % 96)}
          r={j % 4 ? 0.45 : 1.25}
          fill="currentColor"
        />
      ))}
      <g transform="translate(140 76)">
        {Array.from({ length: 52 }, (_, j) => (
          <path
            key={j}
            d={"M0 -47V-" + (j % 2 ? 51 : 59)}
            transform={"rotate(" + (j * 360) / 52 + ")"}
          />
        ))}
        <circle r="43" strokeDasharray="2 3" />
      </g>
      <path
        d="M40 40l2 8 7 2-7 2-2 8-2-8-7-2 7-2zm190-18 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"
        fill="currentColor"
      />
      {i === 0 && (
        <>
          <circle cx="140" cy="74" r="34" fill="currentColor" />
          <path
            fill="var(--ink)"
            d="M0 85l32 14 32-32 42 45 35-21 29 14 30-40 42 37 38-16v62H0Z"
          />
          <path
            fill="url(#lines0)"
            d="M0 85l32 14 32-32-14 40 27-9 29 14 94-47-15 41 57-4 38-16v62H0Z"
          />
          <path
            fill="var(--ink)"
            d="M54 148l50-30V76H92l48-27 48 27h-12v42l50 30Z"
          />
          <path d="M93 76h94m-84 6h74m-73 34h72m-84 10h96m-109 8h122m-136 8h150M125 148l7-32V95a8 8 0 0 1 16 0v21l7 32" />
          {[110, 119, 161, 170].map((x) => (
            <path key={x} d={"M" + x + " 84v30"} strokeWidth="4" />
          ))}
        </>
      )}
      {i === 1 && (
        <>
          <circle cx="140" cy="76" r="38" fill="url(#lines1)" />
          <path
            fill="var(--ink)"
            d="M48 148Q64 124 111 111L108 65 96 28l28 25 16-36 16 36 28-25-12 37-4 46q46 12 64 37Z"
          />
          <path fill="currentColor" d="M110 67l30-7 30 7-4 30-26 31-26-31Z" />
          <path
            fill="var(--ink)"
            d="M140 63v61l23-28 4-27Zm-25 12 22 9-3 4-15-4Z"
          />
          <path fill="currentColor" d="M165 75l-22 9 3 4 15-4Z" />
          <path d="m105 46 16 15 19-28 19 28 16-15M80 148l24-28 36 18 36-18 24 28m-138 0 34-25m122 25-34-25M140 86l6 13h-6m0 9h8" />
        </>
      )}
      {i === 2 && (
        <>
          <path
            d="M161 40a39 39 0 1 0 16 51 32 32 0 0 1-16-51"
            fill="currentColor"
          />
          {[0, 1, 2, 3, 4, 5, 6].map((j) => (
            <path
              key={j}
              fill="var(--ink)"
              d={`M0 ${80 + j * 10}Q60 ${65 + j * 12} 120 ${110 + j * 5}T280 ${75 + j * 10}V152H0Z`}
            />
          ))}
          <path
            d="M36 96V74h20v24m-17-24 7-17 7 17m150 34V66h22v34m-19-34 8-19 8 19m9 30V80h19v10M82 112l4-63 4 66m92-6 4-39 4 40"
            fill="url(#lines2)"
          />
        </>
      )}
      {i === 3 && (
        <>
          <circle cx="140" cy="76" r="34" fill="url(#lines3)" />
          <path fill="var(--ink)" d="M35 76Q140-5 245 76Q140 157 35 76Z" />
          <path d="M44 76Q140 7 236 76Q140 145 44 76Z" />
          <circle cx="140" cy="76" r="33" fill="currentColor" />
          <circle cx="140" cy="76" r="20" fill="var(--ink)" />
          <path
            fill="currentColor"
            d="m140 60 3 13 13 3-13 3-3 13-3-13-13-3 13-3z"
          />
          {[0, 1, 2, 3, 4].map((j) => (
            <path
              key={j}
              d={`M0 ${104 + j * 7}q55 -22 105 44m70 0q50 -66 105 ${-44 + j * 7}`}
            />
          ))}
        </>
      )}
    </svg>
  );
}

export function DeckCard({
  meta,
  deck,
  onPick,
  card,
  orderIndex: i,
  drawCount,
  isLocked,
  onToggleLock,
  onReroll,
}) {
  const lock = (isLocked ? "Unlock " : "Lock ") + meta.label;
  return (
    <article className={"tile t" + i + (isLocked ? " held" : "")}>
      <div className="folio">
        <small>{meta.label}</small>
        <span>
          {isLocked
            ? "Locked"
            : "No. " +
              String(Math.max(1, deck.indexOf(card) + 1)).padStart(3, "0")}
        </span>
      </div>
      <div key={card.id + drawCount} className="reveal">
        <Plate i={i} />
        <h2>{card.name}</h2>
        <div className="sub">
          {[meta.getSubtitle(card), card.role].filter(Boolean).join(" • ")}
        </div>
        <p>{meta.getBody(card)}</p>
      </div>
      <div className="tools">
        <CardIndex meta={meta} deck={deck} current={card} onPick={onPick} />
        <button
          title={lock}
          aria-label={lock}
          aria-pressed={isLocked}
          onClick={() => onToggleLock(meta.key)}
        >
          {isLocked ? <Lock size={15} /> : <LockOpen size={15} />}{" "}
          {isLocked ? "Locked" : "Lock"}
        </button>
        <button
          title={"Redraw " + meta.label}
          aria-label={"Redraw " + meta.label}
          disabled={isLocked}
          onClick={() => onReroll(meta.key)}
        >
          <RotateCw size={15} />
          <span>Redraw</span>
        </button>
      </div>
    </article>
  );
}
