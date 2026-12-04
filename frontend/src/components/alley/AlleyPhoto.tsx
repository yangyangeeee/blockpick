import { useState } from "react";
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
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const visibleUrl = photoUrl !== failedUrl ? photoUrl : null;

  return (
    <div className={`${styles.photo} ${styles[size]}`}>
      {visibleUrl ? (
        <img
          className={styles.image}
          src={visibleUrl}
          alt={alt}
          onError={() => setFailedUrl(visibleUrl)}
        />
      ) : (
        alt && <span className="sr-only">{alt} (사진 준비 중)</span>
      )}
      {visibleUrl && credit && (
        <small className={styles.credit}>사진: {credit}</small>
      )}
      {children}
    </div>
  );
}

export default AlleyPhoto;
