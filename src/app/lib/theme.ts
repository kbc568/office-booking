export type Theme = "light" | "dark";

// 첫 화면을 그리기 전에 <head>에서 실행한다: 저장한 테마 → 없으면 기기 설정
export const themeScript = `(function(){var t=null;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export function currentTheme(): Theme {
  const now = document.documentElement.dataset.theme;
  if (now === "light" || now === "dark") return now;
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // 저장소를 막아 둔 브라우저에서는 기기 설정을 쓴다
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // 저장하지 못해도 지금 화면에는 적용된다
  }
}
