import { FullConfig } from '@playwright/test';
import { logger } from './src/utils/logger';
import { ENV_CONFIG } from './src/config/env.config';

/**
 * Global setup — runs once before all tests.
 * Use for: seeding databases, creating auth state, health-checks, etc.
 */
async function globalSetup(config: FullConfig): Promise<void> {
  logger.info('━━━ Global Setup Started ━━━');
  logger.info(`Environment : ${ENV_CONFIG.env}`);
  logger.info(`Base URL    : ${ENV_CONFIG.baseUrl}`);
  logger.info(`API URL     : ${ENV_CONFIG.apiBaseUrl}`);
  logger.info(`Workers     : ${config.workers}`);

  // Health-check against target URLs
  for (const url of [ENV_CONFIG.baseUrl, ENV_CONFIG.apiBaseUrl]) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      logger.info(`Health-check ${url} → ${response.status}`);
    } catch (error) {
      logger.warn(`Health-check failed for ${url}: ${error}`);
    }
  }

  // Example: authenticate and store state for reuse
  // const browser = await chromium.launch();
  // const page = await browser.newPage();
  // ... login ...
  // await page.context().storageState({ path: './src/data/auth/admin.json' });
  // await browser.close();

  logger.info('━━━ Global Setup Complete ━━━');
}

export default globalSetup;
