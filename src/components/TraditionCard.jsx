import React from 'react';

export default function TraditionCard({ tradition, isSaved, onSelect, onToggleSave }) {
  if (!tradition) return null;

  const mediaStyle = tradition.gradient
    ? { background: tradition.gradient }
    : { background: 'linear-gradient(145deg, #13314c 0%, #0d2236 100%)' };

  return (
    <article className="tradition-card">
      <div className="tradition-card__media" style={mediaStyle}>
        <div className="tradition-card__frame">
          <div className="tradition-card__illustration">
            {tradition.svgIcon ? (
              tradition.svgIcon
            ) : (
              <svg viewBox="0 0 120 120" className="tradition-card__default-svg" aria-hidden="true">
                <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(212, 175, 55, 0.35)" strokeWidth="1.5" strokeDasharray="4 4" />
                <path
                  d="M60 22 C66 34, 78 34, 72 46 C84 40, 84 52, 72 58 C84 64, 84 76, 72 70 C78 82, 66 82, 60 94 C54 82, 42 82, 48 70 C36 76, 36 64, 48 58 C36 52, 36 40, 48 46 C42 34, 54 34, 60 22 Z"
                  fill="rgba(212, 175, 55, 0.16)"
                  stroke="#d4af37"
                  strokeWidth="2"
                />
                <circle cx="60" cy="58" r="10" fill="#d4af37" />
              </svg>
            )}
          </div>
        </div>
      </div>

      <div className="tradition-card__body">
        <span className="tradition-card__category">{tradition.category || ''}</span>
        <h3 className="tradition-card__title">{tradition.title || ''}</h3>
        <p className="tradition-card__description">{tradition.shortDescription || ''}</p>

        <div className="tradition-card__actions">
          <button
            type="button"
            className="tradition-card__btn tradition-card__btn--primary"
            onClick={() => onSelect && onSelect(tradition)}
          >
            Толығырақ
          </button>

          <button
            type="button"
            className={`tradition-card__btn tradition-card__btn--secondary ${isSaved ? 'is-saved' : ''}`}
            onClick={() => onToggleSave && onToggleSave(tradition.id)}
            aria-pressed={Boolean(isSaved)}
          >
            <svg viewBox="0 0 24 24" className="tradition-card__btn-icon" aria-hidden="true">
              <path
                d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"
                fill={isSaved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span>{isSaved ? 'Сақталды' : 'Сақтау'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
