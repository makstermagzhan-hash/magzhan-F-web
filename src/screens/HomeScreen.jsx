import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../data/traditions.js';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchTraditionPhoto } from '../api/wikiApi.js';
import { fetchCulturalNews, fetchKazakhstanCalendar } from '../api/extraApis.js';
import TraditionCard from '../components/TraditionCard.jsx';
import Btn from '../components/Btn.jsx';

export default function HomeScreen({ setScreen, openDetails }) {
  const { favIds, readIds } = useFavs();
  const { traditions, featuredId, customEvents } = useAdminData();

  const totalCount = traditions.length;
  const catCount = CATEGORIES.length - 1;
  const readCount = readIds.length;
  const percent = totalCount ? Math.round((readCount / totalCount) * 100) : 0;

  const dayIndex = totalCount ? new Date().getDate() % totalCount : 0;
  const dailyTradition =
    traditions.find((t) => t.id === featuredId) || traditions[dayIndex];

  const [dailyPhoto, setDailyPhoto] = useState(dailyTradition?.image || '');
  const [news, setNews] = useState([]);
  const [holidays, setHolidays] = useState([]);

  useEffect(() => {
    if (!dailyTradition) return;
    let active = true;
    setDailyPhoto(dailyTradition.image);
    fetchTraditionPhoto(
      dailyTradition.title,
      dailyTradition.image,
      dailyTradition.id
    ).then((url) => {
      if (active && url) setDailyPhoto(url);
    });

    fetchCulturalNews().then((items) => {
      if (active) setNews(items);
    });

    fetchKazakhstanCalendar().then((days) => {
      if (active) setHolidays(days);
    });

    return () => {
      active = false;
    };
  }, [dailyTradition]);

  const openRandom = () => {
    if (!totalCount) return;
    const rnd = traditions[Math.floor(Math.random() * totalCount)];
    openDetails(rnd);
  };

  const allHolidays = [...(customEvents || []), ...holidays].slice(0, 6);

  return (
    <div>
      <section className="hero-banner">
        <h1>Қазақстан дәстүрлері</h1>
        <p>
          Қазақ халқының ғасырлар бойы жалғасып келе жатқан салт-дәстүрлері:
          той мен мерекеден бастап қонақжайлылыққа дейін.
        </p>

        <div className="hero-btns">
          <Btn variant="gold" onClick={() => setScreen('traditions')}>
            Дәстүрлерді көру
          </Btn>
          <Btn variant="gold" onClick={openRandom}>
            Кездейсоқ дәстүр
          </Btn>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-num">{totalCount}</span>
            <span className="stat-label">дәстүр</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{catCount}</span>
            <span className="stat-label">санат</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{readCount}</span>
            <span className="stat-label">оқылған</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{favIds.length}</span>
            <span className="stat-label">таңдаулыда</span>
          </div>
        </div>
      </section>

      <div className="main-wrap hero-overlap">
        <div className="progress-box">
          <div className="progress-head">
            <span>
              Оқу барысы: {readCount} / {totalCount} ({percent}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>

        {dailyTradition && (
          <div className="featured-box">
            <div
              className="featured-art"
              style={{
                padding: dailyPhoto === dailyTradition.image ? '18px' : '0',
                overflow: 'hidden',
              }}
            >
              <img
                src={dailyPhoto}
                alt={dailyTradition.title}
                onError={() => setDailyPhoto(dailyTradition.image)}
                style={
                  dailyPhoto === dailyTradition.image
                    ? { width: '135px', height: '135px', objectFit: 'contain' }
                    : { width: '100%', height: '100%', objectFit: 'cover' }
                }
              />
            </div>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <span className="pill-red">Күннің дәстүрі</span>
              <h2 style={{ marginBottom: '8px' }}>{dailyTradition.title}</h2>
              <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
                {dailyTradition.shortDesc}
              </p>
              <Btn variant="gold" onClick={() => openDetails(dailyTradition)}>
                Толығырақ оқу
              </Btn>
            </div>
          </div>
        )}

        {/* Мәдени лента және Ұлттық күнтізбе API блоктары */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px',
            marginBottom: '32px',
          }}
        >
          <div
            style={{
              background: 'var(--card, #131d2b)',
              border: '1px solid var(--border, rgba(148,163,184,0.18))',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <h3 style={{ marginBottom: '14px', color: '#d99b26' }}>
              Мәдениет және тарих лентасы (API)
            </h3>
            {news.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Жүктелуде...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {news.map((n) => (
                  <a
                    key={n.id}
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      textDecoration: 'none',
                      color: 'inherit',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(148, 163, 184, 0.08)',
                      display: 'block',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
                      {n.title} ↗
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
                      {n.summary}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              background: 'var(--card, #131d2b)',
              border: '1px solid var(--border, rgba(148,163,184,0.18))',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <h3 style={{ marginBottom: '14px', color: '#d99b26' }}>
              Ұлттық мерекелер күнтізбесі (API)
            </h3>
            {allHolidays.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Жүктелуде...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {allHolidays.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(217, 155, 38, 0.1)',
                      borderLeft: '3px solid #d99b26',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{h.localName}</div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{h.type}</span>
                    </div>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        color: '#d99b26',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h.date}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <h2 style={{ marginBottom: '16px' }}>Танымал дәстүрлер</h2>
        <div className="grid">
          {traditions.slice(0, 6).map((item) => (
            <TraditionCard key={item.id} item={item} onSelect={openDetails} />
          ))}
        </div>
      </div>
    </div>
  );
}
