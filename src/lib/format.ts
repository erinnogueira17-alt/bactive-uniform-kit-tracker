export function formatRand(amount: number | string): string {
  const n = typeof amount === 'string' ? Number(amount) : amount;
  return Number.isInteger(n) ? `R${n}` : `R${n.toFixed(2)}`;
}

export function formatDays(daysPerWeek: number): string {
  return `${daysPerWeek} Day${daysPerWeek === 1 ? '' : 's'} / week`;
}
