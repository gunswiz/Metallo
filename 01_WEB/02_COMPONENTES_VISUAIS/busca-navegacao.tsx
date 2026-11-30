"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { SessionProfile } from "@metallo/types";
import { gruposVisiveis } from "./sidebar-nav";
import { ACOES_LANCAR } from "@/09_CONFIGURACOES/navegacao-gestao";

const normalizar = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

/** Busca somente destinos permitidos, sem buscar ou guardar dados de pessoas. */
export function BuscaNavegacao({ profile }: { profile: SessionProfile }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const destinos = [
    ...gruposVisiveis(profile).flatMap(group => group.itens.map(item => ({ ...item, detalhe: group.label || "Minha operação" }))),
    ...ACOES_LANCAR.filter(action => action.pode(profile)).map(action => ({ href: `/lancar/${action.slug}`, label: action.label, detalhe: action.dica })),
  ].filter(item => normalizar(`${item.label} ${item.detalhe}`).includes(normalizar(query.trim())));
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(value => !value); }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const origin = trigger.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal(); input.current?.focus();
    return () => { element?.close(); (previous?.isConnected ? previous : origin)?.focus(); };
  }, [open]);
  return <>
    <button ref={trigger} type="button" className="navigation-search" onClick={() => setOpen(true)} aria-label="Buscar telas e ações">
      <Search size={18} aria-hidden/><span>O que você precisa fazer?</span><kbd>Ctrl K</kbd>
    </button>
    {open && <dialog className="navigation-dialog" ref={dialog} aria-labelledby="navigation-search-title" onCancel={event => { event.preventDefault(); setOpen(false); }}>
      <header><div><h2 id="navigation-search-title">Encontre uma tela ou ação</h2><p>Destinos disponíveis para o seu acesso.</p></div><button type="button" className="icon-button" aria-label="Fechar busca" onClick={() => setOpen(false)}><X size={22}/></button></header>
      <label className="search-box"><Search size={20} aria-hidden/><input ref={input} type="search" aria-label="Buscar no menu" value={query} onChange={event => setQuery(event.target.value)} placeholder="Estoque, consumo, funcionários…"/></label>
      <nav aria-label="Resultados da busca">{destinos.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}><span><strong>{item.label}</strong><small>{item.detalhe}</small></span><ArrowUpRight size={18} aria-hidden/></Link>)}</nav>
      {!destinos.length && <p role="status">Nenhum destino encontrado. Tente outro nome.</p>}
    </dialog>}
  </>;
}
