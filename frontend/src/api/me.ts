import type { MyProfile } from "../types/user";
import { loadMockProfile } from "./mock/userMock";

export async function getMyProfile(): Promise<MyProfile> {
  return loadMockProfile();
}
