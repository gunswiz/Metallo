import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SessionProfile } from "@metallo/types";
import { relatosGestao10c, type FichaGestao10a } from "@/03_FUNCOES_E_LOGICA/Frota/contrato-10a";

const estado = vi.hoisted(() => ({ role: "admin", novo: true }));
vi.mock("next/navigation", () => ({ usePathname: () => "/frota/1", useRouter: () => ({ refresh: vi.fn() }), notFound: () => { throw new Error("404"); } }));
vi.mock("@/03_FUNCOES_E_LOGICA/Autenticacao/session", () => ({ requireCapability: vi.fn(async () => ({ id: "gestor", fullName: "Gestor Teste", role: estado.role, active: true, operationPermissions: ["equipment:write"] } as SessionProfile)) }));
vi.mock("@/09_CONFIGURACOES/ambienteSupabase", () => ({ getSupabaseEnv: () => ({ url: "https://teste.supabase.co" }) }));
vi.mock("@/09_CONFIGURACOES/ambiente-teste-online", () => ({ recursosNovosLiberados: () => estado.novo }));
vi.mock("@/03_FUNCOES_E_LOGICA/executarOperacaoValidada", () => ({ executeValidated: vi.fn(async () => ({ status: "success" })) }));
vi.mock("@/02_COMPONENTES_VISUAIS/formulario-operacao", () => ({ OperationForm: ({ children, label }: { children: ReactNode; label: string }) => <form>{children}<button>{label}</button></form> }));
vi.mock("@/05_ACESSO_A_DADOS/Supabase/frota-10a", () => ({
  lerCondutores10k: vi.fn(async()=>({hoje:"2026-11-03",funcionarios:[{id:"12e671f3-3da3-4af9-9032-c23d4a950fd3",nome:"Condutor fictício",ativo:true}],historico:[]})),
  lerModelosFrota10g: vi.fn(async()=>({atual:1,categorias:[{codigo:"saveiro",nome:"Saveiro"}],modelo:{categoria:"saveiro",nome:"Saveiro",revisao:1,itens:[{codigo:1,nome:"Freios",etapa:"Rodagem",critico:true,permite_na:false,exige_foto:true}],motivo:"Rascunho fictício",em:"2026-11-03T10:00:00Z",autor:"Autor fictício"},historico:[{revisao:1,motivo:"Rascunho fictício",em:"2026-11-03T10:00:00Z"}]})),
  lerAprovacoesModelo10i: vi.fn(async()=>[]),
  lerAtivacaoModelo10j: vi.fn(async()=>({veiculos:0,atual:null})),
  lerCategoriaVeiculo10h: vi.fn(async()=>({categoria:null,revisao:0,categorias:[{codigo:"saveiro",nome:"Saveiro / veículo leve"}]})),
  lerComprovantesOs10m: vi.fn(async () => []), lerFichaFrota10a: vi.fn(), lerItensFrota10a: vi.fn(async () => [{ codigo: 1, nome: "Freios", critico: true, ativo: true }]),
  lerMesFrota10a: vi.fn(async () => []), lerFotosChegadaFrota10b: vi.fn(async () => []), lerRelatosFrota10c: vi.fn(async () => []), lerChecklistFrota10a: vi.fn(async () => null),
  lerPainelFrota10a: vi.fn(async () => []),
  lerRecusasFrota10e: vi.fn(async () => []),
  lerAtencaoFrota10a: vi.fn(async () => [
    { veiculo_id: 1, nome: "Munck 01", texto: "Seguro vencido", tipo: "documento", gravidade: "vencido" },
    { veiculo_id: 2, nome: "Munck 02", texto: "Troca de óleo", tipo: "plano", gravidade: "breve" },
  ]), requireFrota10a: vi.fn(),
}));
import FichaFrotaPage from "@/app/(02_SISTEMA)/frota/[id]/page";
import ModelosFrotaPage from "@/app/(02_SISTEMA)/frota/modelos/page";
import FrotaPage from "@/app/(02_SISTEMA)/frota/page";
import ItensFrotaPage from "@/app/(02_SISTEMA)/frota/itens/page";
import CondutoresPage from "@/app/(02_SISTEMA)/frota/condutores/page";
import { lerFichaFrota10a, lerChecklistFrota10a, lerRecusasFrota10e } from "@/05_ACESSO_A_DADOS/Supabase/frota-10a";
import { executeValidated } from "@/03_FUNCOES_E_LOGICA/executarOperacaoValidada";
import {lerAprovacoesModelo10i} from "@/05_ACESSO_A_DADOS/Supabase/frota-10a";

