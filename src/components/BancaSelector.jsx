import { Building2, Check, GraduationCap, Landmark, Ruler } from 'lucide-react';
import { getBancaTheme } from '../utils/bancaTheme';

const BANCA_ICONE = {
  ENEM: GraduationCap,
  UNESPAR: Building2,
  UEM: Landmark,
};

function formatarEscalaCurta(banca) {
  if (banca.id === 'UNESPAR') return '0–10 pts (×100)';
  if (banca.id === 'UEM') return '0–120 pts';
  return '0–1000 pts';
}

export default function BancaSelector({ bancas, bancaSelecionada, onSelect }) {
  return (
    <section aria-label="Seleção de banca" className="space-y-3">
      <div
        role="tablist"
        aria-label="Bancas de vestibular"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3.5"
      >
        {bancas.map((banca) => {
          const ativa = banca.id === bancaSelecionada.id;
          const theme = getBancaTheme(banca.id);
          const Icone = BANCA_ICONE[banca.id] || GraduationCap;

          return (
            <button
              key={banca.id}
              type="button"
              role="tab"
              aria-selected={ativa}
              onClick={() => onSelect(banca.id)}
              className={`group relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 sm:p-4 dark:focus-visible:ring-offset-[#0B1120] ${
                ativa
                  ? theme.cardAtivo
                  : 'border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-slate-300 hover:shadow dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 sm:items-start">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-9 sm:w-9 ${
                        ativa ? theme.iconBoxAtivo : theme.iconBoxInativo
                      }`}
                    >
                      <Icone className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
                        {banca.nome}
                      </h3>
                      <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {banca.nome_completo}
                      </p>
                    </div>
                  </div>

                  {ativa && (
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${theme.check}`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <p className="mt-2 hidden truncate text-[11px] text-slate-500 sm:block dark:text-slate-400">
                  {banca.edital_referencia}
                </p>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-xs sm:mt-3.5 sm:pt-3 dark:border-slate-800">
                <span className={`font-semibold ${ativa ? theme.textoDestaque : 'text-slate-700 dark:text-slate-200'}`}>
                  {formatarEscalaCurta(banca)}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                  <Ruler className="h-3.5 w-3.5" />
                  {banca.limites_linhas.minimo}–{banca.limites_linhas.maximo} linhas
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
