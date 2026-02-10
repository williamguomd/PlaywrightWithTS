import { test as base } from '@playwright/test';
import { ApiClient } from '../api/api-client';
import { PostsApi } from '../api/endpoints/posts.api';
import { UsersApi } from '../api/endpoints/users.api';
import { ENV_CONFIG } from '../config/env.config';

/**
 * API-only test fixtures — lighter weight, no browser needed.
 */
type ApiFixtures = {
  apiClient: ApiClient;
  postsApi: PostsApi;
  usersApi: UsersApi;
};

export const test = base.extend<ApiFixtures>({
  apiClient: async ({ request }, use) => {
    const client = new ApiClient(request, ENV_CONFIG.apiBaseUrl);
    await use(client);
  },

  postsApi: async ({ apiClient }, use) => {
    await use(new PostsApi(apiClient));
  },

  usersApi: async ({ apiClient }, use) => {
    await use(new UsersApi(apiClient));
  },
});

export { expect } from '@playwright/test';
