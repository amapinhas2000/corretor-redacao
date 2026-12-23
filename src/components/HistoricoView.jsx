import { useMemo, useState } from 'react';
import { Calendar, Eye, FileText, PencilLine, Target, Trash2, TrendingUp } from 'lucide-react';
import { getBancaTheme } from '../utils/bancaTheme';

const FILTROS_BANCA = ['TODAS', 'ENEM', 'UNESPAR', 'UEM'];

function formatarNota(valor, bancaId) {
  const num = Number(valor ?? 0);
  if (bancaId === 'UNESPAR') {
    return Number.isInteger(num) ? String(num) : num.toFixed(1).replace('.', ',');
  }
  return String(Math.round(num));
}

function formatarDataHora(iso) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatarDataCurta(iso) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function calcularPercentual(resultado) {
  if (!resultado || !resultado.nota_maxima) return 0;
  return Math.min(100, Math.max(0, Math.round((resultado.nota_total / resultado.nota_maxima) * 100)));
}

function GraficoEvolucaoSVG({ pontos }) {
  const [ativoIdx, setAtivoIdx] = useState(null);

  if (pontos.length === 0) return null;

  const largura = 680;
  const altura = 200;
  const padEsq = 38;
  const padDir = 24;
  const padTopo = 26;
  const padBase = 32;

  const areaW = largura - padEsq - padDir;
  const areaH = altura - padTopo - padBase;

  const coords = pontos.map((p, idx) => {
    const x =
      pontos.length === 1
        ? padEsq + areaW / 2
        : padEsq + (idx / (pontos.length - 1)) * areaW;
    const y = padTopo + areaH - (p.percentual / 100) * areaH;
    return { ...p, x, y };
  });

  const pathLinha = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const pathArea =
    coords.length > 1
      ? `${pathLinha} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTopo + areaH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTopo + areaH).toFixed(1)} Z`
      : '';

  const linhasGrade = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${largura} ${altura}`}
        className="h-48 w-full min-w-[440px]"
        role="img"
        aria-label="Gráfico de evolução das notas ao longo do tempo"
      >
        <defs>
          <linearGradient id="evolucaoBlueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {linhasGrade.map((val) => {
          const y = padTopo + areaH - (val / 100) * areaH;
          return (
            <g key={val}>
              <line
                x1={padEsq}
                y1={y}
                x2={largura - padDir}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray={val === 0 ? undefined : '4 4'}
                strokeWidth="1"
              />
              <text
                x={padEsq - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-slate-400 text-[10px] dark:fill-slate-500"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {pathArea && <path d={pathArea} fill="url(#evolucaoBlueGrad)" />}

        {coords.length > 1 && (
          <path
            d={pathLinha}
            fill="none"
            className="stroke-[#2563EB] dark:stroke-blue-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const ativo = ativoIdx === idx;
          return (
            <g
              key={c.id}
              onMouseEnter={() => setAtivoIdx(idx)}
              onMouseLeave={() => setAtivoIdx(null)}
              className="cursor-pointer"
            >
              <text
                x={c.x}
                y={Math.max(13, c.y - 10)}
                textAnchor="middle"
                className={`text-[10px] font-semibold ${
                  ativo
                    ? 'fill-[#2563EB] dark:fill-blue-300'
                    : 'fill-slate-600 dark:fill-slate-400'
                }`}
              >
                {c.notaLabel}
              </text>

              <circle
                cx={c.x}
                cy={c.y}
                r={ativo ? 6 : 4.2}
                className="fill-[#2563EB] stroke-white dark:fill-blue-400 dark:stroke-[#111827]"
                strokeWidth="2"
              />

              <text
                x={c.x}
                y={altura - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] dark:fill-slate-500"
              >
                {c.dataCurta}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function HistoricoView({
  historico,
  onAbrirRelatorio,
  onReutilizarNoEditor,
  onExcluirItem,
  onIrParaEditor,
}) {
  const [filtroBanca, setFiltroBanca] = useState('TODAS');

  const itensFiltrados = useMemo(() => {
    if (filtroBanca === 'TODAS') return historico;
    return historico.filter((item) => item.banca === filtroBanca);
  }, [historico, filtroBanca]);

  const pontosEvolucao = useMemo(() => {
    return [...itensFiltrados]
      .slice(0, 12)
      .reverse()
      .map((item) => ({
        id: item.id,
        banca: item.banca,
        dataCurta: formatarDataCurta(item.criadoEm),
        percentual: calcularPercentual(item.resultado),
        notaLabel: `${formatarNota(item.resultado?.nota_total, item.banca)}/${formatarNota(
          item.resultado?.nota_maxima,
          item.banca
        )}`,
      }));
  }, [itensFiltrados]);

  const resumoGeral = useMemo(() => {
    const porBanca = {};
    for (const b of ['ENEM', 'UNESPAR', 'UEM']) {
      const lista = historico.filter((i) => i.banca === b);
      if (lista.length > 0) {
        const mediaNota =
          lista.reduce((acc, i) => acc + Number(i.resultado?.nota_total ?? 0), 0) / lista.length;
        porBanca[b] = {
          qtd: lista.length,
          mediaFormatada:
            b === 'UNESPAR' ? mediaNota.toFixed(1).replace('.', ',') : String(Math.round(mediaNota)),
          maximo: lista[0].resultado?.nota_maxima ?? (b === 'ENEM' ? 1000 : b === 'UEM' ? 120 : 10),
        };
      }
    }

    if (itensFiltrados.length === 0) {
      return { totalFiltrado: 0, mediaPct: 0, maiorLabel: '—', porBanca };
    }

    const percentuais = itensFiltrados.map((i) => calcularPercentual(i.resultado));
    const mediaPct = Math.round(percentuais.reduce((a, b) => a + b, 0) / itensFiltrados.length);

    let melhorItem = itensFiltrados[0];
    let melhorPct = calcularPercentual(melhorItem.resultado);
    for (const item of itensFiltrados) {
      const pct = calcularPercentual(item.resultado);
      if (pct > melhorPct) {
        melhorPct = pct;
        melhorItem = item;
      }
    }

    const maiorLabel = `${formatarNota(melhorItem.resultado?.nota_total, melhorItem.banca)} / ${formatarNota(
      melhorItem.resultado?.nota_maxima,
      melhorItem.banca
    )} (${melhorItem.banca})`;

    return { totalFiltrado: itensFiltrados.length, mediaPct, maiorLabel, porBanca };
  }, [historico, itensFiltrados]);

  const resumoCompetencias = useMemo(() => {
    const bancaAlvo = filtroBanca !== 'TODAS' ? filtroBanca : historico[0]?.banca || null;
    if (!bancaAlvo) return null;

    const listaBanca = historico.filter(
      (i) =>
        i.banca === bancaAlvo &&
        Array.isArray(i.resultado?.competencias) &&
        i.resultado.competencias.length > 0
    );
    if (listaBanca.length === 0) return null;

    const mapa = new Map();
    for (const item of listaBanca) {
      for (const comp of item.resultado.competencias) {
        const atual = mapa.get(comp.id) || {
          id: comp.id,
          nome: comp.nome,
          soma: 0,
          qtd: 0,
          maximo: comp.nota_maxima,
        };
        atual.soma += Number(comp.nota_obtida ?? 0);
        atual.qtd += 1;
        mapa.set(comp.id, atual);
      }
    }

    const criterios = Array.from(mapa.values()).map((c) => {
      const media = c.qtd > 0 ? c.soma / c.qtd : 0;
      const percentual = c.maximo > 0 ? Math.min(100, Math.round((media / c.maximo) * 100)) : 0;
      return {
        ...c,
        media,
        mediaFormatada:
          bancaAlvo === 'UNESPAR' ? media.toFixed(1).replace('.', ',') : String(Math.round(media)),
        maximoFormatado: formatarNota(c.maximo, bancaAlvo),
        percentual,
      };
    });

    let menor = criterios[0];
    for (const c of criterios) {
      if (c.percentual < menor.percentual) menor = c;
    }

    return {
      banca: bancaAlvo,
      totalAnalisadas: listaBanca.length,
      criterios,
      maiorPontoMelhoria: menor,
    };
  }, [historico, filtroBanca]);

  return (
    <div className="space-y-5 overflow-hidden">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Meu Progresso
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Histórico salvo localmente neste navegador. Clique em qualquer redação para reabrir.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por banca">
            {FILTROS_BANCA.map((banca) => {
              const ativo = filtroBanca === banca;
              const contagem =
                banca === 'TODAS'
                  ? historico.length
                  : historico.filter((item) => item.banca === banca).length;

              return (
                <button
                  key={banca}
                  type="button"
                  onClick={() => setFiltroBanca(banca)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    ativo
                      ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <span>{banca === 'TODAS' ? 'Todas' : banca}</span>
                  <span className="text-[10px] opacity-80">{contagem}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Redações corrigidas</span>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {resumoGeral.totalFiltrado}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Aproveitamento médio</span>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#2563EB] dark:text-blue-400">
              {resumoGeral.mediaPct}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Maior nota</span>
            <p className="mt-1.5 text-lg font-extrabold tabular-nums text-emerald-700 sm:text-xl dark:text-emerald-400">
              {resumoGeral.maiorLabel}
            </p>
          </div>
        </div>

        {Object.keys(resumoGeral.porBanca).length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Média por banca:</span>
            {Object.entries(resumoGeral.porBanca).map(([bancaNome, info]) => {
              const t = getBancaTheme(bancaNome);
              return (
                <span
                  key={bancaNome}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${t.badge}`}
                >
                  {bancaNome}: {info.mediaFormatada}/{info.maximo}
                </span>
              );
            })}
          </div>
        )}

        {itensFiltrados.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Evolução das notas</span>
              <span>Últimas {pontosEvolucao.length} correções</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <GraficoEvolucaoSVG pontos={pontosEvolucao} />
            </div>
          </div>
        )}

        {/* Evolução por competência / critério */}
        {resumoCompetencias && (
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Média por competência ({resumoCompetencias.banca})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Baseado em {resumoCompetencias.totalAnalisadas}{' '}
                  {resumoCompetencias.totalAnalisadas === 1 ? 'redação corrigida' : 'redações corrigidas'} nesta banca
                </p>
              </div>

              {resumoCompetencias.maiorPontoMelhoria && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                  <Target className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>
                    Maior ponto de melhoria:{' '}
                    <strong>
                      {resumoCompetencias.maiorPontoMelhoria.id} ({resumoCompetencias.maiorPontoMelhoria.mediaFormatada}/
                      {resumoCompetencias.maiorPontoMelhoria.maximoFormatado})
                    </strong>
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {resumoCompetencias.criterios.map((c) => {
                const ehMenor = resumoCompetencias.maiorPontoMelhoria?.id === c.id;
                return (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-3 ${
                      ehMenor
                        ? 'border-amber-200 bg-amber-50/40 dark:border-amber-500/30 dark:bg-amber-500/10'
                        : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        <span className="font-mono font-bold text-[#2563EB] dark:text-blue-400">
                          {c.id}
                        </span>{' '}
                        — {c.nome}
                      </span>
                      <span className="shrink-0 font-bold tabular-nums text-slate-900 dark:text-white">
                        {c.mediaFormatada}
                        <span className="font-normal text-slate-400">/{c.maximoFormatado}</span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          c.percentual >= 75
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : c.percentual >= 50
                              ? 'bg-[#2563EB] dark:bg-blue-400'
                              : 'bg-amber-500'
                        }`}
                        style={{ width: `${c.percentual}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {itensFiltrados.length === 0 ? (
        <section className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-[#111827]">
          <FileText className="h-6 w-6 text-slate-400" />
          <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
            {historico.length === 0
              ? 'Nenhuma correção salva ainda'
              : `Nenhuma correção encontrada para ${filtroBanca}`}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            As redações corrigidas ficam salvas automaticamente aqui para você acompanhar sua evolução.
          </p>
          <button
            type="button"
            onClick={onIrParaEditor}
            className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8] cursor-pointer dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            Começar a treinar
          </button>
        </section>
      ) : (
        <div className="space-y-2.5">
          {itensFiltrados.map((item) => {
            const pct = calcularPercentual(item.resultado);
            const zerada = item.resultado?.verificacao_eliminatoria?.zerada || item.resultado?.nota_total === 0;
            const t = getBancaTheme(item.banca);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-blue-500/40"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div
                    onClick={() => onAbrirRelatorio(item)}
                    className="min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${t.badge}`}>
                        {item.banca}
                      </span>
                      {item.genero && <span>{item.genero}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatarDataHora(item.criadoEm)}
                      </span>
                    </div>

                    <h3 className="mt-1.5 line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {item.tema}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-baseline gap-1 tabular-nums">
                      <span
                        className={`text-lg font-extrabold ${
                          zerada
                            ? 'text-red-600 dark:text-red-400'
                            : pct >= 70
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {formatarNota(item.resultado?.nota_total, item.banca)}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        / {formatarNota(item.resultado?.nota_maxima, item.banca)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAbrirRelatorio(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-100 cursor-pointer dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Abrir
                      </button>

                      <button
                        type="button"
                        onClick={() => onReutilizarNoEditor(item)}
                        title="Editar no corretor"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        <PencilLine className="h-3.5 w-3.5" />
                        Reutilizar
                      </button>

                      <button
                        type="button"
                        onClick={() => onExcluirItem(item.id)}
                        title="Excluir do histórico"
                        aria-label="Excluir do histórico"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
