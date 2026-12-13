import { useEffect, useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { PROMPT_MODES, getPromptSegments } from "../lib/prompts.js";

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function PromptBlock({
  cards,
  promptMode,
  promptText,
  shareUrl,
  onChangeMode,
}) {
  const [copiedState, setCopiedState] = useState(null);
  const generated = getPromptSegments(cards, promptMode);
  const segments =
    generated.map((s) => s.text).join("") === promptText
      ? generated
      : [{ text: promptText }];

  useEffect(() => {
    if (!copiedState) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedState(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedState]);

  async function handleCopy(kind, value) {
    try {
      await copyToClipboard(value);
      setCopiedState(kind);
    } catch {
      setCopiedState("error");
    }
  }

  return (
    <section className="prompt-block" aria-labelledby="oracle-prompt-title">
      <div className="prompt-header">
        <div className="prompt-label">
          <h2 id="oracle-prompt-title">Writing prompt</h2>
        </div>

        <div className="prompt-controls">
          <div
            className="prompt-modes"
            role="tablist"
            aria-label="Reading voice"
          >
            {PROMPT_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={promptMode === mode.id}
                className={`mode-pill ${promptMode === mode.id ? "is-active" : ""}`}
                onClick={() => onChangeMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="prompt-actions">
            <button
              className="prompt-action-btn"
              type="button"
              onClick={() => handleCopy("prompt", promptText)}
              title="Copy prompt text (C)"
            >
              {copiedState === "prompt" ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              <span>{copiedState === "prompt" ? "Copied" : "Copy"}</span>
            </button>

            <button
              className="prompt-action-btn"
              type="button"
              onClick={() => handleCopy("link", shareUrl)}
              disabled={!shareUrl}
              title="Copy shareable link to this spread"
            >
              {copiedState === "link" ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Link2 size={15} aria-hidden="true" />
              )}
              <span>{copiedState === "link" ? "Link Copied" : "Share"}</span>
            </button>
          </div>
        </div>
      </div>

      <p className="prompt-text">
        {segments.map((segment, idx) =>
          segment.strong ? (
            <strong key={idx}>{segment.text}</strong>
          ) : (
            <span
              className={segment.context ? "prompt-context" : undefined}
              key={idx}
            >
              {segment.text}
            </span>
          ),
        )}
      </p>
      {shareUrl && segments !== generated && (
        <p>
          Share opens the same cards with the current wording. Use Copy to keep
          this saved version.
        </p>
      )}
      {!shareUrl && (
        <p>
          Custom cards stay on this device. Copy the prompt or share a world
          backup.
        </p>
      )}
      {copiedState === "error" && (
        <p role="alert">
          Clipboard unavailable. Select the prompt to copy it manually.
        </p>
      )}
    </section>
  );
}
