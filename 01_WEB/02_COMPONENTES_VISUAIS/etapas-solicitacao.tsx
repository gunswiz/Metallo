/** Apresentação comum aos DTOs da Gestão e do portal; não executa decisões. */
export function EtapasSolicitacao({ status }: { status: string }) {
  const atual = status === "SOLICITADA" ? 0 : status === "EM_ANALISE" ? 1 : 2;
  const final = status === "APROVADA" ? "Aprovada" : status === "RECUSADA" ? "Recusada" : status === "CANCELADA" ? "Cancelada" : "Decisão";
  return <div className="request-progress">
    <ol aria-label="Etapas da solicitação">{["Solicitada", "Em análise", final].map((etapa, index) =>
      <li key={index} aria-current={index === atual ? "step" : undefined} data-done={index < atual ? "true" : undefined}><span aria-hidden>{index + 1}</span>{etapa}</li>)}</ol>
    {status === "APROVADA" && <small>A entrega e a confirmação de recebimento são etapas separadas.</small>}
  </div>;
}
