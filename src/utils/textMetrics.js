const CHARS_POR_LINHA_MANUSCRITA = 70;

/**
 * Calcula métricas em tempo real da redação:
 * - caracteres (com espaços)
 * - palavras
 * - linhasEstimadas (considerando quebras de linha e média de ~70 caracteres por linha manuscrita)
 */
export function calcularMetricasTexto(texto = '') {
  const caracteres = texto.length;
  const textoLimpo = texto.trim();

  if (!textoLimpo) {
    return {
      caracteres: 0,
      palavras: 0,
      linhasEstimadas: 0,
    };
  }

  const palavras = textoLimpo.split(/\s+/).length;

  const linhasEstimadas = textoLimpo
    .split(/\r?\n/)
    .filter((linha) => linha.trim().length > 0)
    .reduce(
      (total, linha) => total + Math.max(1, Math.ceil(linha.trim().length / CHARS_POR_LINHA_MANUSCRITA)),
      0
    );

  return {
    caracteres,
    palavras,
    linhasEstimadas,
  };
}

/**
 * Avalia se a estimativa de linhas está dentro dos limites oficiais da banca.
 * Retorna: { status: 'vazio' | 'ok' | 'alerta' | 'erro', titulo: string, mensagem: string }
 */
export function avaliarLimitesLinhas(linhasEstimadas, banca) {
  const { minimo, maximo, ate_linhas_nota_zero: ateZero } = banca.limites_linhas;

  if (linhasEstimadas === 0) {
    return {
      status: 'vazio',
      titulo: '',
      mensagem: '',
    };
  }

  if (ateZero && linhasEstimadas <= ateZero) {
    return {
      status: 'erro',
      titulo: 'Risco de nota zero por extensão insuficiente',
      mensagem: `Sua redação ocupa ${linhasEstimadas} ${linhasEstimadas === 1 ? 'linha' : 'linhas'} na folha. No ${banca.nome}, textos com até ${ateZero} linhas autorais recebem nota zero (mínimo recomendado: ${minimo} linhas).`,
    };
  }

  if (linhasEstimadas < minimo) {
    return {
      status: 'alerta',
      titulo: 'Abaixo do limite mínimo de linhas',
      mensagem: `Sua redação ocupa ${linhasEstimadas} ${linhasEstimadas === 1 ? 'linha' : 'linhas'} na folha. A banca ${banca.nome} exige entre ${minimo} e ${maximo} linhas.`,
    };
  }

  if (linhasEstimadas > maximo) {
    return {
      status: 'erro',
      titulo: 'Acima do limite máximo de linhas',
      mensagem: `Sua redação ocupa ${linhasEstimadas} linhas na folha, ultrapassando o máximo de ${maximo} linhas permitido pela banca ${banca.nome}. O trecho excedente pode ser desconsiderado ou penalizado.`,
    };
  }

  return {
    status: 'ok',
    titulo: 'Extensão adequada',
    mensagem: `Dentro do intervalo oficial de ${minimo} a ${maximo} linhas da banca ${banca.nome}.`,
  };
}
