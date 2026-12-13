import { DECK_META } from "../data/index.js";
import { DeckCard } from "./DeckCard.jsx";

export function OracleStage({
  cards,
  decks,
  onPick,
  drawCounts,
  lockedDecks,
  onToggleLock,
  onRerollCard,
}) {
  return (
    <section className="oracle-stage" aria-label="Revealed mythology cards">
      {DECK_META.map((meta, index) => (
        <DeckCard
          key={meta.key}
          meta={meta}
          deck={decks[meta.key]}
          onPick={onPick}
          card={cards[meta.key]}
          drawCount={drawCounts[meta.key] || 0}
          orderIndex={index}
          isLocked={Boolean(lockedDecks[meta.key])}
          onToggleLock={onToggleLock}
          onReroll={onRerollCard}
        />
      ))}
    </section>
  );
}
