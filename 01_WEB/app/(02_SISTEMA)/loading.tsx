export default function Loading() {
  return (
    <section role="status" aria-label="Carregando conteúdo" aria-busy="true">
      <div className="metric-grid" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, index) => <div className="metric-card" key={index} style={{ minHeight: 88, opacity: .45 }} />)}
      </div>
      <div className="panel" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => <div key={index} style={{ height: 56, margin: 12, borderRadius: 8, background: "var(--line)", opacity: .45 }} />)}
      </div>
    </section>
  );
}
