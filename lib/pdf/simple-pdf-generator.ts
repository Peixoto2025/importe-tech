
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { registerInter, INTER_FAMILY } from "@/lib/pdf/fonts/inter-normal";

const S = (v: any) => (v == null ? "" : String(v));
const N = (v: any, def = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
};

const brl = (n: number) =>
  `R$ ${N(n).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
const usd = (n: number) =>
  `US$ ${N(n).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

type Theme = {
  primary: string;
  secondary: string;
  dark: string;
  grey: string;
  light: string;
};
const hex2rgb = (hex: string) => {
  const m = hex.replace("#", "");
  const b = parseInt(
    m.length === 3 ? m.split("").map((c) => c + c).join("") : m,
    16
  );
  return { r: (b >> 16) & 255, g: (b >> 8) & 255, b: b & 255 };
};

// Interface simplificada que funciona com os dados da calculadora
type PDFData = {
  cliente?: string;
  ncm?: string;
  descricao?: string;
  valorFOB?: number;
  peso?: number;
  frete?: number;
  seguro?: number;
  taxas?: {
    ii?: number;
    ipi?: number;
    pis?: number;
    cofins?: number;
    icms?: number;
  };
  custoTotal?: number;
  margem?: number;
  precoSugerido?: number;
  observacoes?: string;
  theme?: Theme;
};

/**
 * Função que solicita ao backend a geração do PDF e realiza o download.
 * Renomeada para evitar colisão de nomes com a função que gera o PDF localmente.
 */
export async function fetchViabilityPdf(data: any): Promise<void> {
  try {
    const response = await fetch("/api/pdf/viabilidade-generation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dados: data,
        // Adicionar dados de viabilidade se existirem
        viabilidade: data.viabilidade || null,
      }),
    });

    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `viabilidade-${data.ncm || "simulacao"}-${new Date()
      .toISOString()
      .split("T")[0]}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Erro ao gerar PDF via API:", error);
    // Propagamos o erro para que o chamador possa tratar, se necessário
    throw error;
  }
}

/**
 * Gera o PDF de viabilidade diretamente no cliente.
 */
export async function generateViabilityPdf(data: PDFData): Promise<void> {
  if (!data || typeof data !== "object") {
    console.error("Dados inválidos para PDF:", data);
    return;
  }

  const theme: Theme =
    data.theme ?? {
      primary: "#0EA5E9",
      secondary: "#EF4444",
      dark: "#0F172A",
      grey: "#64748B",
      light: "#F1F5F9",
    };

  const primary = hex2rgb(theme.primary);
  const grey = hex2rgb(theme.grey);

  const doc = new jsPDF({ unit: "pt", format: "a4" });

  // Usar fonte padrão para evitar erros
  doc.setFont("helvetica", "normal");

  const M = 40;
  let y = 80;

  // Cabeçalho
  doc.setFontSize(16);
  doc.setTextColor(primary.r, primary.g, primary.b);
  doc.text("ANÁLISE DE VIABILIDADE DE IMPORTAÇÃO", M, y);

  doc.setFontSize(10);
  doc.setTextColor(grey.r, grey.g, grey.b);
  y += 20;
  doc.text(
    `${S(data.cliente || "Cliente")} • ${new Date().toLocaleDateString(
      "pt-BR"
    )}`,
    M,
    y
  );
  y += 40;

  // Produto
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text("PRODUTO", M, y);
  y += 20;

  doc.setFontSize(10);
  doc.text(`NCM: ${S(data.ncm)} • ${S(data.descricao)}`, M, y);
  y += 15;
  doc.text(
    `Valor FOB: ${usd(N(data.valorFOB))} • Peso: ${N(data.peso).toFixed(1)} kg`,
    M,
    y
  );
  y += 30;

  // Tabela de custos
  const custos: string[][] = [
    ["FOB Total", usd(N(data.valorFOB))],
    ["Frete", usd(N(data.frete))],
    ["Seguro", usd(N(data.seguro))],
    [
      "TOTAL CIF",
      usd(N(data.valorFOB) + N(data.frete) + N(data.seguro)),
    ],
  ];

  autoTable(doc, {
    startY: y,
    head: [["CUSTOS", "Valor"]],
    body: custos,
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 6,
    },
    headStyles: {
      fillColor: [primary.r, primary.g, primary.b],
      textColor: 255,
    },
    alternateRowStyles: {
      fillColor: [250, 253, 255],
    },
    columnStyles: {
      1: { halign: "right" },
    },
  });

  // Tabela de tributos se disponível
  if (data.taxas) {
    const tributos: string[][] = [
      ["II", brl(N(data.taxas.ii))],
      ["IPI", brl(N(data.taxas.ipi))],
      ["PIS", brl(N(data.taxas.pis))],
      ["COFINS", brl(N(data.taxas.cofins))],
      ["ICMS", brl(N(data.taxas.icms))],
    ];

    autoTable(doc, {
      head: [["TRIBUTOS", "Valor BRL"]],
      body: tributos,
      styles: {
        font: "helvetica",
        fontSize: 10,
        cellPadding: 6,
      },
      headStyles: {
        fillColor: [primary.r, primary.g, primary.b],
        textColor: 255,
      },
      alternateRowStyles: {
        fillColor: [250, 253, 255],
      },
      columnStyles: {
        1: { halign: "right" },
      },
    });
  }

  // Resumo final
  if (data.custoTotal || data.precoSugerido) {
    const resumo: string[][] = [];
    if (data.custoTotal) {
      resumo.push(["Custo Total", brl(N(data.custoTotal))]);
    }
    if (data.margem) {
      resumo.push(["Margem", `${N(data.margem).toFixed(1)}%`]);
    }
    if (data.precoSugerido) {
      resumo.push(["Preço Sugerido", brl(N(data.precoSugerido))]);
    }

    if (resumo.length > 0) {
      autoTable(doc, {
        head: [["RESUMO", "Valor"]],
        body: resumo,
        styles: {
          font: "helvetica",
          fontSize: 10,
          cellPadding: 6,
        },
        headStyles: {
          fillColor: [primary.r, primary.g, primary.b],
          textColor: 255,
        },
        columnStyles: {
          1: { halign: "right" },
        },
      });
    }
  }

  // Observações no rodapé
  const yFooter = doc.internal.pageSize.getHeight() - 50;
  doc.setFontSize(8);
  doc.setTextColor(grey.r, grey.g, grey.b);

  if (data.observacoes) {
    const lines = doc.splitTextToSize(data.observacoes, 500);
    doc.text(lines, M, yFooter - 20);
  }

  doc.text(`Página 1 de 1`, M, yFooter);
  doc.text(
    `Gerado em ${new Date().toLocaleString("pt-BR")}`,
    doc.internal.pageSize.getWidth() - M,
    yFooter,
    { align: "right" }
  );

  // Salvar PDF
  const filename = `viabilidade-${S(data.descricao || "produto")
    .slice(0, 20)
    .replace(/[\\/:*?"<>|]/g, "_")}.pdf`;
  doc.save(filename);
}
