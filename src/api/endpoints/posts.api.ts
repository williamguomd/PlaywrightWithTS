import { ApiClient, ApiResponse } from '../api-client';
import {
  Post,
  CreatePostRequest,
  CreatePostResponse,
  UpdatePostRequest,
  UpdatePostResponse,
  Comment,
} from '../../models/api.models';

/**
 * Posts API — encapsulates all /posts endpoints from JSONPlaceholder.
 */
export class PostsApi {
  private readonly basePath = '/posts';

  constructor(private readonly client: ApiClient) {}

  async getPosts(): Promise<ApiResponse<Post[]>> {
    return this.client.get<Post[]>(this.basePath);
  }

  async getPost(id: number): Promise<ApiResponse<Post>> {
    return this.client.get<Post>(`${this.basePath}/${id}`);
  }

  async getPostsByUser(userId: number): Promise<ApiResponse<Post[]>> {
    return this.client.get<Post[]>(this.basePath, {
      params: { userId: String(userId) },
    });
  }

  async createPost(data: CreatePostRequest): Promise<ApiResponse<CreatePostResponse>> {
    return this.client.post<CreatePostResponse>(this.basePath, { data });
  }

  async updatePost(id: number, data: Post): Promise<ApiResponse<UpdatePostResponse>> {
    return this.client.put<UpdatePostResponse>(`${this.basePath}/${id}`, { data });
  }

  async patchPost(id: number, data: UpdatePostRequest): Promise<ApiResponse<UpdatePostResponse>> {
    return this.client.patch<UpdatePostResponse>(`${this.basePath}/${id}`, { data });
  }

  async deletePost(id: number): Promise<ApiResponse<Record<string, never>>> {
    return this.client.delete<Record<string, never>>(`${this.basePath}/${id}`);
  }

  async getComments(postId: number): Promise<ApiResponse<Comment[]>> {
    return this.client.get<Comment[]>(`${this.basePath}/${postId}/comments`);
  }
}
