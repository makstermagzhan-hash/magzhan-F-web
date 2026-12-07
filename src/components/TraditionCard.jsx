import React, { useState } from 'react';
import { useFavs } from '../store/FavsContext.jsx';

const TRADITION_PHOTOS = {
  'шілдехана': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRS-Eo26pnJeSgCBzLCmCLLoxLBWeNknTaVjc0cgb8xoQ&s=10',
  'бесікке салу': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRS-Eo26pnJeSgCBzLCmCLLoxLBWeNknTaVjc0cgb8xoQ&s=10',
};

function getPhotoSrc(card) {
  if (!card) return '';
  if (card.photo) return card.photo;
  if (card.image && typeof card.image === 'string' && (card.image.startsWith('http') || card.image.startsWith('/'))) {
    return card.image;
  }
  const key = String(card.title || '').trim().toLowerCase();
  return TRADITION_PHOTOS[key] || '';
}

export default function TraditionCard({ tradition, item, data, onSelect, onOpen, onDetails }) {
  const card = tradition || item || data;
  if (!card) return null;

  const { toggleFav, isFav } = useFavs() || {};
  const id = card.id ?? card.slug ?? card.title;
  const saved = typeof isFav === 'function' ? Boolean(isFav(id)) : false;
  const [imgError, setImgError] = useState(false);

  const photoSrc = !imgError ? getPhotoSrc(card) : '';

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

  return (
    <article className="kz-classic-card">
      <div
        className="kz-classic-card__banner"
        style={{ background: card.gradient || '#13314c' }}
      >
        <div className="kz-classic-card__dashed">
          <div className="kz-classic-card__graphic">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={card.title || ''}
                className="kz-classic-card__photo"
                onError={() => setImgError(true)}
              />
            ) : card.svgIcon ? (
              card.svgIcon
            ) : (
              <svg viewBox="0 0 120 120" className="kz-classic-card__svg" aria-hidden="true">
                <circle cx="60" cy="42" r="14" fill="#ffd166" opacity="0.9" />
                <ellipse cx="60" cy="74" rx="34" ry="18" fill="#ffd166" />
                <circle cx="46" cy="72" r="9" fill="#ffe7a3" />
                <path d="M58 62 L78 62 L84 74 L78 84 L58 84 Z" fill="#4cc9f0" />
              </svg>
            )}
          </div>
        </div>
      </div>

      <div className="kz-classic-card__body">
        <div className="kz-classic-card__category">{card.category || ''}</div>
        <h3 className="kz-classic-card__title">{card.title || ''}</h3>
        <p className="kz-classic-card__desc">{card.shortDescription || card.description || ''}</p>

        <div className="kz-classic-card__footer">
          <button
            type="button"
            className="kz-classic-card__btn kz-classic-card__btn--more"
            onClick={handleOpen}
          >
            Толығырақ
          </button>

          <button
            type="button"
            className={`kz-classic-card__btn kz-classic-card__btn--save ${saved ? 'is-saved' : ''}`}
            onClick={handleSave}
            aria-pressed={saved}
          >
            {saved ? 'Сақталды' : 'Сақтау'}
          </button>
        </div>
      </div>
    </article>
  );
}
