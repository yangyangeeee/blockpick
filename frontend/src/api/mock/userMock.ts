import { DEFAULT_STARTUP_STAGE } from "../../constants/settings";
import type { AuthUser } from "../../types/auth";
import type { MyProfile, ProfileUpdate, UserSettings } from "../../types/user";
import {
  deleteMockAccount,
  findMockAccount,
  readMockSession,
  toMockAuthUser,
  updateMockAccount,
  writeMockSession,
} from "./authMock";
import type { MockAccount } from "./authMock";
import {
  clearMockRecommendations,
  listMockRecommendations,
} from "./recommendationMock";

export function requireMockAccount(): MockAccount | null {
  const session = readMockSession();
  return session ? findMockAccount(session.id) : null;
}

export function loadMockProfile(account: MockAccount): MyProfile {
  return {
    stage: account.profile?.stage ?? DEFAULT_STARTUP_STAGE,
    category: account.profile?.category ?? null,
    recommendationCount: listMockRecommendations(account.id).length,
    inquiryCount: 0,
  };
}

export function saveMockProfile(
  account: MockAccount,
  update: ProfileUpdate,
): AuthUser | null {
  const { nickname, ...profile } = update;
  const updated = updateMockAccount(account.id, {
    nickname: nickname.trim(),
    profile,
  });
  if (!updated) return null;
  const user = toMockAuthUser(updated);
  writeMockSession(user);
  return user;
}

export function loadMockSettings(account: MockAccount): UserSettings {
  return (
    account.settings ?? {
      recommendationAlert: true,
      savedAlleyNews: true,
      marketing: account.agreements.marketing,
      location: account.agreements.location,
    }
  );
}

export function saveMockSettings(account: MockAccount, settings: UserSettings) {
  updateMockAccount(account.id, { settings });
}

export function changeMockPassword(
  account: MockAccount,
  currentPassword: string,
  newPassword: string,
): boolean {
  if (account.password !== currentPassword) return false;
  updateMockAccount(account.id, { password: newPassword });
  return true;
}

export function clearMockRecommendationHistory(account: MockAccount) {
  clearMockRecommendations(account.id);
}

export function deleteMockUser(account: MockAccount) {
  deleteMockAccount(account.id);
  clearMockRecommendations(account.id);
  writeMockSession(null);
}
