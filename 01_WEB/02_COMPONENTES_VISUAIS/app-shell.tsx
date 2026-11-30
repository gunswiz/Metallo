import { Bell, LogOut } from "lucide-react";
import Link from "next/link";
import { roleLabels } from "@metallo/core";
import type { SessionProfile } from "@metallo/types";
import { signOut } from "@/app/actions/auth";
import { Brand } from "@/02_COMPONENTES_VISUAIS/brand";
import { SidebarNav } from "@/02_COMPONENTES_VISUAIS/sidebar-nav";
import { RealtimeRefresh } from "@/02_COMPONENTES_VISUAIS/realtime-refresh";
import { version } from "@/package.json";
import { ModuleTheme, ModuleBreadcrumb, ThemeToggle } from "./module-theme";
import { BuscaNavegacao } from "./busca-navegacao";
import { redesignTesteLiberado } from "@/09_CONFIGURACOES/ambiente-teste-online";
import { NavegacaoCelular } from "./navegacao-celular";
import { RotulosTabelas } from "./rotulos-tabelas";

export function AppShell({ profile, children }: { profile: SessionProfile; children: React.ReactNode }) {
  const redesign = redesignTesteLiberado(process.env);
  const initials = profile.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="app-frame">
      <a className="skip-content" href="#conteudo-principal">Pular para o conteúdo</a>
      <aside className="sidebar">
        <Brand />
        <SidebarNav profile={profile} />
        <div className="sidebar-footer">
          <span className="avatar">{initials}</span>
          <span className="user-summary">
            <strong>{profile.fullName}</strong>
            <small>{roleLabels[profile.role]}</small>
            <small>Metallo {version}</small>
          </span>
          <form action={signOut}>
            <button className="icon-button" type="submit" title="Sair" aria-label="Sair">
              <LogOut size={18} />
            </button>
          </form>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <span className="topbar-brand"><Brand compact /></span>
          <ModuleBreadcrumb/>
          <BuscaNavegacao profile={profile}/>
          {redesign && <span className="redesign-environment">Ambiente de teste</span>}
          <ThemeToggle/>
          {profile.role === 'admin' && <Link className="icon-button" href="/dashboard#pendencias" aria-label="Alertas da ADM" title="Alertas da ADM">
            <Bell size={19} />
          </Link>}
          <span className="topbar-avatar">{initials}</span>
        </header>
        <ModuleTheme>{children}</ModuleTheme>
      </div>
      <NavegacaoCelular profile={profile} rodape={<>
        <span className="user-summary"><strong>{profile.fullName}</strong><small>{roleLabels[profile.role]} · Metallo {version}</small></span>
        <form action={signOut}><button className="button secondary" type="submit"><LogOut size={18} aria-hidden /> Sair</button></form>
      </>}/>
      <RealtimeRefresh enabled />
      <RotulosTabelas />
    </div>
  );
}
