"use client";

import { forwardRef, useState, type FormEvent } from "react";
import { MessageCircle, X } from "lucide-react";
import Button from "@/components/button";

const MAX = 2000;

interface AnswerComposerProps {
  /** Respondiendo a una respuesta: "@usuario" con la x para volver a responder la pregunta */
  replyTo: string | null;
  onCancelReply: () => void;
  onSubmit: (text: string) => Promise<void>;
}

// Figma: Answer input. Campo "Write an answer..." con el botón Reply
const AnswerComposer = forwardRef<HTMLInputElement, AnswerComposerProps>(
  function AnswerComposer({ replyTo, onCancelReply, onSubmit }, ref) {
    const [text, setText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const trimmed = text.trim();

    async function handleSubmit(event: FormEvent) {
      event.preventDefault();
      if (!trimmed || isSending) return;
      if (trimmed.length > MAX) {
        setError(`The answer cannot exceed ${MAX} characters`);
        return;
      }
      setIsSending(true);
      setError(null);
      try {
        await onSubmit(trimmed);
        setText("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not post the answer",
        );
      } finally {
        setIsSending(false);
      }
    }

    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        {replyTo && (
          <p className="flex items-center gap-1 text-xs leading-4 font-medium text-base-content/70">
            Replying to{" "}
            <span className="font-semibold text-base-content">@{replyTo}</span>
            <button
              type="button"
              onClick={onCancelReply}
              aria-label="Cancel reply"
              className="flex size-6 items-center justify-center rounded-selector hover:bg-base-content/10"
            >
              <X size={14} strokeWidth={1.75} aria-hidden />
            </button>
          </p>
        )}
        <div
          className={`flex h-17 items-center gap-3 rounded-[calc(var(--radius-field)+2px)] border bg-base-content/6 py-2 pr-2 pl-5 transition-colors ${
            error
              ? "border-error"
              : "border-base-300 focus-within:border-primary"
          }`}
        >
          <MessageCircle
            size={20}
            strokeWidth={1.75}
            aria-hidden
            className="shrink-0 text-base-content/70"
          />
          <input
            ref={ref}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (error) setError(null);
            }}
            maxLength={MAX + 1}
            placeholder={
              replyTo ? `Reply to @${replyTo}...` : "Write an answer..."
            }
            aria-label={replyTo ? `Reply to @${replyTo}` : "Write an answer"}
            aria-invalid={Boolean(error)}
            className="min-w-0 grow bg-transparent text-base leading-6 outline-none placeholder:text-base-content/70"
          />
          <Button type="submit" disabled={!trimmed} isLoading={isSending}>
            Reply
          </Button>
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
      </form>
    );
  },
);

export default AnswerComposer;
