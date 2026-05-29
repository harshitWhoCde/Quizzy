export interface LiveQuestion {
  id: string;
  prompt: string;
  options: string[];
  questionIndex: number;
  timeLimit: number;
}

export interface PlayerJoinedEvent {
  userId: string;
  name: string;
}

export interface AnswerReceivedEvent {
  userId: string;
  isCorrect: boolean;
}

export interface AnswerResultEvent {
  isCorrect: boolean;
  score: number;
}

export interface GameOverEvent {
  finalScores: Record<string, number>;
  scoresPending?: boolean;
}

export interface GameOverFailedEvent {
  finalScores: Record<string, number>;
  message: string;
}

export interface SocketErrorEvent {
  message: string;
}

export interface AckResponse<T> {
  ok: boolean;
  data: T | null;
  error?: string;
}

export interface ServerToClientEvents {
  room_created: (payload: { roomCode: string }) => void;
  room_joined: (payload: { roomCode: string; quizId: string }) => void;
  player_joined: (payload: PlayerJoinedEvent) => void;
  new_question: (payload: LiveQuestion) => void;
  answer_received: (payload: AnswerReceivedEvent) => void;
  answer_result: (payload: AnswerResultEvent) => void;
  answer_rejected: (payload: SocketErrorEvent) => void;
  game_over: (payload: GameOverEvent) => void;
  game_over_failed: (payload: GameOverFailedEvent) => void;
  error: (payload: SocketErrorEvent) => void;
}

export interface ClientToServerEvents {
  create_room: (
    payload: { quizId: string },
    ack?: (response: AckResponse<{ roomCode: string }>) => void
  ) => void;
  join_room: (
    payload: { roomCode: string },
    ack?: (response: AckResponse<{ roomCode: string; quizId: string }>) => void
  ) => void;
  next_question: (
    payload: { roomCode: string },
    ack?: (response: AckResponse<LiveQuestion | { finished: true; finalScores: Record<string, number> }>) => void
  ) => void;
  submit_answer: (
    payload: { roomCode: string; selectedOptionIndex: number },
    ack?: (response: AckResponse<{ accepted: boolean; isCorrect?: boolean; score?: number; reason?: string }>) => void
  ) => void;
}
