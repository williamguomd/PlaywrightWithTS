import { test, expect } from '../../src/fixtures/api.fixture';
import { HTTP_STATUS } from '../../src/utils/constants';

test.describe('Users API', () => {

  test('GET /users — should return a list of users',
    { tag: ['@smoke', '@api'] },
    async ({ usersApi }) => {
      const response = await usersApi.getUsers();

      expect(response.status).toBe(HTTP_STATUS.OK);

      const users = await response.json();
      expect(users.length).toBe(10);
      expect(users[0]).toHaveProperty('id');
      expect(users[0]).toHaveProperty('name');
      expect(users[0]).toHaveProperty('email');
      expect(users[0]).toHaveProperty('username');
    },
  );

  test('GET /users/:id — should return a single user',
    { tag: ['@smoke', '@api'] },
    async ({ usersApi }) => {
      const response = await usersApi.getUser(1);

      expect(response.status).toBe(HTTP_STATUS.OK);

      const user = await response.json();
      expect(user.id).toBe(1);
      expect(user.name).toBeTruthy();
      expect(user.email).toBeTruthy();
      expect(user.address).toBeDefined();
      expect(user.company).toBeDefined();
    },
  );

  test('GET /users/:id — should validate user schema',
    { tag: ['@regression', '@api'] },
    async ({ usersApi }) => {
      const response = await usersApi.getUser(1);
      const user = await response.json();

      expect(typeof user.id).toBe('number');
      expect(typeof user.name).toBe('string');
      expect(typeof user.email).toBe('string');
      expect(typeof user.phone).toBe('string');
      expect(typeof user.website).toBe('string');
      expect(user.email).toMatch(/@/);
      expect(user.address).toHaveProperty('street');
      expect(user.address).toHaveProperty('city');
      expect(user.company).toHaveProperty('name');
    },
  );
});
