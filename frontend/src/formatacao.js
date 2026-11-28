const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBrasileira = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

export function formatarMoeda(valor) {
  return moeda.format(valor);
}

export function formatarData(data) {
  return dataBrasileira.format(new Date(data));
}
