import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  PASSWORD_MIN_LENGTH,
  TERMS,
} from "../constants/auth";
import type { Agreements, SignupInfo } from "../types/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function isValidNickname(nickname: string): boolean {
  const length = nickname.trim().length;
  return length >= NICKNAME_MIN_LENGTH && length <= NICKNAME_MAX_LENGTH;
}

export function hasRequiredAgreements(agreements: Agreements): boolean {
  return TERMS.every((term) => !term.required || agreements[term.key]);
}

export function getInitials(nickname: string): string {
  const trimmed = nickname.trim();
  if (/^[A-Za-z]/.test(trimmed)) return trimmed.slice(0, 2).toUpperCase();
  return trimmed.slice(0, 1);
}

export function isSignupInfoComplete(info: SignupInfo): boolean {
  return (
    info.checkedEmail === info.email.trim() &&
    isValidPassword(info.password) &&
    info.password === info.passwordConfirm &&
    isValidNickname(info.nickname)
  );
}
