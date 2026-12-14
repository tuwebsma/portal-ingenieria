import { NewsArticle } from '@/types';

const CONICET_SITE_URL = 'https://www.conicet.gov.ar/';

const CONICET_NEWS_URLS = [
  'https://www.conicet.gov.ar/noticias-conicet/',
  'https://www.conicet.gov.ar/noticias-conicet/page/2/',
  'https://www.conicet.gov.ar/noticias-conicet/page/3/',
  'https://www.conicet.gov.ar/ciencia-en-el-conicet/',
  'https://www.conicet.gov.ar/noticias-institucionales/',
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
    keywords: ['electrónic', 'sensor', 'microcontrolador', 'semiconductor', 'radar', 'telecomunicacion', 'antena', 'memoria permanente'],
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

function isArticleUrl(url: string): boolean {
  if (!url.startsWith('https://www.conicet.gov.ar/')) return false;
  const path = url.replace('https://www.conicet.gov.ar/', '').replace(/\/$/, '');
  if (!path) return false;

  const excludedExact = new Set([
    'noticias',
    'noticias-conicet',
    'ciencia-en-el-conicet',
    'noticias-institucionales',
    'institucional',
    'autoridades',
    'contacto',
    'transparencia',
    'becas',
    'carrera-del-investigador',
    'carrera-del-personal-de-apoyo',
    'vinculacion-tecnologica',
    'comunicacion',
    'cooperacion-internacional',
    'directorio',
    'centros-cientificos-tecnologicos',
    'institutos',
  ]);

  const lowerPath = path.toLowerCase();
  if (excludedExact.has(lowerPath)) return false;
  if (
    lowerPath.startsWith('wp-') ||
    lowerPath.startsWith('tag/') ||
    lowerPath.startsWith('category/') ||
    lowerPath.startsWith('author/') ||
    lowerPath.includes('/page/')
  ) {
    return false;
  }

  return true;
}

function parseConicetPage(fullHtml: string, seenUrls: Set<string>): NewsArticle[] {
  const nowIso = new Date().toISOString();
  const results: NewsArticle[] = [];

  const h1Index = fullHtml.search(/<h1[^>]*>/i);
  const bodyHtml = h1Index !== -1 ? fullHtml.slice(h1Index) : fullHtml;

  const dateRegex = /(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/gi;
  const matches = Array.from(bodyHtml.matchAll(dateRegex));

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const matchIndex = match.index ?? 0;
    const prevDateEnd = i > 0 ? (matches[i - 1].index ?? 0) + matches[i - 1][0].length : 0;
    const nextDateStart = i + 1 < matches.length ? (matches[i + 1].index ?? bodyHtml.length) : bodyHtml.length;

    const beforeSlice = bodyHtml.slice(prevDateEnd, matchIndex);
    const rawAfterSlice = bodyHtml.slice(matchIndex, nextDateStart);

    // Cortar afterSlice justo antes de la imagen o bloque de la SIGUIENTE tarjeta
    const nextImgIdx = rawAfterSlice.search(/<img\b/i);
    const afterSlice = nextImgIdx !== -1 ? rawAfterSlice.slice(0, nextImgIdx) : rawAfterSlice;

    // 1. Buscar primero el enlace que envuelve directamente al título en afterSlice
    let originalUrl = '';
    const titleAnchorMatch = afterSlice.match(
      /<a[^>]+href=["'](https?:\/\/www\.conicet\.gov\.ar\/[^"'#?]+|\/[^"'#?]+)["'][^>]*>([\s\S]*?)<\/a>/i
    );
    if (titleAnchorMatch?.[1]) {
      const candidate = normalizeUrl(titleAnchorMatch[1]);
      if (isArticleUrl(candidate)) {
        originalUrl = candidate;
      }
    }

    // 2. Si no hubo enlace en afterSlice, tomar el ÚLTIMO enlace válido de beforeSlice (el que envuelve la foto de esta tarjeta)
    if (!originalUrl) {
      const beforeLinks = Array.from(
        beforeSlice.matchAll(/href=["'](https?:\/\/www\.conicet\.gov\.ar\/[^"'#?]+|\/[^"'#?]+)["']/gi)
      );
      for (let j = beforeLinks.length - 1; j >= 0; j--) {
        const candidate = normalizeUrl(beforeLinks[j]?.[1] || '');
        if (candidate && isArticleUrl(candidate)) {
          originalUrl = candidate;
          break;
        }
      }
    }

    if (!originalUrl || seenUrls.has(originalUrl)) {
      continue;
    }

    let title = '';
    const headingMatch = afterSlice.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    if (headingMatch?.[1]) {
      title = decodeHtmlEntities(headingMatch[1]);
    }

    if (!title) {
      const anchorMatches = Array.from(afterSlice.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi));
      for (const am of anchorMatches) {
        if (normalizeUrl(am[1]) === originalUrl) {
          const text = decodeHtmlEntities(am[2]);
          if (text.length > title.length) {
            title = text;
          }
        }
      }
    }

    if (!title) {
      const slugFallback = originalUrl.replace('https://www.conicet.gov.ar/', '').replace(/\//g, '').replace(/-/g, ' ');
      title = decodeHtmlEntities(slugFallback);
    }

    if (!title) continue;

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
      isFeatured: false,
    });
  }

  return results;
}

export async function GET() {
  const seenUrls = new Set<string>();
  const allArticles: NewsArticle[] = [];

  const responses = await Promise.allSettled(
    CONICET_NEWS_URLS.map(async (url) => {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'es-AR,es;q=0.9,en;q=0.8',
        },
      });
      if (!res.ok) return '';
      return await res.text();
    })
  );

  for (const result of responses) {
    if (result.status === 'fulfilled' && result.value) {
      const parsed = parseConicetPage(result.value, seenUrls);
      allArticles.push(...parsed);
    }
  }

  if (allArticles.length > 0) {
    allArticles.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    allArticles[0].isFeatured = true;

    return Response.json({
      articles: allArticles,
      total: allArticles.length,
      updatedAt: new Date().toISOString(),
    });
  }

  return Response.json(
    { articles: [], error: 'No se pudieron obtener noticias desde conicet.gov.ar' },
    { status: 502 }
  );
}