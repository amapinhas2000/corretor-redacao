import { useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

function segmentarTextoComErros(texto, erros) {
  if (!texto || !Array.isArray(erros) || erros.length === 0) {
    return [{ tipo: 'texto', conteudo: texto }];
  }

  const textoLower = texto.toLowerCase();
  const intervalos = [];

  erros.forEach((erro, index) => {
    const trecho = erro.trecho_original?.trim();
    if (!trecho) return;

    let inicio = texto.indexOf(trecho);
    if (inicio === -1) {
      inicio = textoLower.indexOf(trecho.toLowerCase());
    }
    if (inicio === -1) return;

    const fim = inicio + trecho.length;
    const sobreposto = intervalos.some((iv) => !(fim <= iv.inicio || inicio >= iv.fim));
    if (!sobreposto) {
      intervalos.push({ inicio, fim, erroIndex: index });
    }
  });

  if (intervalos.length === 0) {
    return [{ tipo: 'texto', conteudo: texto }];
  }

  intervalos.sort((a, b) => a.inicio - b.inicio);

  const segmentos = [];
  let cursor = 0;

  for (const iv of intervalos) {
    if (iv.inicio > cursor) {
      segmentos.push({ tipo: 'texto', conteudo: texto.slice(cursor, iv.inicio) });
    }
    segmentos.push({
      tipo: 'erro',
      conteudo: texto.slice(iv.inicio, iv.fim),
      erroIndex: iv.erroIndex,
    });
    cursor = iv.fim;
  }

  if (cursor < texto.length) {
    segmentos.push({ tipo: 'texto', conteudo: texto.slice(cursor) });
  }

  return segmentos;
}

export default function MarcacoesLiterais({ titulo, texto, erros = [] }) {
  const [erroAtivo, setErroAtivo] = useState(null);
  const cardsRef = useRef({});

  const segmentos = useMemo(() => segmentarTextoComErros(texto, erros), [texto, erros]);

  function selecionarErroNoTexto(erroIndex) {
    const proximo = erroAtivo === erroIndex ? null : erroIndex;
    setErroAtivo(proximo);
    if (proximo !== null && cardsRef.current[proximo]) {
      cardsRef.current[proximo].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  return (
    <section
      aria-labelledby="marcacoes-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#111827] print:border-slate-200 print:bg-white"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <div>
          <h3 id="marcacoes-heading" className="text-sm font-bold text-slate-900 dark:text-white print:text-slate-900">
            Marcações literais no texto
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Trechos exatos da sua redação com desvios apontados e sugestões de reescrita.
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {erros.length} {erros.length === 1 ? 'desvio' : 'desvios'}
        </span>
      </div>

      {erros.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>Nenhum desvio literal crítico foi destacado neste texto pelo corretor.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:block print:space-y-4">
          <div className="lg:col-span-6">
            <div className="sticky top-20 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/70 print:static print:bg-white">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Texto analisado
              </p>

              {titulo && (
                <h4 className="font-serif-academic mb-3 text-center text-base font-semibold text-slate-900 dark:text-white print:text-slate-900">
                  {titulo}
                </h4>
              )}

              <div className="print-texto-analisado font-serif-academic whitespace-pre-wrap text-[16px] leading-relaxed text-slate-800 dark:text-slate-200 print:text-slate-900">
                {segmentos.map((seg, i) => {
                  if (seg.tipo === 'texto') {
                    return <span key={i}>{seg.conteudo}</span>;
                  }

                  const selecionado = erroAtivo === seg.erroIndex;
                  return (
                    <mark
                      key={i}
                      onClick={() => selecionarErroNoTexto(seg.erroIndex)}
                      title={`Desvio #${seg.erroIndex + 1}: ${erros[seg.erroIndex]?.categoria || 'Revisão'}`}
                      className={`print-mark cursor-pointer rounded px-1 py-0.5 transition-colors ${
                        selecionado
                          ? 'bg-red-200 text-red-950 ring-1 ring-red-400 dark:bg-red-500/35 dark:text-white'
                          : 'bg-amber-200/80 text-slate-900 hover:bg-red-100 dark:bg-amber-500/25 dark:text-amber-100 dark:hover:bg-red-500/25'
                      }`}
                    >
                      {seg.conteudo}
                      <span className="print-mark-badge ml-1 inline-block rounded-full bg-red-600/15 px-1.5 align-baseline font-sans text-[10px] leading-snug font-bold text-red-700 dark:bg-red-500/30 dark:text-red-200">
                        {seg.erroIndex + 1}
                      </span>
                    </mark>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-6">
            {erros.map((erro, idx) => {
              const selecionado = erroAtivo === idx;
              return (
                <article
                  key={idx}
                  ref={(el) => {
                    cardsRef.current[idx] = el;
                  }}
                  onClick={() => setErroAtivo(selecionado ? null : idx)}
                  className={`print-break-avoid cursor-pointer rounded-xl border p-4 transition-colors ${
                    selecionado
                      ? 'border-[#2563EB] bg-[#EFF6FF]/50 dark:border-blue-400 dark:bg-blue-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      Desvio #{idx + 1}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {erro.categoria}
                    </span>
                  </div>

                  <div className="rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-2 text-xs text-red-900 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-200">
                    <span className="line-through decoration-red-400">“{erro.trecho_original}”</span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {erro.explicacao}
                  </p>

                  {erro.sugestao_reescrita && (
                    <div className="mt-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                      <span className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                        <ArrowRight className="h-3 w-3" />
                        Sugestão de reescrita
                      </span>
                      <span className="font-medium">“{erro.sugestao_reescrita}”</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
