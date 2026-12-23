import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Printer,
  RotateCcw,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { getBancaTheme } from '../utils/bancaTheme';
import MarcacoesLiterais from './MarcacoesLiterais';

function formatarNota(valor, bancaId) {
  const num = Number(valor ?? 0);
  if (bancaId === 'UNESPAR') {
    return Number.isInteger(num) ? String(num) : num.toFixed(1).replace('.', ',');
  }
  return String(Math.round(num));
}

function obterStatus(resultado) {
  const { verificacao_eliminatoria: verif, nota_total: total, nota_maxima: max } = resultado;
  const percentual = max > 0 ? Math.round((total / max) * 100) : 0;

  if (verif?.zerada || total === 0) {
    return {
      label: 'Nota Zero',
      badgeClass:
        'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/30',
      barClass: 'bg-red-600 dark:bg-red-500',
      strokeClass: 'stroke-red-600 dark:stroke-red-500',
      icon: XCircle,
    };
  }

  if (percentual >= 70) {
    return {
      label: 'Aprovada',
      badgeClass:
        'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
      barClass: 'bg-emerald-600 dark:bg-emerald-500',
      strokeClass: 'stroke-emerald-600 dark:stroke-emerald-500',
      icon: CheckCircle2,
    };
  }

  return {
    label: 'Atenção',
    badgeClass:
      'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    barClass: 'bg-amber-500',
    strokeClass: 'stroke-amber-500 dark:stroke-amber-400',
    icon: AlertTriangle,
  };
}

