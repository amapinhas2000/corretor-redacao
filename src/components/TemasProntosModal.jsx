import { useEffect } from 'react';
import { BookMarked, Check, X } from 'lucide-react';
import { TEMAS_PRONTOS } from '../data/temasProntos';
import { getBancaTheme } from '../utils/bancaTheme';

export default function TemasProntosModal({ aberto, banca, temaAtivoId, onFechar, onSelecionarTema }) {
  const temas = TEMAS_PRONTOS[banca.id] || [];
  const theme = getBancaTheme(banca.id);

  useEffect(() => {
    if (!aberto) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onFechar();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-2.5 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-temas-titulo"
      onClick={onFechar}
    >
      <div
        className="flex max-h-[88dvh] w-[95vw] max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-full dark:border-slate-800 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400">
              <BookMarked className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="modal-temas-titulo" className="text-base font-bold text-slate-900 dark:text-white">
                Banco de Temas — {banca.nome}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Escolha uma proposta pronta para preencher tema e textos de apoio automaticamente.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {temas.map((item) => {
            const selecionado = temaAtivoId === item.id;
            return (
              <article
                key={item.id}
                className={`rounded-xl border p-4 transition ${
                  selecionado
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60 dark:border-blue-500 dark:bg-blue-500/10'
                    : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-500/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.categoria}
                    </span>
                    {item.genero && (
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${theme.badge}`}>
                        {item.genero}
                      </span>
                    )}
                  </div>

                  {selecionado && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                      <Check className="h-3.5 w-3.5" />
                      Selecionado
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                  {item.titulo}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.recorteTematico}
                </p>

                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Inclui textos de apoio resumidos
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      onSelecionarTema(item);
                      onFechar();
                    }}
                    className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1D4ED8] cursor-pointer dark:bg-blue-500 dark:hover:bg-blue-400"
                  >
                    Treinar este tema
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
