require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const initializeSocket = require('./sockets/socketHandler');
const { queueConnection, cacheConnection } = require('./config/redis');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  const server = http.createServer(app);
  initializeSocket(server);
  const quizWorker = require('./workers/quizWorker');
  const scoreWorker = require('./workers/scoreWorker');

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`WebSocket server is active`);
  });

  process.on('SIGTERM', async () => {
    await Promise.allSettled([
      quizWorker.close(),
      scoreWorker.close(),
      queueConnection.quit(),
      cacheConnection.quit()
    ]);

    server.close(() => process.exit(0));
  });
});
