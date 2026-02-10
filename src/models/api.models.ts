/**
 * Shared API response / request models.
 * Aligned with JSONPlaceholder API (https://jsonplaceholder.typicode.com)
 */

/* ─── Post models ─── */
export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface CreatePostRequest {
  title: string;
  body: string;
  userId: number;
}

export interface CreatePostResponse extends CreatePostRequest {
  id: number;
}

export interface UpdatePostRequest {
  title?: string;
  body?: string;
  userId?: number;
}

export interface UpdatePostResponse {
  id: number;
  title: string;
  body: string;
  userId: number;
}

/* ─── Comment models ─── */
export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

/* ─── User models ─── */
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  address: Address;
  phone: string;
  website: string;
  company: Company;
}

export interface Address {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
  geo: { lat: string; lng: string };
}

export interface Company {
  name: string;
  catchPhrase: string;
  bs: string;
}

/* ─── Todo models ─── */
export interface Todo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}
