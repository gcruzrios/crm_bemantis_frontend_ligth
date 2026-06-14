import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { PDFPage } from "pdf-lib";
import type { Quote } from "../types";

const navy = rgb(0.05, 0.1, 0.18);
const blue = rgb(0.12, 0.24, 0.55);
const muted = rgb(0.35, 0.43, 0.55);
const light = rgb(0.96, 0.98, 1);
const border = rgb(0.85, 0.88, 0.92);
const white = rgb(1, 1, 1);

const formatMoney = (value?: string | number | null, currency = "USD") =>
  new Intl.NumberFormat("es-CR", { style: "currency", currency }).format(Number(value ?? 0) || 0);

const formatPdfDate = (value?: string | null) => {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-CR", { dateStyle: "medium" }).format(new Date(value));
};

const clean = (value?: string | number | null, fallback = "-") => {
  const text = String(value ?? "").trim();
  return text || fallback;
};

function wrapText(text: string, maxChars: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines.length ? lines : ["-"];
}

function drawLogo(page: PDFPage, x: number, y: number) {
  page.drawRectangle({ x, y: y - 34, width: 34, height: 34, color: blue });
  page.drawText("CRM", { x: x + 7, y: y - 21, size: 9, color: white });
  page.drawText("CRM PYMES", { x: x + 44, y: y - 7, size: 30, color: navy });
  page.drawText("Servicios y automatizacion", { x: x + 47, y: y - 25, size: 9, color: muted });
}

export function quotePdfFileName(quote: Quote) {
  return `cotizacion-${quote.quote_number || quote.id.slice(0, 8)}.pdf`;
}

