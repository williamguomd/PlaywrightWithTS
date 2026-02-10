import { test, expect } from '../../src/fixtures/api.fixture';
import { HTTP_STATUS } from '../../src/utils/constants';

test.describe('Posts API — Advanced Scenarios', () => {

  test('should verify response time is acceptable',
    { tag: ['@regression', '@api', '@performance'] },
    async ({ postsApi }) => {
      const start = Date.now();
      const response = await postsApi.getPosts();
      const duration = Date.now() - start;

      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(duration).toBeLessThan(5000);
    },
  );

  test('should validate post schema fields',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getPost(1);
      const post = await response.json();

      expect(typeof post.id).toBe('number');
      expect(typeof post.userId).toBe('number');
      expect(typeof post.title).toBe('string');
      expect(typeof post.body).toBe('string');
    },
  );

  test('should return empty object for non-existent post',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getPost(9999);

      expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
    },
  );

  test('should create and verify the post response',
    { tag: ['@regression', '@api', '@e2e'] },
    async ({ postsApi }) => {
      const newPost = { title: 'Chain Test Post', body: 'Testing chained operations', userId: 5 };
      const createRes = await postsApi.createPost(newPost);

      expect(createRes.status).toBe(HTTP_STATUS.CREATED);

      const created = await createRes.json();
      expect(created.id).toBeTruthy();
      expect(created.title).toBe(newPost.title);
      expect(created.userId).toBe(newPost.userId);
    },
  );

  test('should get all comments for a specific post',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getComments(1);
      const comments = await response.json();

      expect(comments.length).toBe(5);
      for (const comment of comments) {
        expect(comment.postId).toBe(1);
        expect(comment.email).toBeTruthy();
        expect(comment.name).toBeTruthy();
      }
    },
  );
});
