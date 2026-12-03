import {
  NewsArticle,
  NewsSource,
  NewsSourceDiagnostic,
} from '@/types';

const decodeHtml = (value: string): string =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&#8230;|&hellip;/g, '...')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const matchTag = (xml: string, tagName: string): string => {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return xml.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i'))?.[1] ?? '';
};

const matchAttribute = (xml: string, tagName: string, attribute: string): string => {
  const escapedTag = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedAttribute = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tag = xml.match(new RegExp(`<${escapedTag}[^>]*>`, 'i'))?.[0] ?? '';
  return tag.match(new RegExp(`${escapedAttribute}=["']([^"']+)["']`, 'i'))?.[1] ?? '';
};

const firstImageUrl = (itemXml: string): string => {
  const enclosureUrl = matchAttribute(itemXml, 'enclosure', 'url');
  if (enclosureUrl) return enclosureUrl;
  const mediaUrl =
    matchAttribute(itemXml, 'media:content', 'url') ||
    matchAttribute(itemXml, 'media:thumbnail', 'url');
  if (mediaUrl) return mediaUrl;
  const combined = `${matchTag(itemXml, 'content:encoded')}${matchTag(itemXml, 'description')}`;
  return combined.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? '';
};

const inferCategory = (text: string): { id: string; name: string } => {
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/卫星|火箭|航天|空间站|太空|探月/.test(normalized)) {
    return { id: 'aeroespacial', name: 'Aeroespacial & Satélites' };
  }
  if (/nuclear|reactor|radiacion|energia|bateria/.test(normalized)) {
    return { id: 'nuclear-energia', name: 'Energía & Nuclear' };
  }
  if (/satellite|satelite|espacio|lunar|mars|astronaut|orbita|esa|nasa/.test(normalized)) {
    return { id: 'aeroespacial', name: 'Aeroespacial & Satélites' };
  }
  if (/inteligencia artificial|computacion|software|robot|algoritmo|datos|digital/.test(normalized)) {
    return { id: 'computacion-ia', name: 'IA & Computación' };
  }
  if (/medicina|salud|cancer|biologia|biotecnologia|vacuna/.test(normalized)) {
    return { id: 'biomedica-salud', name: 'Biomédica & Salud' };
  }
  if (/material|litio|quimica|quimico|baterias/.test(normalized)) {
    return { id: 'quimica-materiales', name: 'Materiales & Litio' };
  }
  if (/infraestructura|civil|puente|vial|obra|construccion|transporte/.test(normalized)) {
    return { id: 'infraestructura-civil', name: 'Infraestructura & Civil' };
  }
  return { id: 'innovacion-tecnologica', name: 'Innovación & Tecnología' };
};

const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);

const extractItems = (xml: string): string[] => {
  const atomItems = xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi);
  if (atomItems?.length) return atomItems;
  return xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
};

const atomLink = (itemXml: string): string =>
  itemXml.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i)?.[1] ??
  itemXml.match(/<link[^>]*>([^<]+)<\/link>/i)?.[1] ??
  '';

const parseSpanishDate = (value: string): Date | null => {
  const match = value.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/i);
  if (!match) return null;
  const months: Record<string, number> = {
    enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
    julio: 6, agosto: 7, septiembre: 8, octubre: 9,
    noviembre: 10, diciembre: 11,
  };
  const month = months[match[2].toLowerCase()];
  if (month === undefined) return null;
  const year = Number(match[3]);
  const day = Number(match[1]);
  const parsed = new Date(year, month, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month || parsed.getDate() !== day) return null;
  return parsed;
};

