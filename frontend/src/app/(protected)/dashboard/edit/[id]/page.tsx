'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { blogsApi } from '@/lib/api';
import { Loader } from '@/components/Loader';
import styles from '../../new/editor.module.css';

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const blog = await blogsApi.get(id);
        setTitle(blog.title);
        setContent(blog.content);
        setPublished(blog.published);
      } catch {
        setError('Blog not found');
      }
      setLoading(false);
    };
    void fetchBlog();
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await blogsApi.update(id, { title, content, published });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update blog');
    }
    setSaving(false);
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.editorCard}>
          <h1 className={styles.heading}>Edit Blog</h1>

          <form onSubmit={(e) => void handleSubmit(e)} className={styles.form}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-title">Title</label>
              <input
                id="edit-title"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={3}
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-content">Content</label>
              <textarea
                id="edit-content"
                className="form-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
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
                <span>Published</span>
              </label>
              <span className={styles.toggleHint}>
                {published ? 'Visible on the public feed' : 'Draft — only you can see this'}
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
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
