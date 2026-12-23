import { useEffect, useState } from 'react';
import { BookMarked, Check, Copy, ListChecks, X } from 'lucide-react';

const CATEGORIAS_CONECTIVOS = [
  {
    titulo: 'Introdução / Tese',
    itens: [
      'Na contemporaneidade,',
      'No cenário brasileiro atual,',
      'Sob essa perspectiva,',
      'Nesse contexto,',
      'É inegável que',
      'Observa-se, hodiernamente, que',
    ],
  },
  {
    titulo: 'Desenvolvimento / Continuidade',
    itens: [
      'Em primeiro plano,',
      'Sob essa ótica,',
      'Ademais,',
      'Além disso,',
      'Outrossim,',
      'Somado a isso,',
      'Paralelamente,',
    ],
  },
  {
    titulo: 'Oposição / Contraste',
    itens: [
      'Entretanto,',
      'Contudo,',
      'Todavia,',
      'No entanto,',
      'Em contrapartida,',
      'Embora',
      'Apesar de',
    ],
  },
  {
    titulo: 'Causa e Consequência',
    itens: [
      'Por conseguinte,',
      'Consequentemente,',
      'Dessa maneira,',
      'Em virtude de',
      'Visto que',
      'Uma vez que',
      'Logo,',
    ],
  },
  {
    titulo: 'Conclusão / Proposta',
    itens: [
      'Portanto,',
      'Diante do exposto,',
      'Urge, portanto, que',
      'Torna-se imprescindível que',
      'A fim de que',
      'Com o intuito de',
    ],
  },
];

