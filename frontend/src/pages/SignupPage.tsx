import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import SignupInfoStep from "../components/auth/SignupInfoStep";
import SignupTermsStep from "../components/auth/SignupTermsStep";
import TopBarBack from "../components/layout/TopBarBack";
import { SIGNUP_STEP_PARAM, SIGNUP_TERMS_STEP, TERMS } from "../constants/auth";
import useAuth from "../hooks/useAuth";
import usePendingSave from "../hooks/usePendingSave";
import { ROUTE_PATHS } from "../routes/paths";
import type { Agreements, SignupInfo } from "../types/auth";
import { isSignupInfoComplete } from "../utils/authValidation";

const INITIAL_INFO: SignupInfo = {
  email: "",
  password: "",
  passwordConfirm: "",
  nickname: "",
  checkedEmail: null,
};

const INITIAL_AGREEMENTS = Object.fromEntries(
  TERMS.map((term) => [term.key, false]),
) as Agreements;

const SIGNUP_FAILED_MESSAGE =
  "가입하지 못했어요. 이메일 중복 여부를 다시 확인해 주세요.";

function SignupPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, signUp } = useAuth();
  const applyPendingSave = usePendingSave();
  const [info, setInfo] = useState<SignupInfo>(INITIAL_INFO);
  const [agreements, setAgreements] = useState(INITIAL_AGREEMENTS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isTermsStep = searchParams.get(SIGNUP_STEP_PARAM) === SIGNUP_TERMS_STEP;

  if (user && !isSubmitting) {
    return <Navigate to={ROUTE_PATHS.home} replace />;
  }
  if (isTermsStep && !isSignupInfoComplete(info)) {
    return <Navigate to={ROUTE_PATHS.signup} replace />;
  }

  const goToTerms = () => {
    const next = new URLSearchParams(searchParams);
    next.set(SIGNUP_STEP_PARAM, SIGNUP_TERMS_STEP);
    setSearchParams(next);
  };

  const handleSignUp = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const signedUp = await signUp({
        email: info.email.trim(),
        password: info.password,
        nickname: info.nickname.trim(),
        agreements,
      });
      applyPendingSave(signedUp.id);
      navigate(ROUTE_PATHS.signupComplete, { replace: true });
    } catch {
      setErrorMessage(SIGNUP_FAILED_MESSAGE);
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <TopBarBack title="회원가입" />
      <main>
        {isTermsStep ? (
          <SignupTermsStep
            agreements={agreements}
            isSubmitting={isSubmitting}
            errorMessage={errorMessage}
            onChange={setAgreements}
            onSubmit={handleSignUp}
          />
        ) : (
          <SignupInfoStep info={info} onChange={setInfo} onNext={goToTerms} />
        )}
      </main>
    </>
  );
}

export default SignupPage;
