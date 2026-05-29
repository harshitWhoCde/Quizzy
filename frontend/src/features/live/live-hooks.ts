"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useSocket } from "@/features/live/socket-provider";
import type {
  AnswerReceivedEvent,
  AnswerResultEvent,
  GameOverEvent,
  LiveQuestion,
  PlayerJoinedEvent
} from "@/types/socket";

export function useHostRoom() {
  const { socket, emitWithAck, isConnected, lastError } = useSocket();
  const [roomCode, setRoomCode] = useState("");
  const [status, setStatus] = useState<"idle" | "lobby" | "playing" | "finished">("idle");
  const [players, setPlayers] = useState<PlayerJoinedEvent[]>([]);
  const [question, setQuestion] = useState<LiveQuestion | null>(null);
  const [answers, setAnswers] = useState<AnswerReceivedEvent[]>([]);
  const [finalScores, setFinalScores] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    if (!socket) return;

    const onRoomCreated = (payload: { roomCode: string }) => {
      setRoomCode(payload.roomCode);
      setStatus("lobby");
    };
    const onPlayerJoined = (payload: PlayerJoinedEvent) => {
      setPlayers((current) =>
        current.some((player) => player.userId === payload.userId) ? current : [...current, payload]
      );
    };
    const onNewQuestion = (payload: LiveQuestion) => {
      setQuestion(payload);
      setAnswers([]);
      setStatus("playing");
    };
    const onAnswerReceived = (payload: AnswerReceivedEvent) => setAnswers((current) => [...current, payload]);
    const onGameOver = (payload: GameOverEvent) => {
      setFinalScores(payload.finalScores);
      setStatus("finished");
      if (payload.scoresPending) toast.warning("Scores are queued for persistence");
    };
    const onError = (payload: { message: string }) => toast.error(payload.message);

    socket.on("room_created", onRoomCreated);
    socket.on("player_joined", onPlayerJoined);
    socket.on("new_question", onNewQuestion);
    socket.on("answer_received", onAnswerReceived);
    socket.on("game_over", onGameOver);
    socket.on("game_over_failed", onError);
    socket.on("error", onError);

    return () => {
      socket.off("room_created", onRoomCreated);
      socket.off("player_joined", onPlayerJoined);
      socket.off("new_question", onNewQuestion);
      socket.off("answer_received", onAnswerReceived);
      socket.off("game_over", onGameOver);
      socket.off("game_over_failed", onError);
      socket.off("error", onError);
    };
  }, [socket]);

  const createRoom = useCallback(async (quizId: string) => {
    const response = await emitWithAck<{ roomCode: string }>("create_room", { quizId });
    setRoomCode(response.roomCode);
    setPlayers([]);
    setQuestion(null);
    setFinalScores(null);
    setStatus("lobby");
    return response.roomCode;
  }, [emitWithAck]);

  const nextQuestion = useCallback(async () => {
    const response = await emitWithAck<LiveQuestion | { finished: true; finalScores: Record<string, number> }>(
      "next_question",
      { roomCode }
    );

    if ("finished" in response) {
      setFinalScores(response.finalScores);
      setStatus("finished");
      return;
    }

    setQuestion(response);
    setStatus("playing");
  }, [emitWithAck, roomCode]);

  const answerSummary = useMemo(
    () => ({
      total: answers.length,
      correct: answers.filter((answer) => answer.isCorrect).length,
      incorrect: answers.filter((answer) => !answer.isCorrect).length
    }),
    [answers]
  );

  return {
    isConnected,
    lastError,
    roomCode,
    status,
    players,
    question,
    answers,
    answerSummary,
    finalScores,
    createRoom,
    nextQuestion
  };
}

export function usePlayerRoom() {
  const { socket, emitWithAck, isConnected, lastError } = useSocket();
  const [roomCode, setRoomCode] = useState("");
  const [quizId, setQuizId] = useState("");
  const [status, setStatus] = useState<"idle" | "waiting" | "question" | "answered" | "finished">("idle");
  const [question, setQuestion] = useState<LiveQuestion | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<AnswerResultEvent | null>(null);
  const [finalScores, setFinalScores] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    if (!socket) return;

    const onRoomJoined = (payload: { roomCode: string; quizId: string }) => {
      setRoomCode(payload.roomCode);
      setQuizId(payload.quizId);
      setStatus("waiting");
    };
    const onNewQuestion = (payload: LiveQuestion) => {
      setQuestion(payload);
      setSelectedOptionIndex(null);
      setAnswerResult(null);
      setStatus("question");
    };
    const onAnswerResult = (payload: AnswerResultEvent) => {
      setAnswerResult(payload);
      setStatus("answered");
    };
    const onGameOver = (payload: GameOverEvent) => {
      setFinalScores(payload.finalScores);
      setStatus("finished");
    };
    const onError = (payload: { message: string }) => toast.error(payload.message);

    socket.on("room_joined", onRoomJoined);
    socket.on("new_question", onNewQuestion);
    socket.on("answer_result", onAnswerResult);
    socket.on("answer_rejected", onError);
    socket.on("game_over", onGameOver);
    socket.on("game_over_failed", onError);
    socket.on("error", onError);

    return () => {
      socket.off("room_joined", onRoomJoined);
      socket.off("new_question", onNewQuestion);
      socket.off("answer_result", onAnswerResult);
      socket.off("answer_rejected", onError);
      socket.off("game_over", onGameOver);
      socket.off("game_over_failed", onError);
      socket.off("error", onError);
    };
  }, [socket]);

  const joinRoom = useCallback(async (code: string) => {
    const response = await emitWithAck<{ roomCode: string; quizId: string }>("join_room", {
      roomCode: code.trim().toUpperCase()
    });
    setRoomCode(response.roomCode);
    setQuizId(response.quizId);
    setStatus("waiting");
    return response;
  }, [emitWithAck]);

  const submitAnswer = useCallback(async (index: number) => {
    setSelectedOptionIndex(index);
    const response = await emitWithAck<{ accepted: boolean; isCorrect?: boolean; score?: number; reason?: string }>(
      "submit_answer",
      { roomCode, selectedOptionIndex: index }
    );

    if (!response.accepted) {
      toast.error(response.reason || "Answer was rejected");
    }

    return response;
  }, [emitWithAck, roomCode]);

  return {
    isConnected,
    lastError,
    roomCode,
    quizId,
    status,
    question,
    selectedOptionIndex,
    answerResult,
    finalScores,
    joinRoom,
    submitAnswer
  };
}
