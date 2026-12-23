import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  FileText,
  Loader2,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import editaisData from './config/editais.json';
import generosData from './config/generos.json';
import { EXEMPLOS_POR_BANCA } from './data/exemplos';
import { calcularMetricasTexto } from './utils/textMetrics';
import { getBancaTheme } from './utils/bancaTheme';
import {
  carregarHistorico,
  excluirDoHistorico,
  salvarNoHistorico,
} from './utils/historicoStorage';
import {
  carregarRascunho,
  limparRascunho,
  salvarRascunho,
} from './utils/rascunhoStorage';
import BancaSelector from './components/BancaSelector';
import PropostaForm from './components/PropostaForm';
import RedacaoEditor from './components/RedacaoEditor';
import CronometroProva from './components/CronometroProva';
import { BotaoRepeticoes, PainelRepeticoes } from './components/DetectorRepeticoes';
import GuiaRapidoDrawer from './components/GuiaRapidoDrawer';
import TemasProntosModal from './components/TemasProntosModal';
import CorrecaoLoading from './components/CorrecaoLoading';
import ResultadoCorrecao from './components/ResultadoCorrecao';
import HistoricoView from './components/HistoricoView';
import Footer from './components/Footer';

const BANCAS_LIST = Object.values(editaisData.bancas);
const THEME_STORAGE_KEY = 'theme_v2';
const FETCH_TIMEOUT_MS = 58_000;
const CONDICOES_VAZIAS = {
  papelSocial: '',
  destinatario: '',
  veiculo: '',
  assinatura: '',
};

function obterTemaInicial() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function encontrarGeneroIdPorNome(nome, fallbackId) {
  if (!nome) return fallbackId;
  const alvo = nome.trim().toLowerCase();
  const encontrado = Object.values(generosData.generos).find(
    (g) => g.id.toLowerCase() === alvo || g.nome.toLowerCase() === alvo
  );
  return encontrado ? encontrado.id : fallbackId;
}

