"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button, ConfirmModal, ErrorState, LoadingState } from "@/components";
import { H1, type VehicleProfile } from "@/features/garage";
import { useVehicleQuestions } from "../hooks/useVehicleQuestions";
import type { Answer, Question } from "../types";
import AskQuestionModal from "./AskQuestionModal";
import BuildSummaryCard from "./BuildSummaryCard";
import QuestionCard from "./QuestionCard";

interface VehicleQuestionsProps {
  vehicle: VehicleProfile;
  isOwner: boolean;
}

type ToDelete =
  { kind: "question"; item: Question } | { kind: "answer"; item: Answer };

// Figma: 10 · Questions (Visitor / Owner). Preguntas a la izquierda y el resumen del build a la derecha
export default function VehicleQuestions({
  vehicle,
  isOwner,
}: VehicleQuestionsProps) {
  const qa = useVehicleQuestions(vehicle.id);
  const [isAsking, setIsAsking] = useState(false);
  const [toDelete, setToDelete] = useState<ToDelete | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const count = qa.questions.length;
  // Dueño: cuántas preguntas no tienen todavía su respuesta
  const waiting = qa.questions.filter(
    (question) => !question.answers.some((answer) => answer.is_owner),
  ).length;
  const summary = [
    `${count} ${count === 1 ? "question" : "questions"}`,
    isOwner && waiting > 0 && `${waiting} waiting for your answer`,
  ]
    .filter(Boolean)
    .join(" · ");

  async function confirmDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    if (toDelete.kind === "question") await qa.deleteQuestion(toDelete.item);
    else await qa.deleteAnswer(toDelete.item);
    setIsDeleting(false);
    setToDelete(null);
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:grid-cols-[minmax(0,1000fr)_minmax(0,520fr)]">
      <section
        aria-labelledby="questions-title"
        className="flex min-w-0 flex-col gap-6"
      >
        <header className="flex flex-wrap items-center gap-x-3 gap-y-4">
          <h2 id="questions-title" className={H1}>
            Questions
          </h2>
          {!qa.isLoading && !qa.error && (
            <p className="text-lg leading-6 text-base-content/70">{summary}</p>
          )}
          <span className="flex-1" />
          {!isOwner && qa.user && (
            <Button onClick={() => setIsAsking(true)}>
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden />
              Ask a question
            </Button>
          )}
        </header>

        {qa.isLoading ? (
          <LoadingState label="Loading questions…" />
        ) : qa.error ? (
          <ErrorState message={qa.error} onRetry={qa.retry} />
        ) : count === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 px-6 py-16 text-center">
            <MessageCircle
              className="size-10 text-base-content/40"
              strokeWidth={1.5}
              aria-hidden
            />
            <h3 className="text-lg font-semibold">No questions yet</h3>
            <p className="max-w-sm text-sm text-base-content/70">
              {isOwner
                ? "When someone asks about your build, it shows up here and you get a notification."
                : "Curious about a part or a setting? Be the first to ask the owner."}
            </p>
            {!isOwner && (
              <Button size="sm" onClick={() => setIsAsking(true)}>
                Ask a question
              </Button>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-6">
            {qa.questions.map((question) => (
              <li key={question.id}>
                <QuestionCard
                  question={question}
                  vehicleId={vehicle.id}
                  myId={qa.user?.id}
                  onAnswer={(text, parentId) =>
                    qa.answer(question.id, text, parentId)
                  }
                  onLike={qa.toggleLike}
                  onDeleteQuestion={() =>
                    setToDelete({ kind: "question", item: question })
                  }
                  onDeleteAnswer={(answer) =>
                    setToDelete({ kind: "answer", item: answer })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <BuildSummaryCard vehicle={vehicle} />
      </div>

      {qa.user && (
        <AskQuestionModal
          isOpen={isAsking}
          vehicle={vehicle}
          me={qa.user}
          onClose={() => setIsAsking(false)}
          onSubmit={qa.ask}
        />
      )}

      <ConfirmModal
        isOpen={toDelete !== null}
        title={
          toDelete?.kind === "question"
            ? "Delete question?"
            : toDelete?.item.parent_id
              ? "Delete reply?"
              : "Delete answer?"
        }
        message={
          toDelete?.kind === "question"
            ? "The question and all its answers will be removed. This can't be undone."
            : toDelete?.item.parent_id
              ? "Your reply will be removed. This can't be undone."
              : "Your answer and the replies to it will be removed. This can't be undone."
        }
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