it("cadastro de CNH não oferece conferência ao administrador nem promete autorização",async()=>{
  render(await CondutoresPage({searchParams:Promise.resolve({funcionario:"12e671f3-3da3-4af9-9032-c23d4a950fd3"})}));
  expect(screen.getByText(/Esta etapa não autoriza dirigir/)).toBeInTheDocument();
  expect(screen.queryByRole("option",{name:"Conferido pelo engenheiro"})).not.toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Consultar treinamentos e ASO"})).toHaveAttribute("href","/treinamentos?funcionario=12e671f3-3da3-4af9-9032-c23d4a950fd3");
  expect(screen.getByLabelText("Validade informada no documento")).toBeRequired();
});
it("engenheiro pode registrar conferência documental sem autorização operacional",async()=>{
  estado.role="engineer";
  render(await CondutoresPage({searchParams:Promise.resolve({funcionario:"12e671f3-3da3-4af9-9032-c23d4a950fd3"})}));
  expect(screen.getByRole("option",{name:"Conferido pelo engenheiro"})).toBeInTheDocument();
  expect(screen.getByText(/não substitui a autorização de condução/)).toBeInTheDocument();
});
it("funcionário inativo conserva histórico sem formulário de CNH",async()=>{
  const {lerCondutores10k}=await import("@/05_ACESSO_A_DADOS/Supabase/frota-10a");
  vi.mocked(lerCondutores10k).mockResolvedValueOnce({hoje:"2026-11-03",funcionarios:[{id:"12e671f3-3da3-4af9-9032-c23d4a950fd3",nome:"Condutor fictício",ativo:false}],historico:[]});
  render(await CondutoresPage({searchParams:Promise.resolve({funcionario:"12e671f3-3da3-4af9-9032-c23d4a950fd3"})}));
  expect(screen.queryByRole("button",{name:"Registrar documento"})).not.toBeInTheDocument();
  expect(screen.getByText(/Funcionário inativo. Histórico/)).toBeInTheDocument();
});

it("ativação só é oferecida na conferência de revisão aprovada ao engenheiro",async()=>{
  estado.role="engineer";
  vi.mocked(lerAprovacoesModelo10i).mockResolvedValueOnce([{revisao:1,em:"2026-11-03T10:00:00Z",parecer:"Parecer fictício",autor:"Engenheiro fictício"}]);
  render(await ModelosFrotaPage({searchParams:Promise.resolve({categoria:"saveiro",conferir:"1"})}));
  expect(screen.getByRole("button",{name:"Ativar modelo para esta categoria"})).toBeInTheDocument();
  expect(screen.getByLabelText("Motivo da ativação")).toBeRequired();
  expect(screen.getByRole("checkbox",{name:/Confirmo a aplicação/})).toBeRequired();
  expect(screen.queryByRole("button",{name:"Registrar aprovação técnica"})).not.toBeInTheDocument();
});

