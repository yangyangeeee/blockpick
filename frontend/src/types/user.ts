import type { STARTUP_STAGES } from "../constants/settings";
import type { Category } from "./survey";

export type StartupStage = (typeof STARTUP_STAGES)[number]["value"];

export interface MyProfile {
  stage: StartupStage;
  category: Category | null;
  recommendationCount: number;
  inquiryCount: number;
}

export interface ProfileUpdate {
  nickname: string;
  category: Category | null;
  stage: StartupStage;
}

export interface UserSettings {
  recommendationAlert: boolean;
  savedAlleyNews: boolean;
  marketing: boolean;
  location: boolean;
}

export type SettingKey = keyof UserSettings;
