const crypto = require('crypto');
const { Server } = require('socket.io');
const { socketProtect } = require('./socketAuthMiddleware');
const scoreQueue = require('../queues/scoreQueue');
const RoomManager = require('./RoomManager');
const Quiz = require('../models/Quiz');
const { persistRoomScores } = require('../services/scoreService');
const {
    markQuizLive,
    releaseQuizLive,
    refreshQuizLive
} = require('../services/liveQuizLockService');

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const QUESTION_TIME_LIMIT_SEC = 15;
const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:3000'
].filter(Boolean);

const getHostRoom = (roomCode) => `${roomCode}:host`;

const normalizeRoomCode = (roomCode) => (
    typeof roomCode === 'string' ? roomCode.trim().toUpperCase() : ''
);

const createRoomCode = () => Array.from({ length: 6 }, () => (
    ROOM_CODE_ALPHABET[crypto.randomInt(ROOM_CODE_ALPHABET.length)]
)).join('');

const createUniqueRoomCode = () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
        const roomCode = createRoomCode();

        if (!RoomManager.getRoom(roomCode)) {
            return roomCode;
        }
    }

    throw new Error('Unable to allocate a room code');
};

const canHostQuiz = (user) => ['creator', 'admin'].includes(user.role);

const safeSocketHandler = (socket, handler) => async (data = {}, ack) => {
    try {
        const result = await handler(data || {});

        if (typeof ack === 'function') {
            ack({ ok: true, data: result || null });
        }
    } catch (error) {
        const message = error.message || 'Socket operation failed';
        console.error('Socket event failed:', message);
        socket.emit('error', { message });

        if (typeof ack === 'function') {
            ack({ ok: false, error: message });
        }
    }
};

const refreshLiveLock = (roomCode, room) => {
    refreshQuizLive(room.quizId, roomCode)
        .catch((error) => console.error('Failed to refresh live quiz lock:', error.message));
};

const releaseLiveLock = async (roomCode, room) => {
    try {
        await releaseQuizLive(room.quizId, roomCode);
    } catch (error) {
        console.error('Failed to release live quiz lock:', error.message);
    }
};

const enqueueScoreRetry = async (roomCode, room) => {
    await scoreQueue.add(
        'persist-room-scores',
        {
            roomCode,
            quizId: room.quizId.toString(),
            scores: RoomManager.getScoresObject(room)
        },
        { jobId: `scores-${roomCode}` }
    );
};

const initializeSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: { origin: allowedOrigins, credentials: true }
    });

    RoomManager.setExpiryHandler(async (roomCode, room) => {
        await releaseLiveLock(roomCode, room);
    });
    RoomManager.setHeartbeatHandler(async (roomCode, room) => {
        await refreshQuizLive(room.quizId, roomCode);
    });

    io.use(socketProtect);

    io.on('connection', (socket) => {
        socket.on('create_room', safeSocketHandler(socket, async (data = {}) => {
            if (!canHostQuiz(socket.user)) {
                throw new Error('Only creators and admins can host quizzes');
            }

            const quizFilter = socket.user.role === 'admin'
                ? { _id: data.quizId }
                : { _id: data.quizId, creatorId: socket.user._id };

            const quiz = await Quiz.findOne(quizFilter).populate({
                path: 'questions',
                select: 'prompt options quizId +correctOptionIndex'
            });

            if (!quiz) {
                throw new Error('Quiz not found or not authorized');
            }

            const roomCode = createUniqueRoomCode();
            let lockAcquired = false;

            try {
                await markQuizLive(quiz._id, roomCode);
                lockAcquired = true;
                RoomManager.createRoom(roomCode, quiz._id, quiz.questions, socket.user._id);
            } catch (error) {
                if (lockAcquired) {
                    await releaseLiveLock(roomCode, { quizId: quiz._id });
                }
                throw error;
            }

            await socket.join(roomCode);
            await socket.join(getHostRoom(roomCode));
            socket.emit('room_created', { roomCode });

            return { roomCode };
        }));

        socket.on('join_room', safeSocketHandler(socket, async (data = {}) => {
            const roomCode = normalizeRoomCode(data.roomCode);
            const room = RoomManager.getRoom(roomCode);

            if (!room) {
                throw new Error('Room not found or expired');
            }

            if (room.status === 'finished') {
                throw new Error('Room has already finished');
            }

            RoomManager.touchRoom(roomCode);
            refreshLiveLock(roomCode, room);
            await socket.join(roomCode);
            socket.emit('room_joined', { roomCode, quizId: room.quizId });
            socket.to(getHostRoom(roomCode)).emit('player_joined', {
                userId: socket.user._id.toString(),
                name: socket.user.name
            });

            return { roomCode, quizId: room.quizId };
        }));

        socket.on('next_question', safeSocketHandler(socket, async (data = {}) => {
            const roomCode = normalizeRoomCode(data.roomCode);
            const room = RoomManager.getRoom(roomCode);

            if (!room) {
                throw new Error('Room not found or expired');
            }

            if (room.hostId.toString() !== socket.user._id.toString() && socket.user.role !== 'admin') {
                throw new Error('Only the host can advance the game');
            }

            if (room.advancing) {
                throw new Error('Room is busy');
            }

            if (room.status === 'finished') {
                throw new Error('Room has already finished');
            }

            room.advancing = true;

            try {
                room.status = 'playing';
                room.currentQuestionIndex += 1;
                room.questionStartTime = Date.now();
                RoomManager.touchRoom(roomCode);
                refreshLiveLock(roomCode, room);

                if (room.currentQuestionIndex >= room.questions.length) {
                    room.status = 'finished';
                    const finalScores = RoomManager.getScoresObject(room);
                    let canDeleteRoom = false;

                    try {
                        await persistRoomScores({
                            roomCode,
                            quizId: room.quizId,
                            scores: room.scores
                        });
                        canDeleteRoom = true;
                        io.to(roomCode).emit('game_over', { finalScores });
                    } catch (persistError) {
                        console.error('Failed to save quiz results:', persistError.message);

                        try {
                            await enqueueScoreRetry(roomCode, room);
                            canDeleteRoom = true;
                            io.to(roomCode).emit('game_over', {
                                finalScores,
                                scoresPending: true
                            });
                        } catch (queueError) {
                            console.error('Failed to enqueue score retry:', queueError.message);
                            io.to(roomCode).emit('game_over_failed', {
                                finalScores,
                                message: 'Scores could not be saved. The room is retained until retry is possible.'
                            });
                            throw new Error('Scores could not be saved');
                        }
                    } finally {
                        if (canDeleteRoom) {
                            RoomManager.deleteRoom(roomCode);
                            await releaseLiveLock(roomCode, room);
                        }
                    }

                    return { finished: true, finalScores };
                }

                const currentQuestion = room.questions[room.currentQuestionIndex];

                if (!currentQuestion) {
                    throw new Error('Current question is missing');
                }

                const sanitizedQuestion = {
                    id: currentQuestion.id,
                    prompt: currentQuestion.prompt,
                    options: currentQuestion.options,
                    questionIndex: room.currentQuestionIndex,
                    timeLimit: QUESTION_TIME_LIMIT_SEC
                };

                io.to(roomCode).emit('new_question', sanitizedQuestion);
                return sanitizedQuestion;
            } finally {
                const activeRoom = RoomManager.getRoom(roomCode);

                if (activeRoom === room) {
                    room.advancing = false;
                }
            }
        }));

        socket.on('submit_answer', safeSocketHandler(socket, async (data = {}) => {
            const roomCode = normalizeRoomCode(data.roomCode);
            const room = RoomManager.getRoom(roomCode);

            if (!room) {
                throw new Error('Room not found or expired');
            }

            if (room.status !== 'playing') {
                throw new Error('Room is not accepting answers');
            }

            if (!socket.rooms.has(roomCode)) {
                throw new Error('Join the room before answering');
            }

            const selectedOptionIndex = Number(data.selectedOptionIndex);
            if (!Number.isInteger(selectedOptionIndex) || selectedOptionIndex < 0 || selectedOptionIndex > 3) {
                throw new Error('Invalid answer option');
            }

            const currentQuestion = room.questions[room.currentQuestionIndex];
            if (!currentQuestion) {
                throw new Error('Current question is missing');
            }

            const timeTakenSec = (Date.now() - room.questionStartTime) / 1000;
            if (timeTakenSec > QUESTION_TIME_LIMIT_SEC + 1) {
                socket.emit('answer_rejected', { message: 'Time expired' });
                return { accepted: false, reason: 'Time expired' };
            }

            const isCorrect = selectedOptionIndex === currentQuestion.correctOptionIndex;
            const answerResult = RoomManager.recordAnswer(
                roomCode,
                socket.user._id,
                isCorrect,
                timeTakenSec
            );

            if (!answerResult.accepted) {
                socket.emit('answer_rejected', { message: answerResult.reason });
                return answerResult;
            }

            refreshLiveLock(roomCode, room);

            socket.emit('answer_result', {
                isCorrect,
                score: answerResult.score
            });

            io.to(getHostRoom(roomCode)).emit('answer_received', {
                userId: socket.user._id.toString(),
                isCorrect
            });

            return {
                accepted: true,
                isCorrect,
                score: answerResult.score
            };
        }));

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.user?.name || socket.id}`);
        });
    });

    return io;
};

module.exports = initializeSocket;
