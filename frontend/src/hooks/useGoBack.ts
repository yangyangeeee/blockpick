import { useLocation, useNavigate } from "react-router";
import { ROUTE_PATHS } from "../routes/paths";

const FIRST_ENTRY_KEY = "default";

function useGoBack() {
  const navigate = useNavigate();
  const location = useLocation();

  return () => {
    if (location.key === FIRST_ENTRY_KEY) {
      navigate(ROUTE_PATHS.home);
      return;
    }
    navigate(-1);
  };
}

export default useGoBack;
