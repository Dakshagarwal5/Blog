'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { publicApi } from '@/lib/api';
import { LikeButton } from '@/components/LikeButton';
import { CommentSection } from '@/components/CommentSection';
import { Loader } from '@/components/Loader';
import { useAuth } from '@/lib/auth';
import styles from './blog.module.css';

interface BlogDetail {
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
}

export default function BlogPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { user } = useAuth();
  const [blog, setBlog] = useState<BlogDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const data = await publicApi.blog(slug);
        setBlog(data);
      } catch {
        setError('Blog not found');
      }
      setLoading(false);
    };
    void fetchBlog();
  }, [slug]);

  if (loading) return <Loader />;

  if (error || !blog) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.error}>
            <h2>Blog Not Found</h2>
            <p>The blog post you&apos;re looking for doesn&apos;t exist.</p>
            <a href="/feed" className="btn btn-primary">
              Back to Feed
            </a>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className={styles.page}>
      <div className="container">
        <article className={styles.article}>
          <header className={styles.header}>
            <h1 className={styles.title}>{blog.title}</h1>
            <div className={styles.meta}>
              <span className={styles.author}>By @{blog.author.username}</span>
              <span className={styles.separator}>·</span>
              <span>{formattedDate}</span>
              <span className={styles.separator}>·</span>
              <span>{blog.estimatedReadTime} min read</span>
              <span className={styles.separator}>·</span>
              <span>{blog.viewCount} views</span>
            </div>
          </header>

          <div className={styles.content}>
            {blog.content.split('\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className={styles.actions}>
            <LikeButton
              blogId={blog.id}
              initialLiked={blog.userHasLiked}
              initialCount={blog._count.likes}
              disabled={!user}
            />
          </div>

          <CommentSection blogId={blog.id} initialComments={blog.comments} />
        </article>
      </div>
    </div>
  );
}
