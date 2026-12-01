import { useEffect, useRef, useState } from "react";
import type {
  AnimationEvent,
  MouseEvent,
  ReactNode,
  SyntheticEvent,
} from "react";
import { useLocation, useNavigate } from "react-router";
import iconChevronRight from "../../assets/icons/icon-chevron-right.svg";
import iconClose from "../../assets/icons/icon-close.svg";
import iconChat from "../../assets/icons/menu/chat.svg";
import iconDoc from "../../assets/icons/menu/doc.svg";
import iconHistory from "../../assets/icons/menu/history.svg";
import iconHome from "../../assets/icons/menu/home.svg";
import iconMap from "../../assets/icons/menu/map.svg";
import iconNotice from "../../assets/icons/menu/notice.svg";
import iconSave from "../../assets/icons/menu/save.svg";
import iconSliders from "../../assets/icons/menu/sliders.svg";
import iconStore from "../../assets/icons/menu/store.svg";
import { APP_VERSION } from "../../constants/settings";
import useAuth from "../../hooks/useAuth";
import useMyProfile from "../../hooks/useMyProfile";
import useSavedAlleys from "../../hooks/useSavedAlleys";
import { ROUTE_PATHS, toAreaBrowsePath } from "../../routes/paths";
import { readLastConditions } from "../../storage/lastConditions";
import { getInitials } from "../../utils/authValidation";
import { summarizeProfileConditions } from "../../utils/survey";
import Button from "../Button";
import Logo from "../Logo";
import MaskIcon from "../MaskIcon";
import styles from "./MenuDrawer.module.css";

const COMING_SOON_NOTICE = "곧 열려요";
const NO_CONDITIONS_TEXT = "조건을 입력하고 맞춤 추천을 받아 보세요";

interface DrawerContentProps {
  onClose: () => void;
  onNotice: (message: string) => void;
}

