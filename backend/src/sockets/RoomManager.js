const ROOM_TTL_MS = 60 * 60 * 1000;
const MAX_ACTIVE_ROOMS = 1000;
const MAX_ROOMS_PER_HOST = 5;
const MAX_QUESTIONS_PER_ROOM = 100;

class RoomManager {
    constructor() {
        this.activeRooms = new Map();
        this.expiryHandler = null;
        this.heartbeatHandler = null;

        const cleanupInterval = setInterval(() => {
            this.purgeExpiredRooms();
        }, 60 * 1000);

        cleanupInterval.unref?.();
    }

    setExpiryHandler(handler) {
        this.expiryHandler = handler;
    }

    setHeartbeatHandler(handler) {
        this.heartbeatHandler = handler;
    }

    createRoom(roomCode, quizId, questions, hostId) {
        const hostKey = hostId.toString();
        const hostRoomCount = Array.from(this.activeRooms.values())
            .filter((room) => room.hostId.toString() === hostKey).length;

        if (this.activeRooms.size >= MAX_ACTIVE_ROOMS) {
            throw new Error('Room capacity exhausted');
        }

        if (hostRoomCount >= MAX_ROOMS_PER_HOST) {
            throw new Error('Host room limit reached');
        }

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('Quiz has no questions');
        }

        if (questions.length > MAX_QUESTIONS_PER_ROOM) {
            throw new Error('Quiz is too large for live play');
        }

        this.activeRooms.set(roomCode, {
            roomCode,
            quizId,
            hostId,
            status: 'waiting',
            questions: questions.map((question) => ({
                id: question._id?.toString() || question.id,
                prompt: question.prompt,
                options: question.options,
                correctOptionIndex: question.correctOptionIndex
            })),
            currentQuestionIndex: -1,
            questionStartTime: null,
            scores: new Map(),
            answeredByQuestion: new Map(),
            expiresAt: Date.now() + ROOM_TTL_MS,
            advancing: false
        });
    }

    getRoom(roomCode) {
        return this.activeRooms.get(roomCode);
    }

    touchRoom(roomCode) {
        const room = this.getRoom(roomCode);
        if (room) {
            room.expiresAt = Date.now() + ROOM_TTL_MS;
        }
        return room;
    }

    recordAnswer(roomCode, userId, isCorrect, timeTakenSec) {
        const room = this.getRoom(roomCode);
        if (!room || room.status !== 'playing') {
            return { accepted: false, reason: 'Room is not accepting answers' };
        }

        const userKey = userId.toString();
        const questionKey = room.currentQuestionIndex;
        const answeredForQuestion = room.answeredByQuestion.get(questionKey) || new Set();

        if (answeredForQuestion.has(userKey)) {
            return { accepted: false, reason: 'Answer already submitted' };
        }

        answeredForQuestion.add(userKey);
        room.answeredByQuestion.set(questionKey, answeredForQuestion);

        if (!room.scores.has(userKey)) {
            room.scores.set(userKey, 0);
        }

        if (isCorrect) {
            const baseScore = 1000;
            const timePenalty = Math.max(timeTakenSec, 0) * 50;
            const finalScore = Math.max(100, baseScore - timePenalty);

            room.scores.set(userKey, room.scores.get(userKey) + Math.round(finalScore));
        }

        this.touchRoom(roomCode);

        return {
            accepted: true,
            score: room.scores.get(userKey)
        };
    }

    getScoresObject(room) {
        return Object.fromEntries(room.scores.entries());
    }

    deleteRoom(roomCode) {
        const room = this.activeRooms.get(roomCode);
        this.activeRooms.delete(roomCode);
        return room;
    }

    purgeExpiredRooms() {
        const now = Date.now();

        for (const [roomCode, room] of this.activeRooms.entries()) {
            if (room.expiresAt <= now) {
                this.deleteRoom(roomCode);

                if (this.expiryHandler) {
                    Promise.resolve(this.expiryHandler(roomCode, room))
                        .catch((error) => console.error('Room expiry handler failed:', error.message));
                }
            } else if (this.heartbeatHandler) {
                Promise.resolve(this.heartbeatHandler(roomCode, room))
                    .catch((error) => console.error('Room heartbeat handler failed:', error.message));
            }
        }
    }
}

module.exports = new RoomManager();
