import { FullConfig } from '@playwright/test';
import { logger } from './src/utils/logger';

/**
 * Global teardown — runs once after all tests complete.
 * Use for: cleaning up test data, closing connections, sending notifications, etc.
 */
async function globalTeardown(_config: FullConfig): Promise<void> {
  logger.info('━━━ Global Teardown Started ━━━');

  // Clean up any test data created during the run
  // await cleanupDatabase();
  // await sendSlackNotification();

  logger.info('━━━ Global Teardown Complete ━━━');
}

export default globalTeardown;
