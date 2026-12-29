const KEY = "chat-nickname";

/** The nickname stays only in this browser, which may not allow storage. */
export function loadNickname(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveNickname(nickname: string) {
  try {
    localStorage.setItem(KEY, nickname);
  } catch {
    // The visitor writes it again next time
  }
}
