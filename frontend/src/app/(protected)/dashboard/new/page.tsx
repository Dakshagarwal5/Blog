'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { blogsApi } from '@/lib/api';
import styles from './editor.module.css';

export default function NewBlogPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await blogsApi.create({ title, content, published });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create blog');
    }
    setLoading(false);
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.editorCard}>
          <h1 className={styles.heading}>Create New Blog</h1>

          <form onSubmit={(e) => void handleSubmit(e)} className={styles.form}>
            <div className="form-group">
              <label className="form-label" htmlFor="blog-title">Title</label>
              <input
                id="blog-title"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a compelling title..."
                required
                minLength={3}
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="blog-content">Content</label>
              <textarea
                id="blog-content"
                className="form-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your blog content here..."
                required
                minLength={10}
                style={{ minHeight: '300px' }}
              />
            </div>

            <div className={styles.publishToggle}>
              <label className={styles.toggleLabel}>
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Publish immediately</span>
              </label>
              <span className={styles.toggleHint}>
                {published ? 'Will be visible on the public feed' : 'Saved as draft'}
              </span>
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => router.push('/dashboard')}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : published ? 'Publish' : 'Save Draft'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
