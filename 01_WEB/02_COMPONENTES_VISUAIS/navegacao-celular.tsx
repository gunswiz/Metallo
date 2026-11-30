"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, Gauge, Inbox, Menu, X } from "lucide-react";
import type { SessionProfile } from "@metallo/types";
import { ativo, GRUPOS_MENU } from "@/09_CONFIGURACOES/navegacao-gestao";
import { SidebarNav } from "./sidebar-nav";

// Marco 3K: no celular a Gestão é para o rápido do dia a dia. Barra fixa embaixo com 4 botões grandes;
// "Menu" abre a lista completa (com Sair). No computador esta barra não aparece.
export function NavegacaoCelular({ profile, rodape }: { profile: SessionProfile; rodape: ReactNode }) {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pedidos = GRUPOS_MENU.find(grupo => grupo.id === "pedidos")!.itens.some(item => ativo(pathname, item.href));
  const inicio = ativo(pathname, "/dashboard");
  const lancar = ativo(pathname, "/lancar");
  const abaAtiva = [inicio, lancar, pedidos].findIndex(Boolean);
  const posicao = aberto ? 3 : abaAtiva;
  useEffect(() => {
    if (!aberto) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const element = dialog.current;
    const returnTarget = trigger.current;
    element?.showModal();
    return () => { element?.close(); document.body.style.overflow = previous; returnTarget?.focus(); };
  }, [aberto]);
  const botao = (href: string, label: string, Icon: typeof Gauge, on: boolean) =>
    <Link href={href} className={on ? "active" : undefined} aria-current={on ? "page" : undefined} onClick={() => setAberto(false)}>
      <Icon size={24} aria-hidden /><span>{label}</span></Link>;
  return <>
    <nav className="bottom-nav sliding-tabs" aria-label="Atalhos do celular"
      data-pill-visible={posicao >= 0} style={{ "--tab-index": Math.max(0, posicao) } as CSSProperties}>
      {botao("/dashboard", "Início", Gauge, !aberto && inicio)}
      {botao("/lancar", "Lançar", CirclePlus, !aberto && lancar)}
      {botao("/pedidos-adm", "Pedidos", Inbox, !aberto && pedidos)}
      <button ref={trigger} type="button" className={aberto ? "active" : undefined} aria-expanded={aberto} aria-controls="menu-celular"
        onClick={() => setAberto(value => !value)}>{aberto ? <X size={24} aria-hidden/> : <Menu size={24} aria-hidden/>}<span>Menu</span></button>
    </nav>
    {aberto && <dialog ref={dialog} className="mobile-sheet" id="menu-celular" aria-label="Menu completo"
      onCancel={event => { event.preventDefault(); setAberto(false); }}>
      <button className="button secondary" type="button" onClick={() => setAberto(false)}><X size={20} aria-hidden/>Fechar menu</button>
      <SidebarNav profile={profile} onNavigate={() => setAberto(false)}/>
      <div className="mobile-sheet-footer">{rodape}</div>
    </dialog>}
  </>;
}
