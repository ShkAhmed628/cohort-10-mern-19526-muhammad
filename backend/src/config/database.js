import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../logger/logger.js';
export async function connectDatabase() {
  mongoose.connection.on('disconnected', () =>
    logger.warn('MongoDB disconnected'),
  );
  mongoose.connection.on('error', (error) =>
    logger.error({ err: error }, 'MongoDB connection error'),
  );
  await mongoose.connect(env.MONGODB_URI);
  logger.info('MongoDB connected');
  return mongoose.connection;
}
