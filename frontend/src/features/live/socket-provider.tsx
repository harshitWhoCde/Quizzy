"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { SOCKET_URL } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import type { AckResponse, ClientToServerEvents, ServerToClientEvents } from "@/types/socket";

type QuizSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

interface SocketContextValue {
  socket: QuizSocket | null;
  isConnected: boolean;
  lastError: string | null;
  emitWithAck: <TResponse>(event: keyof ClientToServerEvents, payload: unknown) => Promise<TResponse>;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token);
  const socketRef = useRef<QuizSocket | null>(null);
  const [socket, setSocket] = useState<QuizSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const nextSocket: QuizSocket = io(SOCKET_URL, {
      auth: { token },
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"]
    });

    socketRef.current = nextSocket;
    setSocket(nextSocket);

    nextSocket.on("connect", () => {
      setIsConnected(true);
      setLastError(null);
    });
    nextSocket.on("disconnect", () => setIsConnected(false));
    nextSocket.on("connect_error", (error) => {
      setIsConnected(false);
      setLastError(error.message);
    });
    nextSocket.on("error", (payload) => setLastError(payload.message));

    nextSocket.connect();

    return () => {
      nextSocket.removeAllListeners();
      nextSocket.disconnect();
      if (socketRef.current === nextSocket) socketRef.current = null;
    };
  }, [token]);

  const emitWithAck = useCallback(<TResponse,>(event: keyof ClientToServerEvents, payload: unknown) => {
    return new Promise<TResponse>((resolve, reject) => {
      const activeSocket = socketRef.current;

      if (!activeSocket?.connected) {
        reject(new Error("Live connection is not ready"));
        return;
      }

      const emit = activeSocket.emit as unknown as (
        eventName: string,
        eventPayload: unknown,
        ack: (response: AckResponse<TResponse>) => void
      ) => void;

      emit(event as string, payload, (response: AckResponse<TResponse>) => {
        if (response?.ok) {
          resolve(response.data as TResponse);
        } else {
          reject(new Error(response?.error || "Socket operation failed"));
        }
      });
    });
  }, []);

  const value = useMemo(
    () => ({ socket, isConnected, lastError, emitWithAck }),
    [emitWithAck, isConnected, lastError, socket]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error("useSocket must be used inside SocketProvider");
  return context;
}
