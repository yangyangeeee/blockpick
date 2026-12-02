export const PASSWORD_MIN_LENGTH = 8;
export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 10;

export const SIGNUP_STEP_PARAM = "step";
export const SIGNUP_TERMS_STEP = "terms";
export const SIGNUP_TOTAL_STEPS = 2;

const PLACEHOLDER_TERM_BODY =
  "정식 약관은 서비스 출시 전에 공개할 예정이에요. 지금은 포트폴리오용 시연 버전이에요. 입력한 정보는 서버에 저장되고, 비밀번호는 암호화해서 보관해요.";

export const TERMS = [
  {
    key: "service",
    label: "서비스 이용약관",
    required: true,
    body: PLACEHOLDER_TERM_BODY,
  },
  {
    key: "privacy",
    label: "개인정보 수집 및 이용",
    required: true,
    body: "이메일과 닉네임을 로그인과 저장한 골목 관리에만 사용해요. 탈퇴하면 바로 삭제해요.",
  },
  {
    key: "age",
    label: "만 14세 이상입니다",
    required: true,
    body: "만 14세 미만은 보호자 동의 없이 가입할 수 없어요.",
  },
  {
    key: "location",
    label: "위치 정보 이용 (주변 골목 추천)",
    required: false,
    body: "현재 위치 주변의 골목을 추천할 때만 사용하고 따로 저장하지 않아요.",
  },
  {
    key: "marketing",
    label: "골목 소식·이벤트 알림 받기",
    required: false,
    body: "저장한 골목의 점수 변화와 이벤트 소식을 알려드려요. 언제든 설정에서 끌 수 있어요.",
  },
] as const;
