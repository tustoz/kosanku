require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const initJobs = require('./src/jobs');
const logger = require('./src/utils/logger');
const env = require('./src/config/env');

const start = async () => {
  await connectDB();
  initJobs();
  app.listen(env.PORT, () => {
    logger.info(`🚀 Kosanku API running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
};

start().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
