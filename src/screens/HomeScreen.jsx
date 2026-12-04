import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../data/traditions.js';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchTraditionPhoto } from '../api/wikiApi.js';
import { fetchCulturalNews, fetchKazakhstanCalendar } from '../api/extraApis.js';
import TraditionCard from '../components/TraditionCard.jsx';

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
    <div className="zp-offset">
      {/* ZeroPrompt Hero бөлімі */}
      <section className="zp-hero">
        <div className="zp-hero__badge">
          <span>{totalCount} дәстүр</span> · {catCount} санат · Оқу барысы: <span>{percent}%</span>
        </div>

        <h1>Ұлттық мұра — заманауи цифрлық форматта</h1>
        <p>
          Қазақ халқының ғасырлар бойы жалғасып келе жатқан салт-дәстүрлері, аңыз-әңгімелері, ұлттық күйлері мен интерактивті білім жүйесі.
        </p>

        <div className="zp-hero__actions">
          <button className="zp-btn-primary" onClick={() => setScreen('traditions')}>
            Каталогты ашу
          </button>
          <button className="zp-btn-dark" onClick={openRandom}>
            Кездейсоқ дәстүр
          </button>
        </div>
      </section>

      <div className="main-wrap">
        {/* ZeroPrompt 4 қадам / артықшылық блогы */}
        <div className="zp-steps">
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: '#5b8cff' }}>⌘</span>
            <div>
              <h3>{totalCount} салт-дәстүр</h3>
              <p>Бала тәрбиесінен бастап ұлттық ойындар мен қонақжайлылыққа дейін 8 санат</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: '#ff7a59' }}>✦</span>
            <div>
              <h3>Білім ұяшығы</h3>
              <p>Интерактивті флеш-карточкалар арқылы әр дәстүрдің мағынасын тез меңгеріңіз</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: '#b06bff' }}>◐</span>
            <div>
              <h3>Зияткер тесті</h3>
              <p>7 сұрақтан тұратын викторина арқылы біліміңізді сынап, ұпай жинаңыз</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: '#2fd6a3' }}>♪</span>
            <div>
              <h3>Тірі API және күйлер</h3>
              <p>Wikipedia анықтамасы, кітаптар қоры, мерекелер күнтізбесі және домбыра күйлері</p>
            </div>
          </div>
        </div>

        {/* Сәулелі градиент жиекті «Күннің дәстүрі» блогы */}
        {dailyTradition && (
          <div className="zp-beam-card" style={{ marginTop: '36px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '26px',
              }}
            >
              <div
                style={{
                  width: '240px',
                  height: '165px',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  background: '#171718',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <img
                  src={dailyPhoto}
                  alt={dailyTradition.title}
                  onError={() => setDailyPhoto(dailyTradition.image)}
                  style={
                    dailyPhoto === dailyTradition.image
                      ? { width: '125px', height: '125px', objectFit: 'contain' }
                      : { width: '100%', height: '100%', objectFit: 'cover' }
                  }
                />
              </div>

              <div style={{ flex: 1, minWidth: '240px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    background: 'var(--accent)',
                    color: '#0b0b0c',
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '999px',
                    marginBottom: '10px',
                  }}
                >
                  Күннің дәстүрі · Оқылған: {readCount}/{totalCount} ({percent}%)
                </span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: '8px' }}>
                  {dailyTradition.title}
                </h2>
                <p style={{ color: 'var(--muted)', marginBottom: '18px', maxWidth: '640px' }}>
                  {dailyTradition.shortDesc}
                </p>
                <button className="zp-btn-primary" onClick={() => openDetails(dailyTradition)}>
                  Толығырақ оқу
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Танымал дәстүрлер каталогы */}
        <div className="zp-sec-head">
          <h2>Танымал дәстүрлер</h2>
          <button className="zp-chip" onClick={() => setScreen('traditions')}>
            Барлығын көру →
          </button>
        </div>

        <div className="grid">
          {traditions.slice(0, 6).map((item) => (
            <TraditionCard key={item.id} item={item} onSelect={openDetails} />
          ))}
        </div>

        {/* Мәдени лента және Күнтізбе API */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
            marginTop: '56px',
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Мәдениет және тарих лентасы</h3>
              <span className="zp-chip zp-chip--accent" style={{ height: '26px', fontSize: '11px' }}>
                Live API
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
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
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        height: '92px',
                        background: n.image
                          ? '#171718'
                          : 'linear-gradient(135deg, #2a1b5c 0%, #0f3d3a 100%)',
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
                    <div style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
                        {n.title}
                      </div>
                      <p
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--muted)',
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
                  <div style={{ padding: '0 12px 12px', fontSize: '12px', color: 'var(--accent)', fontWeight: 600 }}>
                    Толық оқу ↗
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Ұлттық мерекелер күнтізбесі</h3>
              <span className="zp-chip" style={{ height: '26px', fontSize: '11px' }}>
                Қазақстан
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {allHolidays.map((h, i) => {
                const info = formatKazakhDateBadge(h.date);
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '10px 12px',
                      borderRadius: '14px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div
                      style={{
                        minWidth: '56px',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        textAlign: 'center',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        style={{
                          background: 'var(--accent)',
                          color: '#0b0b0c',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 4px',
                        }}
                      >
                        {info.month}
                      </div>
                      <div style={{ fontSize: '17px', fontWeight: 700, padding: '3px 0' }}>
                        {info.day}
                      </div>
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{h.localName}</div>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{h.type}</span>
                    </div>

                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: 'rgba(200, 255, 90, 0.12)',
                        color: 'var(--accent)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {info.badge}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ZeroPrompt стиліндегі FAQ аккордеон */}
        <section className="zp-faq">
          <h2 style={{ textAlign: 'center', fontSize: '1.9rem', fontWeight: 600, marginBottom: '24px' }}>
            Жиі қойылатын сұрақтар
          </h2>
          <details className="zp-faq__item" open>
            <summary>«Қазақстан дәстүрлері» платформасы қалай жұмыс істейді? <span>▾</span></summary>
            <p>
              Порталда қазақ халқының 56 салт-дәстүрі 8 тақырыптық санат бойынша жүйеленген. Әр дәстүрдің шығу тарихын оқып, Wikipedia API анықтамасын қарап, «Білім ұяшығы» мен «Зияткер» тесті арқылы біліміңізді тексере аласыз.
            </p>
          </details>
          <details className="zp-faq__item">
            <summary>Таңдаулылар мен оқу прогресі қайда сақталады? <span>▾</span></summary>
            <p>
              Барлық сақталған дәстүрлер мен оқылған материалдар статистикасы браузеріңіздің localStorage жадында сақталады және бетті жаңартқанда жоғалмайды.
            </p>
          </details>
          <details className="zp-faq__item">
            <summary>Фондық домбыра күйлерін қалай қосуға болады? <span>▾</span></summary>
            <p>
              Жоғарғы оң жақ панельдегі «♪ Күй: Өшірулі» батырмасын бассаңыз, Құрманғазы мен Тәттімбеттің күйлері ойнай бастайды, ал ⏭ белгішесі арқылы келесі күйге ауыстыра аласыз.
            </p>
          </details>
        </section>
      </div>

      {/* ZeroPrompt стиліндегі сәулелі футер */}
      <footer className="zp-foot">
        <div className="zp-foot__card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '24px', marginBottom: '36px' }}>
            <div>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.6rem)', fontWeight: 500, letterSpacing: '-0.03em' }}>
                Қазақстан дәстүрлері
              </h2>
              <p style={{ color: 'var(--muted)', marginTop: '6px' }}>
                Ұлттық құндылықтар мен мәдени мұраның цифрлық энциклопедиясы
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="zp-chip" onClick={() => setScreen('traditions')}>Каталог</button>
              <button className="zp-chip" onClick={() => setScreen('cards')}>Білім ұяшығы</button>
              <button className="zp-chip" onClick={() => setScreen('quiz')}>Зияткер</button>
              <button className="zp-chip" onClick={() => setScreen('about')}>Жоба туралы</button>
            </div>
          </div>
          <div style={{ borderTop: '1px solid #1d1d1f', paddingTop: '18px', fontSize: '12px', color: '#6f6f75', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <span>© 2026 Қазақстан дәстүрлері · ALT University</span>
            <span>Абилкайдар Мағжан · Тажбаганбетов Нурдаулет</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
