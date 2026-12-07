import React from 'react';
import { useAdminData } from '../store/AdminDataContext.jsx';
import Btn from '../components/Btn.jsx';

export default function AboutScreen({ setScreen }) {
  const { traditions } = useAdminData() || {};
  const count = (traditions || []).length || 56;

  return (
    <div style={{ maxWidth: '1040px', margin: '32px auto', padding: '0 20px' }}>
      <div
        style={{
          background: 'var(--card, #131d2b)',
          color: 'var(--text, inherit)',
          border: '1px solid var(--border, rgba(148,163,184,0.2))',
          borderRadius: '20px',
          padding: '34px 38px',
          boxShadow: '0 14px 38px rgba(0, 0, 0, 0.18)',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            background: 'rgba(217, 155, 38, 0.18)',
            color: '#d99b26',
            padding: '5px 14px',
            borderRadius: '999px',
            fontSize: '0.82rem',
            fontWeight: 700,
            marginBottom: '12px',
          }}
        >
          Цифрлық мәдени-ағартушылық платформа
        </span>

        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: '14px' }}>
          «Қазақстан дәстүрлері» жобасы туралы
        </h1>

        <p style={{ lineHeight: 1.75, opacity: 0.9, marginBottom: '16px', fontSize: '1rem' }}>
          <strong>«Қазақстан дәстүрлері»</strong> — қазақ халқының ғасырлар бойы қалыптасқан рухани құндылықтарын, ұлттық әдет-ғұрыптарын, отбасылық рәсімдері мен тәрбиелік тағылымын заманауи веб-технологиялар арқылы жүйелеп ұсынатын интерактивті білім беру порталы. Жобаның басты мақсаты — жас ұрпаққа, оқушылар мен студенттерге, сондай-ақ ұлттық мәдениетке қызығушылық танытатын барша оқырманға қазақ салт-дәстүрлерінің шығу тарихын, мағынасын және бүгінгі өмірдегі орнын қарапайым әрі тартымды форматта жеткізу.
        </p>

        <p style={{ lineHeight: 1.75, opacity: 0.9, marginBottom: '26px', fontSize: '1rem' }}>
          Қазіргі таңда платформа базасында <strong>{count} бірегей салт-дәстүр</strong> 8 тақырыптық бағыт бойынша топтастырылған: <em>Бала тәрбиесі, Үйлену және отбасы, Қонақжайлылық, Еңбек және бірлік, Ұлттық ойындар, Қолөнер және киім, Ұлттық тағамдар, Мереке және таным</em>. Әрбір дәстүрдің қысқаша және толық сипаттамасы, тәрбиелік мәні, энциклопедиялық анықтамасы және бейнематериалдары қамтылған.
        </p>

        {/* Мүмкіндіктер торы */}
        <h2 style={{ fontSize: '1.35rem', color: '#d99b26', marginBottom: '14px' }}>
          Платформаның негізгі бөлімдері мен мүмкіндіктері
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          {[
            {
              title: 'Дәстүрлер каталогы және іздеу',
              desc: '56-дан астам дәстүрді атауы бойынша нақты уақытта іздеу және 8 тақырыптық санат бойынша лезде сүзгілеу жүйесі.',
            },
            {
              title: 'Білім ұяшығы (Флеш-карточкалар)',
              desc: 'Дәстүрлердің атауы мен мағынасын аударып оқу арқылы есте сақтауды күшейтетін интерактивті жаттығу модулі.',
            },
            {
              title: 'Зияткер (Интерактивті тест)',
              desc: 'Қазақ салт-дәстүрлері бойынша білім деңгейін тексеретін, ұпай есептейтін зияткерлік викторина.',
            },
            {
              title: 'Мультимедиа және ұлттық күйлер',
              desc: '«Тұсаукесер» рәсімінің бейнежазбасы және жоғарғы панельде Құрманғазы, Тәттімбет, Дәулеткерей күйлерін тыңдау мүмкіндігі.',
            },
            {
              title: 'Таңдаулылар және оқу прогресі',
              desc: 'Ұнаған дәстүрлерді жеке тізімге сақтау және оқылған материалдардың пайыздық көрсеткішін бақылау.',
            },
            {
              title: 'Админ басқару панелі',
              desc: 'Арнайы кіру коды арқылы жаңа дәстүрлер қосу, мәтіндерді өңдеу, күнтізбеге мерекелер енгізу және «Күннің дәстүрін» таңдау.',
            },
          ].map((box, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(148, 163, 184, 0.08)',
                borderLeft: '4px solid #d99b26',
                borderRadius: '12px',
                padding: '16px 18px',
              }}
            >
              <h3 style={{ fontSize: '1.02rem', marginBottom: '6px' }}>{box.title}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.85, lineHeight: 1.55 }}>
                {box.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Кіріктірілген API және технологиялар */}
        <h2 style={{ fontSize: '1.35rem', color: '#d99b26', marginBottom: '14px' }}>
          Техникалық архитектура және сыртқы API интеграциялары
        </h2>
        <p style={{ lineHeight: 1.7, opacity: 0.9, marginBottom: '12px', fontSize: '0.96rem' }}>
          Веб-қосымша заманауи <strong>React (JSX)</strong>, <strong>Vite</strong>, <strong>CSS3 (Light/Dark Mode)</strong> және <strong>Context API + localStorage</strong> технологиялары негізінде әзірленген. Жобаға нақты уақыт режимінде деректер алатын 5 сыртқы REST API қосылған:
        </p>
        <ul style={{ lineHeight: 1.75, opacity: 0.9, marginBottom: '26px', paddingLeft: '20px', fontSize: '0.95rem' }}>
          <li><strong>Wikipedia REST API (kk.wikipedia.org):</strong> әр салт-дәстүрдің энциклопедиялық анықтамасы мен түпнұсқа мақалаларын жүктеу;</li>
          <li><strong>Open Library & Wiki Search API:</strong> дәстүрлердің шығу тарихы, аңыздары және этнографиялық кітаптар тізімін ұсыну;</li>
          <li><strong>Wikimedia Commons Audio API:</strong> қазақтың халық күйлерін фондық режимде ойнату;</li>
          <li><strong>Nager.Date Public Holidays API:</strong> Қазақстан Республикасының мемлекеттік және ұлттық мерекелер күнтізбесін көрсету;</li>
          <li><strong>WorldTimeAPI (Asia/Almaty):</strong> жоғарғы панельде Алматы уақыты бойынша ағымдағы күнді нақты көрсету.</li>
        </ul>

        {/* Авторлар және оқу орны */}
        <div
          style={{
            background: 'rgba(217, 155, 38, 0.1)',
            border: '1px solid rgba(217, 155, 38, 0.35)',
            borderRadius: '14px',
            padding: '18px 22px',
            marginBottom: '24px',
            fontSize: '0.94rem',
            lineHeight: 1.65,
          }}
        >
          <strong>Жобаны әзірлегендер:</strong> «Мұхаметжан Тынышбаев атындағы ALT Университеті» АҚ, «Энергетика және цифрлық технологиялар» мектебі, «Компьютерлік ғылымдар» департаментінің студенттері — <strong>Абилкайдар Мағжан Кайырбекұлы</strong>, <strong>Тажбаганбетов Нурдаулет</strong> және <strong>Өмірбайұлы Өркен</strong> (Алматы, 2026 ж.).
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Btn variant="gold" onClick={() => setScreen('traditions')}>
            Дәстүрлер каталогына өту
          </Btn>
          <Btn variant="outline" onClick={() => setScreen('quiz')}>
            «Зияткер» тестін бастау
          </Btn>
          <Btn variant="outline" onClick={() => setScreen('cards')}>
            «Білім ұяшығын» ашу
          </Btn>
        </div>
      </div>
    </div>
  );
}



