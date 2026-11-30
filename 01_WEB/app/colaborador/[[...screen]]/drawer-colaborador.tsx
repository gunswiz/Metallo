"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import { Home, CalendarDays, LockKeyhole, PackagePlus, Clock3, FileText, Download, PackageCheck, Toolbox, RotateCcw, UsersRound, HardHat, Megaphone, ClipboardList, GraduationCap, CircleUserRound, ShieldCheck, LogOut, X, ReceiptText, Stethoscope, CircleHelp, Menu, Truck } from "lucide-react";
import { BrandLogo } from "@/02_COMPONENTES_VISUAIS/brand";
import type { PortalScreen } from "@/03_FUNCOES_E_LOGICA/Autenticacao/use-colaborador-session";
import type { PersonalProfile } from "@/05_ACESSO_A_DADOS/Supabase/colaborador-local";
import styles from "./colaborador.module.css";

type Item = { screen: PortalScreen; label: string; icon: typeof Home; hash?: string; note?: string };
export const TELAS_ADIADAS = ["ponto", "registros", "espelho", "comprovantes", "comunicados", "contracheques", "atestado"];
const groups: { label: string; items: Item[] }[] = [
  { label: "Ajuda", items: [{ screen: "ajuda", label: "Como usar o app", icon: CircleHelp }] },
  { label: "Meu Ponto", items: [
    { screen: "ponto", label: "Registrar ponto", icon: Clock3 },
    { screen: "registros", label: "Meus registros", icon: FileText },
    { screen: "espelho", label: "Meu espelho do mês", icon: CalendarDays },
    { screen: "comprovantes", label: "Comprovantes", icon: Download },
  ] },
  { label: "EPI e Itens", items: [
    { screen: "epis", label: "Meus EPIs", icon: PackageCheck },
    { screen: "itens", label: "Meus itens pessoais", icon: Toolbox },
    { screen: "epis", hash: "epi-troca-heading", label: "Solicitar troca de EPI", icon: RotateCcw },
    { screen: "treinamentos", label: "Treinamentos e exames", icon: GraduationCap },
  ] },
  { label: "Trabalho", items: [
    { screen: "equipe", label: "Minha equipe", icon: UsersRound },
    { screen: "obra", label: "Minha obra", icon: HardHat },
    { screen: "comunicados", label: "Comunicados", icon: Megaphone },
    { screen: "frota", label: "Veículos", icon: Truck },
  ] },
  { label: "Solicitações", items: [
    { screen: "epis", hash: "epi-solicitacoes", label: "Minhas solicitações", note: "Solicitações de EPI", icon: ClipboardList },
    { screen: "material", label: "Pedir material", icon: PackagePlus },
  ] },
  { label: "Documentos", items: [
    { screen: "contracheques", label: "Meus contracheques", icon: ReceiptText },
    { screen: "atestado", label: "Enviar atestado", icon: Stethoscope },
  ] },
  { label: "Minha Conta", items: [
    { screen: "perfil", label: "Meu perfil", icon: CircleUserRound },
    { screen: "perfil", hash: "perfil-seguranca", label: "Segurança", icon: ShieldCheck },
    { screen: "privacidade", label: "Privacidade (seus dados)", icon: LockKeyhole },
  ] },
];

