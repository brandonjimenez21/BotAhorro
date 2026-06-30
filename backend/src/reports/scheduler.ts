import cron from 'node-cron';
import { getAllActiveUsers } from '../db/users';
import { getMonthSummary } from '../db/transactions';
import { reportExistsForMonth, saveReport } from '../db/reports';
import { generatePDF, cleanupPDF } from './generator';
import { sendDocument, sendText } from '../webhook/whatsapp';

// Runs at 8:00 PM on the last day of every month
// "0 20 28-31 * *" with day-of-month check inside the handler
export function startScheduler(): void {
  cron.schedule('0 20 28-31 * *', async () => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    if (now.getDate() !== lastDay) return;

    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    console.log(`[Scheduler] Starting monthly report for ${month}/${year}`);

    const users = await getAllActiveUsers();

    for (const user of users) {
      try {
        const alreadySent = await reportExistsForMonth(user.id, month, year);
        if (alreadySent) continue;

        const summary = await getMonthSummary(user.id, month, year);

        if (summary.transaction_count === 0) continue;

        const pdfPath = await generatePDF(user, summary, month, year);

        const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        const monthName = monthNames[month - 1];
        const name = user.name ?? 'Usuario';
        const nequi = process.env.NEQUI_NUMBER ?? '300-XXX-XXXX';
        const paypal = process.env.PAYPAL_LINK ?? 'paypal.me/[usuario]';

        let caption: string;
        if (user.tier === 'free') {
          caption =
            `${name}, aquí está tu resumen de ${monthName} 📊\n\n` +
            `Este es tu resumen básico. Los colaboradores también reciben:\n` +
            `• Sugerencias de IA personalizadas\n` +
            `• Chatbot para consultar tus datos\n` +
            `• Historial completo sin límites\n\n` +
            `Escribe *quiero colaborar* si te interesa.\n\n` +
            `---\n` +
            `Este bot lo mantengo solo, sin publicidad y sin vender tus datos.\n` +
            `Si quieres apoyar: Nequi: ${nequi} · PayPal: ${paypal}\n\n` +
            `O simplemente compártelo con alguien que creas que le sirve 🙏`;
        } else {
          caption =
            `${name}, aquí está tu resumen completo de ${monthName} 📊\n\n` +
            `---\n` +
            `Gracias por apoyar el proyecto — gracias a ti más personas pueden usarlo gratis.\n` +
            `Si quieres seguir contribuyendo: Nequi: ${nequi} · PayPal: ${paypal}`;
        }

        await sendDocument(user.phone, pdfPath, `Resumen_${monthName}_${year}.pdf`, caption);
        await saveReport(user.id, month, year, user.tier, summary.total_income, summary.total_expenses, null);
        await cleanupPDF(pdfPath);

        console.log(`[Scheduler] Sent report to ${user.phone}`);
      } catch (err) {
        console.error(`[Scheduler] Error for user ${user.phone}:`, err);
      }
    }

    console.log(`[Scheduler] Done. Processed ${users.length} users.`);
  }, { timezone: 'America/Bogota' });

  console.log('[Scheduler] Monthly report cron registered (last day of month, 8 PM Bogota).');
}