function rolarTopo() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatarHoraCurta(iso) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function App() {
  const rascunhoInicialRef = useRef(undefined);
  if (rascunhoInicialRef.current === undefined) {
    rascunhoInicialRef.current = carregarRascunho();
  }
  const rascunhoInicial = rascunhoInicialRef.current;

  const [temaVisual, setTemaVisual] = useState(obterTemaInicial);
  const [abaAtiva, setAbaAtiva] = useState('corretor');
  const [etapa, setEtapa] = useState(1); // 1: Tema | 2: Redação | 3: Correção
  const [propostaPainelAberto, setPropostaPainelAberto] = useState(false);

  const [historico, setHistorico] = useState(() => carregarHistorico());

  const bancaInicialId =
    rascunhoInicial?.bancaId && editaisData.bancas[rascunhoInicial.bancaId]
      ? rascunhoInicial.bancaId
      : BANCAS_LIST[0].id;

  const [bancaId, setBancaId] = useState(bancaInicialId);
  const banca = editaisData.bancas[bancaId];
  const bancaTheme = getBancaTheme(bancaId);

  const [tema, setTema] = useState(rascunhoInicial?.tema || '');
  const [textosApoio, setTextosApoio] = useState(rascunhoInicial?.textosApoio || '');
  const [generoId, setGeneroId] = useState(
    rascunhoInicial?.generoId && generosData.generos[rascunhoInicial.generoId]
      ? rascunhoInicial.generoId
      : editaisData.bancas[bancaInicialId].generos_ids[0]
  );
  const [generoPersonalizado, setGeneroPersonalizado] = useState(
    rascunhoInicial?.generoPersonalizado || ''
  );
  const [condicoes, setCondicoes] = useState({
    ...CONDICOES_VAZIAS,
    ...(rascunhoInicial?.condicoes || {}),
  });
  const [titulo, setTitulo] = useState(rascunhoInicial?.titulo || '');
  const [redacao, setRedacao] = useState(rascunhoInicial?.redacao || '');
  const [linhasFolha, setLinhasFolha] = useState(0);
  const [rascunhoSalvoEm, setRascunhoSalvoEm] = useState(rascunhoInicial?.atualizadoEm || null);

  const [modalTemasAberto, setModalTemasAberto] = useState(false);
  const [temaProntoAtivo, setTemaProntoAtivo] = useState(null);
  const [avisoExemplo, setAvisoExemplo] = useState(null);
  const [repeticoesAberto, setRepeticoesAberto] = useState(false);
  const [guiaAberto, setGuiaAberto] = useState(false);
  const [correcaoAnterior, setCorrecaoAnterior] = useState(null);

  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);
  const [erroApi, setErroApi] = useState(null);
  const [relatorioAtivo, setRelatorioAtivo] = useState(null);

  const abortControllerRef = useRef(null);
  const motivoAbortRef = useRef(null);

  const generoConfig =
    generosData.generos[generoId] || generosData.generos[banca.generos_ids[0]];
  const generoExibicao =
    generoConfig.id === 'outro'
      ? generoPersonalizado.trim() || 'Outro gênero (personalizado)'
      : generoConfig.nome;

  useEffect(() => {
    const root = document.documentElement;
    if (temaVisual === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, temaVisual);
    } catch {
      // ignore
    }
  }, [temaVisual]);

  // Auto-save do rascunho no localStorage com debounce de ~1s
  useEffect(() => {
    const temConteudo =
      tema.trim() ||
      textosApoio.trim() ||
      titulo.trim() ||
      redacao.trim() ||
      generoPersonalizado.trim() ||
      Object.values(condicoes).some((v) => v && v.trim());

    if (!temConteudo) return;

    const timer = window.setTimeout(() => {
      const salvoEm = salvarRascunho({
        bancaId,
        generoId,
        generoPersonalizado,
        tema,
        textosApoio,
        condicoes,
        titulo,
        redacao,
      });
      if (salvoEm) setRascunhoSalvoEm(salvoEm);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [bancaId, generoId, generoPersonalizado, tema, textosApoio, condicoes, titulo, redacao]);

  function alternarTemaVisual() {
    setTemaVisual((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleSelectBanca(novoId) {
    if (carregando) return;
    const novaBanca = editaisData.bancas[novoId];
    setBancaId(novoId);
    setGeneroId(novaBanca.generos_ids[0]);
    setGeneroPersonalizado('');
    setTemaProntoAtivo(null);
    setCorrecaoAnterior(null);
    setErros({});
    setErroApi(null);
  }

  function handleCondicaoChange(campo, valor) {
    setCondicoes((prev) => ({ ...prev, [campo]: valor }));
  }

  function handleSelecionarTemaPronto(itemTema) {
    setTema(itemTema.recorteTematico);
    setTextosApoio(itemTema.textosApoio || '');
    if (itemTema.genero) {
      setGeneroId(encontrarGeneroIdPorNome(itemTema.genero, banca.generos_ids[0]));
      setGeneroPersonalizado('');
    }
    if (banca.exige_condicoes_producao && itemTema.condicoesProducao) {
      setCondicoes({ ...CONDICOES_VAZIAS, ...itemTema.condicoesProducao });
    } else {
      setCondicoes(CONDICOES_VAZIAS);
    }
    setTemaProntoAtivo(itemTema);
    setCorrecaoAnterior(null);
    setErros((prev) => ({ ...prev, tema: undefined }));
    setErroApi(null);
  }

  function handleLimparTemaPronto() {
    setTemaProntoAtivo(null);
    setCorrecaoAnterior(null);
    setTema('');
    setTextosApoio('');
    setCondicoes(CONDICOES_VAZIAS);
  }

  function handlePreencherExemplo() {
    if (carregando) return;
    const exemplo = EXEMPLOS_POR_BANCA[bancaId];
    if (!exemplo) return;

    setTema(exemplo.tema);
    setTextosApoio(exemplo.textosApoio);
    setGeneroId(exemplo.generoId || encontrarGeneroIdPorNome(exemplo.genero, banca.generos_ids[0]));
    setGeneroPersonalizado('');
    setCondicoes({ ...CONDICOES_VAZIAS, ...exemplo.condicoes });
    setTitulo(exemplo.titulo);
    setRedacao(exemplo.redacao);
    setTemaProntoAtivo(null);
    setCorrecaoAnterior(null);
    setErros({});
    setErroApi(null);
    setAvisoExemplo(`Exemplo completo da banca ${banca.nome} carregado (tema, proposta e redação prontos).`);
    setAbaAtiva('corretor');
    setEtapa(2);
    rolarTopo();
  }

  function validarEtapa1() {
    const novosErros = {};
    if (!tema.trim()) {
      novosErros.tema = 'Escolha um tema pronto ou digite seu próprio tema para começar.';
    }
    if (generoConfig.id === 'outro' && !generoPersonalizado.trim()) {
      novosErros.generoPersonalizado = 'Informe o nome do gênero textual personalizado.';
    }
    setErros((prev) => ({ ...prev, ...novosErros }));
    return Object.keys(novosErros).length === 0;
  }

  function irParaEtapa(destino) {
    if (carregando) return;
    if (destino === 1) {
      setAbaAtiva('corretor');
      setEtapa(1);
      setPropostaPainelAberto(false);
      rolarTopo();
      return;
    }
    if (destino === 2) {
      if (!validarEtapa1()) return;
      setAbaAtiva('corretor');
      setEtapa(2);
      setPropostaPainelAberto(false);
      rolarTopo();
      return;
    }
    if (destino === 3 && relatorioAtivo) {
      setAbaAtiva('corretor');
      setEtapa(3);
      rolarTopo();
    }
  }

  async function executarCorrecao() {
    const novosErros = {};
    if (!tema.trim()) {
      novosErros.tema = 'Informe o tema ou a proposta da redação antes de corrigir.';
    }
    if (!redacao.trim()) {
      novosErros.redacao = 'Digite ou cole o texto da sua redação para iniciar a correção.';
    }
    if (generoConfig.id === 'outro' && !generoPersonalizado.trim()) {
      novosErros.generoPersonalizado = 'Informe o nome do gênero textual personalizado.';
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      if (novosErros.tema || novosErros.generoPersonalizado) {
        setEtapa(1);
      }
      return;
    }

    const metricas = calcularMetricasTexto(redacao);
    const payload = {
      banca: banca.id,
      tema: tema.trim(),
      textosApoio: textosApoio.trim(),
      genero: generoConfig.id,
      generoPersonalizado: generoConfig.id === 'outro' ? generoPersonalizado.trim() : '',
      condicoesProducao:
        banca.exige_condicoes_producao && generoConfig.exigeCondicoesProducao !== false
          ? condicoes
          : null,
      titulo: titulo.trim(),
      texto: redacao.trim(),
      linhasEstimadas: linhasFolha > 0 ? linhasFolha : metricas.linhasEstimadas,
    };

    setCarregando(true);
    setErroApi(null);
    setEtapa(3);
    rolarTopo();

    const controller = new AbortController();
    abortControllerRef.current = controller;
    motivoAbortRef.current = null;

    const timeoutId = window.setTimeout(() => {
      motivoAbortRef.current = 'timeout';
      controller.abort();
    }, FETCH_TIMEOUT_MS);

    try {
      const response = await fetch('/api/corrigir', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const mensagem =
          data?.erro ||
          `Não foi possível concluir a correção (erro HTTP ${response.status}). Tente novamente em instantes.`;
        throw new Error(mensagem);
      }

      let evolucaoAnterior = null;
      if (
        correcaoAnterior &&
        correcaoAnterior.banca === payload.banca &&
        correcaoAnterior.tema === payload.tema
      ) {
        const notaAnt = Number(correcaoAnterior.notaTotal ?? 0);
        const notaAtu = Number(data.nota_total ?? 0);
        const diffTotal = Number((notaAtu - notaAnt).toFixed(1));
        const mapaAnt = new Map(
          (correcaoAnterior.criterios || []).map((c) => [c.id, Number(c.nota_obtida ?? 0)])
        );
        const criteriosDiff = (data.competencias || [])
          .map((c) => {
            const antVal = mapaAnt.get(c.id);
            if (typeof antVal !== 'number') return null;
            const delta = Number((Number(c.nota_obtida ?? 0) - antVal).toFixed(1));
            if (delta === 0) return null;
            return {
              id: c.id,
              delta,
              notaAnterior: antVal,
              notaAtual: Number(c.nota_obtida ?? 0),
            };
          })
          .filter(Boolean);

        evolucaoAnterior = {
          notaAnterior: notaAnt,
          notaAtual: notaAtu,
          notaMaxima: Number(data.nota_maxima ?? correcaoAnterior.notaMaxima ?? 0),
          diferencaTotal: diffTotal,
          criteriosDiff,
        };
      }

      const { item, historico: novoHistorico } = salvarNoHistorico({
        banca: payload.banca,
        tema: payload.tema,
        textosApoio: payload.textosApoio,
        genero: generoExibicao,
        condicoesProducao: payload.condicoesProducao,
        titulo: payload.titulo,
        texto: payload.texto,
        linhasEstimadas: payload.linhasEstimadas,
        resultado: data,
        evolucaoAnterior,
      });

      setHistorico(novoHistorico);
      setRelatorioAtivo(item);
      setCorrecaoAnterior(null);
      setAbaAtiva('corretor');
      setEtapa(3);
      rolarTopo();
    } catch (erro) {
      setEtapa(2);
      if (erro?.name === 'AbortError') {
        if (motivoAbortRef.current === 'manual') {
          setErroApi(null);
        } else {
          setErroApi(
            'A correção demorou mais do que o esperado devido à instabilidade da IA. Tente novamente em instantes.'
          );
        }
      } else {
        const mensagem =
          erro instanceof TypeError
            ? 'Falha de conexão com o servidor. Verifique sua internet ou se o servidor local está em execução e tente novamente.'
            : erro.message || 'Ocorreu um erro inesperado ao corrigir a redação.';
        setErroApi(mensagem);
      }
    } finally {
      window.clearTimeout(timeoutId);
      abortControllerRef.current = null;
      motivoAbortRef.current = null;
      setCarregando(false);
    }
  }

  function handleCancelarCorrecao() {
    if (abortControllerRef.current) {
      motivoAbortRef.current = 'manual';
      abortControllerRef.current.abort();
    }
  }

  function handleEditarNovamente() {
    if (relatorioAtivo) {
      const res = relatorioAtivo.resultado;
      if (res) {
        setCorrecaoAnterior({
          banca: relatorioAtivo.banca,
          tema: (relatorioAtivo.tema || '').trim(),
          notaTotal: res.nota_total,
          notaMaxima: res.nota_maxima,
          percentual:
            res.nota_maxima > 0 ? Math.round((res.nota_total / res.nota_maxima) * 100) : 0,
          criterios: (res.competencias || []).map((c) => ({
            id: c.id,
            nota_obtida: c.nota_obtida,
            nota_maxima: c.nota_maxima,
          })),
        });
      }
      carregarItemNoEditor(relatorioAtivo, 2);
    } else {
      setAbaAtiva('corretor');
      setEtapa(2);
      setErroApi(null);
      rolarTopo();
    }
  }

  function handleNovaRedacao() {
    limparRascunho();
    setRascunhoSalvoEm(null);
    setAvisoExemplo(null);
    setCorrecaoAnterior(null);
    setRepeticoesAberto(false);
    setGuiaAberto(false);
    setTema('');
    setTextosApoio('');
    setGeneroId(banca.generos_ids[0]);
    setGeneroPersonalizado('');
    setCondicoes(CONDICOES_VAZIAS);
    setTitulo('');
    setRedacao('');
    setLinhasFolha(0);
    setTemaProntoAtivo(null);
    setErros({});
    setErroApi(null);
    setRelatorioAtivo(null);
    setAbaAtiva('corretor');
    setEtapa(1);
    rolarTopo();
  }

  function carregarItemNoEditor(item, etapaDestino = 2) {
    const bancaAlvo = editaisData.bancas[item.banca] || BANCAS_LIST[0];
    setBancaId(bancaAlvo.id);
    setTema(item.tema || '');
    setTextosApoio(item.textosApoio || '');
    const idEncontrado = encontrarGeneroIdPorNome(item.genero, null);
    if (idEncontrado) {
      setGeneroId(idEncontrado);
      setGeneroPersonalizado('');
    } else if (item.genero) {
      setGeneroId('outro');
      setGeneroPersonalizado(item.genero);
    } else {
      setGeneroId(bancaAlvo.generos_ids[0]);
      setGeneroPersonalizado('');
    }
    setCondicoes({ ...CONDICOES_VAZIAS, ...(item.condicoesProducao || {}) });
    setTitulo(item.titulo || '');
    setRedacao(item.texto || '');
    setTemaProntoAtivo(null);
    setErros({});
    setErroApi(null);
    setAbaAtiva('corretor');
    setEtapa(etapaDestino);
    rolarTopo();
  }

  function handleAbrirRelatorioHistorico(item) {
    setRelatorioAtivo(item);
    setAbaAtiva('corretor');
    setEtapa(3);
    rolarTopo();
  }

  function handleExcluirItemHistorico(id) {
    const atualizado = excluirDoHistorico(id);
    setHistorico(atualizado);
    if (relatorioAtivo?.id === id) {
      setRelatorioAtivo(null);
      if (etapa === 3) setEtapa(1);
    }
  }

  function handleVoltarInicio() {
    if (carregando) return;
    setAbaAtiva('corretor');
    setEtapa(1);
    setErroApi(null);
    rolarTopo();
  }

  function handleAbrirProgresso() {
    if (carregando) return;
    setAbaAtiva('historico');
    rolarTopo();
  }

  const podeIrEtapa2 = tema.trim().length > 0;
  const podeIrEtapa3 = Boolean(relatorioAtivo);
  const etapasStepper = [
    { num: 1, label: 'Tema', liberada: true },
    { num: 2, label: 'Redação', liberada: podeIrEtapa2 },
    { num: 3, label: 'Correção', liberada: podeIrEtapa3 },
  ];

  return (
    <div className="print-reset-container flex min-h-screen flex-col overflow-x-clip bg-[#F8FAFC] text-[#0F172A] transition-colors duration-150 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Header de Plataforma EdTech */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/90">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
          {/* Esquerda: Marca em Azul Royal */}
          <button
            type="button"
            onClick={handleVoltarInicio}
            disabled={carregando}
            title="Voltar para o início"
            className="flex min-w-0 items-center gap-2 text-left transition hover:opacity-85 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none sm:gap-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm shadow-blue-600/20 sm:h-9 sm:w-9">
              <FileText className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
                Corretor de Redações
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                ENEM • UNESPAR • UEM
              </span>
            </div>
          </button>

          {/* Centro: Stepper visual moderno (desktop) */}
          {abaAtiva === 'corretor' && (
            <nav aria-label="Etapas do estudo" className="hidden items-center gap-2 md:flex">
              {etapasStepper.map((step, idx) => {
                const ativa = etapa === step.num;
                const concluida = etapa > step.num;

                return (
                  <div key={step.num} className="flex items-center gap-2">
                    {idx > 0 && (
                      <span
                        className={`h-px w-5 ${
                          concluida || ativa ? 'bg-blue-300 dark:bg-blue-500/40' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <button
                      type="button"
                      disabled={carregando || !step.liberada}
                      onClick={() => irParaEtapa(step.num)}
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                        ativa
                          ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300'
                          : concluida
                            ? 'text-slate-700 hover:bg-slate-100 cursor-pointer dark:text-slate-300 dark:hover:bg-slate-800'
                            : step.liberada
                              ? 'text-slate-500 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:text-slate-200'
                              : 'text-slate-300 cursor-not-allowed dark:text-slate-600'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                          concluida
                            ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                            : ativa
                              ? 'bg-[#2563EB] text-white dark:bg-blue-500'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {concluida ? <Check className="h-3 w-3 stroke-[3]" /> : step.num}
                      </span>
                      <span>{step.label}</span>
                    </button>
                  </div>
                );
              })}
            </nav>
          )}

          {/* Direita: Meu Progresso + Claro/Escuro */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={carregando}
              onClick={abaAtiva === 'historico' ? handleVoltarInicio : handleAbrirProgresso}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 sm:px-3 ${
                abaAtiva === 'historico'
                  ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-blue-300 hover:text-[#2563EB] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:text-blue-300'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Meu Progresso</span>
              <span className="sm:hidden">Progresso</span>
              {historico.length > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    abaAtiva === 'historico'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                  }`}
                >
                  {historico.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={alternarTemaVisual}
              aria-label={temaVisual === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={temaVisual === 'dark' ? 'Modo claro' : 'Modo escuro'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:border-slate-300 hover:text-slate-900 cursor-pointer sm:h-8.5 sm:w-8.5 dark:border-slate-800 dark:bg-[#111827] dark:text-amber-400 dark:hover:border-slate-700"
            >
              {temaVisual === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Stepper mobile clicável (< 768px) */}
        {abaAtiva === 'corretor' && (
          <nav
            aria-label="Etapas do estudo (mobile)"
            className="border-t border-slate-100 px-3 py-1.5 md:hidden dark:border-slate-800/80"
          >
            <div className="mx-auto grid max-w-5xl grid-cols-3 gap-1">
              {etapasStepper.map((step) => {
                const ativa = etapa === step.num;
                const concluida = etapa > step.num;
                return (
                  <button
                    key={step.num}
                    type="button"
                    disabled={carregando || !step.liberada}
                    onClick={() => irParaEtapa(step.num)}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                      ativa
                        ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300'
                        : concluida
                          ? 'text-slate-700 hover:bg-slate-100 cursor-pointer dark:text-slate-300 dark:hover:bg-slate-800'
                          : step.liberada
                            ? 'text-slate-500 hover:bg-slate-100 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800'
                            : 'text-slate-300 cursor-not-allowed dark:text-slate-600'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        concluida
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                          : ativa
                            ? 'bg-[#2563EB] text-white dark:bg-blue-500'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {concluida ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : step.num}
                    </span>
                    <span className="truncate">{step.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Conteúdo principal */}
      <main className="print-reset-container mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {abaAtiva === 'historico' ? (
          <div className="mx-auto max-w-4xl">
            <HistoricoView
              historico={historico}
              onAbrirRelatorio={handleAbrirRelatorioHistorico}
              onReutilizarNoEditor={(item) => carregarItemNoEditor(item, 2)}
              onExcluirItem={handleExcluirItemHistorico}
              onIrParaEditor={handleVoltarInicio}
            />
          </div>
        ) : etapa === 1 ? (
          /* ETAPA 1 — HUB INICIAL (max-w-5xl) */
          <div className="space-y-6">
            {/* Topo acolhedor com resumo pessoal */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Qual redação vamos treinar hoje?
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Selecione sua banca, escolha um tema pronto ou cole sua própria proposta.
                </p>
              </div>

              {historico.length > 0 && (
                <button
                  type="button"
                  onClick={handleAbrirProgresso}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-2xs transition hover:border-blue-300 hover:text-[#2563EB] cursor-pointer dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:text-blue-300"
                >
                  <TrendingUp className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">{historico.length}</strong>{' '}
                    {historico.length === 1 ? 'redação corrigida' : 'redações corrigidas'}
                  </span>
                  <span className="text-[#2563EB] dark:text-blue-400">Ver histórico →</span>
                </button>
              )}
            </div>

            {/* Cards das Bancas */}
            <BancaSelector
              bancas={BANCAS_LIST}
              bancaSelecionada={banca}
              onSelect={handleSelectBanca}
            />

            {/* Gênero inteligente + Cards de temas prontos + Tema personalizado */}
            <PropostaForm
              banca={banca}
              tema={tema}
              onTemaChange={(v) => {
                setTema(v);
                if (temaProntoAtivo) setTemaProntoAtivo(null);
                if (correcaoAnterior && v.trim() !== correcaoAnterior.tema) {
                  setCorrecaoAnterior(null);
                }
                if (erros.tema) setErros((prev) => ({ ...prev, tema: undefined }));
              }}
              textosApoio={textosApoio}
              onTextosApoioChange={setTextosApoio}
              generoId={generoId}
              onGeneroIdChange={(novoGeneroId) => {
                setGeneroId(novoGeneroId);
                if (erros.generoPersonalizado) {
                  setErros((prev) => ({ ...prev, generoPersonalizado: undefined }));
                }
              }}
              generoPersonalizado={generoPersonalizado}
              onGeneroPersonalizadoChange={(v) => {
                setGeneroPersonalizado(v);
                if (erros.generoPersonalizado) {
                  setErros((prev) => ({ ...prev, generoPersonalizado: undefined }));
                }
              }}
              condicoes={condicoes}
              onCondicaoChange={handleCondicaoChange}
              temaProntoAtivo={temaProntoAtivo}
              onSelecionarTemaPronto={handleSelecionarTemaPronto}
              onAbrirTemasProntos={() => setModalTemasAberto(true)}
              onLimparTemaPronto={handleLimparTemaPronto}
              erros={erros}
            />

            {/* Barra final de ação */}
            <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handlePreencherExemplo}
                className="text-center text-xs font-medium text-slate-500 underline-offset-4 transition hover:text-[#2563EB] hover:underline cursor-pointer sm:text-left dark:text-slate-400 dark:hover:text-blue-400"
              >
                Preencher exemplo completo ({banca.nome})
              </button>

              <button
                type="button"
                onClick={() => irParaEtapa(2)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] active:scale-[0.99] cursor-pointer dark:bg-blue-500 dark:hover:bg-blue-400"
              >
                <span>Ir para a folha de redação</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : etapa === 2 ? (
          /* ETAPA 2 — ESTÚDIO DE ESCRITA (max-w-4xl) */
          <div className="mx-auto max-w-4xl space-y-5">
            {/* Barra de contexto acima da folha (2 linhas organizadas no mobile, tema sempre visível) */}
            <div className="mx-auto max-w-[700px] space-y-2.5">
              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4 dark:border-slate-800 dark:bg-[#111827]">
                {/* Linha 1: Voltar + Banca + Ver proposta e critérios */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => irParaEtapa(1)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Voltar</span>
                    </button>

                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${bancaTheme.badge}`}>
                      {banca.nome}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPropostaPainelAberto((prev) => !prev)}
                    aria-expanded={propostaPainelAberto}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-100 cursor-pointer dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Ver proposta e critérios</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${propostaPainelAberto ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                {/* Tema ativo sempre visível no mobile e desktop */}
                <div className="rounded-xl bg-slate-50/80 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                  <span className="font-semibold text-slate-900 dark:text-white">Tema: </span>
                  <span>{tema}</span>
                </div>

                {/* Linha 2: Ferramentas auxiliares (Cronômetro, Repetições, Guia de conectivos) */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <CronometroProva />

                  <BotaoRepeticoes
                    texto={redacao}
                    aberto={repeticoesAberto}
                    onToggle={() => setRepeticoesAberto((prev) => !prev)}
                  />

                  <button
                    type="button"
                    onClick={() => setGuiaAberto(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-[#2563EB] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:text-blue-300"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Guia de conectivos</span>
                  </button>
                </div>
              </div>

              <PainelRepeticoes
                texto={redacao}
                aberto={repeticoesAberto}
                onFechar={() => setRepeticoesAberto(false)}
              />

              {rascunhoSalvoEm && (
                <div className="flex items-center justify-end px-1 text-[11px] text-slate-400 dark:text-slate-500">
                  <span>Rascunho salvo automaticamente às {formatarHoraCurta(rascunhoSalvoEm)}</span>
                </div>
              )}

              {/* Painel expansível rolável (max-h-[70dvh]) sem sair da folha */}
              {propostaPainelAberto && (
                <div className="flex max-h-[70dvh] flex-col overflow-hidden rounded-2xl border border-blue-200/80 bg-white shadow-md dark:border-blue-500/30 dark:bg-[#111827]">
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${bancaTheme.badge}`}>
                        {banca.nome}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        Proposta e critérios ({generoExibicao})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPropostaPainelAberto(false)}
                      aria-label="Fechar proposta"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <X className="h-3.5 w-3.5" />
                      Fechar
                    </button>
                  </div>

                  <div className="space-y-3 overflow-y-auto p-4 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="mb-1 block font-bold text-slate-900 dark:text-white">
                        Comando da proposta:
                      </span>
                      <p className="leading-relaxed">{tema}</p>
                    </div>

                    {textosApoio.trim() && (
                      <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
                        <span className="mb-1 block font-bold text-slate-900 dark:text-white">
                          Textos de apoio:
                        </span>
                        <p className="whitespace-pre-wrap leading-relaxed">{textosApoio}</p>
                      </div>
                    )}

                    {banca.exige_condicoes_producao &&
                      Object.values(condicoes).some((v) => v && v.trim()) && (
                        <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <span className="mb-1 block font-bold text-slate-900 dark:text-white">
                            Condições de produção:
                          </span>
                          <ul className="space-y-1">
                            {condicoes.papelSocial && (
                              <li><strong>Quem escreve:</strong> {condicoes.papelSocial}</li>
                            )}
                            {condicoes.destinatario && (
                              <li><strong>Destinatário:</strong> {condicoes.destinatario}</li>
                            )}
                            {condicoes.veiculo && (
                              <li><strong>Veículo:</strong> {condicoes.veiculo}</li>
                            )}
                            {condicoes.assinatura && (
                              <li><strong>Assinatura:</strong> {condicoes.assinatura}</li>
                            )}
                          </ul>
                        </div>
                      )}

                    <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <span className="mb-1.5 block font-bold text-slate-900 dark:text-white">
                        Checklist do gênero ({generoExibicao}):
                      </span>
                      <ul className="space-y-1.5">
                        {generoConfig.checklistEstrutural.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Aviso sutil ao carregar exemplo completo */}
            {avisoExemplo && (
              <div
                role="status"
                className="mx-auto flex max-w-[700px] items-center justify-between gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF] px-3.5 py-2.5 text-xs text-blue-900 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
                  <span>{avisoExemplo}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAvisoExemplo(null)}
                  aria-label="Fechar aviso"
                  className="rounded p-0.5 text-blue-600 hover:bg-blue-100 cursor-pointer dark:text-blue-300 dark:hover:bg-blue-500/20"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Erro da API preservando o texto */}
            {erroApi && (
              <div
                role="alert"
                className="mx-auto flex max-w-[700px] flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 sm:flex-row sm:items-center dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{erroApi}</span>
                </div>
                <button
                  type="button"
                  onClick={executarCorrecao}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white transition hover:bg-red-700 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tentar novamente
                </button>
              </div>
            )}

            {/* Folha pautada calibrada + barra inferior + botão Corrigir */}
            <RedacaoEditor
              banca={banca}
              genero={generoExibicao}
              exigeTitulo={Boolean(generoConfig.exigeTitulo)}
              titulo={titulo}
              onTituloChange={setTitulo}
              redacao={redacao}
              onRedacaoChange={(v) => {
                setRedacao(v);
                if (erros.redacao) setErros((prev) => ({ ...prev, redacao: undefined }));
              }}
              onLinhasChange={setLinhasFolha}
              erroRedacao={erros.redacao}
              acaoRodape={
                <button
                  type="button"
                  onClick={executarCorrecao}
                  disabled={carregando}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer sm:w-auto dark:bg-blue-500 dark:hover:bg-blue-400"
                >
                  {carregando ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Corrigindo...
                    </>
                  ) : (
                    <span>Corrigir redação</span>
                  )}
                </button>
              }
            />
          </div>
        ) : (
          /* ETAPA 3 — RESULTADO / CORREÇÃO (max-w-4xl) */
          <div className="mx-auto max-w-4xl">
            {carregando ? (
              <CorrecaoLoading bancaNome={banca.nome} onCancelar={handleCancelarCorrecao} />
            ) : relatorioAtivo ? (
              <ResultadoCorrecao
                resultado={relatorioAtivo.resultado}
                bancaConfig={editaisData.bancas[relatorioAtivo.banca] || banca}
                tema={relatorioAtivo.tema}
                titulo={relatorioAtivo.titulo}
                textoOriginal={relatorioAtivo.texto}
                linhasTexto={relatorioAtivo.linhasEstimadas}
                dataCorrecao={relatorioAtivo.criadoEm}
                evolucaoAnterior={relatorioAtivo.evolucaoAnterior}
                onEditar={handleEditarNovamente}
                onNovaRedacao={handleNovaRedacao}
              />
            ) : null}
          </div>
        )}
      </main>

      {/* Gaveta lateral de Conectivos e Estrutura */}
      <GuiaRapidoDrawer
        aberto={guiaAberto}
        onFechar={() => setGuiaAberto(false)}
        banca={banca}
        generoConfig={generoConfig}
        generoExibicao={generoExibicao}
      />

      {/* Modal completo do Banco de Temas Prontos */}
      <TemasProntosModal
        aberto={modalTemasAberto}
        banca={banca}
        temaAtivoId={temaProntoAtivo?.id}
        onFechar={() => setModalTemasAberto(false)}
        onSelecionarTema={handleSelecionarTemaPronto}
      />

      <Footer />
    </div>
  );
}

export default App;
