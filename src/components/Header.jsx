import React, { useState, useEffect, useRef } from 'react';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchBackgroundMusic, fetchTodayDateKz } from '../api/extraApis.js';

export default function Header({ screen, setScreen }) {
  const { favIds, dark, setDark } = useFavs();
  const { currentUser, isAdmin, logoutUser } = useAdminData() || {};

  const [tracks, setTracks] = useState([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [todayDate, setTodayDate] = useState('');
  const audioRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('light', !dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    fetchBackgroundMusic().then((list) => {
      if (list && list.length) setTracks(list);
    });
    const updateDate = () => {
      fetchTodayDateKz().then((d) => {
        if (d) setTodayDate(d);
      });
    };
    updateDate();
    const timer = setInterval(updateDate, 60000);
    return () => {
      clearInterval(timer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

    const [volume, setVolume] = useState(0.5);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    if (!tracks.length) return;
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    audioRef.current.volume = volume;
    audioRef.current.src = tracks[trackIdx]?.url || tracks[0].url;
    audioRef.current.load();

    const handleEndedOrError = () => {
      if (tracks.length > 1) {
        setAudioError('');
        setTrackIdx((prev) => (prev + 1) % tracks.length);
      } else {
        setAudioError('Аудио сілтемесі уақытша қолжетімсіз');
        setPlaying(false);
      }
    };

    const audioEl = audioRef.current;
    audioEl.addEventListener('error', handleEndedOrError);

    if (playing) {
      audioEl
        .play()
        .then(() => setAudioError(''))
        .catch(() => handleEndedOrError());
    }

    return () => {
      audioEl.removeEventListener('error', handleEndedOrError);
    };
  }, [tracks, trackIdx]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

    const toggleMusic = () => {
    setPlaying((prev) => !prev);
  };

  const nextTrack = () => {
    if (!tracks.length) return;
    const next = (trackIdx + 1) % tracks.length;
    setTrackIdx(next);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = new Audio(tracks[next].url);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.35;
      if (playing) audioRef.current.play().catch(() => {});
    }
  };

  const navItems = [
    { id: 'home', label: 'Басты бет' },
    { id: 'traditions', label: 'Дәстүрлер' },
    { id: 'cards', label: 'Білім ұяшығы' },
    { id: 'favs', label: `Таңдаулылар (${favIds.length})` },
    { id: 'quiz', label: 'Зияткер' },
    { id: 'about', label: 'Жоба туралы' },
    ...(isAdmin ? [{ id: 'admin', label: 'Админ' }] : []),
  ];

  const currentTrack = tracks[trackIdx] || {
    title: 'Адай күйі',
    url: 'https://www.youtube.com/watch?v=CoafhMRxORw',
    embedUrl: 'https://www.youtube.com/embed/CoafhMRxORw?autoplay=1',
  };
  const currentKuiName = currentTrack.title;

  return (
    <>
      <aside className="zp-sidebar" aria-label="Негізгі панель">
        {/* Жоғарғы үлкейтілген Шаңырақ логотипі */}
        <div className="zp-sidebar__logo" onClick={() => setScreen('home')} title="Қазақстан дәстүрлері">
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none" stroke="#ffd166" strokeWidth="2.4">
            <circle cx="18" cy="18" r="13.5" />
            <circle cx="18" cy="18" r="7" />
            <path d="M18 4.5V31.5M4.5 18H31.5M8.5 8.5L27.5 27.5M27.5 8.5L8.5 27.5" strokeWidth="2" />
          </svg>
        </div>

        <div className="zp-sidebar__icons">
          {/* Басты бет */}
          <button
            type="button"
            className={`zp-side-btn ${screen === 'home' ? 'is-on' : ''}`}
            onClick={() => setScreen('home')}
            data-tip="Басты бет"
            aria-label="Басты бет"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
            </svg>
          </button>

          {/* Дәстүрлер */}
          <button
            type="button"
            className={`zp-side-btn ${screen === 'traditions' ? 'is-on' : ''}`}
            onClick={() => setScreen('traditions')}
            data-tip="Дәстүрлер"
            aria-label="Дәстүрлер"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polygon points="12,3 21,12 12,21 3,12" />
              <polygon points="12,7.5 16.5,12 12,16.5 7.5,12" />
            </svg>
          </button>

          {/* Білім ұяшығы */}
          <button
            type="button"
            className={`zp-side-btn ${screen === 'cards' ? 'is-on' : ''}`}
            onClick={() => setScreen('cards')}
            data-tip="Білім ұяшығы"
            aria-label="Білім ұяшығы"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="4" y="5" width="16" height="14" rx="4" />
              <line x1="4" y1="10" x2="20" y2="10" />
            </svg>
          </button>

          {/* Зияткер */}
          <button
            type="button"
            className={`zp-side-btn ${screen === 'quiz' ? 'is-on' : ''}`}
            onClick={() => setScreen('quiz')}
            data-tip="Зияткер"
            aria-label="Зияткер"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
            </svg>
          </button>

          {/* Жоба туралы */}
          <button
            type="button"
            className={`zp-side-btn ${screen === 'about' ? 'is-on' : ''}`}
            onClick={() => setScreen('about')}
            data-tip="Жоба туралы"
            aria-label="Жоба туралы"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="11" x2="12" y2="16" />
              <circle cx="12" cy="7.5" r="0.8" fill="currentColor" />
            </svg>
          </button>
        </div>

        {/* Төменгі режим ауыстырғыш */}
        <button
          type="button"
          className="zp-side-btn"
          onClick={() => setDark(!dark)}
          data-tip={dark ? 'Күндізгі режим' : 'Түнгі режим'}
          aria-label="Режимді ауыстыру"
        >
          {dark ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </aside>

      <header className="zp-topbar">
        <nav className="zp-pill-nav" aria-label="Бөлімдер">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={screen === item.id ? 'is-on' : ''}
              onClick={() => setScreen(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="zp-topbar__right">
          <div className="zp-chip zp-chip--accent">
            <span onClick={toggleMusic} style={{ cursor: 'pointer' }}>
              {playing ? `♪ ${currentKuiName}` : '♪ Күй: Өшірулі'}
            </span>
            <span onClick={nextTrack} title="Келесі күй" style={{ cursor: 'pointer' }}>
              ⏭
            </span>
          </div>

          {todayDate && (
            <span className="zp-chip" title="Бүгінгі күн">
              {todayDate}
            </span>
          )}

          {currentUser ? (
            <button
              className="zp-chip"
              onClick={() => {
                logoutUser();
                setScreen('home');
              }}
            >
              {currentUser.name} · Шығу
            </button>
          ) : (
            <button className="zp-chip zp-chip--white" onClick={() => setScreen('admin')}>
              ❖ Кіру
            </button>
          )}
        </div>
              {playing && currentTrack?.embedUrl && (
          <div
            className="zp-yt-audio-box"
            style={{
              position: 'fixed',
              bottom: '74px',
              right: '20px',
              zIndex: 250,
              background: 'var(--surface)',
              border: '1.5px solid var(--gold)',
              borderRadius: '18px 4px 18px 4px',
              padding: '10px 12px',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
              width: '290px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--gold-bright)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                ♪ {currentKuiName}
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={nextTrack}
                  title="Келесі күй"
                  style={{ background: 'var(--surface-2)', color: 'var(--gold-bright)', border: '1px solid var(--border)', borderRadius: '8px', padding: '2px 8px', cursor: 'pointer', fontSize: '12px' }}
                >
                  ⏭
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying(false)}
                  title="Жабу"
                  style={{ background: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', padding: '2px 8px', cursor: 'pointer', fontSize: '12px' }}
                >
                  ✕
                </button>
              </div>
            </div>
            <iframe
              width="100%"
              height="155"
              src={currentTrack.embedUrl}
              title={currentKuiName}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ border: 0, borderRadius: '12px' }}
            />
          </div>
        )}
</header>

      <nav className="zp-mob-nav" aria-label="Мобильді мәзір">
        <button className={screen === 'home' ? 'is-on' : ''} onClick={() => setScreen('home')}>
          Басты
        </button>
        <button className={screen === 'traditions' ? 'is-on' : ''} onClick={() => setScreen('traditions')}>
          Дәстүрлер
        </button>
        <button className={screen === 'cards' ? 'is-on' : ''} onClick={() => setScreen('cards')}>
          Ұяшық
        </button>
        <button className={screen === 'quiz' ? 'is-on' : ''} onClick={() => setScreen('quiz')}>
          Зияткер
        </button>
        <button className={screen === 'admin' ? 'is-on' : ''} onClick={() => setScreen('admin')}>
          {isAdmin ? 'Админ' : 'Кіру'}
        </button>
      </nav>
    </>
  );
}