const ROTEIROS_POR_GENERO = {
  dissertativo_argumentativo: [
    {
      passo: '1. Introdução (Tese + Repertório)',
      descricao:
        'Contextualize o tema com um repertório legitimado, apresente a problematização e explicite sua tese com os 2 argumentos que serão desenvolvidos.',
    },
    {
      passo: '2. Desenvolvimento 1 (Argumento 1)',
      descricao:
        'Retome o primeiro eixo da tese em tópico frasal, fundamente com causa/consequência e conecte repertório produtivo sem deixar lacunas.',
    },
    {
      passo: '3. Desenvolvimento 2 (Argumento 2)',
      descricao:
        'Inicie com operador argumentativo interparágrafo (ex.: "Ademais,"), aprofunde o segundo eixo e evite afirmações genéricas ou senso comum.',
    },
    {
      passo: '4. Conclusão (5 elementos na C5)',
      descricao:
        'Inclua Ação + Agente + Meio/Modo + Efeito/Finalidade + Detalhamento válido de um desses elementos, sempre respeitando os direitos humanos.',
    },
  ],
  artigo_opiniao: [
    {
      passo: '1. Título atrativo + Contextualização',
      descricao:
        'Crie um título coerente com seu posicionamento e situe o leitor sobre a polêmica atual logo no primeiro parágrafo.',
    },
    {
      passo: '2. Tese explícita e voz autoral',
      descricao:
        'Assuma um ponto de vista claro e consistente, dialogando com o veículo e o público definidos no comando.',
    },
    {
      passo: '3. Argumentação + Contra-argumento',
      descricao:
        'Sustente sua opinião com dados dos textos de apoio e, se possível, rebata um argumento contrário para reforçar a persuasão.',
    },
    {
      passo: '4. Fechamento reflexivo (sem receita ENEM)',
      descricao:
        'Retome a tese com síntese crítica marcante — não force proposta de intervenção artificial. Assine apenas se o comando pedir.',
    },
  ],
  carta_solicitacao: [
    {
      passo: '1. Cabeçalho + Vocativo formal',
      descricao:
        'Informe local e data e utilize vocativo adequado à autoridade ou instituição destinatária (ex.: "Excelentíssimo(a) Senhor(a)...").',
    },
    {
      passo: '2. Apresentação e pedido claro',
      descricao:
        'Identifique o papel social de quem escreve (conforme o comando) e apresente objetivamente o que está sendo solicitado.',
    },
    {
      passo: '3. Fundamentação do pedido',
      descricao:
        'Justifique a solicitação com argumentos concretos, impactos para a comunidade e articulação com os textos de apoio.',
    },
    {
      passo: '4. Despedida formal + Assinatura do comando',
      descricao:
        'Reitere o pedido ou proponha diálogo, encerre com despedida formal ("Atenciosamente,") e use exclusivamente a assinatura fictícia do comando.',
    },
  ],
  carta_aberta: [
    {
      passo: '1. Título + Vocativo público',
      descricao:
        'Use título explícito ("Carta aberta à população / às autoridades...") e vocativo voltado ao interesse coletivo.',
    },
    {
      passo: '2. Exposição do problema social',
      descricao:
        'Apresente o tema com clareza e mostre por que o assunto diz respeito à coletividade.',
    },
    {
      passo: '3. Argumentação e apelo coletivo',
      descricao:
        'Combine argumentos sólidos com tom persuasivo e engajado, mobilizando leitores e cobrando posicionamento.',
    },
    {
      passo: '4. Fecho mobilizador + Assinatura',
      descricao:
        'Conclua com chamado à reflexão/ação coletiva e finalize com a assinatura coletiva ou fictícia indicada na proposta.',
    },
  ],
  carta_leitor: [
    {
      passo: '1. Referência explícita à matéria',
      descricao:
        'Mencione logo no início o título/assunto da matéria ou edição lida no veículo de comunicação.',
    },
    {
      passo: '2. Posicionamento crítico direto',
      descricao:
        'Deixe claro se você concorda, discorda, elogia ou sugere um novo olhar sobre o texto publicado.',
    },
    {
      passo: '3. Argumentação concisa',
      descricao:
        'Sustente sua opinião de forma objetiva e respeitosa, respeitando o limite de linhas da banca.',
    },
    {
      passo: '4. Despedida + Identificação do comando',
      descricao:
        'Encerre brevemente com a assinatura/localização fictícia solicitada no comando (sem usar nome real).',
    },
  ],
  comentario_critico: [
    {
      passo: '1. Retomada do texto motivador',
      descricao:
        'Dialogue diretamente com o tema, notícia ou obra comentada logo nas primeiras linhas.',
    },
    {
      passo: '2. Posicionamento crítico claro',
      descricao:
        'Explicite sua avaliação crítica sem rodeios, mantendo coerência com o suporte indicado.',
    },
    {
      passo: '3. Fundamentação objetiva',
      descricao:
        'Desenvolva argumentos concisos articulados às informações da coletânea sem copiar trechos literais.',
    },
    {
      passo: '4. Fechamento sintético',
      descricao:
        'Conclua reforçando seu ponto de vista com clareza e norma-padrão adequada.',
    },
  ],
  comentario_rede_social: [
    {
      passo: '1. Gancho com a postagem',
      descricao:
        'Responda diretamente à publicação/matéria citada no comando, situando o leitor da rede.',
    },
    {
      passo: '2. Opinião clara e respeitosa',
      descricao:
        'Expresse seu posicionamento com objetividade, evitando gírias excessivas ou ataques pessoais.',
    },
    {
      passo: '3. Argumento consistente',
      descricao:
        'Apoie sua visão em fatos ou leitura crítica dos textos de apoio, mantendo a norma exigida pela banca.',
    },
    {
      passo: '4. Encerramento direto',
      descricao:
        'Feche com uma frase de síntese ou provocação construtiva (assinatura/perfil apenas se o comando pedir).',
    },
  ],
  resposta_argumentativa: [
    {
      passo: '1. Resposta direta à pergunta',
      descricao:
        'Responda objetivamente à questão central já no primeiro período, sem introduções genéricas longas.',
    },
    {
      passo: '2. Articulação com os textos de apoio',
      descricao:
        'Mobilize dados e ideias da coletânea com palavras próprias (paráfrase crítica, sem cópia literal).',
    },
    {
      passo: '3. Justificativa consistente',
      descricao:
        'Explique causas, consequências ou contrapontos que sustentam sua resposta.',
    },
    {
      passo: '4. Síntese conclusiva',
      descricao:
        'Retome a resposta de forma coerente sem forçar proposta de intervenção modelo ENEM.',
    },
  ],
};

