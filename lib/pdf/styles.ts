
import { StyleSheet } from '@react-pdf/renderer';

// Estilos padronizados para PDFs da Importe Tech
export const pdfStyles = StyleSheet.create({
  // Layout principal
  page: {
    fontFamily: 'Inter',
    fontSize: 10,
    lineHeight: 1.4,
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 35,
    backgroundColor: '#ffffff',
  },
  
  // Cabeçalho e rodapé
  header: {
    position: 'absolute',
    top: 20,
    left: 35,
    right: 35,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 35,
    right: 35,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 8,
    color: '#6b7280',
  },
  
  // Logo e identidade visual
  logo: {
    fontSize: 16,
    fontWeight: 700,
    color: '#dc2626', // Vermelho
  },
  
  logoGradient: {
    fontSize: 16,
    fontWeight: 700,
    background: 'linear-gradient(135deg, #dc2626 0%, #2563eb 100%)',
  },
  
  // Títulos
  pageTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 30,
  },
  
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 15,
    paddingBottom: 5,
    borderBottomWidth: 2,
    borderBottomColor: '#dc2626',
  },
  
  subsectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 10,
  },
  
  // Texto
  paragraph: {
    fontSize: 10,
    color: '#374151',
    marginBottom: 8,
    lineHeight: 1.5,
  },
  
  smallText: {
    fontSize: 8,
    color: '#6b7280',
    lineHeight: 1.3,
  },
  
  // Tabelas
  table: {
    display: 'table',
    width: 'auto',
    marginBottom: 15,
  },
  
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 6,
  },
  
  tableRowZebra: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 6,
    backgroundColor: '#f9fafb',
  },
  
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    paddingVertical: 8,
    fontWeight: 600,
    borderBottomWidth: 2,
    borderBottomColor: '#d1d5db',
  },
  
  tableCell: {
    flex: 1,
    paddingHorizontal: 8,
    fontSize: 9,
    color: '#374151',
  },
  
  tableCellRight: {
    flex: 1,
    paddingHorizontal: 8,
    fontSize: 9,
    color: '#374151',
    textAlign: 'right',
  },
  
  tableCellCenter: {
    flex: 1,
    paddingHorizontal: 8,
    fontSize: 9,
    color: '#374151',
    textAlign: 'center',
  },
  
  // Cards e destaque
  summaryCard: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  
  alertCard: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  
  successCard: {
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  
  warningCard: {
    backgroundColor: '#fffbeb',
    border: '1px solid #fed7aa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  
  // Status badges
  statusOK: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontSize: 8,
    fontWeight: 600,
    textAlign: 'center',
  },
  
  statusAtencao: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontSize: 8,
    fontWeight: 600,
    textAlign: 'center',
  },
  
  statusCritico: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontSize: 8,
    fontWeight: 600,
    textAlign: 'center',
  },
  
  // Valores monetários
  currencyBRL: {
    fontWeight: 600,
    color: '#059669',
  },
  
  currencyUSD: {
    fontWeight: 600,
    color: '#2563eb',
  },
  
  percentage: {
    fontWeight: 600,
    color: '#7c3aed',
  },
  
  // Layout flexível
  row: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  
  column: {
    flex: 1,
    paddingRight: 10,
  },
  
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  // QR Code e links
  qrSection: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  
  link: {
    color: '#2563eb',
    textDecoration: 'underline',
  },
  
  // Disclaimers
  disclaimer: {
    fontSize: 8,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
});

// Função auxiliar para formatação de moeda no PDF
export const formatCurrencyPDF = (value: number, currency: 'BRL' | 'USD' = 'BRL'): string => {
  if (value <= 0) return currency === 'BRL' ? 'R$ —' : 'US$ —';
  
  const formatted = value.toFixed(2).replace('.', ',');
  const withThousands = formatted.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  return currency === 'BRL' ? `R$ ${withThousands}` : `US$ ${withThousands}`;
};

// Função auxiliar para formatação de percentual no PDF
export const formatPercentPDF = (value: number): string => {
  return `${value.toFixed(2)}%`.replace('.', ',');
};

// Função auxiliar para formatação de data no PDF
export const formatDatePDF = (date: Date): string => {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};
