export const toCents = (n: number) => Math.round((n ?? 0) * 100)
export const fromCents = (c: number) => Number(c || 0) / 100
export const sumCents = (...xs: number[]) => xs.reduce((a, b) => a + toCents(b), 0)
export const BRL = (n: number) => `R$ ${Number(n || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`
export const USD = (n: number) => `US$ ${Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`
export const formatPercent = (n: number) => `${(Number(n || 0) * 100).toFixed(2)}%`