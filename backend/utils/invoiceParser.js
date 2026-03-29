const fs = require('fs');
const path = require('path');

/* ─── Extract text from image using Tesseract OCR ─── */
const parseImage = async (filePath) => {
  try {
    const Tesseract = require('tesseract.js');
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng');

    const invoiceNumber = extractInvoiceNumber(text);
    const date = extractDate(text);
    const amount = extractAmount(text);
    const vendor = extractVendor(text);
    const description = extractDescription(text);

    return { invoiceNumber, date, amount, vendor, description };
  } catch (error) {
    console.error('Image OCR error:', error.message);
    return { invoiceNumber: null, date: null, amount: null, vendor: null, description: null };
  }
};

/* ─── Extract text from PDF using pdfjs-dist ─── */

const parsePDF = async (filePath) => {
  try {
    const pdfjsLib = require('pdfjs-dist');
    const dataBuffer = new Uint8Array(fs.readFileSync(filePath));
    const doc = await pdfjsLib.getDocument({ data: dataBuffer, verbosity: 0 }).promise;

    let text = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join(' ') + '\n';
    }

    const invoiceNumber = extractInvoiceNumber(text);
    const date = extractDate(text);
    const amount = extractAmount(text);
    const vendor = extractVendor(text);
    const description = extractDescription(text);

    return { invoiceNumber, date, amount, vendor, description };
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    return { invoiceNumber: null, date: null, amount: null, vendor: null, description: null };
  }
};

const extractInvoiceNumber = (text) => {
  const patterns = [
    /Invoice\s*(?:#|No\.?|Number)\s*:?\s*([A-Z0-9][\w-]*)/i,
    /INV[-\s]?([\w-]+)/i,
    /Invoice\s*:\s*([A-Z0-9][\w-]*)/i,
    /#\s*([A-Z]{2,4}[-]\d{3,})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return null;
};

const extractDate = (text) => {
  const patterns = [
    /(?:Date|Invoice Date|Issued)\s*:?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/i,
    /(?:Date|Invoice Date|Issued)\s*:?\s*(\w+\s+\d{1,2},?\s*\d{4})/i,
    /(\d{4}-\d{2}-\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const raw = match[1].trim();

      // Handle DD/MM/YYYY or DD-MM-YYYY format
      const ddmmyyyy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (ddmmyyyy) {
        const day = parseInt(ddmmyyyy[1], 10);
        const month = parseInt(ddmmyyyy[2], 10);
        const year = parseInt(ddmmyyyy[3], 10);
        if (day > 12 || month <= 12) {
          // Use UTC noon to prevent timezone day-shift
          const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
          if (!isNaN(d.getTime())) return d;
        }
      }

      // Handle YYYY-MM-DD
      const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (iso) {
        const d = new Date(Date.UTC(parseInt(iso[1]), parseInt(iso[2]) - 1, parseInt(iso[3]), 12, 0, 0));
        if (!isNaN(d.getTime())) return d;
      }

      const parsed = new Date(raw);
      if (!isNaN(parsed.getTime())) return parsed;
    }
  }
  return null;
};

const extractAmount = (text) => {
  const patterns = [
    /(?:Total|Grand Total|Amount Due|Balance Due|Total Due)\s*:?\s*\$?\s*([\d,]+\.?\d*)/i,
    /(?:Amount)\s*:?\s*\$?\s*([\d,]+\.?\d*)/i,
    /\$\s*([\d,]+\.\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      if (!isNaN(value) && value > 0) return value;
    }
  }
  return null;
};

const extractVendor = (text) => {
  // Try explicit "Vendor:" or "From:" etc. — stop at next label or double-space
  const vendorPatterns = [
    /(?:Vendor|From|Company|Supplier|Billed?\s*By)\s*:\s*(.+?)(?:\s{2,}|\s+(?:Amount|Date|Invoice|Description|Total|Details|Memo|Notes)\s*:|$)/i,
  ];
  for (const pattern of vendorPatterns) {
    const match = text.match(pattern);
    if (match) {
      const val = match[1].trim();
      if (val.length > 1 && val.length < 100) return val;
    }
  }

  // Fallback: first non-empty line that isn't "INVOICE" header
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    if (line.length > 2 && line.length < 100 && !/^invoice$/i.test(line)) {
      return line;
    }
  }
  return null;
};

const extractDescription = (text) => {
  const patterns = [
    /(?:Description|Details|Memo|Notes|Subject|For)\s*:\s*(.+?)(?:\s{2,}|\s+(?:Amount|Date|Invoice|Vendor|Total|Status)\s*:|\s*$)/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const val = match[1].trim();
      if (val.length > 1 && val.length < 200) return val;
    }
  }
  return null;
};

module.exports = { parsePDF, parseImage };
