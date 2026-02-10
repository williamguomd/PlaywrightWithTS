import { APIRequestContext, APIResponse } from '@playwright/test';
import { logger } from '../utils/logger';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
  data?: unknown;
  failOnStatusCode?: boolean;
}

/**
 * API Client — typed wrapper around Playwright's APIRequestContext.
 * Provides logging, default headers, and convenience methods.
 */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string = '',
  ) {}

  /* ─── HTTP methods ─── */

  async get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.send<T>('GET', endpoint, options);
  }

  async post<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.send<T>('POST', endpoint, options);
  }

  async put<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.send<T>('PUT', endpoint, options);
  }

  async patch<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.send<T>('PATCH', endpoint, options);
  }

  async delete<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.send<T>('DELETE', endpoint, options);
  }

  /* ─── Internal ─── */

  private async send<T>(
    method: string,
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    logger.info(`API ${method} ${url}`, { data: options.data ? '(body attached)' : undefined });

    const startTime = Date.now();

    const requestOptions: Record<string, unknown> = {
      headers: options.headers,
      params: options.params,
      failOnStatusCode: options.failOnStatusCode ?? false,
    };

    if (options.data) {
      requestOptions.data = options.data;
    }

    let response: APIResponse;

    switch (method) {
      case 'GET':
        response = await this.request.get(url, requestOptions);
        break;
      case 'POST':
        response = await this.request.post(url, requestOptions);
        break;
      case 'PUT':
        response = await this.request.put(url, requestOptions);
        break;
      case 'PATCH':
        response = await this.request.patch(url, requestOptions);
        break;
      case 'DELETE':
        response = await this.request.delete(url, requestOptions);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    const duration = Date.now() - startTime;
    logger.info(`API ${method} ${url} → ${response.status()} (${duration}ms)`);

    return new ApiResponse<T>(response);
  }
}

/**
 * Typed API response wrapper.
 */
export class ApiResponse<T = unknown> {
  constructor(private readonly response: APIResponse) {}

  get status(): number {
    return this.response.status();
  }

  get statusText(): string {
    return this.response.statusText();
  }

  get ok(): boolean {
    return this.response.ok();
  }

  get headers(): Record<string, string> {
    return this.response.headers();
  }

  get url(): string {
    return this.response.url();
  }

  async json(): Promise<T> {
    return (await this.response.json()) as T;
  }

  async text(): Promise<string> {
    return this.response.text();
  }

  /** Raw Playwright response for advanced use. */
  get raw(): APIResponse {
    return this.response;
  }
}
