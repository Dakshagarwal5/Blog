import styles from './CommentItem.module.css';

interface CommentItemProps {
  username: string;
  body: string;
  createdAt: string;
  isOwner?: boolean;
  onDelete?: () => void;
}

export function CommentItem({
  username,
  body,
  createdAt,
  isOwner,
  onDelete,
}: CommentItemProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className={styles.comment}>
      <div className={styles.header}>
        <span className={styles.username}>@{username}</span>
        <span className={styles.date}>{formattedDate}</span>
      </div>
      <p className={styles.body}>{body}</p>
      {isOwner && onDelete && (
        <button className={styles.deleteBtn} onClick={onDelete}>
          Delete
        </button>
      )}
    </div>
  );
}
