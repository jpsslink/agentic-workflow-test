import { filtrarPorPeriodo } from './filtroPeriodo';
import { Lancamento, listarLancamentos } from './lancamentos';
import { ehPeriodoValido, hojeLocal, Periodo, periodoPadrao } from './periodo';

export const MENSAGEM_VAZIO = 'Nenhum lançamento encontrado no período selecionado.';
export const MENSAGEM_PERIODO_INVALIDO = 'A data inicial deve ser anterior ou igual à data final.';

export interface EstadoExtrato {
  readonly lancamentos: readonly Lancamento[]; // lista completa, base de todo recálculo
  readonly periodo: Periodo; // o que o seletor mostra (pode ser inválido)
  readonly periodoAplicado: Periodo; // último período válido aplicado
  readonly exibidos: readonly Lancamento[]; // [] quando avisoVazio !== null
  readonly avisoVazio: string | null;
  readonly erroPeriodo: string | null;
}

function aplicarPeriodo(lancamentos: readonly Lancamento[], periodo: Periodo): EstadoExtrato {
  const exibidos = filtrarPorPeriodo(lancamentos, periodo);
  return {
    lancamentos,
    periodo,
    periodoAplicado: periodo,
    exibidos,
    avisoVazio: exibidos.length === 0 ? MENSAGEM_VAZIO : null,
    erroPeriodo: null,
  };
}

export function criarEstadoExtrato(
  opcoes: { hoje?: string; lancamentos?: readonly Lancamento[] } = {},
): EstadoExtrato {
  const { hoje = hojeLocal(), lancamentos = listarLancamentos() } = opcoes;
  return aplicarPeriodo(lancamentos, periodoPadrao(hoje));
}

export function selecionarPeriodo(estado: EstadoExtrato, periodo: Periodo): EstadoExtrato {
  if (!ehPeriodoValido(periodo)) {
    return { ...estado, periodo, erroPeriodo: MENSAGEM_PERIODO_INVALIDO };
  }
  return aplicarPeriodo(estado.lancamentos, periodo);
}
