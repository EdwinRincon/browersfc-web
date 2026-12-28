import { isApiError } from "@/lib/api/error";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import type { User } from "@/types/api";

import { AccountDropdown } from "./account-dropdown";

/** The public pages must keep working, as for a visitor, while the API is down. */
async function getUserIfAvailable(): Promise<User | null> {
  try {
    return await getCurrentUser();
  } catch (error) {
    if (isApiError(error)) return null;
    throw error;
  }
}

export async function UserMenu() {
  const user = await getUserIfAvailable();

  // Visitors never need an account: the footer links to the login of the team
  if (!user) return null;

  return (
    <AccountDropdown
      name={`${user.name} ${user.last_name}`}
      email={user.username}
      image={user.img_profile}
      canAdminister={isAdmin(user)}
    />
  );
}
