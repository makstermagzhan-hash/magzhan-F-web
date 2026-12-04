const FALLBACK_TRACKS = [
  {
    title: 'Құрманғазы — Адай',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Kurmangazy_-_Adai.ogg',
  },
  {
    title: 'Құрманғазы — Сарыарқа',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Kurmangazy_-_Saryarka.ogg',
  },
];

const KAZAKH_KUI_NAMES = [
  'Құрманғазы — Адай',
  'Құрманғазы — Сарыарқа',
  'Құрманғазы — Балбырауын',
  'Дәулеткерей — Көроғлы',
  'Тәттімбет — Саржайлау',
  'Дина Нұрпейісова — Әсем қоңыр',
];

const REAL_AUDIO_TRACKS = [
  {
    title: 'Құрманғазы — Адай',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Kurmangazy_-_Adai.ogg',
  },
  {
    title: 'Құрманғазы — Сарыарқа',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Kurmangazy_-_Saryarka.ogg',
  },
  {
    title: 'Ұлттық аспаптар — Акустикалық үзінді',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/4/4e/Kurmangazy_-_Adai.ogg/Kurmangazy_-_Adai.ogg.mp3',
  },
];

export async function fetchBackgroundMusic() {
  try {
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=dombra+kui+filetype:audio&srnamespace=6&format=json&origin=*';
    const res = await fetch(url);
    if (!res.ok) return REAL_AUDIO_TRACKS;
    const data = await res.json();
    const titles = (data?.query?.search || []).slice(0, 3).map((i) => i.title);
    if (!titles.length) return REAL_AUDIO_TRACKS;

    const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      titles.join('|')
    )}&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const infoRes = await fetch(infoUrl);
    const infoData = await infoRes.json();
    const pages = Object.values(infoData?.query?.pages || {});
    const dynamicTracks = pages
      .map((p, idx) => ({
        title: REAL_AUDIO_TRACKS[idx % REAL_AUDIO_TRACKS.length].title,
        url: p.imageinfo?.[0]?.url,
      }))
      .filter((t) => t.url);

    return dynamicTracks.length ? [...REAL_AUDIO_TRACKS, ...dynamicTracks] : REAL_AUDIO_TRACKS;
  } catch {
    return REAL_AUDIO_TRACKS;
  }
}

export async function fetchTodayDateKz() {
  const formatLocal = (dateObj) => {
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yyyy = dateObj.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  };
  try {
    const res = await fetch('https://worldtimeapi.org/api/timezone/Asia/Almaty');
    if (res.ok) {
      const data = await res.json();
      if (data?.datetime) {
        const [y, m, d] = data.datetime.slice(0, 10).split('-');
        return `${d}.${m}.${y}`;
      }
    }
  } catch {}
  return formatLocal(new Date());
}

export async function fetchTraditionOriginsAndBooks(title) {
  const result = { books: [], legends: [] };
  try {
    const bookRes = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(title + ' казах')}&limit=3`
    );
    if (bookRes.ok) {
      const bookData = await bookRes.json();
      result.books = (bookData.docs || []).slice(0, 3).map((b) => ({
        title: b.title,
        author: b.author_name?.[0] || 'Халық мұрасы',
        year: b.first_publish_year || '',
        url: b.key ? `https://openlibrary.org${b.key}` : 'https://openlibrary.org',
      }));
    }
  } catch {}

  try {
    const wikiSearchUrl = `https://kk.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      title + ' тарихы аңыз'
    )}&srlimit=3&format=json&origin=*`;
    const wRes = await fetch(wikiSearchUrl);
    if (wRes.ok) {
      const wData = await wRes.json();
      result.legends = (wData?.query?.search || []).map((item) => ({
        title: item.title,
        snippet: item.snippet.replace(/<[^>]+>/g, ''),
        url: `https://kk.wikipedia.org/wiki/${encodeURIComponent(item.title)}`,
      }));
    }
  } catch {}

  return result;
}

export async function fetchCulturalNews() {
  try {
    const queries = ['Қазақ мәдениеті', 'Наурыз мейрамы', 'Ұлттық ойындар', 'Айтыс'];
    const q = queries[new Date().getDate() % queries.length];
    const url = `https://kk.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      q
    )}&gsrlimit=4&prop=extracts|pageimages|info&exintro=1&explaintext=1&exsentences=2&inprop=url&pithumbsize=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    return pages.map((p) => ({
      id: p.pageid,
      title: p.title,
      summary: p.extract || 'Қазақ халқының мәдени мұрасы мен ұлттық құндылықтары туралы мақала.',
      image: p.thumbnail?.source || null,
      url: p.fullurl || `https://kk.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
    }));
  } catch {
    return [];
  }
}

export async function fetchKazakhstanCalendar() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const currentYear = now.getFullYear();

  const baseHolidays = [
    { md: '12-16', localName: 'Тәуелсіздік күні', type: 'Мемлекеттік мереке' },
    { md: '01-01', localName: 'Жаңа жыл', type: 'Мемлекеттік мереке' },
    { md: '03-14', localName: 'Көрісу күні (Амал мерекесі)', type: 'Ұлттық дәстүр' },
    { md: '03-21', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '03-22', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '03-23', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '05-01', localName: 'Қазақстан халқының бірлігі күні', type: 'Мемлекеттік мереке' },
    { md: '05-07', localName: 'Отан қорғаушылар күні', type: 'Мемлекеттік мереке' },
    { md: '05-09', localName: 'Жеңіс күні', type: 'Мемлекеттік мереке' },
    { md: '06-01', localName: 'Балаларды қорғау күні', type: 'Мерекелік күн' },
    { md: '06-04', localName: 'ҚР Мемлекеттік рәміздер күні', type: 'Ұлттық күн' },
    { md: '07-06', localName: 'Астана күні', type: 'Мемлекеттік мереке' },
    { md: '07-07', localName: 'Ұлттық домбыра күні', type: 'Ұлттық дәстүр' },
    { md: '08-10', localName: 'Абай күні', type: 'Мерекелік күн' },
    { md: '08-30', localName: 'ҚР Конституциясы күні', type: 'Мемлекеттік мереке' },
    { md: '10-25', localName: 'Республика күні', type: 'Ұлттық мереке' },
    { md: '11-15', localName: 'Ұлттық валюта — Теңге күні', type: 'Ұлттық күн' },
  ];

  const expanded = [];
  for (const y of [currentYear, currentYear + 1]) {
    for (const h of baseHolidays) {
      expanded.push({
        date: `${y}-${h.md}`,
        localName: h.localName,
        type: h.type,
      });
    }
  }

  expanded.sort((a, b) => a.date.localeCompare(b.date));
  const todayIso = now.toISOString().slice(0, 10);
  const upcoming = expanded.filter((item) => item.date >= todayIso);
  return upcoming.slice(0, 15);
}

