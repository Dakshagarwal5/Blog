'use client';

import { useState, useCallback, type FormEvent } from 'react';
import { commentsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { CommentItem } from './CommentItem';
import styles from './CommentSection.module.css';

interface Comment {
  id: string;
  body: string;
  createdAt: string;
  user: { id: string; username: string };
}

interface CommentSectionProps {
  blogId: string;
  initialComments: Comment[];
}

export function CommentSection({ blogId, initialComments }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!newComment.trim() || isSubmitting) return;

      setIsSubmitting(true);
      setError('');

      try {
        const comment = await commentsApi.create(blogId, newComment.trim());
        setComments((prev) => [comment, ...prev]);
        setNewComment('');
      } catch {
        setError('Failed to post comment. Please try again.');
      }
      setIsSubmitting(false);
    },
    [blogId, newComment, isSubmitting],
  );

  const handleDelete = useCallback(
    async (commentId: string) => {
      try {
        await commentsApi.delete(commentId);
        setComments((prev) => prev.filter((c) => c.id !== commentId));
      } catch {
        setError('Failed to delete comment.');
      }
    },
    [],
  );

  return (
    <div className={styles.section}>
      <h3 className={styles.heading}>Comments ({comments.length})</h3>

      {user && (
        <form className={styles.form} onSubmit={(e) => void handleSubmit(e)}>
          <textarea
            className="form-textarea"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
          />
          {error && <p className="form-error">{error}</p>}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting || !newComment.trim()}
          >
            {isSubmitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      )}

      {!user && (
        <p className={styles.loginCta}>
          <a href="/login">Log in</a> to leave a comment.
        </p>
      )}

      <div className={styles.list}>
        {comments.length === 0 ? (
          <p className={styles.empty}>No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              username={comment.user.username}
              body={comment.body}
              createdAt={comment.createdAt}
              isOwner={user?.id === comment.user.id}
              onDelete={() => void handleDelete(comment.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
