const STOPWORDS_PT = new Set([
  'a', 'o', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas',
  'um', 'uma', 'uns', 'umas', 'os', 'as', 'ao', 'aos', 'para', 'com', 'sem', 'sob',
  'por', 'pelo', 'pela', 'pelos', 'pelas', 'que', 'se', 'ou', 'mas', 'mais', 'menos',
  'como', 'entre', 'sobre', 'muito', 'muita', 'muitos', 'muitas', 'tambem', 'ainda',
  'apenas', 'assim', 'entao', 'pois', 'porque', 'onde', 'quando', 'enquanto', 'ate',
  'apos', 'antes', 'depois', 'durante', 'contra', 'desde', 'nem', 'nao', 'sim',
  'ser', 'sao', 'foi', 'foram', 'era', 'eram', 'seja', 'sejam', 'sendo', 'sido', 'sera', 'serao',
  'estar', 'esta', 'estao', 'estava', 'esteja', 'esteve',
  'ter', 'tem', 'tinha', 'tendo', 'teve', 'tiveram', 'tera', 'terao',
  'haver', 'ha', 'havia', 'houve',
  'fazer', 'faz', 'fazem', 'feito', 'feita', 'fez',
  'poder', 'pode', 'podem', 'podia', 'pude',
  'dever', 'deve', 'devem', 'devia',
  'ir', 'vai', 'vao', 'ia', 'iam',
  'esse', 'essa', 'esses', 'essas', 'isso', 'este', 'esta', 'estes', 'estas', 'isto',
  'aquele', 'aquela', 'aqueles', 'aquelas', 'aquilo',
  'nesse', 'nessa', 'nesses', 'nessas', 'nisso', 'neste', 'nesta', 'nestes', 'nestas', 'nisto',
  'desse', 'dessa', 'desses', 'dessas', 'disso', 'deste', 'desta', 'destes', 'destas', 'disto',
  'dele', 'dela', 'deles', 'delas', 'nele', 'nela', 'neles', 'nelas',
  'seu', 'sua', 'seus', 'suas', 'meu', 'minha', 'meus', 'minhas', 'nosso', 'nossa', 'nossos', 'nossas',
  'ele', 'ela', 'eles', 'elas', 'voce', 'voces', 'nos', 'vos',
  'todo', 'toda', 'todos', 'todas', 'tudo', 'nada', 'cada', 'outro', 'outra', 'outros', 'outras',
  'mesmo', 'mesma', 'mesmos', 'mesmas', 'proprio', 'propria',
  'qual', 'quais', 'quem', 'cujo', 'cuja', 'cujos', 'cujas', 'quanto', 'quanta',
  'aqui', 'ali', 'la', 'onde', 'bem', 'mal', 'ja', 'so', 'somente', 'sempre', 'nunca',
  'alem', 'atraves', 'diante', 'partir', 'vez', 'vezes', 'forma', 'modo', 'meio', 'parte',
  'caso', 'tipo', 'fato', 'algo', 'alguem', 'algum', 'alguma', 'alguns', 'algumas',
  'nenhum', 'nenhuma', 'tanto', 'tanta', 'tantos', 'tantas', 'tal', 'tais', 'logo', 'porem',
  'contudo', 'todavia', 'entretanto', 'portanto', 'ademais', 'alem', 'assim', 'dessa', 'desse',
]);

function normalizarPalavra(palavra) {
  return palavra
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Analisa repetições relevantes (ecos vocabulares) no texto da redação.
 * Critérios:
 * - Ignora pontuação, acentuação/case na comparação e stopwords do português.
 * - Considera palavras com 4 ou mais letras que apareçam 3 ou mais vezes.
 * Retorna array ordenado por frequência decrescente: [{ palavra, normalizada, contagem }]
 */
export function analisarRepeticoes(texto = '') {
  if (!texto || typeof texto !== 'string') return [];

  const tokens = texto.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g) || [];
  const mapa = new Map();

  for (const token of tokens) {
    const norm = normalizarPalavra(token);
    if (norm.length < 4 || STOPWORDS_PT.has(norm)) continue;

    const atual = mapa.get(norm);
    const formaLower = token.toLowerCase();
    if (!atual) {
      mapa.set(norm, {
        normalizada: norm,
        contagem: 1,
        formas: new Map([[formaLower, 1]]),
      });
    } else {
      atual.contagem += 1;
      atual.formas.set(formaLower, (atual.formas.get(formaLower) || 0) + 1);
    }
  }

  return Array.from(mapa.values())
    .filter((item) => item.contagem >= 3)
    .map((item) => {
      // Escolhe a forma mais usada pelo aluno (preservando acentuação correta)
      let palavraExibicao = item.normalizada;
      let maxForma = 0;
      for (const [forma, qtd] of item.formas.entries()) {
        if (qtd > maxForma) {
          maxForma = qtd;
          palavraExibicao = forma;
        }
      }
      return {
        palavra: palavraExibicao,
        normalizada: item.normalizada,
        contagem: item.contagem,
      };
    })
    .sort((a, b) => b.contagem - a.contagem || a.palavra.localeCompare(b.palavra));
}
