import { getAccount } from "@/lib/auth/session";

import { AccountDropdown } from "./account-dropdown";

export async function UserMenu() {
  const account = await getAccount();
  return account && <AccountDropdown {...account} />;
}
