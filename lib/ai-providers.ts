// Painel de IA (BYOK) — registro dos provedores que o usuário pode conectar
// com a conta e a chave DELE. O Alpha nunca embute chave própria nem paga
// consumo de IA para o licenciado: cada usuário conecta só o que usa.
//
// Desenho fechado com Waldir em 09/dez/2026 (ver GOAL do projeto):
// Muse (Meta Model API), Claude (Anthropic), Abacus/RouteLLM, ChatGPT
// (OpenAI) e Adapta. Dessas, só a Adapta NÃO tem API pública encontrada —
// ela entra como conta externa, sem promessa de chamada por API.

export const AI_PROVIDER_IDS = ['muse', 'claude', 'abacus', 'chatgpt', 'adapta'] as const;

export type AiProviderId = (typeof AI_PROVIDER_IDS)[number];

export type AiConnectionKind = 'api_key' | 'external_account';

export interface AiProvider {
  id: AiProviderId;
  name: string;
  kind: AiConnectionKind;
  /** true quando existe API pública para chamar com a chave do usuário. */
  apiAvailable: boolean;
  /** Base da API quando pública e conhecida; null quando a confirmar. */
  baseUrl: string | null;
  /** Estilo do corpo da chamada de chat. */
  chatStyle: 'openai' | 'anthropic' | null;
  defaultModel: string | null;
  /** Onde o usuário obtém a própria chave (texto curto para a tela). */
  keyHint: string;
  note: string;
}

export const AI_PROVIDERS: AiProvider[] = [
  {
    id: 'muse',
    name: 'Muse (Meta)',
    kind: 'api_key',
    apiAvailable: true,
    // Endpoint exato da Meta Model API é confirmado na ativação da chave;
    // não fixamos uma URL não verificada no código.
    baseUrl: null,
    chatStyle: 'openai',
    defaultModel: 'muse-spark',
    keyHint: 'Chave da Meta Model API, da sua conta Meta.',
    note: 'Não existe "login do Muse" para embutir o assistente pessoal em outro app; a conexão é pela Model API, com a sua chave.',
  },
  {
    id: 'claude',
    name: 'Claude (Anthropic)',
    kind: 'api_key',
    apiAvailable: true,
    baseUrl: 'https://api.anthropic.com/v1',
    chatStyle: 'anthropic',
    defaultModel: 'claude-sonnet-4-5',
    keyHint: 'Chave criada em console.anthropic.com, na sua conta.',
    note: 'Chamadas pela Messages API da Anthropic, cobradas na sua conta.',
  },
  {
    id: 'abacus',
    name: 'Abacus (RouteLLM)',
    kind: 'api_key',
    apiAvailable: true,
    baseUrl: 'https://routellm.abacus.ai/v1',
    chatStyle: 'openai',
    defaultModel: null,
    keyHint: 'Uma chave RouteLLM da sua conta Abacus.',
    note: 'Uma chave só acessa vários modelos (GPT, Claude, Gemini...); o modelo é escolhido por chamada.',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT (OpenAI)',
    kind: 'api_key',
    apiAvailable: true,
    baseUrl: 'https://api.openai.com/v1',
    chatStyle: 'openai',
    defaultModel: 'gpt-5',
    keyHint: 'Chave da plataforma OpenAI, da sua conta.',
    note: 'Chamadas pela API da OpenAI, cobradas na sua conta.',
  },
  {
    id: 'adapta',
    name: 'Adapta',
    kind: 'external_account',
    apiAvailable: false,
    baseUrl: null,
    chatStyle: null,
    defaultModel: null,
    keyHint: 'Sem chave: a Adapta é usada na conta do usuário, fora desta tela.',
    note: 'Não foi encontrada API pública da Adapta (o ONE é um ambiente de uso, não uma API). Por isso ela não recebe chave aqui e o painel não promete chamada automática por ela.',
  },
];

export function getAiProvider(id: string): AiProvider | null {
  return AI_PROVIDERS.find((p) => p.id === id) ?? null;
}

/** Validação mínima e honesta: formato plausível, sem testar a chave na rede. */
export function validateApiKey(provider: AiProvider, key: string): string | null {
  if (provider.kind !== 'api_key') return 'Este provedor não usa chave de API.';
  const value = key.trim();
  if (!value) return 'Informe a chave.';
  if (value.length < 12) return 'Chave curta demais para ser válida.';
  if (/\s/.test(value)) return 'A chave não pode conter espaços.';
  return null;
}

/** Máscara exibida na tela: nunca a chave inteira de volta. */
export function maskApiKey(key: string): string {
  const value = key.trim();
  if (value.length <= 8) return '••••••••';
  return `${value.slice(0, 3)}••••••${value.slice(-4)}`;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Monta o corpo da chamada de chat no estilo do provedor, sem enviar nada.
 * Quem chama decide a URL final (baseUrl do provedor) e injeta a chave do
 * próprio usuário no cabeçalho — a chave nunca entra no corpo nem no log.
 */
export function buildChatPayload(
  provider: AiProvider,
  input: { model?: string; messages: ChatMessage[]; maxTokens?: number },
): Record<string, unknown> {
  if (!provider.apiAvailable || !provider.chatStyle) {
    throw new Error(`Provedor ${provider.id} não tem API pública para chamada automática.`);
  }
  const model = input.model?.trim() || provider.defaultModel;
  if (!model) throw new Error(`Informe o modelo para o provedor ${provider.id}.`);
  if (provider.chatStyle === 'anthropic') {
    const system = input.messages.find((m) => m.role === 'system')?.content;
    return {
      model,
      max_tokens: input.maxTokens ?? 1024,
      ...(system ? { system } : {}),
      messages: input.messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({ role: m.role, content: m.content })),
    };
  }
  return {
    model,
    messages: input.messages.map((m) => ({ role: m.role, content: m.content })),
    ...(input.maxTokens ? { max_tokens: input.maxTokens } : {}),
  };
}
