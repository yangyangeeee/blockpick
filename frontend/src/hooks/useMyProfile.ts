import { useEffect, useState } from "react";
import { getMyProfile } from "../api/me";
import type { MyProfile } from "../types/user";

type LoadState =
  | { status: "loading" }
  | { status: "success"; profile: MyProfile }
  | { status: "error" };

function useMyProfile(refreshKey = 0) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getMyProfile()
      .then((profile) => {
        if (!ignore) setState({ status: "success", profile });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  return state;
}

export default useMyProfile;
