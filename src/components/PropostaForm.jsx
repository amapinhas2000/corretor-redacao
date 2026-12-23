import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Info,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import generosData from '../config/generos.json';
import { TEMAS_PRONTOS } from '../data/temasProntos';
import { getBancaTheme } from '../utils/bancaTheme';

function obterLabelsContexto(tipoContexto) {
  if (tipoContexto === 'carta') {
    return {
      papelLabel: 'Quem escreve (remetente / papel social)',
      papelPlaceholder: 'Ex.: Representante do grêmio estudantil',
      destinatarioLabel: 'Destinatário / Interlocutor',
      destinatarioPlaceholder: 'Ex.: Secretário Municipal de Mobilidade Urbana',
      veiculoLabel: 'Local / Suporte de circulação',
      veiculoPlaceholder: 'Ex.: Maringá-PR / Protocolo oficial da Prefeitura',
      assinaturaLabel: 'Assinatura pedida no comando',
      assinaturaPlaceholder: 'Ex.: Representante Estudantil',
    };
  }

  if (tipoContexto === 'comentario') {
    return {
      papelLabel: 'Perfil / Papel do comentarista',
      papelPlaceholder: 'Ex.: Estudante do Ensino Médio / @leitor_critico',
      destinatarioLabel: 'Destinatário / Interlocutor',
      destinatarioPlaceholder: 'Ex.: Leitores e seguidores da página',
      veiculoLabel: 'Postagem / Veículo comentado',
      veiculoPlaceholder: 'Ex.: Matéria do portal de notícias / Rede social',
      assinaturaLabel: 'Identificação / Assinatura (se pedida)',
      assinaturaPlaceholder: 'Ex.: @leitor_critico (ou vazio se não pedir)',
    };
  }

  return {
    papelLabel: 'Quem escreve (papel social)',
    papelPlaceholder: 'Ex.: Estudante concluinte do Ensino Médio',
    destinatarioLabel: 'Destinatário / Interlocutor',
    destinatarioPlaceholder: 'Ex.: Comunidade escolar / Leitores do jornal',
    veiculoLabel: 'Suporte / Veículo de circulação',
    veiculoPlaceholder: 'Ex.: Jornal estudantil / Portal estadual',
    assinaturaLabel: 'Assinatura pedida no comando',
    assinaturaPlaceholder: 'Ex.: J. M. (Estudante) / Sem assinatura',
  };
}

