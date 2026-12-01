import { useEffect, useState } from "react";
import { getMySettings, updateMySettings } from "../api/me";
import type { SettingKey, UserSettings } from "../types/user";

function useMySettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    let ignore = false;

    getMySettings()
      .then((loaded) => {
        if (!ignore) setSettings(loaded);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const updateSetting = (key: SettingKey, value: boolean) => {
    if (!settings) return;
    const next = { ...settings, [key]: value };
    setSettings(next);
    updateMySettings(next).catch(() => setSettings(settings));
  };

  return { settings, updateSetting };
}

export default useMySettings;
