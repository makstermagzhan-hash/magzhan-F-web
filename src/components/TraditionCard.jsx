import React from 'react';
import { useFavs } from '../store/FavsContext.jsx';

export default function TraditionCard({ tradition, item, data, onSelect, onOpen, onDetails }) {
  const card = tradition || item || data;
  if (!card) return null;

  const { toggleFav, isFav } = useFavs() || {};
  const id = card.id ?? card.slug ?? card.title;
  const saved = typeof isFav === 'function' ? Boolean(isFav(id)) : false;

  const handleOpen = () => {
    if (typeof onSelect === 'function') onSelect(card);
    else if (typeof onOpen === 'function') onOpen(card);
    else if (typeof onDetails === 'function') onDetails(card);
  };

  const handleSave = (e) => {
    e.stopPropagation();
    if (typeof toggleFav === 'function') {
      toggleFav(id);
    }
  };

  const bgGradient =
    card.gradient ||
    'linear-gradient(135deg, #2b2114 0%, #19140e 58%, #10263a 100%)';

  return (
    <article className="kz-modern-card" style={{ background: bgGradient }}>
      <div className="kz-modern-card__top">
        <span className="kz-modern-card__category">
          {card.category || 'Салт-дәстүр'}
        </span>
      </div>

      <div className="kz-modern-card__content">
        <h3 className="kz-modern-card__title">{card.title || ''}</h3>
        <p className="kz-modern-card__desc">
          {card.shortDescription || card.description || ''}
        </p>

        <div className="kz-modern-card__actions">
          <button
            type="button"
            className="kz-modern-card__btn kz-modern-card__btn--primary"
            onClick={handleOpen}
          >
            Толығырақ
          </button>

          <button
            type="button"
            className={`kz-modern-card__btn kz-modern-card__btn--save ${saved ? 'is-saved' : ''}`}
            onClick={handleSave}
            aria-pressed={saved}
          >
            <svg viewBox="0 0 24 24" className="kz-modern-card__icon" aria-hidden="true">
              <path
                d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"
                fill={saved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span>{saved ? 'Сақталды' : 'Сақтау'}</span>
          </button>
        </div>
      </div>

      <div className="kz-modern-card__art" aria-hidden="true">
        {card.svgIcon ? (
          card.svgIcon
        ) : (
          <svg viewBox="0 0 120 120" className="kz-modern-card__svg">
            <circle cx="62" cy="62" r="42" fill="rgba(212, 175, 55, 0.14)" stroke="rgba(255, 209, 102, 0.55)" strokeWidth="1.8" />
            <path
              d="M36 66 C36 50, 88 50, 88 66 C88 80, 74 88, 62 88 C50 88, 36 80, 36 66 Z"
              fill="rgba(255, 209, 102, 0.22)"
              stroke="#ffd166"
              strokeWidth="2.2"
            />
            <circle cx="62" cy="40" r="7" fill="#ffd166" />
          </svg>
        )}
      </div>
    </article>
  );
}
