"use client";
import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { GRUPOS_MENU, ativo } from "@/09_CONFIGURACOES/navegacao-gestao";
export function ModuleBreadcrumb() {
  const path = usePathname();
  const item = GRUPOS_MENU.flatMap(group => group.itens).sort((a, b) => b.href.length - a.href.length).find(item => ativo(path, item.href));
  return <div className="redesign-crumb">Metallo Gestão <span aria-hidden="true">/</span><strong>{item?.label ?? "Minha operação"}</strong></div>;
}
export function ModuleTheme({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const path = pathname.split("/")[1];
  useEffect(() => {
    const title = GRUPOS_MENU.flatMap(group => group.itens).find(item => ativo(pathname, item.href))?.label ?? "Gestão";
    document.title = title + " · Metallo";
  }, [pathname]);
  return (
    <main id="conteudo-principal" tabIndex={-1} className="page-content" data-module={path}>
      {children}
    </main>
  );
}

const THEME_KEY = "metallo-interface-theme";
function readTheme() {
  try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}
function subscribeTheme(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("metallo-theme", listener);
  return () => { window.removeEventListener("storage", listener); window.removeEventListener("metallo-theme", listener); };
}
let memoryTheme: "light" | "dark" | undefined;
function currentTheme() { return memoryTheme ?? readTheme(); }
/** Guarda apenas a preferência visual; nunca identidade, sessão ou dados da operação. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => "light");
  useEffect(() => { document.documentElement.dataset.metalloTheme = theme; }, [theme]);
  return <button type="button" className="icon-button theme-toggle" aria-label={theme === "light" ? "Usar tema escuro" : "Usar tema claro"}
    title={theme === "light" ? "Tema escuro" : "Tema claro"} onClick={() => {
      const next = theme === "light" ? "dark" : "light";
      try { localStorage.setItem(THEME_KEY, next); memoryTheme = undefined; } catch { memoryTheme = next; }
      window.dispatchEvent(new Event("metallo-theme"));
    }}>{theme === "light" ? <Moon size={20} aria-hidden/> : <Sun size={20} aria-hidden/>}</button>;
}
