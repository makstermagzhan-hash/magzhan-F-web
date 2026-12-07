const FALLBACK_TRACKS = [
  {
    title: 'Адай',
    url: '/audio/adai.m4a',
    backupurl: '/audio/adai.m4a',
    yturl: '/audio/adai.m4a',
  },
  {
    title: 'Көңіл толқыны',
    url: '/audio/konil-tolkyny.m4a',
    backupurl: '/audio/konil-tolkyny.m4a',
    yturl: '/audio/konil-tolkyny.m4a',
  },
  {
    title: 'Балбырауын',
    url: '/audio/balbyrauyn.m4a',
    backupurl: '/audio/balbyrauyn.m4a',
    yturl: '/audio/balbyrauyn.m4a',
  },
];

export async function fetchBackgroundMusic() {
  return FALLBACK_TRACKS;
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
      if (data && typeof data.datetime === 'string') {
        const [y, m, d] = data.datetime.slice(0, 10).split('-');
        if (y && m && d) {
          return `${d}.${m}.${y}`;
        }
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
        snippet: (item.snippet || '').replace(/<[^>]+>/g, ''),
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

  const kzTitleMap = {
    "New Year's Day": 'Жаңа жыл',
    'International Women’s Day': 'Халықаралық әйелдер күні',
    'International Women\'s Day': 'Халықаралық әйелдер күні',
    'Nouruz Meiramy': 'Наурыз мейрамы',
    'Kazakhstan People Solidarity Day': 'Қазақстан халқының бірлігі күні',
    'Defender of the Fatherland Day': 'Отан қорғаушылар күні',
    'Victory Day': 'Жеңіс күні',
    'Capital City Day': 'Астана күні',
    'Constitution Day': 'ҚР Конституциясы күні',
    'Republic Day': 'Республика күні',
    'Independence Day': 'Тәуелсіздік күні',
  };

  const nationalExtra = [
    { md: '03-14', localName: 'Көрісу күні (Амал мерекесі)', type: 'Ұлттық дәстүр' },
    { md: '07-07', localName: 'Ұлттық домбыра күні', type: 'Ұлттық дәстүр' },
    { md: '08-10', localName: 'Абай күні', type: 'Мерекелік күн' },
    { md: '11-15', localName: 'Ұлттық валюта — Теңге күні', type: 'Ұлттық күн' },
  ];

  const fallbackHolidays = [
    { md: '12-16', localName: 'Тәуелсіздік күні', type: 'Мемлекеттік мереке' },
    { md: '01-01', localName: 'Жаңа жыл', type: 'Мемлекеттік мереке' },
    { md: '03-08', localName: 'Халықаралық әйелдер күні', type: 'Мемлекеттік мереке' },
    { md: '03-14', localName: 'Көрісу күні (Амал мерекесі)', type: 'Ұлттық дәстүр' },
    { md: '03-21', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '03-22', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '03-23', localName: 'Наурыз мейрамы', type: 'Ұлттық мереке' },
    { md: '05-01', localName: 'Қазақстан халқының бірлігі күні', type: 'Мемлекеттік мереке' },
    { md: '05-07', localName: 'Отан қорғаушылар күні', type: 'Мемлекеттік мереке' },
    { md: '05-09', localName: 'Жеңіс күні', type: 'Мемлекеттік мереке' },
    { md: '07-06', localName: 'Астана күні', type: 'Мемлекеттік мереке' },
    { md: '07-07', localName: 'Ұлттық домбыра күні', type: 'Ұлттық дәстүр' },
    { md: '08-10', localName: 'Абай күні', type: 'Мерекелік күн' },
    { md: '08-30', localName: 'ҚР Конституциясы күні', type: 'Мемлекеттік мереке' },
    { md: '10-25', localName: 'Республика күні', type: 'Ұлттық мереке' },
    { md: '11-15', localName: 'Ұлттық валюта — Теңге күні', type: 'Ұлттық күн' },
  ];

  const items = [];
  let apiSucceeded = false;

  for (const year of [currentYear, currentYear + 1]) {
    try {
      const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/KZ`);
      if (res.ok) {
        const apiData = await res.json();
        if (Array.isArray(apiData) && apiData.length > 0) {
          apiSucceeded = true;
          for (const h of apiData) {
            const dateStr = String(h.date || '').slice(0, 10);
            if (!dateStr) continue;
            items.push({
              date: dateStr,
              localName: kzTitleMap[h.name] || h.localName || h.name,
              type: 'Мемлекеттік мереке',
              source: 'Nager.Date API',
            });
          }
          for (const ex of nationalExtra) {
            items.push({
              date: `${year}-${ex.md}`,
              localName: ex.localName,
              type: ex.type,
              source: 'Nager.Date API + KZ',
            });
          }
        }
      }
    } catch {}
  }

  if (!apiSucceeded || items.length === 0) {
    for (const year of [currentYear, currentYear + 1]) {
      for (const h of fallbackHolidays) {
        items.push({
          date: `${year}-${h.md}`,
          localName: h.localName,
          type: h.type,
          source: 'Fallback',
        });
      }
    }
  }

  const uniqueMap = new Map();
  for (const item of items) {
    const key = `${item.date}__${item.localName}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const upcoming = Array.from(uniqueMap.values())
    .map((item) => {
      const [y, m, d] = item.date.split('-').map(Number);
      const target = new Date(y, m - 1, d);
      target.setHours(0, 0, 0, 0);
      const daysLeft = Math.round((target - now) / msPerDay);
      return {
        ...item,
        daysLeft,
      };
    })
    .filter((item) => item.daysLeft >= 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  return upcoming.slice(0, 15);
}
