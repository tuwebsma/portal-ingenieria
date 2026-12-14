import { NewsArticle } from '@/types';

const CONICET_FEED_URL = 'https://www.conicet.gov.ar/feed/';
const CONICET_SITE_URL = 'https://www.conicet.gov.ar/';

const CATEGORY_RULES: { slug: string; name: string; keywords: string[] }[] = [
  {
    slug: 'bioingenieria',
    name: 'Bioingeniería',
    keywords: ['bioingeniería', 'biomédic', 'prótesis', 'diagnóstico', 'hospital', 'médic', 'neuronal', 'salud'],
  },
  {
    slug: 'ingenieria-electronica',
    name: 'Ingeniería Electrónica',
    keywords: ['electrónic', 'sensor', 'microcontrolador', 'semiconductor', 'radar', 'telecomunicacion', 'antena'],
  },
  {
    slug: 'ingenieria-informatica',
    name: 'Ingeniería en Informática',
    keywords: ['inteligencia artificial', 'algoritmo', 'software', 'computación', 'aprendizaje automático', 'datos', 'ciberseguridad'],
  },
  {
    slug: 'ingenieria-quimica',
    name: 'Ingeniería Química',
    keywords: ['químic', 'litio', 'catalizador', 'polímero', 'salmuera', 'reactor', 'electroquímic'],
  },
  {
    slug: 'ingenieria-en-alimentos',
    name: 'Ingeniería en Alimentos',
    keywords: ['alimento', 'agroindustria', 'nutrición', 'envase biodegradable', 'conservación', 'lácteo', 'fermentación'],
  },
  {
    slug: 'ingenieria-en-energia-electrica',
    name: 'Energía Eléctrica',
    keywords: ['energía', 'solar', 'eólica', 'eléctric', 'batería', 'hidrógeno', 'red eléctrica', 'nuclear'],
  },
  {
    slug: 'ingenieria-naval',
    name: 'Ingeniería Naval',
    keywords: ['naval', 'marítimo', 'embarcación', 'buque', 'offshore', 'océano', 'portuario'],
  },
  {
    slug: 'ingenieria-mecanica',
    name: 'Ingeniería Mecánica',
    keywords: ['mecánic', 'robótica', 'manufactura', 'turbina', 'materiales compuestos', 'aerodinámica', 'satélite'],
  },
  {
    slug: 'ingenieria-civil',
    name: 'Ingeniería Civil',
    keywords: ['civil', 'infraestructura', 'hormigón', 'hídric', 'puente', 'estructura', 'construcción', 'geodésic'],
  },
  {
    slug: 'ingenieria-industrial',
    name: 'Ingeniería Industrial',
    keywords: ['industrial', 'logística', 'producción', 'cadena de suministro', 'pyme', 'optimización'],
  },
  {
    slug: 'ingenieria-en-petroleo',
    name: 'Ingeniería en Petróleo',
    keywords: ['petróleo', 'hidrocarburo', 'gas', 'vaca muerta', 'yacimiento', 'perforación'],
  },
];

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8216;|&#8217;|&#039;|&apos;/g, "'")
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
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

function extractImageFromItem(itemXml: string): string {
  const mediaMatch = itemXml.match(/<media:content[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch?.[1]) return mediaMatch[1];

  const enclosureMatch = itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (enclosureMatch?.[1]) return enclosureMatch[1];

  const imgTagMatch = itemXml.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgTagMatch?.[1]) return imgTagMatch[1];

  return '';
}

function extractArticleUrl(itemXml: string): string {
  // 1. Buscar etiqueta <link>...</link> con la URL específica de la nota
  const linkMatch = itemXml.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
  if (linkMatch?.[1]) {
    const cleanLink = decodeHtmlEntities(linkMatch[1]).trim();
    if (
      cleanLink.startsWith('http') &&
      cleanLink !== CONICET_SITE_URL &&
      cleanLink !== 'https://www.conicet.gov.ar'
    ) {
      return cleanLink;
    }
  }

  // 2. Respaldo en <guid> si tiene enlace permanente
  const guidMatch = itemXml.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i);
  if (guidMatch?.[1]) {
    const cleanGuid = decodeHtmlEntities(guidMatch[1]).trim();
    if (
      cleanGuid.startsWith('http') &&
      cleanGuid !== CONICET_SITE_URL &&
      cleanGuid !== 'https://www.conicet.gov.ar'
    ) {
      return cleanGuid;
    }
  }

  return '';
}

function parseRssItems(xml: string): NewsArticle[] {
  const items = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];
  const nowIso = new Date().toISOString();

  return items
    .map((itemXml, index): NewsArticle | null => {
      const titleMatch = itemXml.match(/<title>([\s\S]*?)<\/title>/i);
      const pubDateMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const descMatch = itemXml.match(/<description>([\s\S]*?)<\/description>/i);
      const contentMatch = itemXml.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i);

      const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
      const originalUrl = extractArticleUrl(itemXml);
      if (!title || !originalUrl) return null;

      const rawSummary = descMatch?.[1] || contentMatch?.[1] || '';
      const summary = decodeHtmlEntities(rawSummary).slice(0, 240);

      const parsedDate = pubDateMatch ? new Date(pubDateMatch[1].trim()) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? nowIso
        : parsedDate.toISOString();

      const imageUrl =
        extractImageFromItem(contentMatch?.[1] || '') || extractImageFromItem(itemXml);

      const classification = classifyArticle(`${title} ${summary}`);
      const slug =
        originalUrl
          .replace(/\/$/, '')
          .split('/')
          .pop() || `conicet-${index}`;

      return {
        id: `conicet-${slug}-${index}`,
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
        isFeatured: index === 0,
      };
    })
    .filter((item): item is NewsArticle => item !== null);
}

export async function GET() {
  try {
    const response = await fetch(CONICET_FEED_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortalIngenieria/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });

    if (!response.ok) {
      return Response.json(
        { articles: [], error: `HTTP ${response.status} desde CONICET` },
        { status: 502 }
      );
    }

    const xml = await response.text();
    const articles = parseRssItems(xml);

    return Response.json({
      articles,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return Response.json(
      { articles: [], error: error?.message || 'Error al obtener noticias del CONICET' },
      { status: 500 }
    );
  }
}