it("aprovação exige conferência completa e só oferece envio ao engenheiro",async()=>{
  const query={categoria:"saveiro",conferir:"1"};
  const {unmount}=render(await ModelosFrotaPage({searchParams:Promise.resolve(query)}));
  expect(screen.queryByRole("button",{name:"Registrar aprovação técnica"})).not.toBeInTheDocument();
  expect(screen.getByText(/A aprovação técnica deve ser registrada/)).toBeInTheDocument();
  unmount(); estado.role="engineer";
  render(await ModelosFrotaPage({searchParams:Promise.resolve(query)}));
  expect(screen.getByRole("button",{name:"Registrar aprovação técnica"})).toBeInTheDocument();
  expect(screen.getByLabelText("Parecer técnico")).toBeRequired();
  expect(screen.getByRole("checkbox",{name:/Revisei as perguntas/})).toBeRequired();
  expect(screen.getByText(/Freios · bloqueio proposto/)).toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Adicionar pergunta"})).not.toBeInTheDocument();
});

it("cadastro permite classificar como Saveiro sem ativar modelo e usa Veículos na navegação",async()=>{
  render(await FichaFrotaPage({params:Promise.resolve({id:"1"}),searchParams:Promise.resolve({aba:"dados"})}));
  expect(screen.getByLabelText("Categoria")).toHaveValue("");
  expect(screen.getByRole("option",{name:"Saveiro / veículo leve"})).toBeInTheDocument();
  expect(screen.getByText(/Se houver modelo aprovado e ativado/)).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Salvar categoria"})).toBeInTheDocument();
  expect(screen.getByRole("link",{name:"← Todos os veículos"})).toHaveAttribute("href", "/frota");
});
import { concluirPlano10a, salvarCaminhao10a, salvarDocumento10a, salvarPlano10a } from "@/app/actions/frota-10a";

const ficha: FichaGestao10a = { veiculo: { id: 1, nome: "Munck 01", placa: "ABC1D23", modelo: null, ano: 2024, situacao: "disponivel", km_atual: 10000, ativo: true }, documentos: [], planos: [], manutencoes: [], viagens: [], checklists: [], eventos: [] };
beforeEach(() => { vi.clearAllMocks(); estado.role = "admin"; estado.novo = true; vi.mocked(lerFichaFrota10a).mockResolvedValue(ficha); });
afterEach(cleanup);
const pagina = (query: { aba?: string; mes?: string; checklist?: string } = {}) => FichaFrotaPage({ params: Promise.resolve({ id: "1" }), searchParams: Promise.resolve(query) });

it("a ficha abre somente o assunto escolhido e fornece links para os demais", async () => {
  render(await pagina({ aba: "documentos" }));
  expect(screen.getByRole("heading", { name: "Documentos e vencimentos" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Manutenção" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Saídas e chegadas" })).not.toBeInTheDocument();
  const abas = screen.getByRole("navigation", { name: "Assuntos do veículo" });
  expect(within(abas).getByRole("link", { name: "Documentos" })).toHaveAttribute("aria-current", "page");
  expect(within(abas).getByRole("link", { name: "Preventivas" })).toHaveAttribute("href", "/frota/1?aba=planos");
  expect(within(abas).getAllByRole("link")).toHaveLength(7);
});

it("o link antigo do mês abre Checklists e a grade, sem a lista de manutenção", async () => {
  const { container } = render(await pagina({ mes: "2026-10" }));
  expect(screen.getByRole("heading", { name: "Checklists" })).toBeInTheDocument();
  expect(container.querySelector("#grade")).toHaveAttribute("open");
  expect(screen.getAllByRole("columnheader")).toHaveLength(32);
  expect(screen.getByRole("link", { name: "← Mês anterior" })).toHaveAttribute("href", "/frota/1?mes=2026-09#grade");
  expect(screen.queryByRole("heading", { name: "Manutenção" })).not.toBeInTheDocument();
});

it("links existentes de checklist continuam selecionando o assunto certo", async () => {
  render(await pagina({ checklist: "17" }));
  expect(lerChecklistFrota10a).toHaveBeenCalledWith(17);
  expect(screen.getByRole("heading", { name: "Checklists" })).toBeInTheDocument();
  expect(screen.getByText("Grade mensal do checklist").closest("details")).not.toHaveAttribute("open");
});

