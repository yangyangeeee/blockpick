import type { AuthUser } from "../types/auth";
import type { MyProfile, ProfileUpdate, UserSettings } from "../types/user";
import { deleteRequest, getJson, putJson } from "./client";

export function getMyProfile(): Promise<MyProfile> {
  return getJson<MyProfile>("/me/profile");
}

export function updateMyProfile(update: ProfileUpdate): Promise<AuthUser> {
  return putJson<AuthUser>("/me/profile", {
    ...update,
    nickname: update.nickname.trim(),
  });
}

export function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  return putJson<void>("/me/password", { currentPassword, newPassword });
}

export function getMySettings(): Promise<UserSettings> {
  return getJson<UserSettings>("/me/settings");
}

export async function updateMySettings(settings: UserSettings): Promise<void> {
  await putJson<UserSettings>("/me/settings", settings);
}

export function deleteRecommendationHistory(): Promise<void> {
  return deleteRequest("/me/recommendations");
}

export function deleteMyAccount(): Promise<void> {
  return deleteRequest("/me");
}
