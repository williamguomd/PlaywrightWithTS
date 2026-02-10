import { ApiClient, ApiResponse } from '../api-client';
import { User } from '../../models/api.models';

/**
 * Users API — encapsulates all /users endpoints from JSONPlaceholder.
 */
export class UsersApi {
  private readonly basePath = '/users';

  constructor(private readonly client: ApiClient) {}

  async getUsers(): Promise<ApiResponse<User[]>> {
    return this.client.get<User[]>(this.basePath);
  }

  async getUser(id: number): Promise<ApiResponse<User>> {
    return this.client.get<User>(`${this.basePath}/${id}`);
  }
}
