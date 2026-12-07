const FALLBACK_TRACKS = [
  
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },{
    title: 'Құрманғазы — Адай',
    url: '/audio/adai.m4a',
    backupurl: '/audio/adai.m4a',
    yturl: '/audio/adai.m4a',
  },
  {
    title: 'Секен Тұрысбеков — Көңіл толқыны',
    url: '/audio/adai.m4a',
    backupurl: '/audio/adai.m4a',
    yturl: '/audio/adai.m4a',
  },
  {
    title: 'Құрманғазы — Балбырауын',
    url: '/audio/adai.m4a',
    backupurl: '/audio/adai.m4a',
    yturl: '/audio/adai.m4a',
  },
  {
    title: 'Дәуренбек Даумов — Көңіл толқыны',
    url: '/audio/adai.m4a',
    backupurl: '/audio/adai.m4a',
    yturl: '/audio/adai.m4a',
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
      if (data?.datetime) {
        const [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },y, m, d] = data.datetime.slice(0, 10).split('-');
        return `${d}.${m}.${y}`;
      }
    }
  } catch {}
  return formatLocal(new Date());
}

export async function fetchTraditionOriginsAndBooks(title) {
  const result = { books: [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },], legends: [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },] };
  try {
    const bookRes = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(title + ' казах')}&limit=3`
    );
    if (bookRes.ok) {
      const bookData = await bookRes.json();
      result.books = (bookData.docs || [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },]).slice(0, 3).map((b) => ({
        title: b.title,
        author: b.author_name?.[
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },0] || 'Халық мұрасы',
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
      result.legends = (wData?.query?.search || [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },]).map((item) => ({
        title: item.title,
        snippet: item.snippet.replace(/<[
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },^>]+>/g, ''),
        url: `https://kk.wikipedia.org/wiki/${encodeURIComponent(item.title)}`,
      }));
    }
  } catch {}

  return result;
}

export async function fetchCulturalNews() {
  try {
    const queries = [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },'Қазақ мәдениеті', 'Наурыз мейрамы', 'Ұлттық ойындар', 'Айтыс'];
    const q = queries[
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },new Date().getDate() % queries.length];
    const url = `https://kk.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      q
    )}&gsrlimit=4&prop=extracts|pageimages|info&exintro=1&explaintext=1&exsentences=2&inprop=url&pithumbsize=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },];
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
    return [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },];
  }
}

export async function fetchKazakhstanCalendar() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const currentYear = now.getFullYear();

  const baseHolidays = [
    
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },{ md: '12-16', localName: 'Тәуелсіздік күні', type: 'Мемлекеттік мереке' },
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

  const expanded = [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },];
  for (const y of [
  { title: 'Секен Тұрысбеков — Көңіл толқыны', url: '/audio/konil-tolkyny.m4a' },currentYear, currentYear + 1]) {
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


