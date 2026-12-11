import type { BusinessType, Salon } from '../api/types';

const isoDay = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const dateTimeLabel = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
};

/** Human label for a card's business type; legacy cards are salons. */
export const businessTypeLabel = (type?: BusinessType): string =>
  type === 'coffee' ? 'Coffee shop' : 'Salon';

/** The same text block the server exports, so per-card copy is instant. */
export const cardText = (salon: Salon) => {
  const type = salon.businessType === 'coffee' ? 'coffee' : 'salon';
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

export const salonInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SC';
