//Acac despues vas a tener que agregar las conexiones externas

import {
  NewsArticle,
  NewsSource,
  NewsSourceDiagnostic,
} from '@/types';

const parsePublicationDate = (value: string): Date | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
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

export const distributeNewsBySource = (articles: NewsArticle[]): NewsArticle[] => {
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
};

// Desconectado de fuentes externas: siempre devuelve vacío
export const fetchNewsFromSource = async (_source: NewsSource): Promise<NewsArticle[]> => {
  return [];
};

// Desconectado de fuentes externas: devuelve diagnóstico vacío sin hacer peticiones a Internet
export const fetchAllNews = async (sources: NewsSource[]): Promise<{
  articles: NewsArticle[];
  errors: string[];
  diagnostics: NewsSourceDiagnostic[];
}> => {
  const lastChecked = new Date().toISOString();
  const diagnostics: NewsSourceDiagnostic[] = sources.map((source) => ({
    sourceId: source.id,
    name: source.shortName,
    originUrl: '',
    mechanism: 'offline',
    status: 'disabled',
    obtained: 0,
    valid: 0,
    discarded: 0,
    lastChecked,
  }));

  return { articles: [], errors: [], diagnostics };
};

export const balanceNewsForEditorial = (articles: NewsArticle[], limit = 6): NewsArticle[] => {
  return distributeNewsBySource(filterRecentNews(articles)).slice(0, limit);
};