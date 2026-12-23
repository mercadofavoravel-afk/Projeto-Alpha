import { describe, expect, it } from 'vitest';

import { decryptApiKey, encryptApiKey } from './ai-key-vault';
import {
  AI_PROVIDERS,
  buildChatPayload,
  getAiProvider,
  maskApiKey,
  validateApiKey,
} from './ai-providers';

describe('registro de provedores BYOK', () => {
  it('tem os 5 provedores fechados, com a Adapta sem API pública', () => {
    expect(AI_PROVIDERS.map((p) => p.id)).toEqual([
      'muse',
      'claude',
      'abacus',
      'chatgpt',
      'adapta',
    ]);
    const adapta = getAiProvider('adapta')!;
    expect(adapta.apiAvailable).toBe(false);
    expect(adapta.kind).toBe('external_account');
    expect(AI_PROVIDERS.filter((p) => p.apiAvailable)).toHaveLength(4);
  });

  it('valida a chave só de quem usa chave e rejeita formato implausível', () => {
    const claude = getAiProvider('claude')!;
    expect(validateApiKey(claude, 'sk-ant-1234567890')).toBeNull();
    expect(validateApiKey(claude, 'curta')).toMatch(/curta/);
    expect(validateApiKey(claude, 'com espaço aqui dentro')).toMatch(/espaços/);
    expect(validateApiKey(getAiProvider('adapta')!, 'qualquer-coisa-aqui')).toMatch(
      /não usa chave/,
    );
  });

  it('mascara a chave sem devolver o valor inteiro', () => {
    expect(maskApiKey('sk-ant-abcdef1234')).toBe('sk-••••••1234');
    expect(maskApiKey('curta')).toBe('••••••••');
  });
});

describe('payload de chat por provedor', () => {
  const messages = [
    { role: 'system' as const, content: 'Você ajuda com imóveis.' },
    { role: 'user' as const, content: 'Ideia de artigo sobre o Leblon' },
  ];

  it('monta estilo OpenAI para ChatGPT e Abacus', () => {
    const payload = buildChatPayload(getAiProvider('chatgpt')!, { messages });
    expect(payload.model).toBe('gpt-5');
    expect(payload.messages).toHaveLength(2);
  });

  it('monta estilo Anthropic para o Claude, com system separado', () => {
    const payload = buildChatPayload(getAiProvider('claude')!, { messages });
    expect(payload.system).toBe('Você ajuda com imóveis.');
    expect(payload.messages).toEqual([{ role: 'user', content: 'Ideia de artigo sobre o Leblon' }]);
    expect(payload.max_tokens).toBe(1024);
  });

  it('recusa chamada automática pela Adapta', () => {
    expect(() => buildChatPayload(getAiProvider('adapta')!, { messages })).toThrow(/API pública/);
  });

  it('exige modelo quando o provedor não tem padrão (Abacus)', () => {
    expect(() => buildChatPayload(getAiProvider('abacus')!, { messages })).toThrow(/modelo/);
    expect(buildChatPayload(getAiProvider('abacus')!, { messages, model: 'gpt-5' }).model).toBe(
      'gpt-5',
    );
  });
});

describe('cofre de chaves', () => {
  const secret = 'segredo-de-teste';

  it('cifra e decifra de volta, sem guardar o texto puro', () => {
    const stored = encryptApiKey('sk-ant-abcdef1234', secret);
    expect(stored).not.toContain('sk-ant-abcdef1234');
    expect(stored.startsWith('v1:')).toBe(true);
    expect(decryptApiKey(stored, secret)).toBe('sk-ant-abcdef1234');
  });

  it('falha com segredo errado ou ausente', () => {
    const stored = encryptApiKey('sk-ant-abcdef1234', secret);
    expect(() => decryptApiKey(stored, 'outro-segredo')).toThrow();
    expect(() => encryptApiKey('x'.repeat(20), undefined)).toThrow(/não configurado/);
  });
});
