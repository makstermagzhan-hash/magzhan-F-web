import React, { useState, useEffect, useRef } from 'react';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchBackgroundMusic, fetchTodayDateKz } from '../api/extraApis.js';

const KUI_MELODIES = [
  [293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 220.0],
  [261.63, 293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 293.66],
  [329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 293.66],
  [246.94, 293.66, 329.63, 392.0, 329.63, 293.66, 246.94, 196.0],
];

export default function Header({ screen, setScreen }) {
  const favsCtx = useFavs() || {};
  const favIds = favsCtx.favIds || [];
  const dark = favsCtx.dark ?? true;
  const setDark = favsCtx.setDark || (() => {});

  const adminCtx = useAdminData() || {};
  const currentUser = adminCtx.currentUser || null;
  const isAdmin = Boolean(adminCtx.isAdmin);
  const logoutUser = adminCtx.logoutUser || (() => {});

  const [tracks, setTracks] = useState([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [todayDate, setTodayDate] = useState('');

  const audioRef = useRef(null);
  const synthTimerRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('light', !dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    Promise.resolve(fetchBackgroundMusic?.())
      .then((list) => {
        if (Array.isArray(list) && list.length) setTracks(list);
      })
      .catch(() => {});

    const updateDate = () => {
      Promise.resolve(fetchTodayDateKz?.())
        .then((d) => {
          if (d) setTodayDate(String(d));
        })
        .catch(() => {});
    };

    updateDate();
    const timer = setInterval(updateDate, 60000);
    return () => {
      clearInterval(timer);
      stopAllAudio();
    };
  }, []);

  const currentTrack = tracks[trackIdx] || {
    title: 'Құрманғазы — Адай',
    url: '/audio/adai.m4a',
  };

  const stopSynth = () => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  };

  const stopAllAudio = () => {
    stopSynth();
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const startDombraSynth = (melodyIndex, vol) => {
    stopSynth();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const notes = KUI_MELODIES[melodyIndex % KUI_MELODIES.length];
    let step = 0;

    const pluck = () => {
      const now = ctx.currentTime;
      const freq = notes[step % notes.length];
      step += 1;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.5, now);

      const level = Math.max(0.02, vol * 0.25);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.36);
      osc2.stop(now + 0.36);
    };

    pluck();
    synthTimerRef.current = setInterval(pluck, 340);
  };

  const playCurrentTrack = (idxToPlay, currentVol) => {
    stopAllAudio();
    const track = tracks[idxToPlay] || currentTrack;

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }

    const el = audioRef.current;
    el.volume = currentVol;
    el.src = track.url;

    el.play()
      .then(() => {
        setPlaying(true);
      })
      .catch(() => {
        startDombraSynth(idxToPlay, currentVol);
        setPlaying(true);
      });
  };

  const toggleMusic = () => {
    if (playing) {
      stopAllAudio();
      setPlaying(false);
    } else {
      playCurrentTrack(trackIdx, volume);
    }
  };

  const nextTrack = () => {
    const total = tracks.length || KUI_MELODIES.length;
    const nextIdx = (trackIdx + 1) % total;
    setTrackIdx(nextIdx);
    if (playing) {
      playCurrentTrack(nextIdx, volume);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    if (playing && synthTimerRef.current) {
      startDombraSynth(trackIdx, volume);
    }
  }, [volume]);

  const navItems = [
    { id: 'home', label: 'Басты бет' },
    { id: 'traditions', label: 'Дәстүрлер' },
    { id: 'cards', label: 'Білім ұяшығы' },
    { id: 'favs', label: `Таңдаулылар (${favIds.length})` },
    { id: 'quiz', label: 'Зияткер' },
    { id: 'about', label: 'Жоба туралы' },
    ...(isAdmin ? [{ id: 'admin', label: 'Админ' }] : []),
  ];

  return (
    <>
      <aside className="zp-sidebar" aria-label="Негізгі панель">
        <div className="zp-sidebar__logo" onClick={() => setScreen('home')} title="Қазақстан дәстүрлері">
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none" stroke="#ffd166" strokeWidth="2.4">
            <circle cx="18" cy="18" r="13.5" />
            <circle cx="18" cy="18" r="7" />
            <path d="M18 4.5V31.5M4.5 18H31.5M8.5 8.5L27.5 27.5M27.5 8.5L8.5 27.5" strokeWidth="2" />
          </svg>
        </div>

        <div className="zp-sidebar__icons">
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
          <div className="zp-chip zp-chip--accent" style={{ gap: '10px', padding: '0 14px' }}>
            <button
              type="button"
              onClick={toggleMusic}
              title={playing ? 'Тоқтату' : 'Күйді қосу'}
              aria-label={playing ? 'Тоқтату' : 'Күйді қосу'}
              style={{
                background: 'transparent',
                border: 0,
                color: 'inherit',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontWeight: 700,
                fontSize: '12.5px',
              }}
            >
              {playing ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" rx="1.5" />
                  <rect x="14" y="4" width="4" height="16" rx="1.5" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,4 20,12 6,20" />
                </svg>
              )}
              <span>{playing ? currentTrack.title : 'Күй'}</span>
            </button>

            <button
              type="button"
              onClick={nextTrack}
              title="Келесі күй"
              aria-label="Келесі күй"
              style={{
                background: 'transparent',
                border: 0,
                color: 'inherit',
                display: 'inline-flex',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '2px',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,4 15,12 5,20" />
                <rect x="17" y="4" width="2.5" height="16" rx="1" />
              </svg>
            </button>

            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                title="Дыбыс деңгейі"
                aria-label="Дыбыс деңгейі"
                style={{ width: '52px', accentColor: '#ffd166', cursor: 'pointer' }}
              />
            </span>
          </div>

          {todayDate && (
            <span className="zp-chip" title="Бүгінгі күн" style={{ gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffd166" strokeWidth="2.2">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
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
            <button className="zp-chip zp-chip--white" onClick={() => setScreen('admin')} style={{ gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Кіру
            </button>
          )}
        </div>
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

