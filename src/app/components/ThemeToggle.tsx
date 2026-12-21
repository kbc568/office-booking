"use client";

import { useLayoutEffect } from "react";
import { applyTheme, currentTheme, saveTheme } from "@/app/lib/theme";
import styles from "./Header.module.css";

export function ThemeToggle() {
  // 개발 모드에서 React가 <html>의 data-theme을 지우므로 다시 붙인다
  useLayoutEffect(() => applyTheme(currentTheme()), []);

  function toggle() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);
  }

  // 아이콘은 둘 다 그려 두고, 지금 테마에 맞는 것만 CSS로 보여 준다
  return (
    <button
      type="button"
      className={styles.theme}
      aria-label="밝은 화면·어두운 화면 전환"
      onClick={toggle}
    >
      <svg className={styles.moon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
      <svg className={styles.sun} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    </button>
  );
}