export function DrawerColaborador({ open, onClose, trigger, profile, current, busy, logout, demo, go, inline = false }: {
  open: boolean; onClose: () => void; trigger: RefObject<HTMLButtonElement | null>;
  profile: PersonalProfile; current: PortalScreen; busy: boolean;
  logout: () => Promise<void>; demo: boolean; go: (screen: PortalScreen) => void; inline?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (inline) return;
    // As seções pessoais podem surgir depois do carregamento autenticado.
    // Navegação por fragmento não deve criar outra tela ou outro fluxo.
    const allowed = new Set(["meus-registros", "comprovantes", "epi-troca-heading", "epi-solicitacoes", "epi-recebimento-heading", "perfil-seguranca"]);
    let observer: MutationObserver | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => { observer?.disconnect(); clearTimeout(timer); };
    const navigateSection = () => {
      stop(); const id = window.location.hash.slice(1);
      if (!allowed.has(id)) return;
      const locate = () => {
        const target = document.getElementById(id);
        if (!target) return false;
        target.setAttribute("tabindex", "-1"); target.scrollIntoView({ block: "start" }); target.focus({ preventScroll: true }); stop(); return true;
      };
      if (locate()) return;
      observer = new MutationObserver(locate); observer.observe(document.body, { childList: true, subtree: true });
      timer = setTimeout(stop, 10000);
    };
    navigateSection(); window.addEventListener("hashchange", navigateSection);
    return () => { stop(); window.removeEventListener("hashchange", navigateSection); };
  }, [current, profile.employee_id, inline]);
  useEffect(() => {
    if (!open || inline) return;
    const element = dialog.current;
    if (!element) return;
    const originalOverflow = document.body.style.overflow;
    const returnTarget = trigger.current;
    document.body.style.overflow = "hidden";
    element.showModal();
    close.current?.focus();
    return () => { element.close(); document.body.style.overflow = originalOverflow; returnTarget?.focus(); };
  }, [open, trigger, inline]);
  if (!open && !inline) return null;
  const itemLink = (item: Item) => <Link key={`${item.screen}-${item.hash ?? ""}`} href={`/colaborador/${item.screen}${item.hash ? `#${item.hash}` : ""}`}
    aria-current={current === item.screen && !item.hash ? "page" : undefined}
    className={current === item.screen && !item.hash ? styles.drawerActive : styles.drawerLink}
    onClick={event => { onClose(); if (demo) { event.preventDefault(); go(item.screen); } }}>
    <item.icon size={20} aria-hidden="true"/><span>{item.label}{item.note && <> <small>{item.note}</small></>}</span>
  </Link>;
  const content = <>
    <div className={styles.drawerHeader}><BrandLogo/>{!inline && <button ref={close} type="button" className={styles.menuToggle} aria-label="Fechar menu" onClick={onClose}><X size={24}/></button>}</div>
    <div className={styles.drawerIdentity}><strong>{profile.full_name}</strong><span>Funcionário</span><small>{profile.team_name?.trim() || "Sem equipe atribuída"}</small></div>
    <nav aria-label="Navegação principal">
      {itemLink({ screen: "inicio", label: "Início", icon: Home })}
      {groups.map(group => ({ ...group, items: group.items.filter(item => !TELAS_ADIADAS.includes(item.screen)) })).filter(group => group.items.length).map(group => <section key={group.label} aria-label={group.label} className={styles.drawerGroup}><h2>{group.label}</h2>{group.items.filter(item => !demo || !["ponto", "registros", "espelho", "comprovantes", "material", "contracheques", "atestado", "frota"].includes(item.screen)).map(itemLink)}</section>)}
    </nav>
    <button type="button" className={styles.drawerExit} disabled={busy} onClick={() => { onClose(); void logout(); }}><LogOut size={20} aria-hidden="true"/>Sair</button>
    <small className={styles.drawerDisclaimer}>SIMULAÇÃO SEM VALOR OFICIAL</small>
  </>;
  if (inline) return <aside className={styles.desktopNav} aria-label="Menu do Metallo Funcionário">{content}</aside>;
  return <dialog id="colaborador-menu" ref={dialog} className={styles.drawer} aria-label="Menu do Metallo Funcionário"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target !== dialog.current) return; const rect = dialog.current.getBoundingClientRect(); if (event.clientX > rect.right || event.clientX < rect.left || event.clientY < rect.top || event.clientY > rect.bottom) onClose(); }}
    onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab") return;
      const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? []);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
    {content}
  </dialog>;
}

/** Os atalhos apontam para as telas e fluxos existentes, sem criar operações paralelas. */
export function AtalhosColaborador({ current, demo, go, home = false, openMenu }: {
  current: PortalScreen; demo: boolean; go: (screen: PortalScreen) => void; home?: boolean; openMenu?: () => void;
}) {
  const items: Item[] = home ? [
    { screen: "epis", label: "Meus EPIs", icon: PackageCheck },
    { screen: "itens", label: "Meus itens", icon: Toolbox },
    { screen: "obra", label: "Minha obra", icon: HardHat },
    { screen: "material", label: "Pedir material", icon: PackagePlus },
    { screen: "frota", label: "Veículos", icon: Truck },
  ] : [
    { screen: "inicio", label: "Início", icon: Home },
    { screen: "frota", label: "Veículos", icon: Truck },
    { screen: "epis", label: "EPIs", icon: PackageCheck },
    { screen: "material", label: "Material", icon: PackagePlus },
  ];
  const abaAtiva = items.findIndex(item => item.screen === current);
  return <nav className={home ? styles.redesignShortcuts : `${styles.bottomNav} sliding-tabs`}
    aria-label={home ? "Acessos rápidos" : "Atalhos do funcionário"}
    data-pill-visible={home ? undefined : abaAtiva >= 0}
    style={home ? undefined : { "--tab-index": Math.max(0, abaAtiva) } as CSSProperties}>
    {items.map(item => <Link key={item.screen} href={`/colaborador/${item.screen}`} aria-current={current === item.screen ? "page" : undefined}
      onClick={demo ? event => { event.preventDefault(); go(item.screen); } : undefined}><item.icon size={22} aria-hidden="true"/><span>{item.label}</span></Link>)}
    {!home && <button type="button" onClick={openMenu} aria-label="Mais telas"><Menu size={22} aria-hidden="true"/><span>Mais</span></button>}
  </nav>;
}
