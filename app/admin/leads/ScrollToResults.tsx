'use client';

import { useEffect } from 'react';

/**
 * Depois de aplicar um filtro, traz a tabela de resultados para a vista —
 * o usuário nunca precisa caçar a lista no fim da página.
 */
export function ScrollToResults() {
  useEffect(() => {
    const target = document.getElementById('resultados');
    if (target) {
      target.scrollIntoView({ block: 'start' });
    }
  }, []);

  return null;
}
