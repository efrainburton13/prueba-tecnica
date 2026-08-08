import { z } from 'zod';

import type {
  Account,
  FieldError,
  LikeChangedEvent,
  LikeResult,
  LoginResponse,
  Page,
  Post,
  PostCreatedEvent,
  Profile,
  ProblemDetail,
  RealtimeEvent,
  UserSummary,
} from './types';

const uuid = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, 'uuid inválido');

const isoInstant = z
  .string()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)), 'instante ISO-8601 inválido');

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'fecha ISO-8601 inválida')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'fecha ISO-8601 inválida');

const nonNegativeInt = z.number().int().nonnegative();

export const userSummarySchema: z.ZodType<UserSummary> = z.object({
  id: uuid,
  username: z.string().min(1),
});

export const loginResponseSchema: z.ZodType<LoginResponse> = z.object({
  accessToken: z.string().min(1),
  tokenType: z.string().min(1),
  expiresIn: z.number().int().positive(),
  user: userSummarySchema,
});

export const accountSchema: z.ZodType<Account> = z.object({
  id: uuid,
  username: z.string().min(1),
  createdAt: isoInstant,
});

export const profileSchema: z.ZodType<Profile> = z.object({
  userId: uuid,
  username: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  birthDate: isoDate,
  alias: z.string().min(1),
  age: nonNegativeInt,
});

export const postSchema: z.ZodType<Post> = z.object({
  id: uuid,

  message: z.string().min(1).max(500),
  authorId: uuid,
  authorUsername: z.string().min(1),
  authorAlias: z.string().min(1),
  publishedAt: isoInstant,
  likeCount: nonNegativeInt,
  likedByMe: z.boolean(),
});

export function pageSchema<T>(item: z.ZodType<T>): z.ZodType<Page<T>> {
  return z.object({
    content: z.array(item),
    page: nonNegativeInt,
    size: nonNegativeInt,
    totalElements: nonNegativeInt,
    totalPages: nonNegativeInt,
    last: z.boolean(),
  });
}

export const postPageSchema: z.ZodType<Page<Post>> = pageSchema(postSchema);

export const likeResultSchema: z.ZodType<LikeResult> = z.object({
  postId: uuid,
  likeCount: nonNegativeInt,
  likedByMe: z.boolean(),
});

export const fieldErrorSchema: z.ZodType<FieldError> = z.object({
  field: z.string(),
  message: z.string(),
});

export const problemDetailSchema: z.ZodType<ProblemDetail> = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().int().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
  errors: z.array(fieldErrorSchema).optional(),
});

export const likeChangedEventSchema: z.ZodType<LikeChangedEvent> = z.object({
  type: z.literal('LIKE_CHANGED'),
  postId: uuid,
  likeCount: nonNegativeInt,
  actorId: uuid,
  liked: z.boolean(),
  at: isoInstant,
});

export const postCreatedEventSchema: z.ZodType<PostCreatedEvent> = z.object({
  type: z.literal('POST_CREATED'),
  post: postSchema,
  at: isoInstant,
});

export const realtimeEventSchema: z.ZodType<RealtimeEvent> = z.union([
  likeChangedEventSchema,
  postCreatedEventSchema,
]);
