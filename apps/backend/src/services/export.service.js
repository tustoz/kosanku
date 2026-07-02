const PDFDocument = require('pdfkit');
const XLSX = require('xlsx');
const { formatCurrencyID, formatDateID } = require('../utils/dateHelper');

const generateFinancialPDF = (reportData) => {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));

    // Header
    doc.fontSize(20).fillColor('#E65C00').text('KOSANKU', { align: 'center' });
    doc.fontSize(14).fillColor('#111827').text('Laporan Keuangan', { align: 'center' });
    doc.moveDown();

    // Summary
    doc.fontSize(12).fillColor('#4B5563').text(`Total Pemasukan: ${formatCurrencyID(reportData.totalIncome)}`);
    doc.text(`Total Pengeluaran: ${formatCurrencyID(reportData.totalExpense)}`);
    doc.text(`Net Income: ${formatCurrencyID(reportData.netIncome)}`);
    doc.moveDown();

    // Pemasukan
    doc.fontSize(14).fillColor('#111827').text('Rincian Pemasukan');
    doc.fontSize(10);
    reportData.payments.forEach((p) => {
      doc.text(`${formatDateID(p.created_at)} — ${formatCurrencyID(p.amount)} — ${p.method}`);
    });

    doc.moveDown();

    // Pengeluaran
    doc.fontSize(14).fillColor('#111827').text('Rincian Pengeluaran');
    doc.fontSize(10);
    reportData.expenses.forEach((e) => {
      doc.text(`${formatDateID(e.expense_date)} — ${e.category_id?.name || '-'} — ${formatCurrencyID(e.amount)}`);
    });

    doc.end();
  });
};

const generateFinancialExcel = (reportData) => {
  const wb = XLSX.utils.book_new();

  const incomeData = reportData.payments.map((p) => ({
    Tanggal: formatDateID(p.created_at),
    Invoice: p.invoice_id?.invoice_number || '-',
    Metode: p.method,
    Jumlah: p.amount,
  }));

  const expenseData = reportData.expenses.map((e) => ({
    Tanggal: formatDateID(e.expense_date),
    Kategori: e.category_id?.name || '-',
    Deskripsi: e.description,
    Jumlah: e.amount,
  }));

  const summaryData = [
    { Item: 'Total Pemasukan', Jumlah: reportData.totalIncome },
    { Item: 'Total Pengeluaran', Jumlah: reportData.totalExpense },
    { Item: 'Net Income', Jumlah: reportData.netIncome },
  ];

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(incomeData), 'Pemasukan');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expenseData), 'Pengeluaran');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryData), 'Ringkasan');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};

module.exports = { generateFinancialPDF, generateFinancialExcel };
