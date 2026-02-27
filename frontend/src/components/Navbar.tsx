'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import styles from './Navbar.module.css';

export function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          ◆ Rival
        </Link>

        <div className={styles.links}>
          <Link href="/feed" className={styles.link}>
            Feed
          </Link>

          {loading ? null : user ? (
            <>
              <Link href="/dashboard" className={styles.link}>
                Dashboard
              </Link>
              <button
                onClick={() => void logout()}
                className={`btn btn-ghost ${styles.logoutBtn}`}
              >
                Logout
              </button>
              <span className={styles.username}>@{user.username}</span>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.link}>
                Login
              </Link>
              <Link href="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