const isValidCalendarDate = (year: number, month: number, day: number): boolean => {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

const parsePublicationDate = (value: string): Date | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const isoDate = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (isoDate && !isValidCalendarDate(Number(isoDate[1]), Number(isoDate[2]), Number(isoDate[3]))) {
    return null;
  }

  const rfcDate = trimmed.match(/^(?:[A-Za-z]{3},\s*)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\b/);
  if (rfcDate) {
    const months: Record<string, number> = {
      jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
      jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
    };
    const month = months[rfcDate[2].toLowerCase()];
    if (!month || !isValidCalendarDate(Number(rfcDate[3]), month, Number(rfcDate[1]))) return null;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getRecentNewsBounds = (now: Date): { start: number; end: number } => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const originalDay = start.getUTCDate();
  start.setUTCDate(1);
  start.setUTCMonth(start.getUTCMonth() - 2);
  const lastDayOfTargetMonth = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  start.setUTCDate(Math.min(originalDay, lastDayOfTargetMonth));

  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return { start: start.getTime(), end: end.getTime() };
};

export const filterRecentNews = (articles: NewsArticle[], now = new Date()): NewsArticle[] => {
  const { start, end } = getRecentNewsBounds(now);
  return articles.filter((article) => {
    const publishedAt = parsePublicationDate(article.publishedAt)?.getTime();
    return publishedAt !== undefined && publishedAt >= start && publishedAt < end;
  });
};

const themePattern =
  /ingenier|ciencia|cientific|investig|tecnolog|innovacion|innovación|industria|industrial|energ|telecom|inteligencia artificial|robot|informat|material|infraestructura|aeroespacial|fisic|fisica|biotecnolog|nuevo producto|desarrollo product|matematica|matemática|neuro|vacuna|reactor|nuclear|satellite|satelite|espacio|investigacion|investigación|ecologia|ecología|ambiente|fauna|flora|biodiversidad|biologia|biología/;

const isThemeValid = (source: NewsSource, title: string, summary: string): boolean => {
  const haystack = `${title} ${summary}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (source.id === 'spacechina') {
    return /卫星|火箭|航天|空间站|太空|探月/.test(haystack);
  }
  if (source.id === 'fiuba') {
    const excluded =
      /inscripcion|inscripciones|convocatoria|deporte|curs|calendar|calendario|memoria|fallecimiento|muestra|museos|capilla|beca|administrativo|compras|licitacion|licencia|credencial estudiantil|junta directiva|directoras|nodocentes|social|de graduados|graduacion|graduados/;
    if (excluded.test(haystack)) return false;
  }
  if (source.id === 'nexciencia') {
    const excluded = /presupuesto|financiamiento universitario|docentes|sindical|eleccion|elecciones|administracion|deportes/;
    if (excluded.test(haystack)) return false;
    return true;
  }
  if (source.id === 'esa' || source.id === 'conicet') {
    return true;
  }
  return themePattern.test(haystack);
};

const makeArticle = (
  source: NewsSource,
  title: string,
  summary: string,
  originalUrl: string,
  publishedAt: string,
  imageUrl: string,
  index = 0
): NewsArticle | null => {
  const cleanTitle = decodeHtml(title);
  const cleanSummary = decodeHtml(summary);
  const parsedDate = parsePublicationDate(publishedAt);
  if (!cleanTitle || !originalUrl || !parsedDate) return null;
  if (!isThemeValid(source, cleanTitle, cleanSummary)) return null;
  const category = inferCategory(`${cleanTitle} ${cleanSummary}`);
  return {
    id: `${source.id}-${slugify(`${originalUrl}-${parsedDate.toISOString()}`)}`,
    slug: slugify(`${source.shortName}-${cleanTitle}`),
    title: cleanTitle,
    summary: cleanSummary,
    category: category.id,
    categoryName: category.name,
    imageUrl,
    sourceName: source.shortName,
    sourceUrl: source.websiteUrl,
    originalUrl,
    publishedAt: parsedDate.toISOString(),
    ingestedAt: new Date().toISOString(),
    tags: [],
    isFeatured: index === 0,
  };
};

const fetchRssSource = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.feedUrl!, {
    headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const items = extractItems(xml);
  const articles: NewsArticle[] = [];
  items.forEach((item, index) => {
    const title = decodeHtml(matchTag(item, 'title'));
    const originalUrl = decodeHtml(matchTag(item, 'link')) || atomLink(item);
    const rawSummary =
      matchTag(item, 'description') ||
      matchTag(item, 'summary') ||
      matchTag(item, 'content:encoded');
    const publishedRaw =
      matchTag(item, 'pubDate') ||
      matchTag(item, 'published') ||
      matchTag(item, 'updated') ||
      matchTag(item, 'dc:date');
    const article = makeArticle(
      source,
      title,
      rawSummary,
      originalUrl,
      decodeHtml(publishedRaw),
      firstImageUrl(item),
      index
    );
    if (article) articles.push(article);
  });
  return articles;
};

const fetchNexWordPressApi = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(
    'https://nexciencia.exactas.uba.ar/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia&_fields=id,date,link,title,excerpt,featured_media,_embedded'
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const posts = await response.json() as {
    id: number;
    date: string;
    link: string;
    title: { rendered: string };
    excerpt: { rendered: string };
    featured_media: number;
    _embedded?: {
      'wp:featuredmedia'?: { source_url?: string }[];
    };
  }[];

  const articles: NewsArticle[] = [];
  for (const post of posts) {
    const imageUrl = post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? '';
    const article = makeArticle(
      source,
      post.title.rendered,
      post.excerpt.rendered,
      post.link,
      post.date,
      imageUrl
    );
    if (article) articles.push(article);
  }
  return articles;
};

const absoluteUrl = (url: string, base: string): string => {
  try {
    return new URL(url, base).toString();
  } catch {
    return url;
  }
};

const fetchFiubaHtml = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.listingUrl!);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const cardPattern =
    /<a[^>]+href="(\/noticias\/[^"]+)"[^>]*>[\s\S]*?<img[^>]+src="([^"]+)"[^>]*>[\s\S]*?<div[^>]+news-title-box[^>]*>([\s\S]*?)<\/div>[\s\S]*?<p[^>]+news-text-box[^>]*>([\s\S]*?)<\/p>[\s\S]*?<span[^>]*>([^<]+)<\/span>/gi;
  const candidates: { url: string; image: string; title: string; summary: string; date: Date | null }[] = [];
  let match: RegExpExecArray | null;
  while ((match = cardPattern.exec(html)) !== null) {
    const dateText = decodeHtml(match[5]);
    candidates.push({
      url: absoluteUrl(match[1], source.websiteUrl),
      image: absoluteUrl(match[2], source.websiteUrl),
      title: match[3],
      summary: match[4],
      date: parseSpanishDate(dateText),
    });
  }

  return (await Promise.all(candidates.slice(0, 12).map(async (candidate) => {
    let publishedAt = candidate.date;
    if (!publishedAt) {
      const articleResponse = await fetch(candidate.url);
      if (!articleResponse.ok) return null;
      const articleHtml = await articleResponse.text();
      const dateText = articleHtml.match(/(\d{1,2}\s+de\s+[a-záéíóú]+\s+de\s+\d{4})/i)?.[1];
      publishedAt = dateText ? parseSpanishDate(dateText) : null;
    }
    if (!publishedAt) return null;
    return makeArticle(
      source,
      candidate.title,
      candidate.summary,
      candidate.url,
      publishedAt.toISOString(),
      candidate.image
    );
  }))).filter((article): article is NewsArticle => article !== null);
};

const fetchArgentineHtml = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.listingUrl!);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const cardPattern =
    /<a[^>]+href="(\/noticias\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const articles: NewsArticle[] = [];
  let match: RegExpExecArray | null;
  while ((match = cardPattern.exec(html)) !== null) {
    const block = match[2];
    const machineDate = block.match(/<time[^>]*datetime=['"]([^'"]+)['"]/i);
    const textDate = block.match(/(\d{1,2}\s+de\s+[a-záéíóú]+\s+de\s+\d{4})/i);
    const titleMatch = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if ((!machineDate && !textDate) || !titleMatch) continue;
    const publishedAt = machineDate?.[1] ?? (textDate ? parseSpanishDate(textDate[1])?.toISOString() : undefined);
    if (!publishedAt) continue;
    const afterTitle = block.slice(block.indexOf(titleMatch[0]) + titleMatch[0].length);
    const summary = decodeHtml(afterTitle.split('<')[0]);
    const imageMatch = block.match(/background-image:url\(([^)]+)\)/i);
    const article = makeArticle(
      source,
      titleMatch[1],
      summary,
      absoluteUrl(match[1], 'https://www.argentina.gob.ar'),
      publishedAt,
      imageMatch?.[1] ? imageMatch[1].replace(/["']/g, '') : ''
    );
    if (article) articles.push(article);
  }
  return articles;
};

const fetchConicetHtml = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.listingUrl!);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const cardPattern =
    /<li[^>]*id="fragment-\d+"[^>]*>\s*<a href="(https:\/\/www\.conicet\.gov\.ar\/[^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi;
  const articles: NewsArticle[] = [];
  let match: RegExpExecArray | null;
  while ((match = cardPattern.exec(html)) !== null) {
    const block = match[2];
    const imageMatch = block.match(/<img[^>]+class="wp-post-image"[^>]+src="([^"]+)"/i);
    const dateMatch = block.match(/<div[^>]+class="volanta"[^>]*>([\s\S]*?)<\/div>/i);
    const titleMatch = block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
    const descriptionMatch = block.match(/<div[^>]+class="slide-desc"[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>/i);
    if (!titleMatch) continue;
    const dateText = dateMatch ? decodeHtml(dateMatch[1]) : '';
    const dateParsed = dateText.match(/(\d{1,2})\/(\d{1,2})\/(\d{2})/);
    let publishedAt = '';
    if (dateParsed) {
      const shortYear = Number(dateParsed[3]);
      const year = shortYear < 70 ? 2000 + shortYear : 1900 + shortYear;
      const month = Number(dateParsed[2]);
      const day = Number(dateParsed[1]);
      if (!isValidCalendarDate(year, month, day)) continue;
      publishedAt = new Date(year, month - 1, day).toISOString();
    } else {
      continue;
    }
    const article = makeArticle(
      source,
      titleMatch[1],
      descriptionMatch?.[1] ?? '',
      match[1],
      publishedAt,
      imageMatch?.[1] ?? ''
    );
    if (article) articles.push(article);
  }
  return articles;
};

const fetchEsaHtml = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.listingUrl!);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const cardPattern =
    /<article[^>]+data-card-link="([^"]*\/es\/articles\/[^"]*)"[^>]*>([\s\S]*?)<\/article>/gi;
  const articles: NewsArticle[] = [];
  let match: RegExpExecArray | null;
  while ((match = cardPattern.exec(html)) !== null) {
    const block = match[2];
    const titleMatch =
      block.match(/<span[^>]+class="[^"]*title__link-text[^"]*"[^>]*>([\s\S]*?)<\/span>/i) ??
      block.match(/<(?:h1|h2|h3)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3)>/i);
    const dateMatch = block.match(/(\d{1,2}\s+[A-Z]{3}\.?\s+\d{4})/i);
    const imageMatch = block.match(/<img[^>]+src="([^"]+)"/i);
    if (!titleMatch) continue;
    let parsedDate: Date | null = null;
    if (dateMatch) {
      const parts = dateMatch[1].match(/(\d{1,2})\s+([A-Z]{3})\.?\s+(\d{4})/i);
      if (parts) {
        const months: Record<string, number> = {
          jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
          jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
        };
        const month = months[parts[2].slice(0, 3).toLowerCase()];
        if (month !== undefined) {
          parsedDate = new Date(Number(parts[3]), month, Number(parts[1]));
        }
      }
    }
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) continue;
    const article = makeArticle(
      source,
      titleMatch[1],
      '',
      absoluteUrl(match[1], source.websiteUrl),
      parsedDate.toISOString(),
      imageMatch?.[1] ? absoluteUrl(imageMatch[1], source.websiteUrl) : ''
    );
    if (article) articles.push(article);
  }
  return articles;
};

const fetchSpaceChinaHtml = async (source: NewsSource): Promise<NewsArticle[]> => {
  const response = await fetch(source.listingUrl!);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const candidates: { url: string; title: string }[] = [];
  const listItemPattern = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let itemMatch: RegExpExecArray | null;

  while ((itemMatch = listItemPattern.exec(html)) !== null) {
    const linkMatch = itemMatch[1].match(/<a[^>]+href=["']([^"']+\/content\.html)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!linkMatch) continue;
    candidates.push({
      url: absoluteUrl(linkMatch[1], source.listingUrl!),
      title: linkMatch[2],
    });
  }

  return (await Promise.all(candidates.slice(0, 15).map(async (candidate) => {
    const articleResponse = await fetch(candidate.url);
    if (!articleResponse.ok) return null;
    const articleHtml = await articleResponse.text();
    const dateMatch = articleHtml.match(/日期：\s*(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/);
    if (!dateMatch) return null;
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    if (!isValidCalendarDate(year, month, day)) return null;
    return makeArticle(
      source,
      candidate.title,
      '',
      candidate.url,
      new Date(year, month - 1, day).toISOString(),
      ''
    );
  }))).filter((article): article is NewsArticle => article !== null);
};

export const fetchNewsFromSource = async (source: NewsSource): Promise<NewsArticle[]> => {
  if (!source.enabled) return [];
  if (source.adapter === 'wordpress-api' || source.id === 'nexciencia') {
    return fetchNexWordPressApi(source);
  }
  if (source.adapter === 'rss') {
    return fetchRssSource(source);
  }
  if (source.id === 'fiuba') return fetchFiubaHtml(source);
  if (source.id === 'spacechina') return fetchSpaceChinaHtml(source);
  if (source.id === 'conicet') return fetchConicetHtml(source);
  if (source.id === 'esa') return fetchEsaHtml(source);
  if (source.id === 'cnea' || source.id === 'inti') return fetchArgentineHtml(source);
  return [];
};

const canonicalArticleUrl = (value: string): string => {
  try {
    const url = new URL(value);
    url.hash = '';
    url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    url.searchParams.forEach((_, key) => {
      if (/^(utm_.+|fbclid|gclid|mc_cid|mc_eid)$/i.test(key)) {
        url.searchParams.delete(key);
      }
    });
    url.searchParams.sort();
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    return url.toString();
  } catch {
    return value.trim();
  }
};

const deduplicateNews = (articles: NewsArticle[]): NewsArticle[] => {
  const sorted = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  const seen = new Set<string>();
  return sorted.filter((article) => {
    const key = canonicalArticleUrl(article.originalUrl) || article.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const distributeNewsBySource = (articles: NewsArticle[]): NewsArticle[] => {
  const groups = new Map<string, NewsArticle[]>();
  deduplicateNews(articles).forEach((article) => {
    const source = article.sourceName.trim().toLocaleLowerCase();
    const sourceArticles = groups.get(source) ?? [];
    sourceArticles.push(article);
    groups.set(source, sourceArticles);
  });

  const sourceNames = Array.from(groups.keys()).sort((a, b) => {
    const latestA = groups.get(a)?.[0]?.publishedAt ?? '';
    const latestB = groups.get(b)?.[0]?.publishedAt ?? '';
    return latestB.localeCompare(latestA) || a.localeCompare(b);
  });
  const sourceIndexes = new Map(sourceNames.map((sourceName) => [sourceName, 0]));
  const result: NewsArticle[] = [];
  let added = true;

  while (added) {
    added = false;
    for (const sourceName of sourceNames) {
      const index = sourceIndexes.get(sourceName) ?? 0;
      const article = groups.get(sourceName)?.[index];
      if (!article) continue;
      result.push(article);
      sourceIndexes.set(sourceName, index + 1);
      added = true;
    }
  }
  return result;
};

export const fetchAllNews = async (sources: NewsSource[]): Promise<{
  articles: NewsArticle[];
  errors: string[];
  diagnostics: NewsSourceDiagnostic[];
}> => {
  const articles: NewsArticle[] = [];
  const errors: string[] = [];
  const diagnostics: NewsSourceDiagnostic[] = [];
  const checkedAt = new Date();

  await Promise.all(sources.map(async (source) => {
    const lastChecked = checkedAt.toISOString();
    if (!source.enabled) {
      diagnostics.push({
        sourceId: source.id,
        name: source.shortName,
        originUrl: source.listingUrl ?? source.feedUrl ?? source.websiteUrl,
        mechanism: 'pending',
        status: 'disabled',
        obtained: 0,
        valid: 0,
        discarded: 0,
        lastChecked,
      });
      return;
    }

    let obtained = 0;
    try {
      const sourceArticles = await fetchNewsFromSource(source);
      obtained = sourceArticles.length;
      const validArticles = sourceArticles.filter((article) =>
        parsePublicationDate(article.publishedAt) !== null
      );
      articles.push(...validArticles);
      diagnostics.push({
        sourceId: source.id,
        name: source.shortName,
        originUrl: source.listingUrl ?? source.feedUrl ?? source.websiteUrl,
        mechanism: source.adapter ?? source.integrationType,
        status: validArticles.length ? 'ok' : 'empty',
        obtained,
        valid: validArticles.length,
        discarded: obtained - validArticles.length,
        lastChecked,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      errors.push(`${source.shortName}: ${message}`);
      diagnostics.push({
        sourceId: source.id,
        name: source.shortName,
        originUrl: source.listingUrl ?? source.feedUrl ?? source.websiteUrl,
        mechanism: source.adapter ?? source.integrationType,
        status: 'error',
        obtained,
        valid: 0,
        discarded: 0,
        lastChecked,
        error: message,
      });
    }
  }));

  const deduplicated = deduplicateNews(articles);

  return { articles: deduplicated, errors, diagnostics };
};

export const balanceNewsForEditorial = (articles: NewsArticle[], limit = 6): NewsArticle[] => {
  return distributeNewsBySource(filterRecentNews(articles)).slice(0, limit);
};
