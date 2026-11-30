"use client";
import { useRef, useId, useState, createContext, useContext, useEffect } from "react";
import { localEventTime } from "@/03_FUNCOES_E_LOGICA/operacoesObra";

export type OperationField = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select";
  options?: Array<{ id: string; name: string }>;
  required?: boolean;
  value?: string;
  max?: number;
};
export type SubmitOperation = (
  command: string,
  data: Record<string, unknown>,
  time: string,
) => Promise<void>;
// Marco 3K: nas telas de uma ação só (Lançar › ...), o formulário já abre aberto.
export const FormulariosAbertos = createContext(false);
export function SiteOperationForm({
  command,
  title,
  fields,
  fixed = {},
  submit,
  label = "Registrar",
  children,
  reviewContext,
}: {
  command: string;
  title: string;
  fields: OperationField[];
  fixed?: Record<string, unknown>;
  submit: SubmitOperation;
  label?: string;
  children?: React.ReactNode;
  reviewContext?: Array<{ label: string; value: string }>;
}) {
  const lock = useRef(false);
  const reviewId = useId();
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState<{ payload: Record<string, unknown>; time: string; rows: Array<{ label: string; value: string }> } | null>(null);
  const abrir = useContext(FormulariosAbertos);
  useEffect(() => { if (review) reviewHeading.current?.focus(); }, [review]);
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (abrir && box.current) box.current.open = true; }, [abrir]);
  return (
    <details className="operation-details" ref={box}>
      <summary>{title}</summary>
      <form
        className="form-grid"
        onSubmit={async (event) => {
          event.preventDefault();
          if (lock.current) return;
          const form = event.currentTarget;
          const data = new FormData(form);
          const payload: Record<string, unknown> = { ...fixed };
          for (const field of fields)
            payload[field.name] =
              field.type === "number" && data.get(field.name) !== ""
                ? Number(data.get(field.name))
                : String(data.get(field.name) ?? "").trim();
          if (payload.asset_codes !== undefined)
            payload.asset_codes = String(payload.asset_codes)
              .split(/[\n,;]+/)
              .map((x) => x.trim())
              .filter(Boolean);
          if (payload.ends_at)
            payload.ends_at = `${payload.ends_at}T23:59:59-03:00`;
          if (payload.delivery_batch) {
            const [stock_batch_id, item_id] = String(
              payload.delivery_batch,
            ).split("|");
            payload.lines = [
              { stock_batch_id, item_id, quantity: payload.quantity },
            ];
            delete payload.delivery_batch;
            delete payload.quantity;
          }
          if (reviewContext && !review) {
            const rows = fields.map(field => ({ label: field.label, value: field.options?.find(option => option.id === String(data.get(field.name)))?.name ?? (String(data.get(field.name) ?? "").trim() || "Não informado") }));
            setReview({ payload, time: String(data.get("eventTime")), rows: [...reviewContext, ...rows] });
            setError("");
            return;
          }
          lock.current = true;
          setBusy(true);
          setError("");
          try {
            await submit(command, review?.payload ?? payload, review?.time ?? String(data.get("eventTime")));
            setReview(null);
            form.reset();
          } catch (cause) {
            setError(
              cause instanceof Error ? cause.message : "Confira os campos.",
            );
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy} hidden={Boolean(review)} className="form-grid full">
          {fields.map((field) => (
            <label
              key={field.name}
              className={field.type === "textarea" ? "full" : undefined}
            >
              {field.label}
              {field.type === "select" ? (
                <select
                  name={field.name}
                  required={field.required !== false}
                  defaultValue={field.value ?? ""}
                >
                  <option value="">Selecione</option>
                  {field.options?.map((option) => (
                    <option value={option.id} key={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  defaultValue={field.value}
                  maxLength={500}
                  required={field.required === true}
                />
              ) : (
                <input
                  name={field.name}
                  type={field.type ?? "text"}
                  required={field.required !== false}
                  defaultValue={field.value}
                  min={field.type === "number" ? (field.name === "amount" ? 0 : 1) : undefined}
                  max={field.max}
                  step={field.name === "amount" ? "0.01" : undefined}
                  maxLength={180}
                />
              )}
            </label>
          ))}
          <label>
            Quando aconteceu? (Fortaleza)
            <input
              name="eventTime"
              type="datetime-local"
              required
              defaultValue={localEventTime()}
            />
          </label>
          <p className="muted full">
            Se estiver lançando depois, ajuste a data e a hora. O Metallo guarda
            também quando o lançamento foi enviado.
          </p>
          {children}
          {error && (
            <p className="alert error full" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button className="button primary" type="submit">
              {busy ? "Salvando…" : reviewContext ? "Revisar movimentação" : label}
            </button>
          </div>
        </fieldset>
        {review && <section className="operation-review full" aria-labelledby={reviewId}>
          <h3 id={reviewId} ref={reviewHeading} tabIndex={-1}>Confira antes de confirmar</h3>
          <dl>{review.rows.map((row, index) => <div key={index}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}<div><dt>Quando aconteceu? (Fortaleza)</dt><dd>{review.time.replace("T", " às ")}</dd></div></dl>
          <p className="muted">O saldo só muda após a confirmação do serviço. Se estiver sem conexão, acompanhe o lançamento pendente.</p>
          {error && <p className="alert error" role="alert">{error}</p>}
          <div className="form-actions"><button type="button" className="button secondary" disabled={busy} onClick={() => setReview(null)}>Corrigir dados</button><button className="button primary" disabled={busy} type="submit">{busy ? "Salvando…" : "Confirmar movimentação"}</button></div>
        </section>}
      </form>
    </details>
  );
}
