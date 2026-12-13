import { Orbit, Bookmark, Shuffle, Library, Layers } from "lucide-react";
export function Header({ page, go, count, saved, drawer, admin }) {
  return (
    <header className="row">
      <strong className="brand grow">
        <Orbit size={28} /> Mythology Rolodex
      </strong>
      <button aria-pressed={!page} onClick={() => go(false)}>
        <Shuffle size={16} />
        Draw
      </button>
      <button aria-pressed={page} onClick={() => go(true)}>
        <Library size={16} />
        My worlds · {count}
      </button>
      <button onClick={drawer}>
        <Bookmark size={16} />
        Saved · {saved}
      </button>
      <button onClick={admin}>
        <Layers size={16} />
        Custom decks
      </button>
    </header>
  );
}
