import { criarEstadoExtrato, MENSAGEM_PERIODO_INVALIDO, MENSAGEM_VAZIO, selecionarPeriodo } from '../estadoExtrato';
import { filtrarPorPeriodo } from '../filtroPeriodo';
import { Lancamento } from '../lancamentos';
import { periodoPadrao } from '../periodo';

const lancamentos: Lancamento[] = [
  { data: '2026-11-20', descricao: 'Mercado', valor: -120.5 },
  { data: '2026-10-02', descricao: 'Salário', valor: 5000 },
  { data: '2026-11-05', descricao: 'Farmácia', valor: -35.9 },
];

describe('mensagens', () => {
  test('textos definidos na spec', () => {
    expect(MENSAGEM_VAZIO).toBe('Nenhum lançamento encontrado no período selecionado.');
    expect(MENSAGEM_PERIODO_INVALIDO).toBe('A data inicial deve ser anterior ou igual à data final.');
  });
});

describe('criarEstadoExtrato', () => {
  test('abre com os últimos 30 dias, sem erro (AC-05)', () => {
    const e = criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });
    const esperado = { inicio: '2026-10-29', fim: '2026-11-27' };
    expect(e.periodo).toEqual(esperado);
    expect(e.periodoAplicado).toEqual(esperado);
    expect(e.erroPeriodo).toBeNull();
  });

  test('atravessa a virada de ano (AC-17)', () => {
    const e = criarEstadoExtrato({ hoje: '2026-01-10', lancamentos });
    expect(e.periodo).toEqual({ inicio: '2025-12-12', fim: '2026-01-10' });
  });

  test('exibidos é o filtro do período padrão (AC-06)', () => {
    const e = criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });
    expect(e.exibidos).toEqual(filtrarPorPeriodo(lancamentos, periodoPadrao('2026-11-27')));
    expect(e.exibidos.map((x) => x.descricao)).toEqual(['Mercado', 'Farmácia']);
  });

  test('com lançamentos no período não há aviso de vazio (AC-07)', () => {
    const e = criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });
    expect(e.exibidos.length).toBeGreaterThan(0);
    expect(e.avisoVazio).toBeNull();
  });

  test('sem lançamentos no período expõe o aviso de vazio (AC-08)', () => {
    const e = criarEstadoExtrato({ hoje: '2027-06-01', lancamentos });
    expect(e.exibidos).toEqual([]);
    expect(e.avisoVazio).toBe(MENSAGEM_VAZIO);
  });

  test('cada item exibido tem data, descricao e valor (AC-10)', () => {
    const e = criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });
    expect(e.exibidos[0]).toEqual({ data: '2026-11-20', descricao: 'Mercado', valor: -120.5 });
    expect(e.exibidos[1]).toEqual({ data: '2026-11-05', descricao: 'Farmácia', valor: -35.9 });
  });
});

describe('selecionarPeriodo - período válido', () => {
  const base = () => criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });

  test('período com lançamentos expõe a lista e nenhum aviso (AC-07)', () => {
    const e = selecionarPeriodo(base(), { inicio: '2026-10-01', fim: '2026-10-31' });
    expect(e.exibidos).toEqual([{ data: '2026-10-02', descricao: 'Salário', valor: 5000 }]);
    expect(e.avisoVazio).toBeNull();
    expect(e.periodo).toEqual({ inicio: '2026-10-01', fim: '2026-10-31' });
    expect(e.periodoAplicado).toEqual(e.periodo);
  });

  test('período sem lançamentos expõe o aviso de vazio (AC-08)', () => {
    const e = selecionarPeriodo(base(), { inicio: '2026-09-01', fim: '2026-09-30' });
    expect(e.exibidos).toEqual([]);
    expect(e.avisoVazio).toBe(MENSAGEM_VAZIO);
    expect(e.erroPeriodo).toBeNull();
  });

  test('estreitar e depois alargar devolve os lançamentos excluídos (AC-09)', () => {
    const estreito = selecionarPeriodo(base(), { inicio: '2026-11-20', fim: '2026-11-20' });
    expect(estreito.exibidos.map((x) => x.descricao)).toEqual(['Mercado']);
    const largo = selecionarPeriodo(estreito, { inicio: '2026-10-01', fim: '2026-11-30' });
    expect(largo.exibidos.map((x) => x.descricao).sort()).toEqual(['Farmácia', 'Mercado', 'Salário']);
  });

  test('data final posterior a hoje aplica o filtro sem erro (AC-18)', () => {
    const e = selecionarPeriodo(base(), { inicio: '2026-11-01', fim: '2030-01-01' });
    expect(e.erroPeriodo).toBeNull();
    expect(e.exibidos.map((x) => x.descricao)).toEqual(['Mercado', 'Farmácia']);
  });

  test('período com mais de 365 dias aplica o filtro sem erro (AC-19)', () => {
    const e = selecionarPeriodo(base(), { inicio: '2020-01-01', fim: '2026-11-27' });
    expect(e.erroPeriodo).toBeNull();
    expect(e.exibidos).toHaveLength(3);
  });

  test('criar o estado de novo volta ao período padrão (AC-20)', () => {
    selecionarPeriodo(base(), { inicio: '2020-01-01', fim: '2020-01-31' });
    expect(criarEstadoExtrato({ hoje: '2026-11-27', lancamentos }).periodo).toEqual({
      inicio: '2026-10-29',
      fim: '2026-11-27',
    });
  });

  test('não altera o estado recebido', () => {
    const antes = base();
    const copia = JSON.parse(JSON.stringify(antes));
    selecionarPeriodo(antes, { inicio: '2026-09-01', fim: '2026-09-30' });
    expect(antes).toEqual(copia);
  });
});

describe('selecionarPeriodo - período inválido', () => {
  const invalido = { inicio: '2026-11-30', fim: '2026-11-01' };

  test('marca o período como inválido e guarda o escolhido (AC-11)', () => {
    const e = selecionarPeriodo(criarEstadoExtrato({ hoje: '2026-11-27', lancamentos }), invalido);
    expect(e.erroPeriodo).toBe(MENSAGEM_PERIODO_INVALIDO);
    expect(e.periodo).toEqual(invalido);
  });

  test('mantém a última lista e o último período aplicado (AC-12)', () => {
    const antes = criarEstadoExtrato({ hoje: '2026-11-27', lancamentos });
    const e = selecionarPeriodo(antes, invalido);
    expect(e.exibidos).toEqual(antes.exibidos);
    expect(e.exibidos).toHaveLength(2);
    expect(e.periodoAplicado).toEqual(antes.periodoAplicado);
    expect(e.avisoVazio).toBeNull();
  });

  test('mantém o aviso de vazio anterior (AC-12)', () => {
    const vazio = criarEstadoExtrato({ hoje: '2027-06-01', lancamentos });
    const e = selecionarPeriodo(vazio, invalido);
    expect(e.avisoVazio).toBe(MENSAGEM_VAZIO);
    expect(e.exibidos).toEqual([]);
  });

  test('período válido depois de um inválido remove o erro e recalcula (AC-13)', () => {
    const inv = selecionarPeriodo(criarEstadoExtrato({ hoje: '2026-11-27', lancamentos }), invalido);
    const e = selecionarPeriodo(inv, { inicio: '2026-10-01', fim: '2026-10-31' });
    expect(e.erroPeriodo).toBeNull();
    expect(e.exibidos).toEqual([{ data: '2026-10-02', descricao: 'Salário', valor: 5000 }]);
    expect(e.periodoAplicado).toEqual({ inicio: '2026-10-01', fim: '2026-10-31' });
  });
});
