import React, { useState, useMemo } from 'react';
import { useAdminData } from '../store/AdminDataContext.jsx';

const BASE_QUESTIONS = [
  {
    q: '«Әр қазақтың өзінен бастап жеті атасына дейінгі тегін білу дәстүрі.» — бұл қай салт-дәстүрге тән?',
    options: ['Қымызмұрындық', 'Жеті ата', 'Алтыбақан тебу', 'Кимешек кию'],
    answer: 'Жеті ата',
    explain: 'Жеті атаны білу — қан тазалығын сақтаудың, шежірені танудың және туыстық жақындықты ажыратудың ұлттық қағидасы.',
  },
  {
    q: 'Сәбидің алғашқы қадамына арналып, ала жіппен тұсау кесетін дәстүр қалай аталады?',
    options: ['Шілдехана', 'Тұсаукесер', 'Бесік той', 'Ашамайға мінгізу'],
    answer: 'Тұсаукесер',
    explain: 'Тұсаукесер — нәрестенің қадамы нық, өмір жолы ашық болсын деген ізгі тілекпен жасалатын рәсім.',
  },
  {
    q: 'Жаз шыға бие байлап, алғашқы қымыз мұрындықтайтын ұлттық мереке қалай аталады?',
    options: ['Қымызмұрындық', 'Соғым басы', 'Асар', 'Шашу'],
    answer: 'Қымызмұрындық',
    explain: 'Қымызмұрындық — жазғы саумал мен қымыздың алғашқы дәмін ауыл ақсақалдары мен көршілерге татытатын берекелі дәстүр.',
  },
  {
    q: 'Қазақ халқында көпшілік болып, үлкен жұмысты бірлесіп тез бітіруге шақыратын дәстүр:',
    options: ['Сүйінші', 'Асар', 'Көрімдік', 'Байғазы'],
    answer: 'Асар',
    explain: 'Асар — ауылдағы бір отбасының үй тұрғызу, егін жинау сияқты ауыр еңбегін жұмыла көтеріп атқаратын ұйымшылдық салты.',
  },
  {
    q: 'Қуанышты хабар жеткізген адамға берілетін сый немесе алғыс дәстүрі:',
    options: ['Сүйінші', 'Ерулік', 'Тоқымқағар', 'Бата'],
    answer: 'Сүйінші',
    explain: 'Сүйінші — қуанышты жаңалықты естіген адамның қуана сыйлық ұсынуы, жақсылыққа ортақтасу белгісі.',
  },
  {
    q: 'Жаңа көшіп келген көршіге немесе отбасыға дастарқан жайып, қонаққа шақыру дәстүрі:',
    options: ['Ерулік', 'Қонақасы', 'Сарқыт', 'Төркіндеу'],
    answer: 'Ерулік',
    explain: 'Ерулік — жаңа қоныстанған жандарды жатсынбай, ортаға тартудың және тату көршілік қатынастың көрінісі.',
  },
  {
    q: 'Той немесе дастарқаннан үлкендердің, сыйлы жандардың үйдегі балалар мен отбасы мүшелеріне алып қайтатын дәмі:',
    options: ['Сарқыт', 'Шашу', 'Көрімдік', 'Айып'],
    answer: 'Сарқыт',
    explain: 'Сарқыт — береке мен құтты үйдегі үлкен-кішіге бөлісудің, сыйластық пен ризашылықтың белгісі.',
  },
];

