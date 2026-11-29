import { ehDataValida, ehPeriodoValido, hojeLocal, periodoPadrao, subtrairDias } from '../periodo';

describe('ehDataValida', () => {
  test('aceita datas existentes, inclusive 29/02 de ano bissexto', () => {
    expect(ehDataValida('2026-11-05')).toBe(true);
    expect(ehDataValida('2024-02-29')).toBe(true);
  });

  test.each(['2026/11/05', '26-11-05', '2026-11-5', ''])('rejeita formato fora de AAAA-MM-DD: %p', (data) => {
    expect(ehDataValida(data)).toBe(false);
  });

  test.each(['2026-02-30', '2026-13-45', '2025-02-29'])('rejeita data inexistente: %p', (data) => {
    expect(ehDataValida(data)).toBe(false);
  });
});

describe('ehPeriodoValido', () => {
  test('aceita inicial anterior à final', () => {
    expect(ehPeriodoValido({ inicio: '2026-11-01', fim: '2026-11-30' })).toBe(true);
  });

  test('aceita período de um dia (inicial igual à final)', () => {
    expect(ehPeriodoValido({ inicio: '2026-11-05', fim: '2026-11-05' })).toBe(true);
  });

  test('rejeita inicial posterior à final', () => {
    expect(ehPeriodoValido({ inicio: '2026-11-30', fim: '2026-11-01' })).toBe(false);
  });
});

describe('subtrairDias', () => {
  test('subtrai dentro do mesmo mês', () => {
    expect(subtrairDias('2026-11-27', 5)).toBe('2026-11-22');
  });

  test('atravessa a virada de mês', () => {
    expect(subtrairDias('2026-03-01', 1)).toBe('2026-02-28');
  });
});

describe('periodoPadrao', () => {
  test('últimos 30 dias corridos, de hoje - 29 até hoje (AC-05)', () => {
    expect(periodoPadrao('2026-11-27')).toEqual({ inicio: '2026-10-29', fim: '2026-11-27' });
  });

  test('atravessa a virada de mês e de ano (AC-17)', () => {
    expect(periodoPadrao('2026-01-10')).toEqual({ inicio: '2025-12-12', fim: '2026-01-10' });
  });
});

describe('hojeLocal', () => {
  test('usa os componentes locais, perto da meia-noite', () => {
    expect(hojeLocal(new Date(2026, 10, 27, 23, 30))).toBe('2026-11-27');
  });

  test('preenche zero à esquerda em mês e dia', () => {
    expect(hojeLocal(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  test('sem argumento devolve uma data válida', () => {
    expect(ehDataValida(hojeLocal())).toBe(true);
  });
});
