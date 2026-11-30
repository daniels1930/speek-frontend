"use client";

import { useCallback, useEffect, useState } from "react";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { questionsService } from "../services/questions.service";
import type { Answer, AskPayload, Question } from "../types";

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

// Preguntas y respuestas de un vehículo: preguntar, responder (o responder a una respuesta),
// dar like a una respuesta y borrar lo propio
export function useVehicleQuestions(carId: string) {
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    return questionsService
      .getByCar(carId)
      .then((data) => {
        setQuestions(data);
        setError(null);
      })
      .catch((err) =>
        setError(errorMessage(err, "Could not load the questions")),
      )
      .finally(() => setIsLoading(false));
  }, [carId]);

  useEffect(() => {
    load();
  }, [load]);

  // Cambia una pregunta de la lista sin tocar las demás
  function updateQuestion(
    questionId: string,
    change: (question: Question) => Question,
  ) {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId ? change(question) : question,
      ),
    );
  }

  // La pregunta nueva sale arriba (el aviso al dueño lo manda el backend)
  async function ask(payload: AskPayload) {
    const question = await questionsService.ask(carId, payload);
    setQuestions((current) => [
      { ...question, answers: question.answers ?? [] },
      ...current,
    ]);
    showToast("Question posted. The owner will get a notification.", "success");
  }

  async function answer(questionId: string, text: string, parentId?: string) {
    const created = await questionsService.answer(questionId, text, parentId);
    updateQuestion(questionId, (question) => ({
      ...question,
      answers: [...question.answers, created],
    }));
  }

  // Like al instante; si el backend falla, se devuelve
  async function toggleLike(target: Answer) {
    if (!user) return;
    const liked = target.liked_by.includes(user.id);
    const apply = (like: boolean) =>
      updateQuestion(target.question_id, (question) => ({
        ...question,
        answers: question.answers.map((item) =>
          item.id !== target.id
            ? item
            : {
                ...item,
                liked_by: like
                  ? [...item.liked_by.filter((id) => id !== user.id), user.id]
                  : item.liked_by.filter((id) => id !== user.id),
                likes_count: Math.max(0, item.likes_count + (like ? 1 : -1)),
              },
        ),
      }));

    apply(!liked);
    try {
      if (liked) await questionsService.unlike(target.id);
      else await questionsService.like(target.id);
    } catch {
      apply(liked);
      showToast("Could not update the like. Try again.", "error");
    }
  }

  async function deleteQuestion(question: Question) {
    try {
      await questionsService.deleteQuestion(question.id);
      setQuestions((current) =>
        current.filter((item) => item.id !== question.id),
      );
      showToast("Question deleted", "success");
    } catch (err) {
      showToast(errorMessage(err, "Could not delete the question"), "error");
    }
  }

  // Al borrar una respuesta se van también las que le respondieron
  async function deleteAnswer(target: Answer) {
    try {
      await questionsService.deleteAnswer(target.id);
      updateQuestion(target.question_id, (question) => ({
        ...question,
        answers: question.answers.filter(
          (item) => item.id !== target.id && item.parent_id !== target.id,
        ),
      }));
      showToast("Answer deleted", "success");
    } catch (err) {
      showToast(errorMessage(err, "Could not delete the answer"), "error");
    }
  }

  return {
    user,
    questions,
    isLoading,
    error,
    retry: () => {
      setIsLoading(true);
      load();
    },
    ask,
    answer,
    toggleLike,
    deleteQuestion,
    deleteAnswer,
  };
}
