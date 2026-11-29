export interface Lancamento {
  data: string; // AAAA-MM-DD
  descricao: string;
  valor: number;
}

export function listarLancamentos(): Lancamento[] {
  return [
    { data: '2026-11-20', descricao: 'Mercado', valor: -120.5 },
    { data: '2026-10-02', descricao: 'Salário', valor: 5000 },
    { data: '2026-11-05', descricao: 'Farmácia', valor: -35.9 },
  ];
}
