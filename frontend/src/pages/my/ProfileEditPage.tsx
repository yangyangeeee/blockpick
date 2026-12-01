import { useState } from "react";
import { updateMyProfile } from "../../api/me";
import TopBarBack from "../../components/layout/TopBarBack";
import ProfileForm from "../../components/my/settings/ProfileForm";
import useAuth from "../../hooks/useAuth";
import useMyProfile from "../../hooks/useMyProfile";
import useToast from "../../hooks/useToast";
import type { ProfileUpdate } from "../../types/user";

const SAVED_NOTICE = "프로필을 저장했어요";
const FAILED_NOTICE = "저장하지 못했어요. 잠시 후 다시 시도해 주세요";
const PHOTO_NOTICE = "사진 변경은 곧 열려요";

function ProfileEditPage() {
  const { user, replaceUser } = useAuth();
  const profileState = useMyProfile();
  const showToast = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [savedProfile, setSavedProfile] = useState<ProfileUpdate | null>(null);

  const handleSubmit = async (update: ProfileUpdate) => {
    setIsSaving(true);
    try {
      replaceUser(await updateMyProfile(update));
      setSavedProfile(update);
      showToast(SAVED_NOTICE);
    } catch {
      showToast({ message: FAILED_NOTICE, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const initial: ProfileUpdate | null =
    savedProfile ??
    (profileState.status === "success" && user
      ? {
          nickname: user.nickname,
          category: profileState.profile.category,
          stage: profileState.profile.stage,
        }
      : null);

  return (
    <>
      <TopBarBack title="프로필 수정" />
      <main>
        {initial && (
          <ProfileForm
            key={JSON.stringify(initial)}
            initial={initial}
            isSaving={isSaving}
            onPhotoClick={() => showToast(PHOTO_NOTICE)}
            onSubmit={handleSubmit}
          />
        )}
      </main>
    </>
  );
}

export default ProfileEditPage;
