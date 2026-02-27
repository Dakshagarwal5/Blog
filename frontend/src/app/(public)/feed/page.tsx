'use client';

import { useState, useEffect, useCallback } from 'react';
import { publicApi } from '@/lib/api';
import { BlogCard } from '@/components/BlogCard';
import { Pagination } from '@/components/Pagination';
import { SkeletonCard } from '@/components/Loader';
import { EmptyState } from '@/components/EmptyState';
import styles from './feed.module.css';

interface FeedBlog {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  estimatedReadTime: number;
  viewCount: number;
  createdAt: string;
  author: { id: string; username: string };
  _count: { likes: number; comments: number };
}

export default function FeedPage() {
  const [blogs, setBlogs] = useState<FeedBlog[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sort, setSort] = useState<'recent' | 'trending'>('recent');

  const fetchFeed = useCallback(
    async (cursor?: string) => {
      const isLoadMore = !!cursor;
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const data = await publicApi.feed({ cursor, limit: 12, sort });

        if (isLoadMore) {
          setBlogs((prev) => [...prev, ...data.blogs]);
        } else {
          setBlogs(data.blogs);
        }
        setNextCursor(data.nextCursor);
        setHasMore(data.hasMore);
      } catch {
        // Could show an error toast
      }

      setLoading(false);
      setLoadingMore(false);
    },
    [sort],
  );

  useEffect(() => {
    void fetchFeed();
  }, [fetchFeed]);

  const handleSortChange = (newSort: 'recent' | 'trending') => {
    setSort(newSort);
    setBlogs([]);
    setNextCursor(null);
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className="page-header">
          <h1>Discover Stories</h1>
          <p>Read what the community is writing about</p>
        </div>

        <div className={styles.controls}>
          <button
            className={`btn ${sort === 'recent' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => handleSortChange('recent')}
          >
            Recent
          </button>
          <button
            className={`btn ${sort === 'trending' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => handleSortChange('trending')}
          >
            🔥 Trending
          </button>
        </div>

        {loading ? (
          <div className={styles.grid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <EmptyState
            title="No stories yet"
            description="Be the first to share something with the community."
            actionLabel="Create Blog"
            actionHref="/dashboard/new"
          />
        ) : (
          <>
            <div className={styles.grid}>
              {blogs.map((blog) => (
                <BlogCard
                  key={blog.id}
                  title={blog.title}
                  slug={blog.slug}
                  summary={blog.summary}
                  authorUsername={blog.author.username}
                  createdAt={blog.createdAt}
                  estimatedReadTime={blog.estimatedReadTime}
                  likeCount={blog._count.likes}
                  commentCount={blog._count.comments}
                  viewCount={blog.viewCount}
                />
              ))}
            </div>

            <Pagination
              hasMore={hasMore}
              loading={loadingMore}
              onLoadMore={() => {
                if (nextCursor) void fetchFeed(nextCursor);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
