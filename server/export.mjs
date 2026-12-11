/** Text and spreadsheet exports for salon / coffee-shop cards. */

const isoDay = (value) => {
  const date = new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const dateTimeLabel = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
};

/** Legacy cards carry no businessType; they are salons. */
export const cardBusinessType = (salon, fallback = 'salon') => {
  const value = salon?.businessType;
  if (value === 'coffee') return 'coffee';
  if (value === 'salon') return 'salon';
  return fallback === 'coffee' ? 'coffee' : 'salon';
};

export const businessTypeLabel = (type) => (type === 'coffee' ? 'Coffee shop' : 'Salon');

export const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

const nameHeader = (type) => {
  if (type === 'coffee') return 'Coffee Shop Name';
  if (type === 'salon') return 'Salon Name';
  return 'Business Name';
};

const headerFor = (type) => [
  nameHeader(type),
  'Business Type',
  'Owner Name',
  'Contact Number',
  'Email',
  'Address',
  'WiFi',
  'Interest',
  'Meeting',
  'Notes',
  'Captured By',
  'Captured At',
];

/** Kept for compatibility: the unfiltered "all businesses" header. */
export const CARD_HEADER = headerFor('all');

/** A single card as a plain-text block, ready to paste into WhatsApp/email. */
export const cardText = (salon, fallbackType = 'salon') => {
  const type = cardBusinessType(salon, fallbackType);
  const lines = [
    salon.salonName || (type === 'coffee' ? 'Untitled coffee shop' : 'Untitled salon'),
    `Business type: ${businessTypeLabel(type)}`,
  ];
  if (salon.ownerName) lines.push(`Owner: ${salon.ownerName}`);
  if (salon.contactNumber) lines.push(`Contact: ${salon.contactNumber}`);
  if (salon.email) lines.push(`Email: ${salon.email}`);
  if (salon.address) lines.push(`Address: ${salon.address}`);
  lines.push(`WiFi: ${salon.wifi || 'Not captured'}`);
  if (salon.interest) lines.push(`Interest: ${salon.interest}`);
  if (salon.meetingAt) lines.push(`Meeting: ${dateTimeLabel(salon.meetingAt)}`);
  if (salon.notes) lines.push(`Notes: ${salon.notes}`);
  lines.push(`Captured by: ${salon.capturedBy || 'Unknown'} on ${isoDay(salon.createdAt)}`);
  return lines.join('\n');
};

const SEPARATOR = '\n\n----------------------------------------\n\n';

export const buildText = (salons, type = '') => {
  const fallback = type === 'coffee' ? 'coffee' : 'salon';
  return salons.map((salon) => cardText(salon, fallback)).join(SEPARATOR);
};

export const buildCsv = (salons, type = '') => {
  const lines = [headerFor(type).map(csvEscape).join(',')];
  const fallback = type === 'coffee' ? 'coffee' : 'salon';
  for (const salon of salons) {
    lines.push(
      [
        salon.salonName,
        businessTypeLabel(cardBusinessType(salon, fallback)),
        salon.ownerName,
        salon.contactNumber,
        salon.email,
        salon.address,
        salon.wifi || '',
        salon.interest || '',
        dateTimeLabel(salon.meetingAt),
        salon.notes || '',
        salon.capturedBy || '',
        isoDay(salon.createdAt),
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  // The BOM keeps Excel happy with UTF-8 names.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
};

export const exportStamp = () => isoDay(new Date().toISOString());
