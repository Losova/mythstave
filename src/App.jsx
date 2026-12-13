import { useCallback, useEffect, useMemo, useState } from "react";
import { Shuffle, Bookmark, ArrowRight } from "lucide-react";
import { createWorld, originalWorld, starters } from "./lib/worlds.js";
import { useWorlds, LibraryView, Editor } from "./components/Worlds.jsx";
import { DECK_KEYS, BASE_DECKS } from "./data/index.js";
import {
  buildShareUrl,
  drawCards,
  drawSingleCard,
  makeSignature,
  reconcileCards,
  resolveCardsFromQuery,
} from "./lib/decks.js";
import { PROMPT_MODES, formatPromptText } from "./lib/prompts.js";
import { useDeckStore } from "./hooks/useDeckStore.js";
import { useRoute } from "./hooks/useRoute.js";
import { Header } from "./components/Header.jsx";
import { OracleStage } from "./components/OracleStage.jsx";
import { PromptBlock } from "./components/PromptBlock.jsx";
import { SavedPullDrawer } from "./components/SavedPullDrawer.jsx";
import { AdminView } from "./components/AdminView.jsx";

function initialDrawCounts() {
  return { pantheon: 0, figure: 0, period: 0, style: 0 };
}

function isTypingTarget(target) {
  if (!target) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function App() {
  const { route, navigate } = useRoute();
  const {
    storageOK,
    customDecks,
    combinedDecks,
    savedPulls,
    addCustomEntry,
    updateCustomEntry,
    deleteCustomEntry,
    importCustomEntries,
    addSavedPull,
    removeSavedPull,
  } = useDeckStore();

  const store = useWorlds();
  const [page, go] = useState(false);
  const [missing, dismiss] = useState(() =>
    DECK_KEYS.some((k) => {
      const id = new URLSearchParams(location.search).get(k);
      return id && !combinedDecks[k].some((c) => c.id === id);
    }),
  );
  const [cards, setCards] = useState(() => {
    const fromQuery =
      typeof window !== "undefined"
        ? resolveCardsFromQuery(combinedDecks, window.location.search)
        : null;
    return fromQuery || drawCards(combinedDecks);
  });
  const [lockedDecks, setLockedDecks] = useState({});
  const [drawCounts, setDrawCounts] = useState(initialDrawCounts);
  const [promptMode, setPromptMode] = useState(
    () =>
      PROMPT_MODES.find(
        (m) => m.id === new URLSearchParams(location.search).get("mode"),
      )?.id || "omen",
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [loaded, setLoaded] = useState(null);
  const promptText = useMemo(
    () =>
      loaded?.cards === cards && loaded.mode === promptMode
        ? loaded.prompt
        : formatPromptText(cards, promptMode),
    [cards, promptMode, loaded],
  );
  const currentSignature = useMemo(() => makeSignature(cards), [cards]);
  const currentSaved = useMemo(
    () => savedPulls.some((pull) => pull.signature === currentSignature),
    [currentSignature, savedPulls],
  );
  const allLocked = useMemo(
    () => DECK_KEYS.every((key) => Boolean(lockedDecks[key])),
    [lockedDecks],
  );
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return "";
    }
    return DECK_KEYS.every((k) =>
      BASE_DECKS[k].some((c) => c.id === cards[k].id),
    )
      ? buildShareUrl(cards, window.location, promptMode)
      : "";
  }, [cards, promptMode]);
  function build(starter) {
    const chosen = starter
      ? Object.fromEntries(
          DECK_KEYS.map((k, i) => [
            k,
            BASE_DECKS[k].find((c) => c.id === starter[i + 1]),
          ]),
        )
      : cards;
    store.save(
      createWorld(
        chosen,
        starter ? formatPromptText(chosen, "story") : promptText,
        starter,
      ),
    );
    go(true);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    setCards((current) => reconcileCards(current, combinedDecks));
  }, [combinedDecks]);

  const handleShuffle = useCallback(() => {
    if (allLocked) {
      return;
    }
    setCards((current) => drawCards(combinedDecks, current, lockedDecks));
    setDrawCounts((counts) =>
      Object.fromEntries(
        DECK_KEYS.map((key) => [
          key,
          lockedDecks[key] ? counts[key] : counts[key] + 1,
        ]),
      ),
    );
  }, [allLocked, combinedDecks, lockedDecks]);

  const handleToggleLock = useCallback((deckKey) => {
    setLockedDecks((current) => ({
      ...current,
      [deckKey]: !current[deckKey],
    }));
  }, []);

  const handleRerollCard = useCallback(
    (deckKey) => {
      if (lockedDecks[deckKey]) {
        return;
      }
      setCards((current) => drawSingleCard(combinedDecks, deckKey, current));
      setDrawCounts((counts) => ({
        ...counts,
        [deckKey]: counts[deckKey] + 1,
      }));
    },
    [combinedDecks, lockedDecks],
  );

  const handleSavePull = useCallback(() => {
    if (currentSaved) {
      setIsDrawerOpen(true);
      return;
    }

    addSavedPull({
      id: `${Date.now()}-${currentSignature}`,
      savedAt: new Date().toISOString(),
      signature: currentSignature,
      cards,
      promptMode,
      prompt: promptText,
    });
    setIsDrawerOpen(true);
  }, [
    addSavedPull,
    cards,
    currentSaved,
    currentSignature,
    promptText,
    promptMode,
  ]);

  const handleLoadPull = useCallback(
    (pull) => {
      const restored = Object.fromEntries(
        DECK_KEYS.map((key) => {
          const snapshot = pull.cards[key];
          const fullCard = combinedDecks[key].find(
            (item) => item.id === snapshot.id,
          );
          return [key, fullCard || snapshot];
        }),
      );
      setLoaded({
        cards: restored,
        mode: pull.promptMode || "omen",
        prompt: pull.prompt,
      });
      setCards(restored);
      go(false);
      dismiss(false);
      setPromptMode(pull.promptMode || "omen");
      setLockedDecks({});
      setDrawCounts((counts) =>
        Object.fromEntries(DECK_KEYS.map((key) => [key, counts[key] + 1])),
      );
      setIsDrawerOpen(false);
    },
    [combinedDecks],
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isDrawerOpen) {
        setIsDrawerOpen(false);
        return;
      }

      if (
        page ||
        event.target.closest?.("button,a,dialog") ||
        route !== "main" ||
        isDrawerOpen ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        handleShuffle();
      } else if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSavePull();
      } else if (event.key.toLowerCase() === "c") {
        event.preventDefault();
        navigator.clipboard?.writeText(promptText).catch(() => {});
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSavePull, handleShuffle, isDrawerOpen, promptText, route, page]);

  const notice = !storageOK && (
    <p role="alert">
      Browser storage unavailable or full. Pulls or custom cards may be lost on
      reload. Export your work first.
    </p>
  );
  const legal = (
    <nav className="legal" aria-label="Project information">
      <a
        href={import.meta.env.BASE_URL + "license.txt"}
        target="_blank"
        rel="noreferrer"
      >
        Use and licensing
      </a>
      <a
        href={import.meta.env.BASE_URL + "privacy.html"}
        target="_blank"
        rel="noreferrer"
      >
        Privacy and storage
      </a>
      <a
        href={import.meta.env.BASE_URL + "notices.txt"}
        target="_blank"
        rel="noreferrer"
      >
        Software notices
      </a>
      <a
        href="https://www.duatrealmstudio.com/contact"
        target="_blank"
        rel="noreferrer"
      >
        Rights and corrections
      </a>
    </nav>
  );
  if (route === "admin") {
    return (
      <>
        {notice}
        <AdminView
          customDecks={customDecks}
          combinedDecks={combinedDecks}
          onAddEntry={addCustomEntry}
          onUpdateEntry={updateCustomEntry}
          onDeleteEntry={deleteCustomEntry}
          onImportEntries={importCustomEntries}
          navigate={navigate}
        />
        {legal}
      </>
    );
  }

  return (
    <main className="app-shell">
      <Header
        page={page}
        go={(next) => {
          go(next);
          if (next) store.select(null);
        }}
        count={store.worlds.length}
        saved={savedPulls.length}
        drawer={() => setIsDrawerOpen(true)}
        admin={() => navigate("/admin")}
      />
      {notice}
      {store.warning && <p role="alert">{store.warning}</p>}
      {page ? (
        store.w ? (
          <Editor
            key={store.w.id}
            w={store.w}
            save={store.save}
            back={() => store.select(null)}
            warning={store.warning}
          />
        ) : (
          <LibraryView store={store} build={() => build()} />
        )
      ) : (
        <>
          {missing && (
            <p role="alert">
              This link contains unavailable cards. Showing a new draw instead.{" "}
              <button onClick={() => dismiss(false)}>Dismiss</button>
            </p>
          )}
          <section className="row intro">
            <div className="grow">
              <h1>The drawing table</h1>
              <p>
                Pick a card or shuffle the unlocked decks. Already have an idea?{" "}
                <button
                  className="start-blank"
                  onClick={() => {
                    store.save(originalWorld());
                    go(true);
                  }}
                >
                  Start blank
                </button>
              </p>
            </div>
            <button onClick={handleSavePull}>
              <Bookmark size={16} />
              {currentSaved ? "Saved pull" : "Save pull"}
            </button>
            <button onClick={handleShuffle} disabled={allLocked}>
              <Shuffle size={16} />
              Shuffle
            </button>
            <button className="gold" onClick={() => build()}>
              Build a world <ArrowRight size={17} />
            </button>
          </section>
          <OracleStage
            cards={cards}
            decks={combinedDecks}
            onPick={(key, card) => {
              setCards((current) => ({ ...current, [key]: card }));
              setLockedDecks((current) => ({ ...current, [key]: true }));
            }}
            drawCounts={drawCounts}
            lockedDecks={lockedDecks}
            onToggleLock={handleToggleLock}
            onRerollCard={handleRerollCard}
          />

          <PromptBlock
            cards={cards}
            promptMode={promptMode}
            promptText={promptText}
            shareUrl={shareUrl}
            onChangeMode={setPromptMode}
          />

          <section className="starters">
            <h2>Story starters</h2>
            <div>
              {starters.map((s) => (
                <button key={s[0]} onClick={() => build(s)}>
                  <small>{s[0]}</small>
                  <strong>{s[5]}</strong>
                  <span>{s[6]}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
          <footer className="deck-count" aria-label="Deck size summary">
            <div className="deck-count-stats">
              <span>Pantheons {combinedDecks.pantheon.length}</span>
              <span>Figures {combinedDecks.figure.length}</span>
              <span>Periods {combinedDecks.period.length}</span>
              <span>Styles {combinedDecks.style.length}</span>
            </div>
            <p className="shortcut-hint">
              <kbd>Space</kbd> shuffle · <kbd>S</kbd> save · <kbd>C</kbd> copy
            </p>
          </footer>
        </>
      )}

      <span className="sr-only" aria-live="polite">
        {promptText}
      </span>

      {legal}
      <SavedPullDrawer
        isOpen={isDrawerOpen}
        savedPulls={savedPulls}
        onClose={() => setIsDrawerOpen(false)}
        onLoadPull={handleLoadPull}
        onRemove={removeSavedPull}
      />
    </main>
  );
}
