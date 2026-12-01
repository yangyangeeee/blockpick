import iconChevronRight from "../../assets/icons/icon-chevron-right.svg";
import styles from "./ProfileHeader.module.css";

interface ProfileHeaderProps {
  initials: string;
  nickname: string;
  subtitle: string;
  onSettingsClick: () => void;
}

function ProfileHeader({
  initials,
  nickname,
  subtitle,
  onSettingsClick,
}: ProfileHeaderProps) {
  return (
    <div className={styles.profile}>
      <span className={`font-display ${styles.avatar}`} aria-hidden="true">
        {initials}
      </span>
      <div className={styles.text}>
        <h1 className={styles.nickname}>{nickname}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      <button
        type="button"
        className={styles.settings}
        onClick={onSettingsClick}
      >
        설정
        <img src={iconChevronRight} width={14} height={14} alt="" />
      </button>
    </div>
  );
}

export default ProfileHeader;
