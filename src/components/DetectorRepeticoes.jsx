import { useMemo } from 'react';
import { CheckCircle2, Repeat2, X } from 'lucide-react';
import { analisarRepeticoes } from '../utils/analiseRepeticoes';

export function BotaoRepeticoes({ texto, aberto, onToggle }) {
  const repeticoes = useMemo(() => analisarRepeticoes(texto), [texto]);
  const total = repeticoes.length;
  const temTexto = texto.trim().length > 0;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={aberto}
      title="Detector de palavras repetidas (eco)"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
        total > 0
          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/80 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
      }`}
    >
      {total > 0 ? (
        <>
          <Repeat2 className="h-3.5 w-3.5" />
          <span>Repetições ({total})</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{temTexto ? 'Sem ecos' : 'Repetições (0)'}</span>
        </>
      )}
    </button>
  );
}

export function PainelRepeticoes({ texto, aberto, onFechar }) {
  const repeticoes = useMemo(() => analisarRepeticoes(texto), [texto]);

  if (!aberto) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-[#111827]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">
            Detector de palavras repetidas (eco)
          </h3>
          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
            Palavras com 4+ letras que aparecem 3 ou mais vezes (excluindo artigos, preposições e conectivos comuns).
          </p>
        </div>

        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar painel de repetições"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {repeticoes.length === 0 ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>Nenhuma repetição excessiva detectada até o momento. Bom repertório lexical!</span>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {repeticoes.slice(0, 18).map((item) => (
              <span
                key={item.normalizada}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                  item.contagem >= 5
                    ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300'
                    : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200'
                }`}
              >
                <span>{item.palavra}</span>
                <span className="font-mono text-[10px] font-bold opacity-80">({item.contagem}×)</span>
              </span>
            ))}
          </div>

          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-200">Dica de coesão:</strong> substitua
            repetições próximas por sinônimos, hiperônimos (ex.: <em>esse recurso</em>, <em>tal cenário</em>)
            ou pronomes demonstrativos para fortalecer a coesão referencial.
          </p>
        </>
      )}
    </div>
  );
}
