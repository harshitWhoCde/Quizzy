# Project Structure

Generated folders such as `node_modules/`, `.next/`, and build caches are omitted.
Environment files with secrets, such as `backend/.env`, are also omitted.

```text
Detox/
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── redis.js
│       ├── controllers/
│       │   ├── analyticsController.js
│       │   ├── authController.js
│       │   └── quizController.js
│       ├── middlewares/
│       │   ├── authMiddleware.js
│       │   ├── cacheMiddleware.js
│       │   └── errorHandler.js
│       ├── models/
│       │   ├── Question.js
│       │   ├── Quiz.js
│       │   ├── QuizResult.js
│       │   └── User.js
│       ├── queues/
│       │   ├── quizQueue.js
│       │   └── scoreQueue.js
│       ├── routes/
│       │   ├── analyticsRoutes.js
│       │   ├── authRoutes.js
│       │   └── quizRoutes.js
│       ├── services/
│       │   ├── analyticsService.js
│       │   ├── authService.js
│       │   ├── cacheService.js
│       │   ├── httpError.js
│       │   ├── liveQuizLockService.js
│       │   ├── quizService.js
│       │   └── scoreService.js
│       ├── sockets/
│       │   ├── RoomManager.js
│       │   ├── socketAuthMiddleware.js
│       │   └── socketHandler.js
│       ├── utils/
│       │   └── catchAsync.js
│       └── workers/
│           ├── quizWorker.js
│           └── scoreWorker.js
│
└── frontend/
    ├── .env.example
    ├── next-env.d.ts
    ├── next.config.ts
    ├── package.json
    ├── package-lock.json
    ├── postcss.config.mjs
    ├── tsconfig.json
    └── src/
        ├── middleware.ts
        ├── app/
        │   ├── error.tsx
        │   ├── globals.css
        │   ├── layout.tsx
        │   ├── loading.tsx
        │   ├── not-found.tsx
        │   ├── page.tsx
        │   ├── providers.tsx
        │   ├── admin/
        │   │   └── page.tsx
        │   ├── analytics/
        │   │   └── page.tsx
        │   ├── dashboard/
        │   │   └── page.tsx
        │   ├── forgot-password/
        │   │   └── page.tsx
        │   ├── leaderboard/
        │   │   └── page.tsx
        │   ├── live/
        │   │   ├── host/
        │   │   │   └── [quizId]/
        │   │   │       └── page.tsx
        │   │   └── join/
        │   │       └── page.tsx
        │   ├── login/
        │   │   └── page.tsx
        │   ├── profile/
        │   │   └── page.tsx
        │   ├── quizzes/
        │   │   ├── page.tsx
        │   │   ├── create/
        │   │   │   └── page.tsx
        │   │   └── [id]/
        │   │       ├── page.tsx
        │   │       └── edit/
        │   │           └── page.tsx
        │   ├── results/
        │   │   └── page.tsx
        │   └── signup/
        │       └── page.tsx
        ├── components/
        │   ├── layout/
        │   │   ├── footer.tsx
        │   │   └── navbar.tsx
        │   ├── shared/
        │   │   ├── empty-state.tsx
        │   │   ├── logo.tsx
        │   │   └── page-header.tsx
        │   └── ui/
        │       ├── badge.tsx
        │       ├── button.tsx
        │       ├── card.tsx
        │       ├── input.tsx
        │       ├── label.tsx
        │       ├── progress.tsx
        │       ├── select.tsx
        │       ├── skeleton.tsx
        │       └── textarea.tsx
        ├── features/
        │   ├── analytics/
        │   │   ├── analytics-hooks.ts
        │   │   └── analytics-page.tsx
        │   ├── auth/
        │   │   ├── auth-card.tsx
        │   │   └── auth-hooks.ts
        │   ├── live/
        │   │   ├── live-hooks.ts
        │   │   └── socket-provider.tsx
        │   └── quizzes/
        │       ├── generation-panel.tsx
        │       ├── quiz-card.tsx
        │       ├── quiz-form.tsx
        │       └── quiz-hooks.ts
        ├── lib/
        │   ├── api-client.ts
        │   ├── schemas.ts
        │   ├── services.ts
        │   └── utils.ts
        ├── stores/
        │   └── auth-store.ts
        └── types/
            ├── api.ts
            └── socket.ts
```
