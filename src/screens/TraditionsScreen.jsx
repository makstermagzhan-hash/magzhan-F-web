import React, { useState } from 'react';
import { CATEGORIES } from '../data/traditions.js';
import { useAdminData } from '../store/AdminDataContext.jsx';
import TraditionCard from '../components/TraditionCard.jsx';

export default function TraditionsScreen({ openDetails }) {
  const { traditions } = useAdminData();
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState('Барлығы');

  const filtered = traditions.filter((t) => {
    const matchCat = activeCat === 'Барлығы' || t.category === activeCat;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.shortDesc && t.shortDesc.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  return (
    <div className="zp-offset">
      <div className="main-wrap">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '20px',
          }}
        >
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, color: 'var(--gold-bright)' }}>
            Барлық дәстүрлер ({filtered.length})
          </h1>

          <input
            type="search"
            placeholder="Дәстүр атауы бойынша іздеу..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%', maxWidth: '340px' }}
          />
        </div>

        {/* Төбедегі навигация сияқты оюлы капсула ішіндегі 8 санат батырмалары */}
        <div className="zp-cat-capsule">
          {CATEGORIES.map((cat) => {
            const isOn = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                className={isOn ? 'is-on' : ''}
                onClick={() => setActiveCat(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 20px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '22px 6px 22px 6px',
              color: 'var(--muted)',
            }}
          >
            Сұраныс бойынша дәстүр табылмады. Іздеу сөзін өзгертіп көріңіз.
          </div>
        ) : (
          <div className="grid">
            {filtered.map((item) => (
              <TraditionCard key={item.id} item={item} onSelect={openDetails} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
