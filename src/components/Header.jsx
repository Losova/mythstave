export function Header({ page, go, count, saved, drawer, admin }) {
  return (
    <header className="row">
      <strong className="brand grow">
        <img
          src={import.meta.env.BASE_URL + "stave.svg"}
          alt=""
          width="38"
          height="38"
        />
        Mythstave
      </strong>
      <nav aria-label="Studio">
        <button aria-pressed={!page} onClick={() => go(false)}>
          Draw
        </button>
        <button aria-pressed={page} onClick={() => go(true)}>
          My worlds · {count}
        </button>
        <button onClick={drawer}>Saved · {saved}</button>
        <button onClick={admin}>Custom decks</button>
      </nav>
    </header>
  );
}