function DrawerContent({ onClose, onNotice }: DrawerContentProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { savedAlleys } = useSavedAlleys();
  const profileState = useMyProfile();
  const conditions = user ? readLastConditions(user.id) : null;

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  const notify = (message: string) => {
    onClose();
    onNotice(message);
  };

  const historyCount =
    profileState.status === "success"
      ? profileState.profile.recommendationCount
      : 0;

  const renderCount = (count: number) =>
    user ? (
      <span className={`font-display ${styles.count}`}>{count}</span>
    ) : (
      <span className={styles.loginRequired}>로그인 필요</span>
    );

  const renderLink = (
    path: string,
    icon: string,
    label: string,
    trailing?: ReactNode,
    muted = false,
  ) => {
    const isCurrent = pathname === path;
    return (
      <li>
        <button
          type="button"
          className={`${styles.item} ${isCurrent ? styles.current : ""} ${muted ? styles.muted : ""}`}
          aria-current={isCurrent ? "page" : undefined}
          onClick={() => go(path)}
        >
          <MaskIcon src={icon} size={20} className={styles.icon} />
          <span className={styles.itemLabel}>{label}</span>
          {isCurrent ? <span className={styles.currentMark} /> : trailing}
        </button>
      </li>
    );
  };

  const renderSoon = (icon: string, label: string) => (
    <li>
      <div className={`${styles.item} ${styles.muted}`} aria-disabled="true">
        <MaskIcon src={icon} size={20} className={styles.icon} />
        <span className={styles.itemLabel}>{label}</span>
        <span className={`font-display ${styles.soon}`}>
          SOON<span className="sr-only">, 준비 중</span>
        </span>
      </div>
    </li>
  );

  return (
    <div className={styles.content}>
      <div className={styles.header}>
        <Logo />
        <button
          type="button"
          className={styles.closeButton}
          aria-label="메뉴 닫기"
          onClick={onClose}
        >
          <img src={iconClose} width={22} height={22} alt="" />
        </button>
      </div>

      {user ? (
        <button
          type="button"
          className={styles.profile}
          onClick={() => go(ROUTE_PATHS.my)}
        >
          <span className={`font-display ${styles.avatar}`} aria-hidden="true">
            {getInitials(user.nickname)}
          </span>
          <span className={styles.profileText}>
            <span className={styles.nickname}>{user.nickname}</span>
            <span className={styles.profileMeta}>
              {conditions
                ? summarizeProfileConditions(conditions).join(" · ")
                : NO_CONDITIONS_TEXT}
            </span>
          </span>
          <img src={iconChevronRight} width={16} height={16} alt="" />
        </button>
      ) : (
        <div className={styles.loginCard}>
          <p className={styles.loginText}>
            로그인하고 골목을{"\n"}저장하고 비교해 보세요
          </p>
          <Button arrow onClick={() => go(ROUTE_PATHS.login)}>
            로그인 · 회원가입
          </Button>
        </div>
      )}

      <Button
        variant="outline"
        arrow
        className={styles.newRecommendation}
        onClick={() => go(ROUTE_PATHS.survey)}
      >
        새 골목 추천 받기
      </Button>

      <nav aria-label="전체 메뉴">
        <h2 className={`font-display ${styles.groupLabel}`}>MENU</h2>
        <ul className={styles.items}>
          {renderLink(ROUTE_PATHS.home, iconHome, "홈")}
          {renderLink(
            ROUTE_PATHS.saved,
            iconSave,
            "저장한 골목",
            renderCount(savedAlleys.length),
            !user,
          )}
          {renderLink(
            ROUTE_PATHS.history,
            iconHistory,
            "추천 기록",
            renderCount(historyCount),
            !user,
          )}
          {renderLink(toAreaBrowsePath(), iconMap, "지역별 골목 둘러보기")}
        </ul>

        <hr className={styles.divider} />
        <h2 className={`font-display ${styles.groupLabel}`}>COMING SOON</h2>
        <ul className={styles.items}>
          {renderSoon(iconStore, "공실 공간 찾기")}
          {renderSoon(iconDoc, "창업 가이드")}
        </ul>

        <hr className={`${styles.divider} ${styles.supportDivider}`} />
        <ul className={styles.items}>
          <li>
            <button
              type="button"
              className={styles.item}
              onClick={() => notify(COMING_SOON_NOTICE)}
            >
              <MaskIcon src={iconNotice} size={20} className={styles.icon} />
              <span className={styles.itemLabel}>공지사항</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.item}
              onClick={() => notify(COMING_SOON_NOTICE)}
            >
              <MaskIcon src={iconChat} size={20} className={styles.icon} />
              <span className={styles.itemLabel}>문의하기</span>
            </button>
          </li>
          {user && renderLink(ROUTE_PATHS.settings, iconSliders, "설정")}
        </ul>
      </nav>

      <p className={`font-display ${styles.footer}`}>
        v{APP_VERSION} · © 2026 BLOCK PICK
      </p>
    </div>
  );
}

interface MenuDrawerProps extends DrawerContentProps {
  open: boolean;
  id: string;
}

function MenuDrawer({ open, id, onClose, onNotice }: MenuDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  const requestClose = () => setIsClosing(true);

  const finishClosing = (event: AnimationEvent<HTMLDivElement>) => {
    if (isClosing && event.target === event.currentTarget) {
      dialogRef.current?.close();
    }
  };

  const handleClosed = () => {
    setIsClosing(false);
    onClose();
  };

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) requestClose();
  };

  const closingClass = isClosing ? styles.closing : "";

  return (
    <dialog
      ref={dialogRef}
      id={id}
      className={styles.drawer}
      aria-label="메뉴"
      onCancel={handleCancel}
      onClose={handleClosed}
      onClick={handleBackdropClick}
    >
      {open && (
        <>
          <div
            className={`${styles.dim} ${closingClass}`}
            aria-hidden="true"
            onClick={requestClose}
          />
          <div
            className={`${styles.panel} ${closingClass}`}
            onAnimationEnd={finishClosing}
          >
            <DrawerContent onClose={requestClose} onNotice={onNotice} />
          </div>
        </>
      )}
    </dialog>
  );
}

export default MenuDrawer;
