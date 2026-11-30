import { listarLancamentos } from '../lancamentos';

test('lista os lançamentos do extrato', () => {
  expect(listarLancamentos()).toHaveLength(3);
});
