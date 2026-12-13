import { useRef, useState } from "react";
import { Search, X } from "lucide-react";
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export default function CardIndex({ meta, deck, current, onPick }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState(null);
  const needle = fold(query?.trim() ?? "");
  const matches =
    query === null
      ? []
      : deck
          .filter((c) =>
            fold(
              [
                c.name,
                meta.getSubtitle(c),
                c.role,
                meta.getBody(c),
                ...(Array.isArray(c.tags) ? c.tags : []),
              ].join(" "),
            ).includes(needle),
          )
          .sort((a, b) => a.name.localeCompare(b.name));
  const choose = (c) => {
    dialog.current.close();
    onPick(meta.key, c);
  };
  return (
    <>
      <button
        className="browse"
        onClick={() => {
          setQuery("");
          dialog.current.showModal();
        }}
        aria-label={"Browse " + meta.label}
        aria-haspopup="dialog"
      >
        <Search size={15} />
        Browse
      </button>
      <dialog
        ref={dialog}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialog.current.close();
          }
        }}
        onClose={() => setQuery(null)}
        aria-label={meta.label + " index"}
        className="index"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <section>
          <div className="row">
            <h2 className="grow">{meta.label} index</h2>
            <button
              onClick={() => dialog.current.close()}
              aria-label="Close index"
            >
              <X size={18} />
            </button>
          </div>
          <input
            type="search"
            autoFocus
            placeholder="Search names and descriptions"
            aria-label="Search cards"
            value={query ?? ""}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                matches.length === 1
              )
                choose(matches[0]);
            }}
          />
          <p role="status">
            {matches.length
              ? matches.length +
                " of " +
                deck.length +
                " · Choose a card to lock it in place."
              : "No cards found. Try another word."}
          </p>
          <div className="results" key={query}>
            {matches.map((c) => (
              <button
                key={c.id}
                onClick={() => choose(c)}
                aria-pressed={c.id === current.id}
              >
                <strong>{c.name}</strong>
                <span>
                  {[meta.getSubtitle(c), c.role].filter(Boolean).join(" · ")}
                </span>
                <div>{meta.getBody(c)}</div>
              </button>
            ))}
          </div>
        </section>
      </dialog>
    </>
  );
}
