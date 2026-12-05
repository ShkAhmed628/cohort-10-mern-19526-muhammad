import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { logger } from './logger/logger.js';
await connectDatabase();
const server = app.listen(env.PORT, () =>
  logger.info({ port: env.PORT }, 'Leafnote API started'),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    server.close(async () => {
      const mongoose = await import('mongoose');
      await mongoose.default.disconnect();
      logger.info('Server stopped');
      process.exit(0);
    }),
  );
