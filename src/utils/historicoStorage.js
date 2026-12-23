const STORAGE_KEY = 'corretor_redacoes_historico_v1';
const MAX_ITENS = 50;

export function carregarHistorico() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistirHistorico(lista) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lista.slice(0, MAX_ITENS)));
    return true;
  } catch {
    return false;
  }
}

export function salvarNoHistorico({
  banca,
  tema,
  textosApoio,
  genero,
  condicoesProducao,
  titulo,
  texto,
  linhasEstimadas,
  resultado,
  evolucaoAnterior = null,
}) {
  const novoItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    criadoEm: new Date().toISOString(),
    banca,
    tema,
    textosApoio: textosApoio || '',
    genero: genero || '',
    condicoesProducao: condicoesProducao || null,
    titulo: titulo || '',
    texto,
    linhasEstimadas: linhasEstimadas || null,
    resultado,
    ...(evolucaoAnterior ? { evolucaoAnterior } : {}),
  };

  const atual = carregarHistorico();
  const atualizada = [novoItem, ...atual].slice(0, MAX_ITENS);
  persistirHistorico(atualizada);
  return { item: novoItem, historico: atualizada };
}

export function excluirDoHistorico(id) {
  const atual = carregarHistorico();
  const atualizada = atual.filter((item) => item.id !== id);
  persistirHistorico(atualizada);
  return atualizada;
}
