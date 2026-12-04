import React, { useState, useEffect } from 'react';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { useFavs } from '../store/FavsContext.jsx';
import { fetchTraditionPhoto } from '../api/wikiApi.js';

export default function CardsScreen({ openDetails }) {
  const { traditions } = useAdminData();
  const { markRead } = useFavs() || {};

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [photo, setPhoto] = useState('');

  const total = traditions.length;
  const current = traditions[index] || traditions[0];

  useEffect(() => {
    if (!current) return;
    let active = true;
    setPhoto(current.image);
    fetchTraditionPhoto(current.title, current.image, current.id).then((url) => {
      if (active && url) setPhoto(url);
    });
    return () => {
      active = false;
    };
  }, [current]);

  if (!current) return null;

  const handleFlip = () => {
    setFlipped((prev) => {
      const next = !prev;
      if (next && typeof markRead === 'function') {
        markRead(current.id);
      }
      return next;
    });
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % total);
  };

  const isSvgFallback = !photo || photo === current.image;

  return (
    <div className="zp-offset">
      <div className="main-wrap" style={{ maxWidth: '760px', textAlign: 'center' }}>
        <h1
          style={{
            fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
            fontWeight: 800,
            color: 'var(--gold-bright)',
            marginBottom: '6px',
          }}
        >
          Білім ұяшығы ({index + 1} / {total})
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: '26px', fontSize: '0.96rem' }}>
          Түсіндірмесін көру үшін карточканы басыңыз.
        </p>

        {/* Үлкейтілген интерактивті флеш-карточка */}
        <div
          onClick={handleFlip}
          style={{
            background: 'var(--surface)',
            border: '2px solid var(--gold)',
            borderRadius: '28px 6px 28px 6px',
            padding: '28px 26px 32px',
            boxShadow: '0 18px 46px rgba(0, 0, 0, 0.45)',
            cursor: 'pointer',
            marginBottom: '26px',
            transition: 'transform 0.25s ease, border-color 0.25s ease',
          }}
        >
          {!flipped ? (
            <>
              {/* Үлкен сурет аймағы */}
              <div
                style={{
                  width: '100%',
                  maxWidth: '460px',
                  height: '280px',
                  margin: '0 auto 20px',
                  borderRadius: '20px 4px 20px 4px',
                  border: '1.5px solid var(--border-strong)',
                  background: isSvgFallback
                    ? 'linear-gradient(135deg, #0d3b54 0%, #072233 100%)'
                    : '#1f150d',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
                }}
              >
                <img
                  src={photo}
                  alt={current.title}
                  onError={() => setPhoto(current.image)}
                  style={
                    isSvgFallback
                      ? {
                          width: '88%',
                          height: '88%',
                          objectFit: 'contain',
                        }
                      : {
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }
                  }
                />
              </div>

              <span
                style={{
                  display: 'inline-block',
                  background: 'rgba(229, 169, 60, 0.16)',
                  color: 'var(--gold-bright)',
                  border: '1px solid var(--border-strong)',
                  padding: '4px 14px',
                  borderRadius: '14px 3px 14px 3px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '10px',
                }}
              >
                {current.category}
              </span>

              <h2
                style={{
                  fontSize: 'clamp(1.6rem, 3vw, 2.1rem)',
                  fontWeight: 800,
                  color: 'var(--text)',
                  marginBottom: '6px',
                }}
              >
                {current.title}
              </h2>

              <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                ❖ Аудару үшін басыңыз ❖
              </span>
            </>
          ) : (
            <div style={{ padding: '20px 10px', minHeight: '340px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span
                style={{
                  display: 'inline-block',
                  alignSelf: 'center',
                  background: 'var(--gold)',
                  color: '#140d07',
                  padding: '4px 14px',
                  borderRadius: '14px 3px 14px 3px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  marginBottom: '14px',
                }}
              >
                {current.category}
              </span>

              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--gold-bright)', marginBottom: '14px' }}>
                {current.title}
              </h2>

              <p style={{ fontSize: '1.04rem', lineHeight: 1.7, color: 'var(--text)', marginBottom: '16px' }}>
                {current.fullDesc || current.shortDesc}
              </p>

              {current.meaning && (
                <div
                  style={{
                    background: 'rgba(229, 169, 60, 0.12)',
                    borderLeft: '4px solid var(--gold)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    fontSize: '0.94rem',
                    color: 'var(--muted)',
                    textAlign: 'left',
                    marginBottom: '18px',
                  }}
                >
                  <strong style={{ color: 'var(--gold-bright)' }}>Тәрбиелік мәні:</strong> {current.meaning}
                </div>
              )}

              {typeof openDetails === 'function' && (
                <div>
                  <button
                    type="button"
                    className="zp-chip"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDetails(current);
                    }}
                  >
                    Толық бетін ашу ↗
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Төменгі 3 басқару батырмасы */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          <button type="button" className="btn-outline" onClick={handlePrev}>
            Алдыңғы
          </button>
          <button type="button" className="btn-gold" onClick={handleFlip}>
            Аудару
          </button>
          <button type="button" className="btn-outline" onClick={handleNext}>
            Келесі
          </button>
        </div>
      </div>
    </div>
  );
}
