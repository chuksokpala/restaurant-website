const app = require('./app');
const connectDB = require('./database/connection');
const config = require('./config');
const { seedAdmin } = require('./services/authService');

const startServer = async () => {
  await connectDB();
  await seedAdmin();

  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
  });
};

startServer();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});
