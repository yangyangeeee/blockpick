import type { ReactNode } from "react";
import styles from "./AlleyPhoto.module.css";

interface AlleyPhotoProps {
  photoUrl: string | null;
  alt: string;
  size:
    | "hero"
    | "feature"
    | "large"
    | "result"
    | "thumb"
    | "small"
    | "compact"
    | "mini";
  credit?: string | null;
  children?: ReactNode;
}

function AlleyPhoto({
  photoUrl,
  alt,
  size,
  credit,
  children,
}: AlleyPhotoProps) {
  return (
    <div className={`${styles.photo} ${styles[size]}`}>
      {photoUrl ? (
        <img className={styles.image} src={photoUrl} alt={alt} />
      ) : (
        alt && <span className="sr-only">{alt} (사진 준비 중)</span>
      )}
      {photoUrl && credit && (
        <small className={styles.credit}>사진: {credit}</small>
      )}
      {children}
    </div>
  );
}

export default AlleyPhoto;
