import { useEffect, useState } from "react";

const NOTICE_DURATION_MS = 2500;

function useTimedNotice() {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice] as const;
}

export default useTimedNotice;
