// Quien pregunta o responde (datos públicos)
export interface QaUser {
  id: string;
  name: string;
  username: string;
  picture: string | null;
}

// Respuesta (Answers en el backend). parent_id = responde a otra respuesta (un nivel)
export interface Answer {
  id: string;
  created_at: string;
  question_id: string;
  user_id: string;
  answer_text: string;
  parent_id: string | null;
  user: QaUser;
  /** La escribió el dueño del vehículo (etiqueta OWNER) */
  is_owner: boolean;
  likes_count: number;
  /** Ids de quienes le dieron like */
  liked_by: string[];
}

// Pregunta sobre un vehículo con sus respuestas (GET /question/car/:carId)
export interface Question {
  id: string;
  created_at: string;
  titulo: string;
  question_text: string;
  car_id: string;
  from_user_id: string;
  modification_id: string | null;
  from_user: QaUser;
  modification: {
    id: string;
    name: string | null;
    modification_catalog: { name: string; category: string | null } | null;
  } | null;
  answers: Answer[];
}

export interface AskPayload {
  title: string;
  text: string;
  modificationId: string | null;
}
