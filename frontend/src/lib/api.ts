import { ApiResponse } from './types';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Send cookies (httpOnly tokens)
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: 'An unexpected error occurred',
    }));
    throw new ApiError(
      response.status,
      (error as { message?: string }).message || 'Request failed',
    );
  }

  const json = (await response.json()) as ApiResponse<T>;
  return json.data;
}

// ─── Auth ────────────────────────────────────────────

export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    request<{ user: { id: string; email: string; username: string; role: string } }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(data) },
    ),

  login: (data: { email: string; password: string }) =>
    request<{ user: { id: string; email: string; username: string; role: string } }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify(data) },
    ),

  refresh: () =>
    request<{ message: string }>('/auth/refresh', { method: 'POST' }),

  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),
};

// ─── Users ───────────────────────────────────────────

export const usersApi = {
  me: () =>
    request<{
      id: string;
      email: string;
      username: string;
      role: string;
      createdAt: string;
      _count: { blogs: number; likes: number; comments: number };
    }>('/users/me'),
};

// ─── Blogs (authenticated) ──────────────────────────

export const blogsApi = {
  create: (data: { title: string; content: string; published?: boolean }) =>
    request<{
      id: string;
      title: string;
      slug: string;
      summary: string | null;
      published: boolean;
      estimatedReadTime: number;
      createdAt: string;
    }>('/blogs', { method: 'POST', body: JSON.stringify(data) }),

  list: () =>
    request<Array<{
      id: string;
      title: string;
      slug: string;
      summary: string | null;
      published: boolean;
      estimatedReadTime: number;
      viewCount: number;
      createdAt: string;
      updatedAt: string;
      _count: { likes: number; comments: number };
    }>>('/blogs'),

  get: (id: string) =>
    request<{
      id: string;
      title: string;
      slug: string;
      content: string;
      summary: string | null;
      published: boolean;
      estimatedReadTime: number;
      viewCount: number;
      authorId: string;
      createdAt: string;
      updatedAt: string;
      author: { id: string; username: string };
      _count: { likes: number; comments: number };
    }>(`/blogs/${id}`),

  update: (id: string, data: { title?: string; content?: string; published?: boolean }) =>
    request<{
      id: string;
      title: string;
      slug: string;
      summary: string | null;
      published: boolean;
      estimatedReadTime: number;
      createdAt: string;
      updatedAt: string;
    }>(`/blogs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string) =>
    request<{ message: string }>(`/blogs/${id}`, { method: 'DELETE' }),
};

// ─── Public ──────────────────────────────────────────

export const publicApi = {
  feed: (params?: { cursor?: string; limit?: number; sort?: 'recent' | 'trending' }) => {
    const searchParams = new URLSearchParams();
    if (params?.cursor) searchParams.set('cursor', params.cursor);
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.sort) searchParams.set('sort', params.sort);
    const qs = searchParams.toString();
    return request<{
      blogs: Array<{
        id: string;
        title: string;
        slug: string;
        summary: string | null;
        estimatedReadTime: number;
        viewCount: number;
        createdAt: string;
        author: { id: string; username: string };
        _count: { likes: number; comments: number };
      }>;
      nextCursor: string | null;
      hasMore: boolean;
    }>(`/public/feed${qs ? `?${qs}` : ''}`);
  },

  blog: (slug: string) =>
    request<{
      id: string;
      title: string;
      slug: string;
      content: string;
      summary: string | null;
      estimatedReadTime: number;
      viewCount: number;
      createdAt: string;
      updatedAt: string;
      author: { id: string; username: string };
      _count: { likes: number; comments: number };
      userHasLiked: boolean;
      comments: Array<{
        id: string;
        body: string;
        createdAt: string;
        user: { id: string; username: string };
      }>;
    }>(`/public/blog/${slug}`),
};

// ─── Likes ───────────────────────────────────────────

export const likesApi = {
  toggle: (blogId: string) =>
    request<{ liked: boolean; likeCount: number }>(
      `/likes/toggle/${blogId}`,
      { method: 'POST' },
    ),

  status: (blogId: string) =>
    request<{ liked: boolean; likeCount: number }>(`/likes/status/${blogId}`),
};

// ─── Comments ────────────────────────────────────────

export const commentsApi = {
  create: (blogId: string, body: string) =>
    request<{
      id: string;
      body: string;
      createdAt: string;
      user: { id: string; username: string };
    }>(`/comments/${blogId}`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),

  list: (blogId: string, page?: number, limit?: number) => {
    const searchParams = new URLSearchParams();
    if (page) searchParams.set('page', String(page));
    if (limit) searchParams.set('limit', String(limit));
    const qs = searchParams.toString();
    return request<{
      comments: Array<{
        id: string;
        body: string;
        createdAt: string;
        user: { id: string; username: string };
      }>;
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/comments/${blogId}${qs ? `?${qs}` : ''}`);
  },

  delete: (id: string) =>
    request<{ message: string }>(`/comments/${id}`, { method: 'DELETE' }),
};

export { ApiError };
