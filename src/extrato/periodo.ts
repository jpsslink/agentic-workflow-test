export interface Periodo {
  readonly inicio: string; // AAAA-MM-DD
  readonly fim: string; // AAAA-MM-DD
}

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

export function ehDataValida(data: string): boolean {
  if (!FORMATO_DATA.test(data)) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

export function ehPeriodoValido(periodo: Periodo): boolean {
  return periodo.inicio <= periodo.fim;
}

export function subtrairDias(data: string, dias: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  const d = new Date(Date.UTC(ano, mes - 1, dia - dias));
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${String(d.getUTCFullYear()).padStart(4, '0')}-${mm}-${dd}`;
}

export function periodoPadrao(hoje: string): Periodo {
  return { inicio: subtrairDias(hoje, 29), fim: hoje };
}

export function hojeLocal(agora: Date = new Date()): string {
  const mm = String(agora.getMonth() + 1).padStart(2, '0');
  const dd = String(agora.getDate()).padStart(2, '0');
  return `${String(agora.getFullYear()).padStart(4, '0')}-${mm}-${dd}`;
}
