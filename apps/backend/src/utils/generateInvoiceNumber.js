const Invoice = require('../models/Invoice');
const SubscriptionInvoice = require('../models/SubscriptionInvoice');

const generateInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}`;
  const last = await Invoice.findOne(
    { invoice_number: new RegExp(`^${prefix}`) },
    { invoice_number: 1 },
    { sort: { invoice_number: -1 } }
  );
  if (!last) return `${prefix}-0001`;
  const seq = parseInt(last.invoice_number.split('-').pop(), 10) + 1;
  return `${prefix}-${String(seq).padStart(4, '0')}`;
};

const generateSubscriptionInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `SINV-${year}`;
  const last = await SubscriptionInvoice.findOne(
    { invoice_number: new RegExp(`^${prefix}`) },
    { invoice_number: 1 },
    { sort: { invoice_number: -1 } }
  );
  if (!last) return `${prefix}-0001`;
  const seq = parseInt(last.invoice_number.split('-').pop(), 10) + 1;
  return `${prefix}-${String(seq).padStart(4, '0')}`;
};

module.exports = { generateInvoiceNumber, generateSubscriptionInvoiceNumber };
