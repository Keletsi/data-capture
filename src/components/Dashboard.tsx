import { useMemo, useState } from 'react';
import {
  ClipboardCopy,
  Coffee,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Scissors,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { api, exportUrl, type Scope, type TypeFilter } from '../api/client';
import { businessTypeLabel, cardText, salonInitials } from '../lib/cardText';
import { useAppStore } from '../store/appStore';
import type { BusinessType, Salon } from '../api/types';
import { SalonCard } from './SalonCard';
import { EmptyState, KPI, isAdminUser } from './ui';

export const Dashboard = ({
  onNew,
  onEdit,
}: {
  onNew: (type?: BusinessType) => void;
  onEdit: (salon: Salon) => void;
}) => {
  const { user, salons, stats, showToast, deleteSalon } = useAppStore();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>(isAdminUser(user) ? 'all' : 'mine');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [copying, setCopying] = useState(false);

  const counts = useMemo(() => {
    let salon = 0;
    let coffee = 0;
    for (const row of salons) {
      if ((row.businessType ?? 'salon') === 'coffee') coffee += 1;
      else salon += 1;
    }
    return { salon, coffee };
  }, [salons]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return salons
      .filter((row) => (scope === 'mine' ? row.capturedById === user?.id : true))
      .filter((row) => typeFilter === 'all' || (row.businessType ?? 'salon') === typeFilter)
      .filter((row) => {
        if (!needle) return true;
        return [
          row.salonName,
          row.ownerName,
          row.contactNumber,
          row.email,
          row.address,
          row.wifi,
          row.interest,
          row.notes,
          row.capturedBy,
          businessTypeLabel(row.businessType),
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      });
  }, [salons, query, scope, typeFilter, user?.id]);

  const exportType: TypeFilter = typeFilter;
  const typeNoun = typeFilter === 'coffee' ? 'coffee shop' : typeFilter === 'salon' ? 'salon' : 'card';
  const plural = typeFilter === 'coffee' ? 'coffee shops' : typeFilter === 'salon' ? 'salons' : 'cards';

  const listDetail = [
    query ? `matching “${query}”` : '',
    typeFilter === 'coffee' ? 'coffee shops only' : typeFilter === 'salon' ? 'salons only' : '',
    !query && typeFilter === 'all' ? 'newest first' : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const emptyTitle = query
    ? `No ${plural} match “${query}”`
    : salons.length === 0
      ? 'No cards captured yet'
      : `No ${plural} captured yet`;
  const emptyHint = query
    ? 'Try a different name, owner, number, address or type.'
    : typeFilter !== 'all'
      ? `Switch the filter to All, or capture a ${typeNoun} to start one.`
      : 'Add a salon or coffee shop name to create your first card — every other field can stay blank.';
  const EmptyIcon = typeFilter === 'coffee' ? Coffee : typeFilter === 'salon' ? Scissors : Plus;
  const emptyTint = typeFilter === 'coffee' ? 'var(--gold)' : 'var(--accent)';

  const copyAll = async () => {
    if (copying) return;
    setCopying(true);
    try {
      const text = filtered.length
        ? filtered.map(cardText).join('\n\n----------------------------------------\n\n')
        : await api.exportText(query, scope, exportType);
      if (!text.trim()) {
        showToast('There are no cards to copy yet');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showToast(`${filtered.length || 'All'} card${filtered.length === 1 ? '' : 's'} copied as text`);
      } catch {
        window.prompt('Copy these cards', text);
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error));
    } finally {
      setCopying(false);
    }
  };

  return (
    <div className="view-enter">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={12} /> Capture desk</span>
          <h1>Salons and coffee shops worth a follow-up.</h1>
          <p>
            Capture a salon or coffee shop once, note whether they are interested, and each card saves to your
            profile — ready to hand over as text or a spreadsheet. Salons and coffee shops always export separately.
          </p>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn" onClick={() => onNew('salon')}><Plus size={14} /> Capture a salon</button>
            <button className="btn btn-ghost coffee" onClick={() => onNew('coffee')}>
              <Coffee size={14} /> Capture a coffee shop
            </button>
            <span className="hero-note">{stats.total} visible · {stats.contactable} ready to send</span>
          </div>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="orbit-card">
            <div
              className="orbit-avatar"
              style={{ background: (filtered[0]?.businessType ?? 'salon') === 'coffee' ? 'var(--gold-grad)' : undefined }}
            >
              {salonInitials(filtered[0]?.salonName || 'Salon Card')}
            </div>
            <div>
              <b>{filtered[0]?.salonName || 'Your first card'}</b>
              <span>{filtered[0]?.ownerName || 'Owner name'}</span>
              <small>{filtered[0]?.contactNumber || 'Contact number'}</small>
            </div>
          </div>
        </div>
      </section>

      <section className="kpi-grid">
        <KPI label="Visible cards" value={stats.total} foot="Your access scope" tone="rose" />
        <KPI label="Salon cards" value={counts.salon} foot="Saved as salons" tone="rose" />
        <KPI label="Coffee shop cards" value={counts.coffee} foot="Saved as coffee shops" tone="gold" />
        <KPI label="Captured by you" value={stats.mine} foot="On your profile" tone="gold" />
        <KPI label="Added this week" value={stats.thisWeek} foot="Last 7 days" tone="violet" />
        <KPI label="Meetings booked" value={stats.meetings} foot="Upcoming, from the form" tone="gold" />
        <KPI label="Ready to send" value={stats.contactable} foot="Phone + email present" tone="mint" />
      </section>

      <section className="toolbar card-flat">
        <div className="search-wrap">
          <Search size={14} />
          <input
            className="field"
            placeholder="Search salon, coffee shop, owner, phone, email…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="segmented" role="group" aria-label="Card type filter">
          <button
            className={typeFilter === 'all' ? 'active' : ''}
            aria-pressed={typeFilter === 'all'}
            onClick={() => setTypeFilter('all')}
          >
            All <span className="seg-count">{counts.salon + counts.coffee}</span>
          </button>
          <button
            className={typeFilter === 'salon' ? 'active' : ''}
            aria-pressed={typeFilter === 'salon'}
            onClick={() => setTypeFilter('salon')}
          >
            Salons <span className="seg-count">{counts.salon}</span>
          </button>
          <button
            className={typeFilter === 'coffee' ? 'active coffee' : 'coffee'}
            aria-pressed={typeFilter === 'coffee'}
            onClick={() => setTypeFilter('coffee')}
          >
            Coffee shops <span className="seg-count">{counts.coffee}</span>
          </button>
        </div>

        {isAdminUser(user) ? (
          <div className="segmented" role="group" aria-label="Card scope">
            <button className={scope === 'all' ? 'active' : ''} onClick={() => setScope('all')}>
              <Users size={12} /> All cards
            </button>
            <button className={scope === 'mine' ? 'active' : ''} onClick={() => setScope('mine')}>
              Mine
            </button>
          </div>
        ) : null}

        <div className="toolbar-exports">
          <button className="btn btn-ghost btn-sm" onClick={() => void copyAll()} disabled={copying}>
            <ClipboardCopy size={13} /> {copying ? 'Copying…' : 'Copy text'}
          </button>
          <a
            className="btn btn-ghost btn-sm"
            href={exportUrl('txt', query, scope, exportType)}
            download
            title={`Text export for ${typeFilter === 'all' ? 'all cards' : plural} in the current search and scope`}
          >
            <FileText size={13} /> .txt
          </a>
          <a
            className="btn btn-sm"
            href={exportUrl('csv', query, scope, 'salon')}
            download
            title="Download only salon cards as a spreadsheet"
          >
            <FileSpreadsheet size={13} /> Salon spreadsheet
          </a>
          <a
            className="btn btn-coffee btn-sm"
            href={exportUrl('csv', query, scope, 'coffee')}
            download
            title="Download only coffee shop cards as a spreadsheet"
          >
            <FileSpreadsheet size={13} /> Coffee shop spreadsheet
          </a>
        </div>

        <p className="toolbar-note">
          <Download size={11} /> Each export is a separate spreadsheet — salon and coffee shop rows are never mixed.
        </p>
      </section>

      <div className="list-head">
        <div>
          <b>{filtered.length} card{filtered.length === 1 ? '' : 's'}</b>
          <span> · {listDetail}</span>
        </div>
        <span className="faint" style={{ fontSize: 10 }}>
          CSV exports are split by type · copy text and .txt follow the current filter
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title={emptyTitle}
            hint={emptyHint}
            icon={<EmptyIcon size={22} style={{ color: emptyTint, marginBottom: 8 }} />}
          />
        </div>
      ) : (
        <section className="cards-grid">
          {filtered.map((salon) => (
            <SalonCard
              key={salon.id}
              salon={salon}
              isMine={salon.capturedById === user?.id}
              onEdit={() => onEdit(salon)}
              onDelete={() => {
                if (window.confirm(`Delete the card for ${salon.salonName}? This also removes it from Firebase.`)) {
                  void deleteSalon(salon.id);
                }
              }}
            />
          ))}
        </section>
      )}
    </div>
  );
};
