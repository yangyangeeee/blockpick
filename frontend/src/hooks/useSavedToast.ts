import { useNavigate } from "react-router";
import { SAVED_NOTICE, UNSAVED_NOTICE } from "../constants/saved";
import { ROUTE_PATHS } from "../routes/paths";
import useToast from "./useToast";

function useSavedToast() {
  const navigate = useNavigate();
  const showToast = useToast();

  return (nowSaved: boolean) =>
    showToast(
      nowSaved
        ? {
            message: SAVED_NOTICE,
            action: {
              label: "저장 목록",
              onClick: () => navigate(ROUTE_PATHS.saved),
            },
          }
        : UNSAVED_NOTICE,
    );
}

export default useSavedToast;
