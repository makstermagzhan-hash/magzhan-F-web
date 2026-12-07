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
  const { readIds } = useFavs();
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

  const allHolidays = [...(customEvents || []), ...holidays].slice(0, 15);

  return (
    <div className="zp-offset">
      {/* Қазақы ою-өрнекті Hero бөлімі */}
      <section className="zp-hero">
        <div className="zp-hero__inner">
          <div className="zp-hero__badge">
            ❖ <span>{totalCount} салт-дәстүр</span> · {catCount} санат · Оқу барысы: <span>{percent}%</span> ❖
          </div>

          <h1>Қазақстан дәстүрлері мен ұлттық жәдігерлері</h1>
          <p>
            Қазақ халқының ғасырлар бойы жалғасып келе жатқан салт-дәстүрлері, аңыз-әңгімелері, домбыра күйлері мен ұлттық қолөнер бұйымдары.
          </p>

          <div className="zp-hero__actions">
            <button className="zp-oyu-btn" onClick={() => setScreen('traditions')}>
              Дәстүрлерді көру
            </button>
            <button className="zp-btn-dark" onClick={openRandom}>
              ◈ Кездейсоқ дәстүр
            </button>
          </div>
        </div>
      </section>

      <div className="main-wrap">
        {/* Мәдениет және тарих лентасы мен Қазақстанның барлық мерекелер күнтізбесі */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '22px',
            marginBottom: '36px',
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1.5px solid var(--border-strong)',
              borderRadius: '26px 6px 26px 6px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
                ❖ Мәдениет және тарих лентасы
              </h3>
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
                    borderRadius: '18px 4px 18px 4px',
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
                          ? '#241a12'
                          : 'linear-gradient(135deg, #b84a1e 0%, #e5a93c 100%)',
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
                      <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--gold-bright)', marginBottom: '4px' }}>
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
                  <div style={{ padding: '0 12px 12px', fontSize: '12px', color: 'var(--gold)', fontWeight: 700 }}>
                    Толық оқу ↗
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1.5px solid var(--border-strong)',
              borderRadius: '26px 6px 26px 6px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
                ◈ Ұлттық мерекелер күнтізбесі
              </h3>
              <span className="zp-chip" style={{ height: '26px', fontSize: '11px' }}>
                Қазақстан ({allHolidays.length})
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                maxHeight: '450px',
                overflowY: 'auto',
                paddingRight: '4px',
              }}
            >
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
                      borderRadius: '18px 4px 18px 4px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div
                      style={{
                        minWidth: '58px',
                        borderRadius: '14px 3px 14px 3px',
                        overflow: 'hidden',
                        textAlign: 'center',
                        border: '1px solid var(--gold)',
                      }}
                    >
                      <div
                        style={{
                          background: 'var(--gold)',
                          color: '#140d07',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 4px',
                        }}
                      >
                        {info.month}
                      </div>
                      <div style={{ fontSize: '17px', fontWeight: 800, padding: '3px 0' }}>
                        {info.day}
                      </div>
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{h.localName}</div>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{h.type}</span>
                    </div>

                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '12px 2px 12px 2px',
                        background: 'rgba(229, 169, 60, 0.16)',
                        color: 'var(--gold-bright)',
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

        {/* 4 Ұлттық Бұйым / Тұмар карточкасы */}
        <div className="zp-steps">
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: 'linear-gradient(135deg, #d99b26, #9c5d08)' }}>❖</span>
            <div>
              <h3>{totalCount} салт-дәстүр</h3>
              <p>Бала тәрбиесі, үйлену ғұрпы, қонақжайлылық пен ұлттық ойындар жәдігері</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: 'linear-gradient(135deg, #b84a1e, #7c2d12)' }}>◈</span>
            <div>
              <h3>Білім ұяшығы</h3>
              <p>Әрбір дәстүрдің мағынасын тұмар-карточкалар арқылы аударып оқыңыз</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: 'linear-gradient(135deg, #1d9a8e, #0f5e56)' }}>✦</span>
            <div>
              <h3>Зияткер сайысы</h3>
              <p>Ұлттық таным мен әдет-ғұрып бойынша біліміңізді сынап, ұпай жинаңыз</p>
            </div>
          </div>
          <div className="zp-step">
            <span className="zp-step__ico" style={{ background: 'linear-gradient(135deg, #8b5cf6, #4c1d95)' }}>♪</span>
            <div>
              <h3>Күйлер мен кітаптар</h3>
              <p>Құрманғазы мен Тәттімбет күйлері, Wikipedia деректері және мерекелер күнтізбесі</p>
            </div>
          </div>
        </div>

        {/* Күннің дәстүрі */}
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
                  borderRadius: '20px 4px 20px 4px',
                  border: '1.5px solid var(--gold)',
                  overflow: 'hidden',
                  background: '#241a12',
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
                    background: 'var(--terracotta)',
                    color: '#fff',
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '4px 14px',
                    borderRadius: '14px 3px 14px 3px',
                    marginBottom: '10px',
                  }}
                >
                  ❖ Күннің дәстүрі · Оқылған: {readCount}/{totalCount} ({percent}%)
                </span>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '8px' }}>
                  {dailyTradition.title}
                </h2>
                <p style={{ color: 'var(--muted)', marginBottom: '18px', maxWidth: '640px' }}>
                  {dailyTradition.shortDesc}
                </p>
                <button className="zp-oyu-btn" onClick={() => openDetails(dailyTradition)}>
                  Толығырақ оқу
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Танымал дәстүрлер */}
        <div className="zp-sec-head">
          <h2>Танымал дәстүрлер мен бұйымдар</h2>
          <button className="zp-chip" onClick={() => setScreen('traditions')}>
            Барлығын көру ❖
          </button>
        </div>

        <div className="grid">
          {traditions.slice(0, 6).map((item) => (
            <TraditionCard key={item.id} item={item} onSelect={openDetails} />
          ))}
        </div>

        {/* FAQ */}
        <section className="zp-faq">
          <h2 style={{ textAlign: 'center', fontSize: '1.85rem', fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '24px' }}>
            ❖ Жиі қойылатын сұрақтар ❖
          </h2>
          <details className="zp-faq__item" open>
            <summary>«Қазақстан дәстүрлері» порталы қалай жұмыс істейді? <span>❖</span></summary>
            <p>
              Порталда қазақ халқының 56 салт-дәстүрі 8 тақырыптық санат бойынша жүйеленген. Әр дәстүрдің шығу тарихын оқып, Wikipedia API анықтамасын қарап, «Білім ұяшығы» мен «Зияткер» тесті арқылы біліміңізді тексере аласыз.
            </p>
          </details>
          <details className="zp-faq__item">
            <summary>Фондық домбыра күйлерін қалай қосуға болады? <span>❖</span></summary>
            <p>
              Жоғарғы оң жақ панельдегі «♪ Күй: Өшірулі» батырмасын бассаңыз, Құрманғазы мен Тәттімбеттің күйлері ойнай бастайды, ал ⏭ белгішесі арқылы келесі күйге ауыстыра аласыз.
            </p>
          </details>
        </section>
      </div>

      {/* Оюлы Футер */}
      <footer className="zp-foot">
        <div className="zp-foot__card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '24px', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.4rem)', fontWeight: 700, color: 'var(--gold-bright)' }}>
                ❖ Қазақстан дәстүрлері
              </h2>
              <p style={{ color: 'var(--muted)', marginTop: '6px' }}>
                Ұлттық құндылықтар мен мәдени жәдігерлердің цифрлық қазынасы
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="zp-chip" onClick={() => setScreen('traditions')}>Каталог</button>
              <button className="zp-chip" onClick={() => setScreen('cards')}>Білім ұяшығы</button>
              <button className="zp-chip" onClick={() => setScreen('quiz')}>Зияткер</button>
              <button className="zp-chip" onClick={() => setScreen('about')}>Жоба туралы</button>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', fontSize: '12px', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <span>© 2026 Қазақстан дәстүрлері · ALT University</span>
            <span>Абилкайдар Мағжан · Тажбаганбетов Нурдаулет</span>
          </div>
        </div>
      </footer>
    </div>
  );
}



