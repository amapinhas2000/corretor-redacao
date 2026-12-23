import { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';

const MODOS = [
  { id: 'progressivo', label: 'Livre', segundosIniciais: 0 },
  { id: '60m', label: '60 min', segundosIniciais: 60 * 60 },
  { id: '90m', label: '90 min', segundosIniciais: 90 * 60 },
];

function formatarTempo(totalSegundos) {
  const s = Math.max(0, Math.floor(totalSegundos));
  const horas = Math.floor(s / 3600);
  const minutos = Math.floor((s % 3600) / 60);
  const segundos = s % 60;

  if (horas > 0) {
    return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
  }
  return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

export default function CronometroProva() {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState('60m');
  const [segundos, setSegundos] = useState(60 * 60);
  const [rodando, setRodando] = useState(false);

  const ehRegressivo = modo !== 'progressivo';
  const tempoEsgotado = ehRegressivo && segundos === 0;
  const ultimos10Min = ehRegressivo && segundos > 0 && segundos <= 10 * 60;

  useEffect(() => {
    if (!rodando) return;
    const interval = window.setInterval(() => {
      setSegundos((prev) => {
        if (ehRegressivo) {
          if (prev <= 1) {
            setRodando(false);
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [rodando, ehRegressivo]);

  function trocarModo(novoModo) {
    const config = MODOS.find((m) => m.id === novoModo) || MODOS[1];
    setModo(config.id);
    setSegundos(config.segundosIniciais);
    setRodando(false);
  }

  function zerar() {
    const config = MODOS.find((m) => m.id === modo) || MODOS[1];
    setSegundos(config.segundosIniciais);
    setRodando(false);
  }

  const corBadge = tempoEsgotado
    ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300'
    : ultimos10Min
      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

  return (
    <div className="relative flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => setAberto((prev) => !prev)}
        title="Cronômetro de prova"
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer ${corBadge}`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span>{formatarTempo(segundos)}</span>
        {ultimos10Min && rodando && (
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
        )}
      </button>

      {aberto && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-xs dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center gap-0.5 rounded-md bg-slate-100 p-0.5 dark:bg-slate-800">
            {MODOS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => trocarModo(m.id)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                  modo === m.id
                    ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (tempoEsgotado) zerar();
              setRodando((prev) => !prev);
            }}
            aria-label={rodando ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB] text-white transition hover:bg-[#1D4ED8] cursor-pointer dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            {rodando ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>

          <button
            type="button"
            onClick={zerar}
            aria-label="Zerar cronômetro"
            title="Zerar"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          {ultimos10Min && (
            <span className="px-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              Últimos 10 min
            </span>
          )}
          {tempoEsgotado && (
            <span className="px-1 text-[10px] font-semibold text-red-600 dark:text-red-400">
              Tempo encerrado
            </span>
          )}
        </div>
      )}
    </div>
  );
}
