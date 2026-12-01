import { useLocation, useNavigate } from "react-router";
import { toLoginPath } from "../routes/paths";

function useLoginRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  return () => navigate(toLoginPath(location.pathname + location.search));
}

export default useLoginRedirect;
