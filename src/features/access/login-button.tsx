"use client";

import { beginLogin, finishLogin } from "./actions";
import { signWithPasskey } from "./passkey";
import { PasskeyButton } from "./passkey-button";

export function LoginButton() {
  return (
    <PasskeyButton
      label="Entrar con passkey"
      run={() => signWithPasskey(beginLogin, finishLogin)}
    />
  );
}
