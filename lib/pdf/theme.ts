
export const brand = {
  primary: '#1d4ed8', // azul
  accent: '#e11d48',  // vermelho
  text: '#111827',
  muted: '#6b7280',
  bg: '#ffffff',
  zebra: '#f8fafc'
};

export const money = (n: number) => `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const usd = (n: number) => `US$ ${n.toFixed(2)}`;
