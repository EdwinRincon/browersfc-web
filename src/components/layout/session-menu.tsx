"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { SIGNED_IN_COOKIE } from "@/lib/auth/constants";
import type { Account } from "@/lib/auth/session";

import { AccountDropdown } from "./account-dropdown";

function subscribe(onChange: () => void) {
  if (!("cookieStore" in window)) return () => {};
  window.cookieStore.addEventListener("change", onChange);
  return () => window.cookieStore.removeEventListener("change", onChange);
}

const isSignedIn = () => document.cookie.split("; ").includes(`${SIGNED_IN_COOKIE}=1`);

/**
 * Account menu of the public pages. They are the same for everybody, so the browser asks for
 * the account, and only when there is a session: visitors make no request.
 */
export function SessionMenu() {
  // Reads the cookie again in every page, for browsers that do not report its changes
  usePathname();
  const signedIn = useSyncExternalStore(subscribe, isSignedIn, () => false);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    const controller = new AbortController();
    fetch("/session", { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Account | null>) : null))
      .then(setAccount)
      // Without the menu, the page works as for a visitor
      .catch(() => {});
    return () => {
      controller.abort();
      setAccount(null);
    };
  }, [signedIn]);

  return signedIn && account && <AccountDropdown {...account} />;
}
