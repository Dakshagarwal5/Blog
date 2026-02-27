import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container" style={{ paddingTop: '6rem', textAlign: 'center' }}>
      <div className="page-header">
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          Welcome to Rival Blog
        </h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto var(--space-xl)' }}>
          A modern platform for sharing ideas, stories, and knowledge.
          Built for creators who care about quality.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
          <Link href="/feed" className="btn btn-primary">
            Browse Feed
          </Link>
          <Link href="/register" className="btn btn-secondary">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
}
