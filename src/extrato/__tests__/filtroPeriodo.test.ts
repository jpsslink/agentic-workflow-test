import { filtrarPorPeriodo } from '../filtroPeriodo';
import { Lancamento, listarLancamentos } from '../lancamentos';

const l = (data: string, descricao = 'x'): Lancamento => ({ data, descricao, valor: -1 });

describe('filtrarPorPeriodo - seleção', () => {
  test('inclui as duas pontas e exclui um dia antes e um dia depois (AC-01)', () => {
    const lista = [l('2026-10-31', 'antes'), l('2026-11-01', 'ini'), l('2026-11-30', 'fim'), l('2026-12-01', 'depois')];
    const r = filtrarPorPeriodo(lista, { inicio: '2026-11-01', fim: '2026-11-30' });
    expect(r.map((x) => x.descricao).sort()).toEqual(['fim', 'ini']);
  });

  test('inicial igual à final devolve exatamente os lançamentos da data (AC-14)', () => {
    const lista = [l('2026-11-04'), l('2026-11-05', 'a'), l('2026-11-05', 'b'), l('2026-11-06')];
    const r = filtrarPorPeriodo(lista, { inicio: '2026-11-05', fim: '2026-11-05' });
    expect(r.map((x) => x.descricao).sort()).toEqual(['a', 'b']);
    expect(r.every((x) => x.data === '2026-11-05')).toBe(true);
  });

  test('lista vazia devolve [] sem lançar erro (AC-15)', () => {
    expect(filtrarPorPeriodo([], { inicio: '2026-11-01', fim: '2026-11-30' })).toEqual([]);
  });

  test('data malformada ou inexistente fica de fora sem lançar erro (AC-16)', () => {
    const lista = [l('20/11/2026'), l('2026-11-5'), l('2026-02-30'), l('2026-11-10', 'ok')];
    const r = filtrarPorPeriodo(lista, { inicio: '2000-01-01', fim: '2099-12-31' });
    expect(r).toEqual([l('2026-11-10', 'ok')]);
  });

  test('período invertido devolve [] sem lançar erro', () => {
    expect(filtrarPorPeriodo([l('2026-11-15')], { inicio: '2026-11-30', fim: '2026-11-01' })).toEqual([]);
  });
});

describe('filtrarPorPeriodo - ordenação', () => {
  const periodo = { inicio: '2026-11-01', fim: '2026-11-30' };

  test('ordena por data decrescente, o mais recente primeiro (AC-02)', () => {
    const r = filtrarPorPeriodo(
      [l('2026-11-05', 'b'), l('2026-11-28', 'd'), l('2026-11-01', 'a'), l('2026-11-15', 'c')],
      periodo,
    );
    expect(r.map((x) => x.data)).toEqual(['2026-11-28', '2026-11-15', '2026-11-05', '2026-11-01']);
  });

  test('mantém a ordem relativa da entrada para datas iguais (AC-03)', () => {
    const r = filtrarPorPeriodo(
      [l('2026-11-20', 'z'), l('2026-11-10', 'c'), l('2026-11-10', 'a'), l('2026-11-10', 'b')],
      periodo,
    );
    expect(r.map((x) => x.descricao)).toEqual(['z', 'c', 'a', 'b']);
  });

  test('não altera lista nem itens de entrada congelados (AC-04)', () => {
    const lista = [l('2026-11-05', 'a'), l('2026-11-20', 'b')].map((x) => Object.freeze(x));
    Object.freeze(lista);
    const copia = JSON.parse(JSON.stringify(lista));
    expect(() => filtrarPorPeriodo(lista, periodo)).not.toThrow();
    expect(lista).toEqual(copia);
  });

  test('critério de sucesso com listarLancamentos(): Mercado e depois Farmácia, sem Salário', () => {
    const r = filtrarPorPeriodo(listarLancamentos(), periodo);
    expect(r.map((x) => [x.data, x.descricao])).toEqual([
      ['2026-11-20', 'Mercado'],
      ['2026-11-05', 'Farmácia'],
    ]);
  });
});
