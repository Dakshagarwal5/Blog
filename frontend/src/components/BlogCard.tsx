'use client';

import Link from 'next/link';
import styles from './BlogCard.module.css';

interface BlogCardProps {
  title: string;
  slug: string;
  summary: string | null;
  authorUsername: string;
  createdAt: string;
  estimatedReadTime: number;
  likeCount: number;
  commentCount: number;
  viewCount?: number;
  published?: boolean;
  showStatus?: boolean;
}

export function BlogCard({
  title,
  slug,
  summary,
  authorUsername,
  createdAt,
  estimatedReadTime,
  likeCount,
  commentCount,
  viewCount,
  published,
  showStatus,
}: BlogCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link href={`/blog/${slug}`} className={styles.card}>
      <div className={styles.header}>
        <span className={styles.author}>@{authorUsername}</span>
        <span className={styles.date}>{formattedDate}</span>
      </div>

      <h3 className={styles.title}>{title}</h3>

      {summary && <p className={styles.summary}>{summary}</p>}

      <div className={styles.footer}>
        <div className={styles.stats}>
          <span className={styles.stat}>♥ {likeCount}</span>
          <span className={styles.stat}>💬 {commentCount}</span>
          <span className={styles.stat}>⏱ {estimatedReadTime} min</span>
          {viewCount !== undefined && (
            <span className={styles.stat}>👁 {viewCount}</span>
          )}
        </div>

        {showStatus && published !== undefined && (
          <span className={published ? 'badge badge-published' : 'badge badge-draft'}>
            {published ? 'Published' : 'Draft'}
          </span>
        )}
      </div>
    </Link>
  );
}
