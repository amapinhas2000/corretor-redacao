const DRAFT_STORAGE_KEY = 'corretor_redacoes_rascunho_v1';

export function carregarRascunho() {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function salvarRascunho(rascunho) {
  try {
    const payload = {
      ...rascunho,
      atualizadoEm: new Date().toISOString(),
    };
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return payload.atualizadoEm;
  } catch {
    return null;
  }
}

export function limparRascunho() {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}
