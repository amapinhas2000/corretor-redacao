import { ApiError, corrigirRedacao } from './_lib/corretorService.js';

const MAX_BODY_BYTES = 100 * 1024; // 100 KB
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minuto
const RATE_LIMIT_MAX_REQUESTS = 6; // máx. 6 requisições/min por IP

const requisicoesPorIp = new Map();

function obterIpCliente(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function verificarRateLimit(ip) {
  const agora = Date.now();
  const limiteJanela = agora - RATE_LIMIT_WINDOW_MS;

  // Limpeza leve para evitar crescimento indefinido da memória
  if (requisicoesPorIp.size > 500) {
    for (const [chave, timestamps] of requisicoesPorIp.entries()) {
      const recentes = timestamps.filter((t) => t > limiteJanela);
      if (recentes.length === 0) requisicoesPorIp.delete(chave);
      else requisicoesPorIp.set(chave, recentes);
    }
  }

  const historico = (requisicoesPorIp.get(ip) || []).filter((t) => t > limiteJanela);
  if (historico.length >= RATE_LIMIT_MAX_REQUESTS) {
    const maisAntigo = historico[0];
    const retryAfterSeg = Math.max(1, Math.ceil((maisAntigo + RATE_LIMIT_WINDOW_MS - agora) / 1000));
    return { permitido: false, retryAfterSeg };
  }

  historico.push(agora);
  requisicoesPorIp.set(ip, historico);
  return { permitido: true, retryAfterSeg: 0 };
}

function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function lerCorpoJson(req) {
  const contentLength = Number(req.headers?.['content-length']);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    throw new ApiError(
      413,
      'O conteúdo enviado excede o tamanho máximo permitido (100 KB). Reduza o texto ou os textos de apoio e tente novamente.',
      'PAYLOAD_TOO_LARGE'
    );
  }

  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf-8') > MAX_BODY_BYTES) {
        throw new ApiError(
          413,
          'O conteúdo enviado excede o tamanho máximo permitido (100 KB). Reduza o texto ou os textos de apoio e tente novamente.',
          'PAYLOAD_TOO_LARGE'
        );
      }
      try {
        return JSON.parse(req.body);
      } catch {
        throw new ApiError(400, 'JSON malformado no corpo da requisição.', 'INVALID_JSON');
      }
    }

    const tamanhoEstimado = Buffer.byteLength(JSON.stringify(req.body), 'utf-8');
    if (tamanhoEstimado > MAX_BODY_BYTES) {
      throw new ApiError(
        413,
        'O conteúdo enviado excede o tamanho máximo permitido (100 KB). Reduza o texto ou os textos de apoio e tente novamente.',
        'PAYLOAD_TOO_LARGE'
      );
    }
    return req.body;
  }

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new ApiError(
        413,
        'O conteúdo enviado excede o tamanho máximo permitido (100 KB). Reduza o texto ou os textos de apoio e tente novamente.',
        'PAYLOAD_TOO_LARGE'
      );
    }
    chunks.push(buf);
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

  const ip = obterIpCliente(req);
  const limite = verificarRateLimit(ip);
  if (!limite.permitido) {
    res.setHeader('Retry-After', String(limite.retryAfterSeg));
    return sendJson(res, 429, {
      erro: `Muitas requisições seguidas. Aguarde ${limite.retryAfterSeg} segundos antes de enviar outra redação.`,
      codigo: 'RATE_LIMIT_LOCAL',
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
