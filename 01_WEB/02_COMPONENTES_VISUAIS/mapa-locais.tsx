import Link from "next/link";
import { ArrowUpRight, Building2, Warehouse } from "lucide-react";
import { can } from "@metallo/core";
import type { SessionProfile } from "@metallo/types";
import { locaisDoEstoque, type SiteSnapshot } from "@/03_FUNCOES_E_LOGICA/operacoesObra";

export function MapaLocais({ data, profile }: { data: SiteSnapshot; profile: SessionProfile }) {
  if (!can(profile, "inventory:read")) return null;
  const locais = locaisDoEstoque(can(profile, "epi:read") ? data : { ...data, batches: [] });
  if (!locais.length) return null;
  return <section className="industrial-locations" aria-labelledby="mapa-locais-titulo">
    <h2 id="mapa-locais-titulo">De onde sai. Onde está.</h2><p>Escolha um local para consultar o estoque disponível ao seu acesso.</p>
    <div className="location-grid">{locais.map(local => {
      const count = data.materials.filter(item => item.stock.some(stock => stock.team_id === local.id && stock.quantity > 0)).length;
      const Icon = local.central ? Warehouse : Building2;
      return <Link key={local.id} href={`/estoque?local=${encodeURIComponent(local.id)}`} aria-label={`Explorar estoque de ${local.nome}`}>
        <Icon size={28} aria-hidden/><span><strong>{local.nome}</strong><small>{count} {count === 1 ? "material com saldo" : "materiais com saldo"}</small></span><ArrowUpRight size={20} aria-hidden/>
      </Link>;
    })}</div>
  </section>;
}
