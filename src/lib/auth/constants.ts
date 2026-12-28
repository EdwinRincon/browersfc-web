/** Holds the token that the API issues after a login. */
export const SESSION_COOKIE = "token";

/**
 * Tells the public pages, which are the same for everybody, that they can ask for the account.
 * It lasts as long as the session and gives no access.
 */
export const SIGNED_IN_COOKIE = "signed_in";
