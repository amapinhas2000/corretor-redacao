import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';

const MENSAGENS_PROGRESSIVAS = [
  'Conferindo critérios oficiais da banca...',
  'Analisando gênero e estrutura textual...',
  'Mapeando desvios literais no texto...',
  'Avaliando argumentação e repertório...',
  'Finalizando notas e plano de melhoria...',
];

export default function CorrecaoLoading({ bancaNome, onCancelar }) {
  const [indiceMensagem, setIndiceMensagem] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndiceMensagem((prev) => (prev + 1) % MENSAGENS_PROGRESSIVAS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
          Corrigindo pela banca {bancaNome}
        </p>

        <h2 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
          {MENSAGENS_PROGRESSIVAS[indiceMensagem]}
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
          A análise criteriosa costuma levar alguns segundos. Seu texto permanece salvo.
        </p>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          {MENSAGENS_PROGRESSIVAS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === indiceMensagem
                  ? 'w-7 bg-[#2563EB] dark:bg-blue-400'
                  : 'w-1.5 bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5" />
            Cancelar
          </button>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/80" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/80" />
          <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/80" />
        </div>
      </div>
    </section>
  );
}
