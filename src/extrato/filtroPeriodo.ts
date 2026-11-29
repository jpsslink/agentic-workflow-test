import { Lancamento } from './lancamentos';
import { ehDataValida, Periodo } from './periodo';

export function filtrarPorPeriodo(lancamentos: readonly Lancamento[], periodo: Periodo): Lancamento[] {
  return lancamentos
    .filter((l) => ehDataValida(l.data) && periodo.inicio <= l.data && l.data <= periodo.fim)
    .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
}
