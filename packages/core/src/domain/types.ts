export interface UserSummary {
  id: string;
  username: string;
}

export interface LoginResponse {
  accessToken: string;

  tokenType: string;

  expiresIn: number;
  user: UserSummary;
}

export interface Account {
  id: string;
  username: string;

  createdAt: string;
}

export interface Profile {
  userId: string;
  username: string;

  firstName: string;

  lastName: string;

  birthDate: string;
  alias: string;

  age: number;
}

export interface Post {
  id: string;
  message: string;
  authorId: string;
  authorUsername: string;

  authorAlias: string;

  publishedAt: string;
  likeCount: number;
  likedByMe: boolean;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface LikeResult {
  postId: string;
  likeCount: number;
  likedByMe: boolean;
}

export type FeedScope = 'others' | 'all';

export interface ListPostsParams {
  page?: number;
  size?: number;
  scope?: FeedScope;
}

export interface CreatePostInput {
  message: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
  errors?: FieldError[];
}

export interface LikeChangedEvent {
  type: 'LIKE_CHANGED';
  postId: string;
  likeCount: number;

  actorId: string;
  liked: boolean;

  at: string;
}

export interface PostCreatedEvent {
  type: 'POST_CREATED';
  post: Post;
  at: string;
}

export type RealtimeEvent = LikeChangedEvent | PostCreatedEvent;

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';
