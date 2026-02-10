import { test, expect } from '../../src/fixtures/api.fixture';
import { HTTP_STATUS } from '../../src/utils/constants';

test.describe('Posts API', () => {

  test('GET /posts — should return a list of posts',
    { tag: ['@smoke', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getPosts();

      expect(response.status).toBe(HTTP_STATUS.OK);

      const posts = await response.json();
      expect(posts.length).toBe(100);
      expect(posts[0]).toHaveProperty('id');
      expect(posts[0]).toHaveProperty('title');
      expect(posts[0]).toHaveProperty('body');
      expect(posts[0]).toHaveProperty('userId');
    },
  );

  test('GET /posts/:id — should return a single post',
    { tag: ['@smoke', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getPost(1);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const post = await response.json();
      expect(post.id).toBe(1);
      expect(post.userId).toBe(1);
      expect(post.title).toBeTruthy();
      expect(post.body).toBeTruthy();
    },
  );

  test('GET /posts?userId=1 — should return posts filtered by user',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getPostsByUser(1);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const posts = await response.json();
      expect(posts.length).toBeGreaterThan(0);
      for (const post of posts) {
        expect(post.userId).toBe(1);
      }
    },
  );

  test('POST /posts — should create a new post',
    { tag: ['@smoke', '@api', '@critical'] },
    async ({ postsApi }) => {
      const newPost = { title: 'Test Post', body: 'This is a test body', userId: 1 };
      const response = await postsApi.createPost(newPost);

      expect(response.status).toBe(HTTP_STATUS.CREATED);

      const created = await response.json();
      expect(created.title).toBe(newPost.title);
      expect(created.body).toBe(newPost.body);
      expect(created.userId).toBe(newPost.userId);
      expect(created.id).toBeTruthy();
    },
  );

  test('PUT /posts/:id — should update an existing post',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const updatedPost = { id: 1, title: 'Updated Title', body: 'Updated body', userId: 1 };
      const response = await postsApi.updatePost(1, updatedPost);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const body = await response.json();
      expect(body.title).toBe(updatedPost.title);
      expect(body.body).toBe(updatedPost.body);
    },
  );

  test('PATCH /posts/:id — should partially update a post',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const patchData = { title: 'Patched Title' };
      const response = await postsApi.patchPost(1, patchData);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const body = await response.json();
      expect(body.title).toBe(patchData.title);
    },
  );

  test('DELETE /posts/:id — should delete a post',
    { tag: ['@regression', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.deletePost(1);

      expect(response.status).toBe(HTTP_STATUS.OK);
    },
  );

  test('GET /posts/:id/comments — should return comments for a post',
    { tag: ['@smoke', '@api'] },
    async ({ postsApi }) => {
      const response = await postsApi.getComments(1);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const comments = await response.json();
      expect(comments.length).toBeGreaterThan(0);
      expect(comments[0]).toHaveProperty('email');
      expect(comments[0]).toHaveProperty('body');
      expect(comments[0].postId).toBe(1);
    },
  );
});