export default function PropostaForm({
  banca,
  tema,
  onTemaChange,
  textosApoio,
  onTextosApoioChange,
  generoId,
  onGeneroIdChange,
  generoPersonalizado,
  onGeneroPersonalizadoChange,
  condicoes,
  onCondicaoChange,
  temaProntoAtivo,
  onSelecionarTemaPronto,
  onAbrirTemasProntos,
  onLimparTemaPronto,
  erros,
}) {
  const [extrasAberto, setExtrasAberto] = useState(false);
  const [outrosGenerosAberto, setOutrosGenerosAberto] = useState(false);
  const [criteriosAberto, setCriteriosAberto] = useState(false);

  const theme = getBancaTheme(banca.id);
  const ehEnem = banca.id === 'ENEM';

  const generosPrincipais = (banca.generos_ids || [])
    .map((id) => generosData.generos[id])
    .filter(Boolean);
  const generosSecundarios = (banca.generos_secundarios_ids || [])
    .map((id) => generosData.generos[id])
    .filter(Boolean);

  const generoConfig =
    generosData.generos[generoId] ||
    generosPrincipais[0] ||
    generosData.generos.dissertativo_argumentativo;

  const temSecundarios = generosSecundarios.length > 0;
  const generoEhSecundario = generosSecundarios.some((g) => g.id === generoConfig.id);
  const mostrarSecundarios = outrosGenerosAberto || generoEhSecundario;

  const mostrarCondicoes =
    banca.exige_condicoes_producao && generoConfig.exigeCondicoesProducao !== false;

  const temasDestaque = (TEMAS_PRONTOS[banca.id] || []).slice(0, 4);
  const totalTemasBanca = (TEMAS_PRONTOS[banca.id] || []).length;

  const temExtrasPreenchidos =
    textosApoio.trim().length > 0 ||
    (mostrarCondicoes &&
      Object.values(condicoes || {}).some((v) => typeof v === 'string' && v.trim().length > 0));

  const contextoUI = obterLabelsContexto(generoConfig.tipoContexto);

  const inputBase =
    'w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-950';

  return (
    <div className="space-y-6">
      {/* 1. Seleção inteligente de Gênero */}
      {ehEnem ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs shadow-2xs dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">Gênero oficial:</span>
              <span className={`rounded-full px-2.5 py-0.5 font-semibold ${theme.badge}`}>
                Dissertativo-argumentativo em prosa
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCriteriosAberto((prev) => !prev)}
              className="inline-flex items-center gap-1 font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] cursor-pointer dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>{criteriosAberto ? 'Ocultar critérios' : 'Ver critérios da banca'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${criteriosAberto ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {criteriosAberto && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-2xs dark:border-slate-800 dark:bg-[#111827]">
              <p className="text-slate-600 dark:text-slate-400">{generoConfig.resumo}</p>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {generoConfig.checklistEstrutural.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Gênero textual ({banca.nome})
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCriteriosAberto((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:text-slate-100"
              >
                <span>{criteriosAberto ? 'Ocultar critérios' : 'Ver critérios'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${criteriosAberto ? 'rotate-180' : ''}`}
                />
              </button>

              {temSecundarios && (
                <button
                  type="button"
                  onClick={() => setOutrosGenerosAberto((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] cursor-pointer dark:text-blue-400"
                >
                  <span>
                    {mostrarSecundarios ? 'Menos gêneros' : `Outros (+${generosSecundarios.length})`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Chips horizontais clicáveis */}
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gêneros da banca">
            {generosPrincipais.map((g) => {
              const ativo = g.id === generoConfig.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => onGeneroIdChange(g.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    ativo
                      ? theme.chipAtivo
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600'
                  }`}
                >
                  {g.nome}
                </button>
              );
            })}
          </div>

          {temSecundarios && mostrarSecundarios && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {generosSecundarios.map((g) => {
                const ativo = g.id === generoConfig.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={ativo}
                    onClick={() => onGeneroIdChange(g.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      ativo
                        ? theme.chipAtivo
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {g.nome}
                  </button>
                );
              })}
            </div>
          )}

          {generoConfig.id === 'outro' && (
            <div>
              <label
                htmlFor="genero-personalizado"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Nome do gênero personalizado <span className="text-red-500">*</span>
              </label>
              <input
                id="genero-personalizado"
                type="text"
                value={generoPersonalizado}
                onChange={(e) => onGeneroPersonalizadoChange(e.target.value)}
                placeholder="Ex.: Resenha crítica, Carta argumentativa, Notícia..."
                aria-invalid={Boolean(erros.generoPersonalizado)}
                className={`${inputBase} ${erros.generoPersonalizado ? 'border-red-500 dark:border-red-500' : ''}`}
              />
              {erros.generoPersonalizado && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                  {erros.generoPersonalizado}
                </p>
              )}
            </div>
          )}

          {criteriosAberto && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <p className="font-medium text-slate-700 dark:text-slate-200">{generoConfig.resumo}</p>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {generoConfig.checklistEstrutural.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* 2. Temas Prontos em Destaque direto na tela */}
      <section aria-labelledby="temas-prontos-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="temas-prontos-heading"
              className="text-sm font-bold text-slate-900 dark:text-white"
            >
              Temas prontos para treinar ({banca.nome})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clique em um card para preencher automaticamente a proposta e os textos de apoio.
            </p>
          </div>

          {totalTemasBanca > temasDestaque.length && (
            <button
              type="button"
              onClick={onAbrirTemasProntos}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] cursor-pointer dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>Ver mais temas ({totalTemasBanca})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {temasDestaque.map((item) => {
            const ativo = temaProntoAtivo?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelecionarTemaPronto(item)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  ativo
                    ? 'border-[#2563EB] bg-[#EFF6FF]/70 ring-1 ring-[#2563EB]/20 shadow-sm dark:border-blue-500 dark:bg-blue-500/10'
                    : 'border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow dark:border-slate-800 dark:bg-[#111827] dark:hover:border-blue-500/50'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.categoria}
                    </span>
                    {!ehEnem && item.genero && (
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${theme.badge}`}>
                        {item.genero}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-slate-900 group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                    {item.titulo}
                  </h3>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:line-clamp-3 dark:text-slate-400">
                    {item.recorteTematico}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center justify-between pt-2 text-xs font-semibold">
                  {ativo ? (
                    <span className="inline-flex items-center gap-1 text-[#2563EB] dark:text-blue-400">
                      <Check className="h-3.5 w-3.5" />
                      Tema selecionado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#2563EB] transition group-hover:translate-x-0.5 dark:text-blue-400">
                      Treinar este tema
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Campo de Tema Personalizado ("Ou cole o seu próprio tema") */}
      <section
        aria-labelledby="tema-livre-heading"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
            <h2 id="tema-livre-heading" className="text-sm font-bold text-slate-900 dark:text-white">
              Ou cole o seu próprio tema
            </h2>
          </div>

          {temaProntoAtivo && (
            <button
              type="button"
              onClick={onLimparTemaPronto}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 cursor-pointer dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X className="h-3.5 w-3.5" />
              Limpar tema pronto
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="tema-proposta"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Tema / Proposta da redação <span className="text-red-500">*</span>
          </label>
          <textarea
            id="tema-proposta"
            rows={3}
            value={tema}
            onChange={(e) => onTemaChange(e.target.value)}
            placeholder="Digite ou cole aqui o tema da redação que você deseja treinar..."
            aria-invalid={Boolean(erros.tema)}
            className={`${inputBase} ${erros.tema ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500' : ''}`}
          />
          {erros.tema && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
              {erros.tema}
            </p>
          )}
        </div>

        {/* Acordeão discreto recolhido por padrão: textos de apoio + condições de produção */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={() => setExtrasAberto((prev) => !prev)}
            aria-expanded={extrasAberto}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-100/80 cursor-pointer dark:text-slate-200 dark:hover:bg-slate-800/70"
          >
            <span className="flex flex-wrap items-center gap-2">
              <Plus
                className={`h-3.5 w-3.5 text-[#2563EB] transition-transform dark:text-blue-400 ${
                  extrasAberto ? 'rotate-45' : ''
                }`}
              />
              <span>Adicionar textos de apoio ou comando específico</span>
              {temExtrasPreenchidos && !extrasAberto && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  Preenchido
                </span>
              )}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${extrasAberto ? 'rotate-180' : ''}`}
            />
          </button>

          {extrasAberto && (
            <div className="space-y-4 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <label
                  htmlFor="textos-apoio"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Textos de apoio / motivadores (opcional)
                </label>
                <textarea
                  id="textos-apoio"
                  rows={4}
                  value={textosApoio}
                  onChange={(e) => onTextosApoioChange(e.target.value)}
                  placeholder="Cole aqui os trechos motivadores da coletânea..."
                  className={inputBase}
                />
              </div>

              {mostrarCondicoes && (
                <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Condições de produção ({banca.nome})
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="papel-social"
                        className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        {contextoUI.papelLabel}
                      </label>
                      <input
                        id="papel-social"
                        type="text"
                        value={condicoes.papelSocial}
                        onChange={(e) => onCondicaoChange('papelSocial', e.target.value)}
                        placeholder={contextoUI.papelPlaceholder}
                        className={inputBase}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="destinatario"
                        className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        {contextoUI.destinatarioLabel}
                      </label>
                      <input
                        id="destinatario"
                        type="text"
                        value={condicoes.destinatario}
                        onChange={(e) => onCondicaoChange('destinatario', e.target.value)}
                        placeholder={contextoUI.destinatarioPlaceholder}
                        className={inputBase}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="veiculo"
                        className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        {contextoUI.veiculoLabel}
                      </label>
                      <input
                        id="veiculo"
                        type="text"
                        value={condicoes.veiculo}
                        onChange={(e) => onCondicaoChange('veiculo', e.target.value)}
                        placeholder={contextoUI.veiculoPlaceholder}
                        className={inputBase}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="assinatura"
                        className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        {contextoUI.assinaturaLabel}
                      </label>
                      <input
                        id="assinatura"
                        type="text"
                        value={condicoes.assinatura}
                        onChange={(e) => onCondicaoChange('assinatura', e.target.value)}
                        placeholder={contextoUI.assinaturaPlaceholder}
                        className={inputBase}
                      />
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400">
                        <Info className="h-3 w-3 shrink-0" />
                        <span>Nunca use seu nome real.</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
