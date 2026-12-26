import { describe, expect, it } from 'vitest';

import sitemap from './sitemap';

describe('sitemap', () => {
  it('fica vazio: toda URL pública redireciona para o site mãe', () => {
    expect(sitemap()).toEqual([]);
  });
});
