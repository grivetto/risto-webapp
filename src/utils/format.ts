export function formatEuro(amount: number): string {
  return `€\u00A0${amount.toFixed(2).replace('.', ',')}`;
}

