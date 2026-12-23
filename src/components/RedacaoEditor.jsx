import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { avaliarLimitesLinhas, calcularMetricasTexto } from '../utils/textMetrics';

const LINE_HEIGHT_PX = 28;
const PADDING_Y_PX = 14;

export default function RedacaoEditor({
  banca,
  genero,
  exigeTitulo = false,
  titulo,
  onTituloChange,
  redacao,
  onRedacaoChange,
  onLinhasChange,
  erroRedacao,
  acaoRodape,
}) {
  const textareaRef = useRef(null);
  const mirrorRef = useRef(null);
  const { minimo, maximo } = banca.limites_linhas;
  const [linhasOcupadas, setLinhasOcupadas] = useState(0);

  const { caracteres, palavras } = calcularMetricasTexto(redacao);
  const avaliacaoLinhas = avaliarLimitesLinhas(linhasOcupadas, banca);

  function medirLinhasReais() {
    const textarea = textareaRef.current;
    const mirror = mirrorRef.current;
    if (!textarea || !mirror) return;

    if (!redacao.trim()) {
      setLinhasOcupadas(0);
      if (onLinhasChange) onLinhasChange(0);
      return;
    }

    // Sincroniza exatamente a largura útil do espelho com a do textarea
    mirror.style.width = `${textarea.clientWidth}px`;
    const alturaTexto = mirror.scrollHeight;
    const linhas = Math.max(1, Math.round(alturaTexto / LINE_HEIGHT_PX));

    setLinhasOcupadas(linhas);
    if (onLinhasChange) onLinhasChange(linhas);
  }

  useLayoutEffect(() => {
    medirLinhasReais();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redacao, maximo]);

  useEffect(() => {
    let ativo = true;
    const textarea = textareaRef.current;

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (ativo) medirLinhasReais();
      });
    }

    if (!textarea) {
      return () => {
        ativo = false;
      };
    }

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        if (ativo) medirLinhasReais();
      });
      observer.observe(textarea);
      return () => {
        ativo = false;
        observer.disconnect();
      };
    }

    const handleResize = () => {
      if (ativo) medirLinhasReais();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      ativo = false;
      window.removeEventListener('resize', handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redacao, maximo]);

  const totalLinhasExibidas = Math.max(maximo, linhasOcupadas);
  const alturaFolhaPx = totalLinhasExibidas * LINE_HEIGHT_PX + PADDING_Y_PX * 2;
  const numerosLinhas = Array.from({ length: totalLinhasExibidas }, (_, i) => i + 1);

  const conteudoEspelho = redacao.endsWith('\n') ? `${redacao}\u200b` : redacao || '\u200b';

  return (
    <section aria-label="Folha de redação" className="space-y-4">
      {/* Elemento espelho invisível: fonte única de verdade para a contagem real de linhas */}
      <div
        ref={mirrorRef}
        aria-hidden="true"
        className="font-serif-academic pointer-events-none invisible fixed -top-[9999px] -left-[9999px] box-border whitespace-pre-wrap break-words px-4 text-[16px] sm:px-5"
        style={{
          lineHeight: `${LINE_HEIGHT_PX}px`,
          overflowWrap: 'break-word',
          wordBreak: 'break-word',
        }}
      >
        {conteudoEspelho}
      </div>

      {/* Container centralizado calibrado (~70-75 caracteres/linha no desktop) */}
      <div className="mx-auto w-full max-w-[700px] space-y-4">
        {/* Campo de título */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="titulo-redacao"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Título
            </label>
            {exigeTitulo ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                Recomendado / Obrigatório em {genero}
              </span>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">Opcional</span>
            )}
          </div>
          <input
            id="titulo-redacao"
            type="text"
            value={titulo}
            onChange={(e) => onTituloChange(e.target.value)}
            placeholder={
              exigeTitulo
                ? `Escreva o título para ${genero}...`
                : 'Título da redação (opcional)...'
            }
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 ${
              exigeTitulo && !titulo.trim()
                ? 'border-amber-300 dark:border-amber-500/50'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          />
        </div>

        {/* Folha pautada com cara de papel real */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <label htmlFor="texto-redacao" className="font-semibold text-slate-700 dark:text-slate-300">
              Folha oficial pautada ({banca.nome})
            </label>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Mín. {minimo}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Máx. {maximo}
              </span>
            </div>
          </div>

          <div
            className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors focus-within:ring-2 dark:bg-[#111827] ${
              erroRedacao
                ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-500/15 dark:border-red-500'
                : 'border-slate-200 focus-within:border-[#2563EB] focus-within:ring-blue-500/15 dark:border-slate-800 dark:focus-within:border-blue-400'
            }`}
          >
            <div className="max-h-[640px] overflow-y-auto">
              <div className="flex w-full items-stretch">
                {/* Gutter lateral com margem sutil estilo folha oficial */}
                <div
                  aria-hidden="true"
                  className="w-12 shrink-0 select-none border-r border-rose-200/80 bg-slate-50/70 font-mono text-[11px] tabular-nums dark:border-slate-700/80 dark:bg-slate-900/70"
                  style={{
                    paddingTop: `${PADDING_Y_PX}px`,
                    paddingBottom: `${PADDING_Y_PX}px`,
                  }}
                >
                  {numerosLinhas.map((num) => {
                    const excedeu = num > maximo;
                    const ehMinimo = num === minimo;
                    const ehMaximo = num === maximo;

                    return (
                      <div
                        key={num}
                        title={
                          excedeu
                            ? `Linha ${num}: excede o limite máximo de ${maximo} linhas`
                            : ehMinimo
                              ? `Linha ${num}: mínimo da banca`
                              : ehMaximo
                                ? `Linha ${num}: máximo da banca`
                                : undefined
                        }
                        className={`flex items-center justify-end pr-2.5 ${
                          excedeu
                            ? 'bg-red-500/15 font-bold text-red-600 dark:bg-red-500/20 dark:text-red-400'
                            : ehMinimo
                              ? 'bg-emerald-500/10 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                              : ehMaximo
                                ? 'bg-amber-500/10 font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                                : 'text-slate-400 dark:text-slate-500'
                        }`}
                        style={{
                          height: `${LINE_HEIGHT_PX}px`,
                          lineHeight: `${LINE_HEIGHT_PX}px`,
                        }}
                      >
                        {String(num).padStart(2, '0')}
                      </div>
                    );
                  })}
                </div>

                {/* Textarea pautado */}
                <textarea
                  ref={textareaRef}
                  id="texto-redacao"
                  value={redacao}
                  onChange={(e) => onRedacaoChange(e.target.value)}
                  placeholder="Comece a escrever ou cole sua redação aqui..."
                  aria-invalid={Boolean(erroRedacao)}
                  spellCheck
                  className="font-serif-academic box-border block w-full flex-1 resize-none overflow-hidden bg-transparent px-4 text-[16px] text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none sm:px-5 dark:text-slate-100 dark:placeholder:text-slate-500"
                  style={{
                    height: `${alturaFolhaPx}px`,
                    lineHeight: `${LINE_HEIGHT_PX}px`,
                    paddingTop: `${PADDING_Y_PX}px`,
                    paddingBottom: `${PADDING_Y_PX}px`,
                    overflowWrap: 'break-word',
                    wordBreak: 'break-word',
                    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${LINE_HEIGHT_PX - 1}px, var(--folha-pauta) ${LINE_HEIGHT_PX - 1}px, var(--folha-pauta) ${LINE_HEIGHT_PX}px)`,
                    backgroundPosition: `0 ${PADDING_Y_PX}px`,
                    backgroundRepeat: 'repeat',
                  }}
                />
              </div>
            </div>
          </div>

          {erroRedacao && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
              {erroRedacao}
            </p>
          )}
        </div>

        {/* Barra inferior com métricas sincronizadas + botão principal azul */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Caracteres:{' '}
              <strong className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {caracteres}
              </strong>
            </span>
            <span>
              Palavras:{' '}
              <strong className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {palavras}
              </strong>
            </span>
            <span>
              Linhas:{' '}
              <strong
                className={`font-semibold tabular-nums ${
                  avaliacaoLinhas.status === 'erro'
                    ? 'text-red-600 dark:text-red-400'
                    : avaliacaoLinhas.status === 'alerta'
                      ? 'text-amber-700 dark:text-amber-400'
                      : avaliacaoLinhas.status === 'ok'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {linhasOcupadas}
              </strong>{' '}
              <span className="text-slate-400 dark:text-slate-500">
                ({minimo}–{maximo})
              </span>
            </span>

            {avaliacaoLinhas.status !== 'vazio' && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  avaliacaoLinhas.status === 'ok'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
                    : avaliacaoLinhas.status === 'alerta'
                      ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
                      : 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/30'
                }`}
              >
                {avaliacaoLinhas.status === 'ok' && <CheckCircle2 className="h-3 w-3" />}
                {avaliacaoLinhas.status === 'alerta' && <AlertTriangle className="h-3 w-3" />}
                {avaliacaoLinhas.status === 'erro' && <XCircle className="h-3 w-3" />}
                {avaliacaoLinhas.status === 'ok'
                  ? 'Dentro do limite'
                  : avaliacaoLinhas.status === 'alerta'
                    ? 'Abaixo do mínimo'
                    : 'Acima do máximo'}
              </span>
            )}
          </div>

          {acaoRodape && <div className="shrink-0">{acaoRodape}</div>}
        </div>
      </div>
    </section>
  );
}
