import { ApiError, corrigirRedacao } from './_lib/corretorService.js';

function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function lerCorpoJson(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        throw new ApiError(400, 'JSON malformado no corpo da requisição.', 'INVALID_JSON');
      }
    }
    return req.body;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new ApiError(400, 'JSON malformado no corpo da requisição.', 'INVALID_JSON');
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return sendJson(res, 204, {});
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, {
      erro: 'Método não permitido. Utilize POST em /api/corrigir.',
      codigo: 'METHOD_NOT_ALLOWED',
    });
  }

  try {
    const body = await lerCorpoJson(req);
    const resultado = await corrigirRedacao(body);
    return sendJson(res, 200, resultado);
  } catch (erro) {
    if (erro instanceof ApiError) {
      return sendJson(res, erro.statusCode, {
        erro: erro.message,
        codigo: erro.code,
      });
    }

    console.error('[POST /api/corrigir] Erro inesperado:', erro);
    return sendJson(res, 500, {
      erro: 'Erro interno inesperado ao processar a correção.',
      codigo: 'INTERNAL_SERVER_ERROR',
    });
  }
}
