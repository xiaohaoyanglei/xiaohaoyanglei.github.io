"use client";

import { useEffect } from "react";
import { useLocale } from "./locale";

let greeted = false;

export default function ConsoleGreeting({ email }: { email: string }) {
  const { s } = useLocale();
  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.info(
      `%c${s.console.hello}%c\n${s.console.body}${email}`,
      "font: 600 15px Georgia, serif; color: #f3ba5d;",
      "font: 12px ui-monospace, monospace; color: #a3adc4;",
    );
  }, [email, s]);
  return null;
}
