import type { AuthUser } from "../types/auth";
import type { MyProfile, ProfileUpdate, UserSettings } from "../types/user";
import { ApiError } from "./client";
import {
  changeMockPassword,
  clearMockRecommendationHistory,
  deleteMockUser,
  loadMockProfile,
  loadMockSettings,
  requireMockAccount,
  saveMockProfile,
  saveMockSettings,
} from "./mock/userMock";

const UNAUTHORIZED_STATUS = 401;

function requireAccount() {
  const account = requireMockAccount();
  if (!account) throw new ApiError(UNAUTHORIZED_STATUS, "Login required");
  return account;
}

export async function getMyProfile(): Promise<MyProfile> {
  return loadMockProfile(requireAccount());
}

export async function updateMyProfile(
  update: ProfileUpdate,
): Promise<AuthUser> {
  const user = saveMockProfile(requireAccount(), update);
  if (!user) throw new ApiError(UNAUTHORIZED_STATUS, "Login required");
  return user;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const changed = changeMockPassword(
    requireAccount(),
    currentPassword,
    newPassword,
  );
  if (!changed) {
    throw new ApiError(UNAUTHORIZED_STATUS, "Current password mismatch");
  }
}

export async function getMySettings(): Promise<UserSettings> {
  return loadMockSettings(requireAccount());
}

export async function updateMySettings(settings: UserSettings): Promise<void> {
  saveMockSettings(requireAccount(), settings);
}

export async function deleteRecommendationHistory(): Promise<void> {
  clearMockRecommendationHistory(requireAccount());
}

export async function deleteMyAccount(): Promise<void> {
  deleteMockUser(requireAccount());
}
