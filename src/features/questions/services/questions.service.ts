import { api } from "@/shared/lib/api";
import type { Answer, AskPayload, Question } from "../types";

const id = (value: string) => encodeURIComponent(value);

export const questionsService = {
  // Preguntas del vehículo, la más nueva primero, con sus respuestas de la más vieja a la más nueva
  getByCar(carId: string): Promise<Question[]> {
    return api.get<Question[]>(`/question/car/${id(carId)}`);
  },

  ask(carId: string, payload: AskPayload): Promise<Question> {
    return api.post<Question>("/question", {
      carId: Number(carId),
      titulo: payload.title,
      questionText: payload.text,
      ...(payload.modificationId
        ? { modificationId: Number(payload.modificationId) }
        : {}),
    });
  },

  deleteQuestion(questionId: string): Promise<void> {
    return api.delete<void>(`/question/${id(questionId)}`);
  },

  // parentId: responder a otra respuesta
  answer(questionId: string, text: string, parentId?: string): Promise<Answer> {
    return api.post<Answer>("/answers", {
      questionId: Number(questionId),
      answerText: text,
      ...(parentId ? { parentId: Number(parentId) } : {}),
    });
  },

  deleteAnswer(answerId: string): Promise<void> {
    return api.delete<void>(`/answers/${id(answerId)}`);
  },

  like(answerId: string): Promise<{ liked: boolean; likes_count: number }> {
    return api.post(`/answers/${id(answerId)}/like`);
  },

  unlike(answerId: string): Promise<{ liked: boolean; likes_count: number }> {
    return api.delete(`/answers/${id(answerId)}/like`);
  },
};
