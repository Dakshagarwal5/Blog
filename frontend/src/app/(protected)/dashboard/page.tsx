'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { blogsApi } from '@/lib/api';
import { BlogCard } from '@/components/BlogCard';
import { Loader } from '@/components/Loader';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/lib/auth';
import styles from './dashboard.module.css';

interface DashboardBlog {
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
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState<DashboardBlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await blogsApi.list();
        setBlogs(data);
      } catch {
        // Handle error
      }
      setLoading(false);
    };
    void fetchBlogs();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    try {
      await blogsApi.delete(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch {
      // Handle error
    }
  };

  const totalViews = blogs.reduce((acc, b) => acc + b.viewCount, 0);
  const totalLikes = blogs.reduce((acc, b) => acc + b._count.likes, 0);
  const publishedCount = blogs.filter((b) => b.published).length;

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.heading}>Dashboard</h1>
            <p className={styles.subheading}>Welcome back, @{user?.username}</p>
          </div>
          <Link href="/dashboard/new" className="btn btn-primary">
            + New Blog
          </Link>
        </div>

        {/* Analytics Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{blogs.length}</span>
            <span className={styles.statLabel}>Total Blogs</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{publishedCount}</span>
            <span className={styles.statLabel}>Published</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{totalViews}</span>
            <span className={styles.statLabel}>Total Views</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{totalLikes}</span>
            <span className={styles.statLabel}>Total Likes</span>
          </div>
        </div>

        {blogs.length === 0 ? (
          <EmptyState
            title="No blogs yet"
            description="Start writing your first blog post."
            actionLabel="Create Blog"
            actionHref="/dashboard/new"
          />
        ) : (
          <div className={styles.blogList}>
            {blogs.map((blog) => (
              <div key={blog.id} className={styles.blogItem}>
                <BlogCard
                  title={blog.title}
                  slug={blog.slug}
                  summary={blog.summary}
                  authorUsername={user?.username || ''}
                  createdAt={blog.createdAt}
                  estimatedReadTime={blog.estimatedReadTime}
                  likeCount={blog._count.likes}
                  commentCount={blog._count.comments}
                  viewCount={blog.viewCount}
                  published={blog.published}
                  showStatus
                />
                <div className={styles.blogActions}>
                  <Link
                    href={`/dashboard/edit/${blog.id}`}
                    className="btn btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    className="btn btn-danger"
                    onClick={() => void handleDelete(blog.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