export default function QuizScreen() {
  const { traditions } = useAdminData();

  const questions = useMemo(() => {
    const extra = (traditions || []).slice(7, 10).map((item) => {
      const distractors = (traditions || [])
        .filter((t) => t.title !== item.title)
        .slice(0, 3)
        .map((t) => t.title);
      return {
        q: `«${item.title}» қай санатқа жатады және оның мәні неде? — ${item.shortDesc}`,
        options: [...distractors.slice(0, 3), item.title].sort((a, b) => a.localeCompare(b, 'kk')),
        answer: item.title,
        explain: item.meaning || item.fullDesc || item.shortDesc,
      };
    });
    return [...BASE_QUESTIONS, ...extra];
  }, [traditions]);

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState('');
  const [finished, setFinished] = useState(false);

  const current = questions[step];

  const handlePick = (opt) => {
    if (picked) return;
    setPicked(opt);
    if (opt === current.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setPicked('');
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setStep(0);
    setScore(0);
    setPicked('');
    setFinished(false);
  };

  return (
    <div className="zp-offset">
      <div className="main-wrap" style={{ maxWidth: '820px' }}>
        <div
          style={{
            background: 'var(--surface)',
            border: '1.5px solid var(--border-strong)',
            borderRadius: '26px 6px 26px 6px',
            padding: '28px 30px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
          }}
        >
          {!finished ? (
            <>
              {/* Үстіңгі жол: Сұрақ нөмірі және Ұпай */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '18px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '0.98rem',
                    color: 'var(--gold-bright)',
                  }}
                >
                  Сұрақ {step + 1} / {questions.length}
                </span>

                <span
                  style={{
                    background: 'rgba(229, 169, 60, 0.16)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--gold-bright)',
                    padding: '5px 14px',
                    borderRadius: '14px 3px 14px 3px',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                  }}
                >
                  Ұпай: {score}
                </span>
              </div>

              {/* Сұрақ мәтіні */}
              <h1
                style={{
                  fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)',
                  fontWeight: 800,
                  lineHeight: 1.4,
                  color: 'var(--text)',
                  marginBottom: '22px',
                }}
              >
                {current.q}
              </h1>

              {/* Жауап нұсқалары (2x2 сәнді батырмалар торы) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                {current.options.map((opt) => {
                  const isSelected = picked === opt;
                  const isRight = current.answer === opt;

                  let bg = 'var(--surface-2)';
                  let border = '1.5px solid var(--border-strong)';
                  let color = 'var(--text)';

                  if (picked) {
                    if (isRight) {
                      bg = 'rgba(16, 185, 129, 0.22)';
                      border = '1.5px solid #10b981';
                      color = '#6ee7b7';
                    } else if (isSelected) {
                      bg = 'rgba(239, 68, 68, 0.22)';
                      border = '1.5px solid #ef4444';
                      color = '#fca5a5';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handlePick(opt)}
                      disabled={Boolean(picked)}
                      style={{
                        background: bg,
                        border,
                        color,
                        borderRadius: '18px 4px 18px 4px',
                        padding: '14px 18px',
                        fontFamily: 'inherit',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        textAlign: 'left',
                        cursor: picked ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span>{opt}</span>
                      {picked && isRight && <span>✓</span>}
                      {picked && isSelected && !isRight && <span>✕</span>}
                    </button>
                  );
                })}
              </div>

              {/* Түсіндірме және Келесі батырмасы */}
              {picked && (
                <div
                  style={{
                    background: 'rgba(229, 169, 60, 0.1)',
                    borderLeft: '4px solid var(--gold)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    marginBottom: '20px',
                    fontSize: '0.92rem',
                    color: 'var(--muted)',
                    lineHeight: 1.55,
                  }}
                >
                  <strong style={{ color: 'var(--gold-bright)' }}>
                    {picked === current.answer ? 'Дұрыс жауап! ' : `Дұрыс жауап: ${current.answer}. `}
                  </strong>
                  {current.explain}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="zp-oyu-btn"
                  onClick={handleNext}
                  disabled={!picked}
                  style={{ opacity: picked ? 1 : 0.45 }}
                >
                  {step + 1 < questions.length ? 'Келесі сұрақ' : 'Нәтижені көру'}
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 10px' }}>
              <span
                style={{
                  display: 'inline-block',
                  background: 'rgba(229, 169, 60, 0.18)',
                  color: 'var(--gold-bright)',
                  padding: '5px 16px',
                  borderRadius: '14px 3px 14px 3px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  marginBottom: '12px',
                }}
              >
                ❖ Зияткер сайысы аяқталды ❖
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--gold-bright)', marginBottom: '10px' }}>
                Сіздің нәтижеңіз: {score} / {questions.length}
              </h2>
              <p style={{ color: 'var(--muted)', marginBottom: '24px', fontSize: '1rem' }}>
                {score >= questions.length - 1
                  ? 'Керемет! Сіз қазақ салт-дәстүрлерін өте жақсы біледі екенсіз.'
                  : score >= Math.ceil(questions.length / 2)
                  ? 'Жақсы нәтиже! Ұлттық мұраны одан әрі тереңдете түсіңіз.'
                  : 'Дәстүрлер каталогы мен «Білім ұяшығын» қарап, қайта сынап көріңіз.'}
              </p>
              <button type="button" className="zp-oyu-btn" onClick={handleRestart}>
                Қайта бастау
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