function AnelAproveitamentoSVG({ percentual, strokeClass }) {
  const tamanho = 96;
  const espessura = 8;
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const offset = circunferencia - (percentual / 100) * circunferencia;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg
        width={tamanho}
        height={tamanho}
        viewBox={`0 0 ${tamanho} ${tamanho}`}
        className="-rotate-90"
        role="img"
        aria-label={`Aproveitamento de ${percentual}%`}
      >
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          fill="none"
          strokeWidth={espessura}
          className="stroke-slate-100 dark:stroke-slate-800 print:stroke-slate-200"
        />
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          fill="none"
          strokeWidth={espessura}
          strokeLinecap="round"
          strokeDasharray={circunferencia}
          strokeDashoffset={offset}
          className={`transition-all duration-500 ${strokeClass}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-extrabold tabular-nums leading-none text-slate-900 dark:text-white print:text-slate-900">
          {percentual}%
        </span>
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          nota
        </span>
      </div>
    </div>
  );
}

function corBarraCriterio(percentual) {
  if (percentual >= 75) return 'bg-emerald-600 dark:bg-emerald-500';
  if (percentual >= 50) return 'bg-[#2563EB] dark:bg-blue-400';
  if (percentual >= 25) return 'bg-amber-500';
  return 'bg-red-500';
}

function classificarAlertaLinhas(alertaLinhas, bancaConfig, linhasTexto) {
  if (!alertaLinhas) return null;
  const texto = String(alertaLinhas);
  const foraPorTexto =
    /abaixo|acima|ultrapass|exced|insuficiente|fora do limite|menos de|mais de|inferior a|superior a/i.test(
      texto
    );
  const dentroPorTexto =
    /dentro do limite|dentro do intervalo|adequada|adequado|atende ao limite|conforme o limite|respeita o limite|extensão adequada/i.test(
      texto
    );

  if (bancaConfig?.limites_linhas && Number.isFinite(linhasTexto) && linhasTexto > 0) {
    const { minimo, maximo } = bancaConfig.limites_linhas;
    if (linhasTexto < minimo) return 'alerta';
    if (linhasTexto > maximo) return 'erro';
    if (!foraPorTexto) return 'ok';
  }

  if (dentroPorTexto && !foraPorTexto) return 'ok';
  return 'alerta';
}

function formatarDelta(delta, bancaId) {
  const sinal = delta > 0 ? '+' : delta < 0 ? '-' : '';
  const abs = Math.abs(delta);
  const texto =
    bancaId === 'UNESPAR'
      ? Number.isInteger(abs)
        ? `${abs},0`
        : abs.toFixed(1).replace('.', ',')
      : String(Math.round(abs));
  return `${sinal}${texto}`;
}

export default function ResultadoCorrecao({
  resultado,
  bancaConfig,
  tema,
  titulo,
  textoOriginal,
  linhasTexto,
  dataCorrecao,
  evolucaoAnterior,
  onEditar,
  onNovaRedacao,
}) {
  const [confirmandoNova, setConfirmandoNova] = useState(false);
  const theme = getBancaTheme(resultado.banca);

  const dataFormatada = dataCorrecao
    ? new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(dataCorrecao))
    : new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

  const percentual =
    resultado.nota_maxima > 0
      ? Math.min(100, Math.max(0, Math.round((resultado.nota_total / resultado.nota_maxima) * 100)))
      : 0;

  const status = obterStatus(resultado);
  const StatusIcon = status.icon;
  const verif = resultado.verificacao_eliminatoria || {};
  const tipoAlertaLinhas = classificarAlertaLinhas(verif.alerta_linhas, bancaConfig, linhasTexto);

  return (
    <div className="space-y-5">
      {/* Cabeçalho exclusivo para impressão / PDF */}
      <div className="hidden border-b border-slate-300 pb-4 print:block">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-slate-900">Corretor de Redações — Relatório de Correção</h2>
          <span className="text-xs text-slate-500">{dataFormatada}</span>
        </div>
        {tema && (
          <p className="mt-1 text-xs text-slate-700">
            <strong>Proposta:</strong> {tema}
          </p>
        )}
      </div>

      {/* Barra de ações no topo (grid organizado no mobile) */}
      <div className="no-print grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onEditar}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Editar redação
        </button>

        {!confirmandoNova ? (
          <button
            type="button"
            onClick={() => setConfirmandoNova(true)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Nova redação
          </button>
        ) : (
          <div className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-2xs dark:border-slate-700 dark:bg-[#111827]">
            <span className="text-slate-600 dark:text-slate-300">Limpar?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmandoNova(false);
                onNovaRedacao();
              }}
              className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setConfirmandoNova(false)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer dark:border-slate-700 dark:text-slate-300"
            >
              Não
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="col-span-2 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] cursor-pointer sm:col-span-1 sm:ml-auto dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          <Printer className="h-3.5 w-3.5" />
          Exportar PDF
        </button>
      </div>

      {/* 0. Evolução da reescrita (Antes vs. Depois) */}
      {evolucaoAnterior && (
        <section
          aria-label="Evolução da sua reescrita"
          className={`print-break-avoid rounded-2xl border p-4 shadow-sm sm:px-6 sm:py-4 ${
            evolucaoAnterior.diferencaTotal > 0
              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              : evolucaoAnterior.diferencaTotal < 0
                ? 'border-amber-200 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-500/10'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  evolucaoAnterior.diferencaTotal > 0
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                    : evolucaoAnterior.diferencaTotal < 0
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Evolução da sua reescrita
                </h3>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatarNota(evolucaoAnterior.notaAnterior, resultado.banca)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span>{formatarNota(evolucaoAnterior.notaAtual, resultado.banca)}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      evolucaoAnterior.diferencaTotal > 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : evolucaoAnterior.diferencaTotal < 0
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {evolucaoAnterior.diferencaTotal === 0
                      ? 'Manteve a nota'
                      : formatarDelta(evolucaoAnterior.diferencaTotal, resultado.banca)}
                  </span>
                </div>
              </div>
            </div>

            {evolucaoAnterior.criteriosDiff?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {evolucaoAnterior.criteriosDiff.map((c) => (
                  <span
                    key={c.id}
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      c.delta > 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                    }`}
                  >
                    {c.id}: {formatarDelta(c.delta, resultado.banca)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 1. Card Principal da Nota */}
      <section
        aria-labelledby="nota-principal-heading"
        className="print-break-avoid rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-[#111827] print:bg-white"
      >
        <div className="flex flex-col-reverse items-center justify-between gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${theme.badge}`}>
                {resultado.banca}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.badgeClass}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {status.label}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {resultado.edital_referencia}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-center gap-2 sm:justify-start">
              <h2
                id="nota-principal-heading"
                className="text-4xl font-extrabold tracking-tight tabular-nums text-slate-900 sm:text-5xl dark:text-white print:text-slate-900"
              >
                {formatarNota(resultado.nota_total, resultado.banca)}
              </h2>
              <span className="text-xl font-medium text-slate-400 dark:text-slate-500">
                / {formatarNota(resultado.nota_maxima, resultado.banca)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 sm:items-end">
            <AnelAproveitamentoSVG percentual={percentual} strokeClass={status.strokeClass} />

            {resultado.banca === 'UNESPAR' && typeof resultado.nota_convertida === 'number' && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Convertida:{' '}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {resultado.nota_convertida} pts
                </strong>{' '}
                (×{bancaConfig?.multiplicador_media || 100} • peso {bancaConfig?.peso_media_final || 3})
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${status.barClass}`}
            style={{ width: `${percentual}%` }}
          />
        </div>

        {verif.zerada && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
          >
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <p className="font-semibold">Redação zerada pelos critérios oficiais da banca</p>
              <p className="mt-0.5 text-red-800 dark:text-red-300">
                {verif.motivo || 'Foi identificado critério eliminatório previsto no edital.'}
              </p>
            </div>
          </div>
        )}

        {!verif.zerada &&
          resultado.banca === 'UEM' &&
          (resultado.alerta_corte_pas || (resultado.nota_total > 0 && resultado.nota_total < 24)) && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold">Atenção: nota inferior a 24 pts (20%) elimina no PAS/UEM</p>
                <p className="mt-0.5 text-amber-900/90 dark:text-amber-300/90">
                  No Vestibular tradicional (Edital nº 011/2026-CVU), apenas a nota 0 elimina; no PAS/UEM,
                  pontuações entre 1 e 23 pontos resultam em desligamento.
                </p>
              </div>
            </div>
          )}

        {(verif.alerta_linhas || verif.copia_detectada) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {verif.alerta_linhas && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  tipoAlertaLinhas === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : tipoAlertaLinhas === 'erro'
                      ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'
                      : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
                }`}
              >
                {tipoAlertaLinhas === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : tipoAlertaLinhas === 'erro' ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <span>
                  <strong>Extensão:</strong> {verif.alerta_linhas}
                </span>
              </div>
            )}
            {verif.copia_detectada && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Cópia detectada:</strong> há trechos copiados dos textos de apoio.
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Critérios / Competências */}
      <section aria-labelledby="competencias-heading" className="space-y-3">
        <h3
          id="competencias-heading"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          Critérios avaliados ({resultado.banca})
        </h3>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {resultado.competencias.map((comp) => {
            const pctComp =
              comp.nota_maxima > 0
                ? Math.min(100, Math.max(0, Math.round((comp.nota_obtida / comp.nota_maxima) * 100)))
                : 0;

            return (
              <article
                key={comp.id}
                className="print-break-avoid flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] print:bg-white"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${theme.badge}`}>
                        {comp.id}
                      </span>
                      {comp.eixo && (
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          {comp.eixo}
                        </span>
                      )}
                    </div>

                    <div className="shrink-0 tabular-nums">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white print:text-slate-900">
                        {formatarNota(comp.nota_obtida, resultado.banca)}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {' '}
                        / {formatarNota(comp.nota_maxima, resultado.banca)}
                      </span>
                    </div>
                  </div>

                  <h4 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                    {comp.nome}
                  </h4>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${corBarraCriterio(pctComp)}`}
                      style={{ width: `${pctComp}%` }}
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 print:text-slate-700">
                    {comp.justificativa_detalhada}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Marcações Literais */}
      <MarcacoesLiterais titulo={titulo} texto={textoOriginal} erros={resultado.erros_literais} />

      {/* 4. Pontos fortes e Plano prático de melhoria */}
      <section
        className="print-break-avoid grid grid-cols-1 gap-3.5 md:grid-cols-2"
        aria-label="Pontos fortes e plano de melhoria"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] print:bg-white">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white print:text-slate-900">
            Pontos fortes
          </h3>

          {resultado.pontos_fortes?.length > 0 ? (
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 print:text-slate-800">
              {resultado.pontos_fortes.map((ponto, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{ponto}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-slate-400">Nenhum ponto forte específico listado.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] print:bg-white">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white print:text-slate-900">
            Plano prático de melhoria
          </h3>

          {resultado.plano_melhoria?.length > 0 ? (
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 print:text-slate-800">
              {resultado.plano_melhoria.map((acao, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] font-mono text-[10px] font-bold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
                    {idx + 1}
                  </span>
                  <span>{acao}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-slate-400">Nenhuma ação de melhoria listada.</p>
          )}
        </div>
      </section>

      {/* 5. Comentário geral do corretor */}
      {resultado.comentario_geral && (
        <section
          aria-labelledby="comentario-geral-heading"
          className="print-break-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#111827] print:bg-white"
        >
          <h3
            id="comentario-geral-heading"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Comentário geral do corretor
          </h3>
          <p className="font-serif-academic mt-2.5 text-[16px] leading-relaxed text-slate-800 dark:text-slate-200 print:text-slate-900">
            {resultado.comentario_geral}
          </p>
        </section>
      )}
    </div>
  );
}
