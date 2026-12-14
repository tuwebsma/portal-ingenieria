import { NewsArticle } from '@/types';

const CONICET_SITE_URL = 'https://www.conicet.gov.ar/';
const CONICET_NEWS_URLS = [
  'https://www.conicet.gov.ar/noticias/',
  'https://www.conicet.gov.ar/',
];

const CATEGORY_RULES: { slug: string; name: string; keywords: string[] }[] = [
  {
    slug: 'bioingenieria',
    name: 'Bioingeniería',
    keywords: ['bioingeniería', 'biomédic', 'prótesis', 'diagnóstico', 'hospital', 'médic', 'neuronal', 'salud', 'célula', 'genétic'],
  },
  {
    slug: 'ingenieria-electronica',
    name: 'Ingeniería Electrónica',
    keywords: ['electrónic', 'sensor', 'microcontrolador', 'semiconductor', 'radar', 'telecomunicacion', 'antena'],
  },
  {
    slug: 'ingenieria-informatica',
    name: 'Ingeniería en Informática',
    keywords: ['inteligencia artificial', 'algoritmo', 'software', 'computación', 'aprendizaje automático', 'datos', 'ciberseguridad', 'plataforma', 'digital'],
  },
  {
    slug: 'ingenieria-quimica',
    name: 'Ingeniería Química',
    keywords: ['químic', 'litio', 'catalizador', 'polímero', 'salmuera', 'reactor', 'electroquímic', 'molécula'],
  },
  {
    slug: 'ingenieria-en-alimentos',
    name: 'Ingeniería en Alimentos',
    keywords: ['alimento', 'agroindustria', 'nutrición', 'envase biodegradable', 'conservación', 'lácteo', 'fermentación', 'cultivo'],
  },
  {
    slug: 'ingenieria-en-energia-electrica',
    name: 'Energía Eléctrica',
    keywords: ['energía', 'solar', 'eólica', 'eléctric', 'batería', 'hidrógeno', 'red eléctrica', 'nuclear'],
  },
  {
    slug: 'ingenieria-naval',
    name: 'Ingeniería Naval',
    keywords: ['naval', 'marítimo', 'embarcación', 'buque', 'offshore', 'océano', 'portuario', 'marino', 'submarina'],
  },
  {
    slug: 'ingenieria-mecanica',
    name: 'Ingeniería Mecánica',
    keywords: ['mecánic', 'robótica', 'manufactura', 'turbina', 'materiales compuestos', 'aerodinámica', 'satélite', 'invap'],
  },
  {
    slug: 'ingenieria-civil',
    name: 'Ingeniería Civil',
    keywords: ['civil', 'infraestructura', 'hormigón', 'hídric', 'puente', 'estructura', 'construcción', 'geodésic', 'suelo'],
  },
  {
    slug: 'ingenieria-industrial',
    name: 'Ingeniería Industrial',
    keywords: ['industrial', 'logística', 'producción', 'cadena de suministro', 'pyme', 'optimización', 'convenio', 'propiedad intelectual'],
  },
  {
    slug: 'ingenieria-en-petroleo',
    name: 'Ingeniería en Petróleo',
    keywords: ['petróleo', 'hidrocarburo', 'gas', 'vaca muerta', 'yacimiento', 'perforación'],
  },
];

const MONTHS_MAP: Record<string, number> = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  setiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11,
};

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8216;|&#8217;|&#039;|&apos;/g, "'")
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&aacute;/gi, 'á')
    .replace(/&eacute;/gi, 'é')
    .replace(/&iacute;/gi, 'í')
    .replace(/&oacute;/gi, 'ó')
    .replace(/&uacute;/gi, 'ú')
    .replace(/&ntilde;/gi, 'ñ')
    .replace(/&Aacute;/g, 'Á')
    .replace(/&Eacute;/g, 'É')
    .replace(/&Iacute;/g, 'Í')
    .replace(/&Oacute;/g, 'Ó')
    .replace(/&Uacute;/g, 'Ú')
    .replace(/&Ntilde;/g, 'Ñ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyArticle(text: string): { slug: string; name: string } {
  const lower = text.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return { slug: rule.slug, name: rule.name };
    }
  }
  return { slug: 'ingenieria-industrial', name: 'Ciencia y Tecnología' };
}

function normalizeUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let clean = rawUrl.trim().replace(/&amp;/g, '&');
  if (clean.startsWith('//')) clean = `https:${clean}`;
  if (clean.startsWith('/')) clean = `https://www.conicet.gov.ar${clean}`;
  return clean;
}

function extractLastImageUrl(htmlSnippet: string): string {
  // Toma la imagen más cercana a la fecha (la última dentro del fragmento previo)
  const imgMatches = Array.from(
    htmlSnippet.matchAll(/<img[^>]+(?:data-lazy-src|data-src|data-original|src)=["']([^"']+)["']/gi)
  );
  for (let i = imgMatches.length - 1; i >= 0; i--) {
    const src = imgMatches[i]?.[1];
    if (src && !src.startsWith('data:')) {
      return normalizeUrl(src);
    }
  }

  const bgMatches = Array.from(
    htmlSnippet.matchAll(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)
  );
  for (let i = bgMatches.length - 1; i >= 0; i--) {
    const src = bgMatches[i]?.[1];
    if (src && !src.startsWith('data:')) {
      return normalizeUrl(src);
    }
  }

  return '';
}