function obterRoteiroGenero(generoConfig) {
  if (!generoConfig) return ROTEIROS_POR_GENERO.dissertativo_argumentativo;
  if (ROTEIROS_POR_GENERO[generoConfig.id]) {
    return ROTEIROS_POR_GENERO[generoConfig.id];
  }
  if (generoConfig.id === 'resposta_interpretativo_argumentativa') {
    return ROTEIROS_POR_GENERO.resposta_argumentativa;
  }
  return [
    {
      passo: '1. Abertura adequada ao gênero',
      descricao: `Respeite as marcas iniciais de ${generoConfig.nome} (título, cabeçalho ou saudação, se aplicável).`,
    },
    {
      passo: '2. Desenvolvimento do recorte temático',
      descricao: 'Articule o tema com leitura crítica dos textos de apoio sem copiar trechos literais.',
    },
    {
      passo: '3. Progressão e voz do enunciador',
      descricao: 'Mantenha o registro linguístico, o papel social e o interlocutor definidos no comando.',
    },
    {
      passo: '4. Fechamento coerente',
      descricao: 'Conclua de acordo com a convenção do gênero (fecho/assinatura apenas quando solicitados).',
    },
  ];
}

export default function GuiaRapidoDrawer({ aberto, onFechar, banca, generoConfig, generoExibicao }) {
  const [aba, setAba] = useState('conectivos');
  const [copiado, setCopiado] = useState(null);

  useEffect(() => {
    if (!aberto) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onFechar();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  const roteiro = obterRoteiroGenero(generoConfig);

  async function copiarConectivo(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(texto);
      window.setTimeout(() => {
        setCopiado((atual) => (atual === texto ? null : atual));
      }, 1400);
    } catch {
      // Fallback silencioso caso clipboard esteja bloqueado
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guia-drawer-titulo"
      onClick={onFechar}
    >
      <aside
        className="flex h-[100dvh] w-full flex-col border-l border-slate-200 bg-white shadow-2xl sm:max-w-md dark:border-slate-800 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400">
              <BookMarked className="h-4 w-4" />
            </div>
            <div>
              <h2 id="guia-drawer-titulo" className="text-sm font-bold text-slate-900 dark:text-white">
                Guia Rápido de Escrita
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {banca.nome} • {generoExibicao}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar guia"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Abas */}
        <div className="grid grid-cols-2 gap-1 border-b border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={() => setAba('conectivos')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              aba === 'conectivos'
                ? 'bg-white text-[#2563EB] shadow-2xs dark:bg-slate-800 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Copy className="h-3.5 w-3.5" />
            Conectivos
          </button>

          <button
            type="button"
            onClick={() => setAba('estrutura')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              aba === 'estrutura'
                ? 'bg-white text-[#2563EB] shadow-2xs dark:bg-slate-800 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Estrutura ({banca.nome})
          </button>
        </div>

        {/* Conteúdo rolável */}
        <div className="flex-1 overflow-y-auto p-5">
          {aba === 'conectivos' ? (
            <div className="space-y-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clique em qualquer conectivo abaixo para copiar para a área de transferência.
              </p>

              {CATEGORIAS_CONECTIVOS.map((cat) => (
                <div key={cat.titulo} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {cat.titulo}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.itens.map((con) => {
                      const estaCopiado = copiado === con;
                      return (
                        <button
                          key={con}
                          type="button"
                          onClick={() => copiarConectivo(con)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                            estaCopiado
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#2563EB] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:text-blue-300'
                          }`}
                        >
                          {estaCopiado ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Copiado!</span>
                            </>
                          ) : (
                            <span>{con}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Roteiro prático de 4 passos para <strong className="text-slate-800 dark:text-slate-200">{generoExibicao}</strong> na banca {banca.nome}:
              </p>

              <div className="space-y-3">
                {roteiro.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.passo}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.descricao}
                    </p>
                  </div>
                ))}
              </div>

              {generoConfig?.checklistEstrutural?.length > 0 && (
                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Checklist oficial do gênero
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {generoConfig.checklistEstrutural.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
