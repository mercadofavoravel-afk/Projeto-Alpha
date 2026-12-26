/**
 * Faixa de passos das telas de campanha: mostra o caminho linear
 * (escolher → escrever → conferir → confirmar) em linguagem simples.
 */
export function FlowSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="flow-steps" aria-label="Como funciona">
      {steps.map((step, index) => (
        <li key={step}>
          <b>{index + 1}</b>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
