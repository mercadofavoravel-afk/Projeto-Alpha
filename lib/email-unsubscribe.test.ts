import { describe, expect, it } from 'vitest';

import {
  buildUnsubscribeUrl,
  createUnsubscribeToken,
  readUnsubscribeToken,
} from './email-unsubscribe';

const SECRET = 'segredo-de-teste';

describe('descadastro de e-mail', () => {
  it('token válido devolve o e-mail normalizado', () => {
    const token = createUnsubscribeToken('  Pessoa@Exemplo.com ', SECRET);
    expect(readUnsubscribeToken(token, SECRET)).toBe('pessoa@exemplo.com');
  });

  it('token com outro segredo é recusado', () => {
    const token = createUnsubscribeToken('pessoa@exemplo.com', SECRET);
    expect(readUnsubscribeToken(token, 'outro-segredo')).toBeNull();
  });

  it('token adulterado é recusado', () => {
    const token = createUnsubscribeToken('pessoa@exemplo.com', SECRET);
    const [payload, signature] = token.split('.');
    const forgedPayload = Buffer.from('outra@exemplo.com').toString('base64url');
    expect(readUnsubscribeToken(`${forgedPayload}.${signature}`, SECRET)).toBeNull();
    expect(readUnsubscribeToken(`${payload}.assinatura-qualquer`, SECRET)).toBeNull();
    expect(readUnsubscribeToken('lixo', SECRET)).toBeNull();
    expect(readUnsubscribeToken('', SECRET)).toBeNull();
  });

  it('sem segredo configurado nada é aceito nem criado', () => {
    const token = createUnsubscribeToken('pessoa@exemplo.com', SECRET);
    expect(readUnsubscribeToken(token, '')).toBeNull();
    expect(() => createUnsubscribeToken('pessoa@exemplo.com', '')).toThrow();
  });

  it('monta a URL pública de descadastro com o token', () => {
    const url = buildUnsubscribeUrl('https://exemplo.com.br/alpha/', 'pessoa@exemplo.com', SECRET);
    expect(url.startsWith('https://exemplo.com.br/alpha/descadastrar-email?token=')).toBe(true);
    const token = decodeURIComponent(url.split('token=')[1]);
    expect(readUnsubscribeToken(token, SECRET)).toBe('pessoa@exemplo.com');
  });
});