export async function generateQuotePdf(quote: Quote) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageOne = pdf.addPage([595.276, 841.89]);
  const pageTwo = pdf.addPage([595.276, 841.89]);

  const currency = quote.currency || "USD";
  const quoteNumber = quote.quote_number || quote.id.slice(0, 8).toUpperCase();
  const items = quote.items?.length ? quote.items : [{ description: "Servicios cotizados", quantity: 1, unit_price: quote.subtotal, line_total: quote.subtotal, service_id: null }];

  drawLogo(pageOne, 42, 776);
  pageOne.drawText("COTIZACION", { x: 420, y: 748, size: 24, font: bold, color: navy });
  pageOne.drawText(`No. ${quoteNumber}`, { x: 424, y: 718, size: 13, font: bold, color: blue });
  pageOne.drawLine({ start: { x: 42, y: 700 }, end: { x: 554, y: 700 }, thickness: 0.8, color: border });

  pageOne.drawText("PREPARADO PARA", { x: 42, y: 668, size: 11, font: bold, color: blue });
  pageOne.drawLine({ start: { x: 42, y: 660 }, end: { x: 287, y: 660 }, thickness: 0.7, color: border });
  pageOne.drawText("Cliente / oportunidad", { x: 42, y: 644, size: 11, font: bold, color: navy });
  pageOne.drawText(`Deal: ${quote.deal_id.slice(0, 8)}`, { x: 42, y: 626, size: 10, font, color: muted });
  pageOne.drawText(`Estado: ${quote.status}`, { x: 42, y: 608, size: 10, font, color: muted });

  pageOne.drawText("DETALLES DEL EMISOR", { x: 310, y: 668, size: 11, font: bold, color: blue });
  pageOne.drawLine({ start: { x: 310, y: 660 }, end: { x: 555, y: 660 }, thickness: 0.7, color: border });
  pageOne.drawText("CRM PYMES", { x: 310, y: 644, size: 11, font: bold, color: navy });
  pageOne.drawText("Servicios para pymes", { x: 310, y: 626, size: 10, font, color: muted });
  pageOne.drawText(`Fecha: ${formatPdfDate(quote.created_at)}`, { x: 310, y: 608, size: 10, font, color: muted });
  pageOne.drawText(`Validez: ${formatPdfDate(quote.valid_until)}`, { x: 310, y: 590, size: 10, font, color: muted });

  pageOne.drawText("SOLUCION DIGITAL PROPUESTA", { x: 52, y: 540, size: 15, font: bold, color: navy });
  pageOne.drawRectangle({ x: 42, y: 492, width: 512, height: 30, color: navy });
  pageOne.drawText("Descripcion del Servicio", { x: 52, y: 504, size: 11, font: bold, color: white });
  pageOne.drawText("Inversion", { x: 500, y: 504, size: 11, font: bold, color: white });

  let cursorY = 470;
  for (const item of items.slice(0, 5)) {
    const amount = Number(item.line_total ?? Number(item.quantity ?? 0) * Number(item.unit_price ?? 0));
    pageOne.drawText(clean(item.description, "Servicio"), { x: 52, y: cursorY, size: 10, font: bold, color: navy });
    pageOne.drawText(formatMoney(amount, currency), { x: 485, y: cursorY, size: 10, font: bold, color: navy });
    const detail = `Cantidad ${clean(item.quantity, "1")} x ${formatMoney(item.unit_price, currency)}`;
    pageOne.drawText(detail, { x: 52, y: cursorY - 16, size: 9, font, color: muted });
    pageOne.drawLine({ start: { x: 42, y: cursorY - 30 }, end: { x: 554, y: cursorY - 30 }, thickness: 0.5, color: border });
    cursorY -= 48;
  }

  if (items.length > 5) {
    pageOne.drawText(`+ ${items.length - 5} lineas adicionales incluidas en el total`, { x: 52, y: cursorY, size: 9, font, color: muted });
  }

  pageOne.drawText(`Subtotal: ${formatMoney(quote.subtotal, currency)}`, { x: 335, y: 278, size: 11, font, color: muted });
  pageOne.drawText(`Impuesto (${clean(quote.tax_rate, "0")}%):`, { x: 335, y: 256, size: 11, font, color: muted });
  pageOne.drawText(formatMoney(Number(quote.total) - Number(quote.subtotal), currency), { x: 490, y: 256, size: 11, font: bold, color: navy });
  pageOne.drawLine({ start: { x: 335, y: 244 }, end: { x: 554, y: 244 }, thickness: 1, color: navy });
  pageOne.drawText(`Total: ${formatMoney(quote.total, currency)}`, { x: 335, y: 224, size: 14, font: bold, color: blue });
  pageOne.drawText("CRM PYMES (c) 2026 - Servicios y automatizacion", { x: 42, y: 30, size: 8, font, color: muted });
  pageOne.drawText("Pagina 1 de 2", { x: 500, y: 30, size: 8, font, color: muted });

  const noteLines = wrapText(quote.notes || "Los precios y condiciones quedan sujetos a aprobacion de la cotizacion dentro del periodo de validez indicado.", 95);
  pageTwo.drawText("CONDICIONES COMERCIALES", { x: 52, y: 710, size: 15, font: bold, color: navy });
  pageTwo.drawRectangle({ x: 42, y: 608, width: 512, height: 78, color: light, borderColor: border, borderWidth: 0.7 });
  noteLines.slice(0, 4).forEach((line, index) => {
    pageTwo.drawText(index === 0 ? `- ${line}` : `  ${line}`, { x: 64, y: 660 - index * 15, size: 10, font, color: muted });
  });

  pageTwo.drawLine({ start: { x: 42, y: 578 }, end: { x: 275, y: 578 }, thickness: 0.7, color: muted });
  pageTwo.drawLine({ start: { x: 322, y: 578 }, end: { x: 554, y: 578 }, thickness: 0.7, color: muted });
  pageTwo.drawText("CRM PYMES", { x: 135, y: 555, size: 11, font: bold, color: navy });
  pageTwo.drawText("Representante comercial", { x: 110, y: 540, size: 9, font, color: muted });
  pageTwo.drawText("Cliente", { x: 412, y: 555, size: 11, font: bold, color: navy });
  pageTwo.drawText("Representante Cliente", { x: 380, y: 540, size: 9, font, color: muted });
  pageTwo.drawText("CRM PYMES (c) 2026 - Servicios y automatizacion", { x: 42, y: 30, size: 8, font, color: muted });
  pageTwo.drawText("Pagina 2 de 2", { x: 500, y: 30, size: 8, font, color: muted });

  const bytes = await pdf.save();
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return new Blob([buffer], { type: "application/pdf" });
}
