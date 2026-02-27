export interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
  _count?: {
    blogs: number;
    likes: number;
    comments: number;
  };
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content?: string;
  summary: string | null;
  published: boolean;
  estimatedReadTime: number;
  viewCount: number;
  authorId?: string;
  createdAt: string;
  updatedAt?: string;
  author: {
    id: string;
    username: string;
  };
  _count: {
    likes: number;
    comments: number;
  };
  userHasLiked?: boolean;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  body: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
  };
}

export interface PaginatedComments {
  comments: Comment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface FeedResponse {
  blogs: Blog[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    timestamp: string;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: string;
}

export interface LikeToggleResult {
  liked: boolean;
  likeCount: number;
}
