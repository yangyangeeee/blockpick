import { useContext } from "react";
import { LoginPromptContext } from "../contexts/loginPromptContext";

function useLoginPrompt() {
  const requestLoginToSave = useContext(LoginPromptContext);
  if (!requestLoginToSave) {
    throw new Error(
      "useLoginPrompt는 LoginPromptProvider 안에서만 쓸 수 있어요",
    );
  }
  return requestLoginToSave;
}

export default useLoginPrompt;
