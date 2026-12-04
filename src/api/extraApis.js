// 1. Фондық күй/әуен API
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

export async function fetchBackgroundMusic() {
  try {
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=dombra+kui+filetype:audio&srnamespace=6&format=json&origin=*';
    const res = await fetch(url);
    if (!res.ok) return FALLBACK_TRACKS;
    const data = await res.json();
    const titles = (data?.query?.search || []).slice(0, 4).map((i) => i.title);
    if (!titles.length) return FALLBACK_TRACKS;

    const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      titles.join('|')
    )}&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const infoRes = await fetch(infoUrl);
    const infoData = await infoRes.json();
    const pages = Object.values(infoData?.query?.pages || {});
    const tracks = pages
      .map((p, idx) => ({
        title: KAZAKH_KUI_NAMES[idx % KAZAKH_KUI_NAMES.length],
        url: p.imageinfo?.[0]?.url,
      }))
      .filter((t) => t.url);

    return tracks.length ? tracks : FALLBACK_TRACKS;
  } catch {
    return FALLBACK_TRACKS;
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

// 2. Салт-дәстүрдің шығу тарихы, аңыздар және кітаптар API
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

// 3. Мәдениет, тарих және ұлттық шаралар жаңалықтар лентасы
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

// 4. Күнтізбе API (Алдағы 5 мереке толық шығуы үшін биылғы және келесі жылғы даталарды біріктіреді)
export async function fetchKazakhstanCalendar() {
  const year = new Date().getFullYear();
  const nextYear = year + 1;
  const customTraditionDays = [
    { date: `${year}-03-14`, localName: 'Көрісу күні (Амал мерекесі)', type: 'Ұлттық дәстүр' },
    { date: `${year}-07-05`, localName: 'Ұлттық домбыра күні', type: 'Мәдени мереке' },
    { date: `${year}-08-10`, localName: 'Абай күні', type: 'Рухани күн' },
    { date: `${nextYear}-03-14`, localName: 'Көрісу күні (Амал мерекесі)', type: 'Ұлттық дәстүр' },
    { date: `${nextYear}-07-04`, localName: 'Ұлттық домбыра күні', type: 'Мәдени мереке' },
  ];

  let apiHolidays = [];
  for (const y of [year, nextYear]) {
    try {
      const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${y}/KZ`);
      if (res.ok) {
        const data = await res.json();
        apiHolidays.push(
          ...(data || []).map((h) => ({
            date: h.date,
            localName: h.localName || h.name,
            type: 'Мемлекеттік мереке',
          }))
        );
      }
    } catch {}
  }

  const merged = [...apiHolidays, ...customTraditionDays].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const todayStr = new Date().toISOString().slice(0, 10);
  const upcoming = merged.filter((item) => item.date >= todayStr);
  return (upcoming.length ? upcoming : merged).slice(0, 5);
}