it("um operador não recebe o cadastro ao forçar a aba na URL", async () => {
  estado.role = "collaborator";
  render(await pagina({ aba: "dados" }));
  expect(screen.getByRole("heading", { name: "Manutenção" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Cadastro" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Salvar dados" })).not.toBeInTheDocument();
});

it("conferência mostra o relato original e só oferece confirmação ao responsável com veículo disponível", async () => {
  const relato = { chave: "11111111-1111-4111-8111-111111111111", employee_id: "22222222-2222-4222-8222-222222222222", por: "Motorista fictício", recebido_em: "2026-11-02T10:00:00Z", conferido_em: null, motivo: null, relato: { tipo: "checklist" as const, respostas: [{ codigo: 1, situacao: "N", obs: "Freio antigo" }] } };
  vi.mocked(lerRecusasFrota10e).mockResolvedValueOnce([relato]);
  const view = render(await pagina());
  expect(screen.getByText("Item 1 do relato original: Freio antigo")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Confirmar conferência deste relato" })).toBeInTheDocument();
  view.unmount(); estado.role = "collaborator";
  vi.mocked(lerRecusasFrota10e).mockResolvedValueOnce([relato]);
  const operador = render(await pagina());
  expect(screen.queryByRole("button", { name: "Confirmar conferência deste relato" })).not.toBeInTheDocument();
  operador.unmount(); estado.role = "admin";
  vi.mocked(lerFichaFrota10a).mockResolvedValueOnce({ ...ficha, veiculo: { ...ficha.veiculo, situacao: "nao_liberado" } });
  vi.mocked(lerRecusasFrota10e).mockResolvedValueOnce([relato]);
  const bloqueado = render(await pagina());
  expect(screen.queryByRole("button", { name: "Confirmar conferência deste relato" })).not.toBeInTheDocument();
  bloqueado.unmount();
  vi.mocked(lerFichaFrota10a).mockResolvedValueOnce({ ...ficha, veiculo: { ...ficha.veiculo, ativo: false } });
  vi.mocked(lerRecusasFrota10e).mockResolvedValueOnce([relato]);
  render(await pagina());
  expect(screen.queryByRole("button", { name: "Confirmar conferência deste relato" })).not.toBeInTheDocument();
});

it("os alertas levam ao assunto correspondente e o cadastro só abre quando solicitado", async () => {
  const { unmount } = render(await FrotaPage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: /Seguro vencido/ })).toHaveAttribute("href", "/frota/1?aba=documentos");
  expect(screen.getByRole("link", { name: /Troca de óleo/ })).toHaveAttribute("href", "/frota/2?aba=planos");
  expect(screen.queryByRole("button", { name: "Cadastrar" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "+ Cadastrar veículo" })).toHaveAttribute("href","/frota?novo=1");
  unmount();
  render(await FrotaPage({ searchParams: Promise.resolve({ novo: "1" }) }));
  expect(screen.getByRole("button", { name: "Cadastrar" })).toBeVisible();
  expect(screen.getByRole("link",{name:"Cancelar cadastro"})).toHaveAttribute("href","/frota");
  expect(screen.getByRole("heading",{name:"Cadastrar veículo"}).compareDocumentPosition(screen.getByRole("heading",{name:"Atenção na frota"})) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it("a configuração de cada item começa recolhida, mas mantém os campos editáveis", async () => {
  render(await ItensFrotaPage({ searchParams: Promise.resolve({}) }));
  const item = screen.getByText("1. Freios").closest("details")!;
  expect(item).not.toHaveAttribute("open");
  fireEvent.click(within(item).getByText("Editar"));
  expect(item).toHaveAttribute("open");
  expect(within(item).getByRole("textbox", { name: "1. Nome" })).toHaveValue("Freios");
  expect(within(item).getByRole("checkbox", { name: "Crítico (bloqueia o veículo)" })).toBeChecked();
});

it("o gate de recursos novos continua protegendo as telas", async () => {
  estado.novo = false;
  await expect(pagina()).rejects.toThrow("404");
  await expect(FrotaPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("404");
  expect(lerFichaFrota10a).not.toHaveBeenCalled();
});

it("salvar um assunto mantém o usuário na mesma aba", async () => {
  for (const [action, aba] of [[salvarDocumento10a, "documentos"], [salvarPlano10a, "planos"], [concluirPlano10a, "planos"], [salvarCaminhao10a, "dados"]] as const) {
    await action(undefined, new FormData());
    const config = vi.mocked(executeValidated).mock.calls.at(-1)![0];
    const destination = config.destination as (data: { id: number; veiculoId: number }) => string;
    expect(destination({ id: 1, veiculoId: 1 })).toBe(`/frota/1?ok=1&aba=${aba}`);
  }
});

it("mostra o relato do período e o serviço registrado na ordem encerrada", async () => {
  const { lerRelatosFrota10c, lerComprovantesOs10m } = await import("@/05_ACESSO_A_DADOS/Supabase/frota-10a");
  vi.mocked(lerFichaFrota10a).mockResolvedValueOnce({ ...ficha, manutencoes: [{
    id: 81, tipo: "corretiva", descricao: "Freio", origem: "chegada", status: "concluida", bloqueia: true,
    aberta_em: "2026-11-01T08:00:00Z", enviada_em: "2026-11-01T10:00:00Z", concluida_em: "2026-11-02T10:00:00Z",
    previsao: null, oficina: "Oficina teste", km: 10001, custo: 80, obs: "Pastilhas trocadas"
  }] });
  vi.mocked(lerComprovantesOs10m).mockResolvedValueOnce([
    { ordem: 81, foto: "11111111-1111-4111-a111-111111111111", em: "2026-11-01T10:00:00Z", autor: "Oficina 81" },
    { ordem: 82, foto: "22222222-2222-4222-a222-222222222222", em: "2026-11-01T10:00:00Z", autor: "Oficina 82" }
  ]);
  vi.mocked(lerRelatosFrota10c).mockResolvedValueOnce(relatosGestao10c.parse([{ manutencao_id: 81, relatos: [{
    tipo: "chegada", quando: "2026-11-01T08:00:00Z", por: "Motorista teste", problema: "Ruído ao frear", foto: null, itens: null
  }] }]));
  render(await pagina());
  const ordem = screen.getByText("OS 81").closest("tr")!;
  expect(within(ordem).getByText("Abrir foto do reparo")).toHaveAttribute("href", "/frota/foto/11111111-1111-4111-a111-111111111111");
  expect(ordem).not.toHaveTextContent("Oficina 82");
  expect(within(ordem).getByText("Ruído ao frear")).toBeInTheDocument();
  expect(within(ordem).getByText(/Serviço registrado · Pastilhas trocadas/)).toBeInTheDocument();
});

it("distingue os responsáveis pela conclusão e pela liberação do veículo", async () => {
  vi.mocked(lerFichaFrota10a).mockResolvedValueOnce({ ...ficha, eventos: [
    { tipo: "liberado", em: "2026-11-02T12:00:00Z", pessoa: "Gestora teste", texto: "Freio conferido" },
    { tipo: "manutencao_concluida", em: "2026-11-02T11:00:00Z", pessoa: "Responsável teste", texto: "Troca de pastilhas" }
  ] });
  render(await pagina());
  expect(screen.getByText("Liberação pela Gestão").closest("li")).toHaveTextContent("Gestora teste");
  expect(screen.getByText("Conclusão de serviço").closest("li")).toHaveTextContent("Responsável teste");
});
