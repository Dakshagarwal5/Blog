'use client';

import { useState, useCallback } from 'react';
import { likesApi } from '@/lib/api';
import styles from './LikeButton.module.css';

interface LikeButtonProps {
  blogId: string;
  initialLiked: boolean;
  initialCount: number;
  disabled?: boolean;
}

export function LikeButton({
  blogId,
  initialLiked,
  initialCount,
  disabled = false,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = useCallback(async () => {
    if (disabled) return;

    // Optimistic update
    const prevLiked = liked;
    const prevCount = count;
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);
    setIsAnimating(true);

    try {
      const result = await likesApi.toggle(blogId);
      setLiked(result.liked);
      setCount(result.likeCount);
    } catch {
      // Revert on error
      setLiked(prevLiked);
      setCount(prevCount);
    }

    setTimeout(() => setIsAnimating(false), 300);
  }, [blogId, liked, count, disabled]);

  return (
    <button
      className={`${styles.button} ${liked ? styles.liked : ''} ${isAnimating ? styles.animate : ''}`}
      onClick={() => void handleToggle()}
      disabled={disabled}
      aria-label={liked ? 'Unlike' : 'Like'}
    >
      <span className={styles.icon}>{liked ? '♥' : '♡'}</span>
      <span className={styles.count}>{count}</span>
    </button>
  );
}
