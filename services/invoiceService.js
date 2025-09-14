const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function formatEUR(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
}

function buildInvoice(res, sale) {
  const COMPANY = {
    name: process.env.COMPANY_NAME || 'Garage Pro',
    address: process.env.COMPANY_ADDRESS || 'Rue du Garage 1, 1000 Bruxelles',
    phone: process.env.COMPANY_PHONE || '+32 470 00 00 00',
    email: process.env.COMPANY_EMAIL || 'contact@garage-pro.test',
    vat: process.env.COMPANY_VAT || 'BE0123.456.789',
    logoPath: process.env.COMPANY_LOGO_PATH || path.join(process.cwd(), 'assets', 'logo.png')
  };
  const VAT_RATE = Number(process.env.VAT_RATE || 0);
  const subtotal = Number(sale.price || 0);
  const vatAmount = subtotal * (VAT_RATE / 100);
  const total = subtotal + vatAmount;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="invoice-${sale._id}.pdf"`);

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  try { if (fs.existsSync(COMPANY.logoPath)) doc.image(COMPANY.logoPath, 50, 40, { width: 100 }); } catch {}
  doc.fontSize(20).text('FACTURE', 0, 40, { align: 'right' });

  // Company
  doc.fontSize(10);
  doc.text(COMPANY.name, 50, 120);
  doc.text(COMPANY.address);
  doc.text(`Tél: ${COMPANY.phone}`);
  doc.text(`Email: ${COMPANY.email}`);
  doc.text(`TVA: ${COMPANY.vat}`);

  // meta
  const yMeta = 120;
  doc.text(`Facture #: ${sale._id}`, 350, yMeta);
  doc.text(`Date: ${new Date(sale.date).toLocaleDateString('fr-BE')}`, 350, yMeta + 14);
  doc.moveDown(2);

  // client
  doc.fontSize(12).text('Client', { underline: true });
  doc.fontSize(10).text(sale.customerName);
  if (sale.customerPhone) doc.text(`Téléphone: ${sale.customerPhone}`);
  doc.moveDown();

  // véhicule
  doc.fontSize(12).text('Véhicule', { underline: true });
  const car = sale.car || {};
  doc.fontSize(10).text(`${car.make || ''} ${car.model || ''} (${car.year || ''})`);
  if (car.vin) doc.text(`VIN: ${car.vin}`);
  doc.moveDown();

  // table
  const left = 50, right = 550, mid1 = 380;
  const t = doc.y + 10;
  doc.fontSize(12).text('Désignation', left, t);
  doc.text('Montant', mid1, t, { align: 'right', width: right - mid1 });
  doc.moveTo(left, t + 16).lineTo(right, t + 16).stroke();

  doc.fontSize(10).text("Vente de véhicule d'occasion", left, t + 24);
  doc.text(formatEUR(subtotal), mid1, t + 24, { align: 'right', width: right - mid1 });
  if (VAT_RATE > 0) {
    doc.text(`TVA (${VAT_RATE}%)`, left, t + 40);
    doc.text(formatEUR(vatAmount), mid1, t + 40, { align: 'right', width: right - mid1 });
  }
  doc.fontSize(12).text('TOTAL', left, t + 64);
  doc.fontSize(12).text(formatEUR(total), mid1, t + 64, { align: 'right', width: right - mid1 });

  doc.moveDown(3);
  doc.fontSize(9).fillColor('#bbb').text('Merci pour votre achat ! Pour toute question, contactez-nous.', { align: 'center' });
  doc.end();
}

module.exports = { buildInvoice };