function isValidConicetArticleUrl(url: string): boolean {
  if (!url.startsWith('https://www.conicet.gov.ar/')) return false;
  const path = url.replace('https://www.conicet.gov.ar/', '').replace(/\/$/, '');
  if (!path || path.includes('/')) return false;

  const excludedPrefixes = [
    'noticias',
    'institucional',
    'autoridades',
    'contacto',
    'transparencia',
    'becas',
    'carrera-',
    'vinculacion-',
    'comunicacion',
    'especial-',
    'cooperacion-internacional',
    'comision',
    'directorio',
    'centros-',
    'institutos',
    'wp-',
    'tag',
    'category',
    'author',
    'page',
  ];

  const lowerPath = path.toLowerCase();
  if (excludedPrefixes.some((prefix) => lowerPath === prefix || lowerPath.startsWith(prefix))) {
    return false;
  }

  // Basta con que tenga al menos un guión y longitud mínima de nota real
  return path.includes('-') && path.length >= 10;
}

function parseConicetNewsCards(fullHtml: string): NewsArticle[] {
  const nowIso = new Date().toISOString();
  const results: NewsArticle[] = [];
  const seenUrls = new Set<string>();

  const mainStartIdx = fullHtml.indexOf('Noticias del CONICET');
  const bodyHtml = mainStartIdx !== -1 ? fullHtml.slice(mainStartIdx) : fullHtml;

  const dateRegex = /(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/gi;
  const matches = Array.from(bodyHtml.matchAll(dateRegex));

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const matchIndex = match.index ?? 0;
    const prevDateEnd = i > 0 ? (matches[i - 1].index ?? 0) + matches[i - 1][0].length : 0;
    const nextDateStart = i + 1 < matches.length ? (matches[i + 1].index ?? bodyHtml.length) : bodyHtml.length;

    // Delimitar estrictamente entre la fecha anterior y la siguiente para no mezclar fotos ni links
    const beforeSlice = bodyHtml.slice(Math.max(prevDateEnd, matchIndex - 1500), matchIndex);
    const afterSlice = bodyHtml.slice(matchIndex, Math.min(nextDateStart, matchIndex + 1800));

    // Buscar todos los links válidos dentro de esta tarjeta
    const candidateLinks = [
      ...Array.from(afterSlice.matchAll(/href=["'](https?:\/\/www\.conicet\.gov\.ar\/[^"'#?]+|\/[^"'#?]+)["']/gi)),
      ...Array.from(beforeSlice.matchAll(/href=["'](https?:\/\/www\.conicet\.gov\.ar\/[^"'#?]+|\/[^"'#?]+)["']/gi)),
    ];

    let originalUrl = '';
    for (const m of candidateLinks) {
      const normalized = normalizeUrl(m[1] || '');
      if (normalized && isValidConicetArticleUrl(normalized)) {
        originalUrl = normalized;
        break;
      }
    }

    if (!originalUrl || seenUrls.has(originalUrl)) {
      continue;
    }

    // Extraer título desde heading o desde el texto del enlace que apunta a originalUrl
    let title = '';
    const headingMatch = afterSlice.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    if (headingMatch?.[1]) {
      title = decodeHtmlEntities(headingMatch[1]);
    }

    if (!title || title.length < 12) {
      const relativePath = originalUrl.replace('https://www.conicet.gov.ar', '');
      const anchorMatches = Array.from(afterSlice.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi));
      for (const am of anchorMatches) {
        if (normalizeUrl(am[1]) === originalUrl) {
          const text = decodeHtmlEntities(am[2]);
          if (text.length > title.length) {
            title = text;
          }
        }
      }
      if (!title && relativePath) {
        title = decodeHtmlEntities(relativePath.replace(/\//g, '').replace(/-/g, ' '));
      }
    }

    if (!title || title.length < 12) continue;

    // Extraer la foto más cercana dentro de la misma tarjeta
    const imageUrl = extractLastImageUrl(beforeSlice) || extractLastImageUrl(afterSlice);

    const day = Number(match[1]);
    const monthIndex = MONTHS_MAP[match[2].toLowerCase()] ?? 0;
    const year = Number(match[3]);
    const pubDate = new Date(year, monthIndex, day, 12, 0, 0);
    const publishedAt = Number.isNaN(pubDate.getTime()) ? nowIso : pubDate.toISOString();

    const pMatch = afterSlice.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const summary = pMatch ? decodeHtmlEntities(pMatch[1]).slice(0, 220) : '';

    const classification = classifyArticle(`${title} ${summary}`);
    const slug = originalUrl.replace(/\/$/, '').split('/').pop() || `conicet-${results.length}`;

    seenUrls.add(originalUrl);
    results.push({
      id: `conicet-${slug}`,
      slug,
      title,
      summary,
      category: classification.slug,
      categoryName: classification.name,
      imageUrl,
      sourceName: 'CONICET',
      sourceUrl: CONICET_SITE_URL,
      originalUrl,
      publishedAt,
      ingestedAt: nowIso,
      isFeatured: results.length === 0,
    });
  }

  return results;
}

export async function GET() {
  let lastError = 'No se pudo obtener noticias del CONICET';

  for (const url of CONICET_NEWS_URLS) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'es-AR,es;q=0.9,en;q=0.8',
        },
      });

      if (!response.ok) {
        lastError = `HTTP ${response.status} en ${url}`;
        continue;
      }

      const html = await response.text();
      const articles = parseConicetNewsCards(html);

      if (articles.length > 0) {
        return Response.json({
          articles,
          total: articles.length,
          source: url,
          updatedAt: new Date().toISOString(),
        });
      }

      lastError = `Se descargó ${url} pero no se detectaron tarjetas con fecha`;
    } catch (error: any) {
      lastError = error?.message || lastError;
    }
  }

  return Response.json({ articles: [], error: lastError }, { status: 502 });
}