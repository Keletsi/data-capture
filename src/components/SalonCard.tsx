import { CalendarDays, Mail, MapPin, Pencil, Phone, Sparkles, Trash2, UserRound, Wifi, WifiOff } from 'lucide-react';
import type { Salon } from '../api/types';
import { cardText, dateTimeLabel, salonInitials } from '../lib/cardText';
import { CopyButton, TypeChip, formatDay } from './ui';

const mapsUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const SalonCard = ({
  salon,
  isMine,
  onEdit,
  onDelete,
}: {
  salon: Salon;
  isMine: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const isCoffee = (salon.businessType ?? 'salon') === 'coffee';

  return (
    <article className={`salon-card${isCoffee ? ' is-coffee' : ''}`}>
      <header className="salon-head">
        <span
          className="salon-avatar"
          style={{ background: isCoffee ? 'var(--gold-grad)' : isMine ? 'var(--accent-grad)' : 'var(--panel-soft)' }}
        >
          {salonInitials(salon.salonName)}
        </span>
        <div className="salon-title">
          <div className="salon-name-row">
            <b title={salon.salonName}>{salon.salonName || 'Untitled card'}</b>
            <TypeChip type={salon.businessType} />
          </div>
          <span>{isMine ? 'On your profile' : `Captured by ${salon.capturedBy || 'another capturer'}`}</span>
        </div>
        <span className="chip salon-date" title={`Captured ${formatDay(salon.createdAt)}`}>
          {formatDay(salon.createdAt)}
        </span>
      </header>

      <dl className="salon-details">
        <div>
          <dt><UserRound size={13} /> Owner</dt>
          <dd title={salon.ownerName || undefined}>{salon.ownerName || <span className="faint">Not given</span>}</dd>
        </div>
        <div>
          <dt><Phone size={13} /> Contact</dt>
          <dd>
            {salon.contactNumber ? (
              <a href={`tel:${salon.contactNumber.replace(/\s+/g, '')}`}>{salon.contactNumber}</a>
            ) : (
              <span className="faint">Not given</span>
            )}
          </dd>
        </div>
        <div>
          <dt><Mail size={13} /> Email</dt>
          <dd>
            {salon.email ? <a href={`mailto:${salon.email}`}>{salon.email}</a> : <span className="faint">Not given</span>}
          </dd>
        </div>
        <div>
          <dt><MapPin size={13} /> Address</dt>
          <dd className="salon-address">
            {salon.address ? (
              <a href={mapsUrl(salon.address)} target="_blank" rel="noreferrer" title={salon.address}>
                {salon.address}
              </a>
            ) : (
              <span className="faint">Not given</span>
            )}
          </dd>
        </div>
        <div className="wifi-row">
          <dt>{salon.wifi === 'No' ? <WifiOff size={13} /> : <Wifi size={13} />} WiFi</dt>
          <dd>
            {salon.wifi === 'Yes' ? (
              <span className="chip green">Yes</span>
            ) : salon.wifi === 'No' ? (
              <span className="chip red">No</span>
            ) : (
              <span className="faint">Not captured</span>
            )}
          </dd>
        </div>
        {salon.interest ? (
          <div className="interest-row">
            <dt><Sparkles size={13} /> Interest</dt>
            <dd>
              <span className={`chip ${salon.interest === 'Not interested' ? 'red' : 'green'}`}>{salon.interest}</span>
            </dd>
          </div>
        ) : null}
        {salon.meetingAt ? (
          <div className="meeting-row">
            <dt><CalendarDays size={13} /> Meeting</dt>
            <dd>{dateTimeLabel(salon.meetingAt)}</dd>
          </div>
        ) : null}
      </dl>

      {salon.notes ? <p className="salon-notes" title={salon.notes}>{salon.notes}</p> : null}

      <footer className="salon-foot">
        <span className="faint">by {salon.capturedBy || 'unknown'}</span>
        <div className="row" style={{ gap: 6 }}>
          <CopyButton value={cardText(salon)} label="Copy card" className="btn btn-ghost btn-xs" />
          <button className="icon-btn sm" onClick={onEdit} title="Edit card" aria-label="Edit card">
            <Pencil size={13} />
          </button>
          <button className="icon-btn sm danger" onClick={onDelete} title="Delete card" aria-label="Delete card">
            <Trash2 size={13} />
          </button>
        </div>
      </footer>
    </article>
  );
};
