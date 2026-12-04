import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../data/traditions.js';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchTraditionPhoto } from '../api/wikiApi.js';
import { fetchCulturalNews, fetchKazakhstanCalendar } from '../api/extraApis.js';
import TraditionCard from '../components/TraditionCard.jsx';
import Btn from '../components/Btn.jsx';

const MONTHS_KZ = [
  'Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым',
  'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'
];

function formatKazakhDateBadge(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const monthName = MONTHS_KZ[parseInt(m, 10) - 1] || m;
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - now) / (1000 * 60 * 60 * 24));
  let badge = '';
  if (diffDays === 0) badge = 'Бүгін';
  else if (diffDays > 0) badge = `${diffDays} күн қалды`;
  else badge = `${y} ж.`;
  return { day: d, month: monthName, badge };
}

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

  const allHolidays = [...(customEvents || []), ...holidays].slice(0, 5);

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

        {/* Жаңа стильдегі 2 бөлім: Сол жақта 2x2 Мәдениет лентасы, Оң жақта Күнтізбе парақшалары */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '24px',
            marginBottom: '36px',
            alignItems: 'stretch',
          }}
        >
          {/* Мәдениет және тарих лентасы */}
          <div
            style={{
              background: 'var(--card, #131d2b)',
              border: '1px solid var(--border, rgba(148,163,184,0.18))',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800 }}>
                Мәдениет және тарих лентасы
              </h3>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  background: 'rgba(14, 165, 233, 0.16)',
                  color: '#38bdf8',
                }}
              >
                Live API
              </span>
            </div>

            {news.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Жүктелуде...</p>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '14px',
                }}
              >
                {news.map((n) => (
                  <a
                    key={n.id}
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      textDecoration: 'none',
                      color: 'inherit',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: '1px solid var(--border, rgba(148,163,184,0.16))',
                      background: 'rgba(148, 163, 184, 0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          height: '96px',
                          background: n.image
                            ? '#0f172a'
                            : 'linear-gradient(135deg, #10495c 0%, #d99b26 100%)',
                          overflow: 'hidden',
                        }}
                      >
                        {n.image && (
                          <img
                            src={n.image}
                            alt={n.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        )}
                      </div>
                      <div style={{ padding: '12px 14px 8px' }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.94rem',
                            marginBottom: '6px',
                            lineHeight: 1.3,
                          }}
                        >
                          {n.title}
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.8rem',
                            color: 'var(--muted)',
                            lineHeight: 1.45,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {n.summary}
                        </p>
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '8px 14px 12px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: '#d99b26',
                      }}
                    >
                      Толық оқу ↗
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Ұлттық мерекелер күнтізбесі (Парақша стилінде) */}
          <div
            style={{
              background: 'var(--card, #131d2b)',
              border: '1px solid var(--border, rgba(148,163,184,0.18))',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800 }}>
                Ұлттық мерекелер күнтізбесі
              </h3>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  background: 'rgba(217, 155, 38, 0.16)',
                  color: '#d99b26',
                }}
              >
                Қазақстан
              </span>
            </div>

            {allHolidays.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Жүктелуде...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                {allHolidays.map((h, i) => {
                  const info = formatKazakhDateBadge(h.date);
                  return (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '10px 14px',
                        borderRadius: '14px',
                        background: 'rgba(148, 163, 184, 0.06)',
                        border: '1px solid var(--border, rgba(148,163,184,0.14))',
                      }}
                    >
                      {/* Күнтізбе парақшасы */}
                      <div
                        style={{
                          minWidth: '58px',
                          borderRadius: '10px',
                          overflow: 'hidden',
                          textAlign: 'center',
                          border: '1px solid rgba(217, 155, 38, 0.45)',
                          background: 'var(--bg, #0b131e)',
                        }}
                      >
                        <div
                          style={{
                            background: '#d99b26',
                            color: '#0b131e',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            padding: '2px 4px',
                            textTransform: 'uppercase',
                          }}
                        >
                          {info.month}
                        </div>
                        <div
                          style={{
                            fontSize: '1.15rem',
                            fontWeight: 800,
                            padding: '4px 0',
                            color: 'var(--text, inherit)',
                          }}
                        >
                          {info.day}
                        </div>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.94rem',
                            marginBottom: '3px',
                          }}
                        >
                          {h.localName}
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                          {h.type}
                        </span>
                      </div>

                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          background: 'rgba(16, 185, 129, 0.14)',
                          color: '#10b981',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {info.badge}
                      </span>
                    </div>
                  );
                })}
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
