import type { TERMS } from "../constants/auth";

export interface AuthUser {
  id: string;
  email: string;
  nickname: string;
}

export type TermKey = (typeof TERMS)[number]["key"];

export type Agreements = Record<TermKey, boolean>;

export interface SignUpInput {
  email: string;
  password: string;
  nickname: string;
  agreements: Agreements;
}

export interface SignupInfo {
  email: string;
  password: string;
  passwordConfirm: string;
  nickname: string;
  checkedEmail: string | null;
}
