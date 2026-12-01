import { createContext } from "react";
import type { PendingSave } from "../storage/pendingSave";

export type RequestLoginToSave = (target: PendingSave) => void;

export const LoginPromptContext = createContext<RequestLoginToSave | null>(
  null,
);
