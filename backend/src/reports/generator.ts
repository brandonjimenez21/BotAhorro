import puppeteer from 'puppeteer';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import type { User, MonthSummary, CategoryTotal } from '../types';
import { formatCOP } from '../bot/responder';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function buildBarSVG(percentage: number): string {
  const width = Math.round((percentage / 100) * 120);
  return `<div style="display:inline-block;width:${width}px;height:10px;background:#2E7D32;border-radius:2px;vertical-align:middle;"></div>`;
}

function buildFreePDFHtml(user: User, summary: MonthSummary, month: number, year: number): string {
  const monthName = MONTH_NAMES[month - 1];
  const balance = summary.balance;
  const balanceColor = balance >= 0 ? '#2E7D32' : '#C62828';
  const balanceSign = balance >= 0 ? '+' : '';

  const categoryRows = summary.by_category
    .map(
      (c: CategoryTotal) => `
        <tr>
          <td>${c.category}</td>
          <td style="text-align:right;">${formatCOP(c.total)}</td>
          <td style="text-align:right;">${c.percentage}%</td>
          <td>${buildBarSVG(c.percentage)}</td>
        </tr>`
    )
    .join('');

  const noExpenses = summary.by_category.length === 0
    ? '<p style="color:#777;font-style:italic;">Sin gastos registrados este mes.</p>'
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 13px; color: #212121; padding: 28px; background: #fff; }
    h1 { font-size: 16px; font-weight: bold; color: #1B5E20; margin-bottom: 2px; }
    .subtitle { color: #555; font-size: 12px; margin-bottom: 18px; }
    .section { margin-bottom: 18px; }
    .section-title { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.8px; color: #555; border-bottom: 1px solid #E0E0E0; padding-bottom: 4px; margin-bottom: 10px; }
    .balance-row { display: flex; justify-content: space-between; padding: 4px 0; }
    .balance-label { color: #555; }
    .balance-total { font-weight: bold; font-size: 15px; color: ${balanceColor}; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 5px 4px; font-size: 12px; border-bottom: 1px solid #F5F5F5; }
    .upsell { background: #F1F8E9; border: 1px solid #C5E1A5; border-radius: 6px; padding: 12px; font-size: 12px; color: #33691E; }
    .upsell strong { display: block; margin-bottom: 4px; }
    .footer { margin-top: 20px; font-size: 10px; color: #999; border-top: 1px solid #EEE; padding-top: 10px; text-align: center; }
  </style>
</head>
<body>
  <h1>RESUMEN FINANCIERO · ${monthName.toUpperCase()} ${year}</h1>
  <p class="subtitle">${user.name ?? 'Usuario'}</p>

  <div class="section">
    <div class="section-title">Balance del mes</div>
    <div class="balance-row"><span class="balance-label">Ingresos</span><span>${formatCOP(summary.total_income)}</span></div>
    <div class="balance-row"><span class="balance-label">Gastos</span><span>${formatCOP(summary.total_expenses)}</span></div>
    <div class="balance-row"><span class="balance-label">Diferencia</span><span class="balance-total">${balanceSign}${formatCOP(balance)}</span></div>
  </div>

  <div class="section">
    <div class="section-title">En qué gasté</div>
    ${noExpenses}
    ${summary.by_category.length > 0 ? `<table>${categoryRows}</table>` : ''}
  </div>

  <div class="upsell">
    <strong>💡 Los colaboradores también reciben:</strong>
    Sugerencias de ahorro personalizadas con IA · Chatbot para consultar tus datos · Historial completo sin límite.<br>
    Escribe <em>"quiero colaborar"</em> en el chat.
  </div>

  <div class="footer">
    AhorroBot · Sin publicidad · Sin venta de datos<br>
    ${process.env.NEQUI_NUMBER ?? ''} · ${process.env.PAYPAL_LINK ?? ''}
  </div>
</body>
</html>`;
}

export async function generatePDF(user: User, summary: MonthSummary, month: number, year: number): Promise<string> {
  const html = buildFreePDFHtml(user, summary, month, year);
  const tmpFile = path.join(os.tmpdir(), `ahorrobot_${user.id}_${year}${month}.pdf`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.pdf({
      path: tmpFile,
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });
  } finally {
    await browser.close();
  }

  return tmpFile;
}

export async function cleanupPDF(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore cleanup errors
  }
}
