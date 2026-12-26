# Ponte formulário do site → CRM (Captação IAP / Fluent Forms ID 3)

Especificação construída em 25/dez/2026. **Lado do CRM: pronto no código**
(`app/api/integrations/site-form/leads/route.ts` + `lib/site-form-lead.ts`,
mesmo padrão dos receptores Google Ads/Meta). **Lado do site: NÃO mexido
nesta tarefa** — este documento é a especificação para ativarmos depois,
com as aprovações normais (push/deploy do CRM e snippet no WordPress).

## Endpoint

```
POST https://imoveisdealtopadraorio.com.br/alpha/api/integrations/site-form/leads
Content-Type: application/json
Authorization: Bearer <SITE_FORM_WEBHOOK_SECRET>
```

- O segredo (`SITE_FORM_WEBHOOK_SECRET`, 32+ caracteres) vive em dois
  lugares apenas: env de produção na Vercel e a constante do snippet PHP
  no site (servidor — nunca em JavaScript de página, nunca na URL).
- Sem a env configurada, o receptor responde `503 Integração não
  configurada` — ou seja, o código pode ir ao ar antes do segredo existir,
  sem receber nada.

## Payload (contrato)

```json
{
  "name": "Maria Silva",
  "phone": "(21) 96426-1042",
  "email": "maria@example.com",
  "origin": "COLEÇÃO LEBLON",
  "origin_url": "https://imoveisdealtopadraorio.com.br/colecao-leblon/",
  "neighborhood": "Leblon",
  "answers": {
    "p1_avanco":    { "points": 50, "label": "De imediato" },
    "p2_valor":     { "points": 28, "label": "De R$ 3 a R$ 5 milhões" },
    "p3_tipologia": { "points": 10, "label": "3 quartos" },
    "p4_pagamento": { "points": 15, "label": "Recursos próprios" }
  },
  "score": 103,
  "qualified": true,
  "entry_id": "14",
  "utm_source": "google",
  "utm_medium": "organic",
  "utm_campaign": ""
}
```

- Obrigatórios: `name` (2+ caracteres) e `phone` (telefone BR válido).
  `email` é opcional, mas validado quando presente.
- Os valores dos radios do formulário **são os pontos** de cada resposta;
  `answers` aceita `{points, label}` ou só o número. `label` é opcional.
- `score`/`qualified` podem ser omitidos: o CRM recalcula a partir dos
  pontos, com a mesma regra do site (qualificado = score **> 50**).
- `entry_id` é o ID da entrada no Fluent Forms — torna reenvios seguros
  (idempotência por `ExternalLeadReceipt` provedor `SITE_FORM`).

## Comportamento do receptor

- Cria o lead com `source = "Site | formulário Captação IAP — {origem}"`,
  a origem (produto/página) e as respostas + pontuação gravadas na
  mensagem do lead e no `AuditLog` (`lead.site_form_received`), atribuição
  pela roleta (`resolveLeadAssignment`), atividade de primeiro atendimento
  e notificação de lead novo — igual aos demais receptores.
- **Dedupe por telefone**: se já existir lead com o mesmo número (comparação
  por dígitos normalizados, qualquer formatação), **não cria de novo** e
  responde `{ "ok": true, "duplicate": true }`.
- Respostas: `200 {ok:true}` (novo) · `200 {ok:true, duplicate:true}` ·
  `400` dados incompletos · `401` segredo inválido · `413/415` formato ·
  `503` temporário (o remetente pode tentar de novo; o `entry_id` protege).

## Lado do site (para ativar depois — NÃO feito nesta tarefa)

O Fluent Forms gratuito não tem módulo de webhook (é recurso Pro), então
o envio sai por um **snippet PHP no WPCode** usando o hook oficial do
Fluent Forms, que dispara no servidor logo após a entrada ser salva:

```php
// WPCode → PHP snippet (executar em todo o site, somente servidor)
define('IAP_CRM_FORM_SECRET', '/* o mesmo valor da env SITE_FORM_WEBHOOK_SECRET */');

add_action('fluentform/submission_inserted', function ($entryId, $formData, $form) {
    if ((int) $form->id !== 3) return; // Só o Captação IAP
    $points = function ($key) use ($formData) {
        return isset($formData[$key]) ? (int) $formData[$key] : 0;
    };
    $score = $points('p1_avanco') + $points('p2_valor') + $points('p3_tipologia') + $points('p4_pagamento');
    $payload = array(
        'name'         => $formData['nome'] ?? '',
        'phone'        => $formData['whatsapp'] ?? '',
        'email'        => $formData['email'] ?? '',
        'origin'       => $formData['origem'] ?? '',
        'origin_url'   => $formData['origem_url'] ?? '',
        'answers'      => array(
            'p1_avanco'    => $points('p1_avanco'),
            'p2_valor'     => $points('p2_valor'),
            'p3_tipologia' => $points('p3_tipologia'),
            'p4_pagamento' => $points('p4_pagamento'),
        ),
        'score'        => $score,
        'qualified'    => $score > 50,
        'entry_id'     => (string) $entryId,
        'utm_source'   => $formData['utm_source'] ?? '',
        'utm_medium'   => $formData['utm_medium'] ?? '',
        'utm_campaign' => $formData['utm_campaign'] ?? '',
    );
    $response = wp_remote_post('https://imoveisdealtopadraorio.com.br/alpha/api/integrations/site-form/leads', array(
        'timeout' => 4,
        'headers' => array(
            'Content-Type'  => 'application/json',
            'Authorization' => 'Bearer ' . IAP_CRM_FORM_SECRET,
        ),
        'body' => wp_json_encode($payload),
    ));
    if (is_wp_error($response) || wp_remote_retrieve_response_code($response) >= 400) {
        error_log('[ponte-crm] envio falhou para a entrada ' . $entryId);
    }
}, 10, 3);
```

Notas do snippet:

- Os nomes de campo (`nome`, `whatsapp`, `email`, `p1_avanco`, …) são os
  nomes configurados no formulário ID 3; conferir no construtor do Fluent
  Forms na ativação e ajustar o mapa se algum nome divergir. Acrescentar
  um campo oculto `origem_url` ao formulário (ou montar a URL no snippet)
  se quisermos a página exata além do nome do produto.
- Falha no envio **nunca** quebra o formulário: a entrada já está salva
  no Fluent Forms (a rede de segurança atual continua valendo) e o erro
  vai só para o log.
- O snippet JS 9175 (pontuação + redirecionamento para /obrigado/) **não
  muda** — a ponte é aditiva e usa a mesma pontuação que ele calcula.
- Alternativa futura: com Fluent Forms Pro, o módulo de webhook nativo
  pode substituir o snippet usando o mesmo endpoint/cabeçalho/payload.

## Checklist de ativação (quando for a vez)

1. Gerar o segredo e criar a env `SITE_FORM_WEBHOOK_SECRET` na Vercel
   (produção) — sem registrar o valor em arquivo/chat.
2. Levar o código do CRM ao ar (push/PR/CI/merge/deploy — aprovações do
   Waldir no GitHub, como nos PRs #157/#158).
3. Criar o snippet PHP no WPCode (inativo), colar o mesmo segredo,
   conferir os nomes de campo do formulário ID 3 e ativar.
4. Teste real: enviar o formulário numa página de produto e conferir
   (a) a entrada no Fluent Forms, (b) o lead no CRM com origem/pontuação,
   (c) um segundo envio com o mesmo telefone voltando `duplicate: true`
   sem criar lead novo.
5. Só então considerar a ponte "no ar" — e a homologação final é do Waldir.
