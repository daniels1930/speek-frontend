"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Avatar, UserProfileLink } from "@/components";
import { timeAgo } from "@/shared/lib/time";
import type { Answer, Question } from "../types";
import AnswerComposer from "./AnswerComposer";
import AnswerItem from "./AnswerItem";

interface QuestionCardProps {
  question: Question;
  vehicleId: string;
  myId: string | undefined;
  onAnswer: (text: string, parentId?: string) => Promise<void>;
  onLike: (answer: Answer) => void;
  onDeleteQuestion: () => void;
  onDeleteAnswer: (answer: Answer) => void;
}

// Chip de la mejora relacionada: "Suspension · BC Racing BR coilovers"
function modLabel(question: Question) {
  const mod = question.modification;
  if (!mod) return null;
  const category = mod.modification_catalog?.category;
  const name = mod.name ?? mod.modification_catalog?.name;
  return [category, name].filter(Boolean).join(" · ");
}

// Figma: Question. Quien pregunta, título, texto, mejora relacionada, respuestas y el campo para responder
export default function QuestionCard({
  question,
  vehicleId,
  myId,
  onAnswer,
  onLike,
  onDeleteQuestion,
  onDeleteAnswer,
}: QuestionCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Respondiendo a una respuesta (si no, se responde la pregunta)
  const [replyTo, setReplyTo] = useState<Answer | null>(null);
  // Respuestas principales con las de abajo abiertas o cerradas (con pocas, abiertas de entrada)
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const roots = question.answers.filter((answer) => !answer.parent_id);
  const repliesOf = (rootId: string) =>
    question.answers.filter((answer) => answer.parent_id === rootId);
  const isOpen = (rootId: string) =>
    toggled[rootId] ?? repliesOf(rootId).length <= 2;
  const chip = modLabel(question);

  function startReply(answer: Answer) {
    setReplyTo(answer);
    // La respuesta abierta para ver dónde va a quedar la nueva
    setToggled((current) => ({
      ...current,
      [answer.parent_id ?? answer.id]: true,
    }));
    inputRef.current?.focus();
  }

  const renderAnswer = (answer: Answer, isReply = false) => {
    const replies = isReply ? [] : repliesOf(answer.id);
    return (
      <AnswerItem
        answer={answer}
        isReply={isReply}
        liked={!!myId && answer.liked_by.includes(myId)}
        onLike={() => onLike(answer)}
        onReply={() => startReply(answer)}
        onDelete={
          answer.user_id === myId ? () => onDeleteAnswer(answer) : undefined
        }
        repliesToggle={
          replies.length > 0
            ? {
                count: replies.length,
                open: isOpen(answer.id),
                onToggle: () =>
                  setToggled((current) => ({
                    ...current,
                    [answer.id]: !isOpen(answer.id),
                  })),
              }
            : undefined
        }
      />
    );
  };

  return (
    <article className="glow flex flex-col gap-5 rounded-box border border-white/16 bg-base-200 p-5 lg:p-6">
      <header className="flex items-center gap-3">
        <Avatar
          name={question.from_user.name}
          src={question.from_user.picture}
          size="sm"
        />
        <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
          <UserProfileLink
            userId={question.from_user.id}
            className="truncate text-sm leading-5 font-semibold tracking-[0.14px] hover:underline"
          >
            {question.from_user.name}
          </UserProfileLink>
          <time
            dateTime={question.created_at}
            className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70"
          >
            {timeAgo(question.created_at)}
          </time>
        </p>
        {question.from_user_id === myId && (
          <button
            type="button"
            onClick={onDeleteQuestion}
            aria-label="Delete question"
            className="flex size-9 items-center justify-center rounded-selector text-base-content/70 transition-colors hover:bg-base-content/10 hover:text-error"
          >
            <Trash2 size={18} strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </header>

      <div className="flex flex-col gap-2">
        <h3 className="text-xl leading-7 font-semibold break-words">
          {question.titulo}
        </h3>
        <p className="text-base leading-6 break-words whitespace-pre-line text-base-content/70">
          {question.question_text}
        </p>
      </div>

      {chip && (
        <Link
          href={`/vehicles/${vehicleId}/build`}
          className="flex h-9 max-w-full items-center self-start rounded-full border border-base-300 bg-base-content/6 px-3 text-sm leading-5 font-semibold tracking-[0.14px] transition-colors hover:bg-base-content/16"
        >
          <span className="truncate">{chip}</span>
        </Link>
      )}

      {roots.length === 0 ? (
        <p className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
          No answers yet
        </p>
      ) : (
        <>
          <span aria-hidden className="h-px bg-base-300" />
          <ul className="flex flex-col gap-4">
            {roots.map((root) => (
              <li key={root.id} className="flex flex-col gap-3">
                {renderAnswer(root)}
                {isOpen(root.id) && repliesOf(root.id).length > 0 && (
                  <ul className="flex flex-col gap-3 pl-6 sm:pl-13">
                    {repliesOf(root.id).map((reply) => (
                      <li key={reply.id}>{renderAnswer(reply, true)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <AnswerComposer
        ref={inputRef}
        replyTo={replyTo?.user.username ?? null}
        onCancelReply={() => setReplyTo(null)}
        onSubmit={async (text) => {
          await onAnswer(text, replyTo?.id);
          setReplyTo(null);
        }}
      />
    </article>
  );
}
