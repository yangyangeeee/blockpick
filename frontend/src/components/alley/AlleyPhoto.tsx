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
  children?: ReactNode;
}

function AlleyPhoto({ photoUrl, alt, size, children }: AlleyPhotoProps) {
  return (
    <div className={`${styles.photo} ${styles[size]}`}>
      {photoUrl ? (
        <img className={styles.image} src={photoUrl} alt={alt} />
      ) : (
        alt && <span className="sr-only">{alt} (사진 준비 중)</span>
      )}
      <span className={styles.duotone} aria-hidden="true" />
      {children}
    </div>
  );
}

export default AlleyPhoto;
