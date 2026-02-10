import winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const customFormat = winston.format.printf(({ level, message, timestamp, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` | ${JSON.stringify(meta)}` : '';
  return `${timestamp} [${level.toUpperCase().padEnd(5)}] ${message}${metaStr}`;
});

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    customFormat,
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
        customFormat,
      ),
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'test-run.log'),
      maxsize: 5_242_880, // 5 MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'errors.log'),
      level: 'error',
      maxsize: 5_242_880,
      maxFiles: 3,
    }),
  ],
});

/**
 * Step logger for test readability — wraps an action with log messages.
 */
export async function step<T>(description: string, action: () => Promise<T>): Promise<T> {
  logger.info(`STEP: ${description}`);
  try {
    const result = await action();
    logger.info(`STEP PASSED: ${description}`);
    return result;
  } catch (error) {
    logger.error(`STEP FAILED: ${description}`, { error: String(error) });
    throw error;
  }
}
