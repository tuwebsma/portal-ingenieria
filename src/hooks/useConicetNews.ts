import { NEWS_ARTICLES } from '@/data/news';
import { NewsArticle } from '@/types';
import { useEffect, useState } from 'react';

export function useConicetNews() {
  const [articles, setArticles] = useState<NewsArticle[]>(NEWS_ARTICLES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadNews() {
      try {
        const res = await fetch('/api/news');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        if (active && Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles(data.articles);
          setError(null);
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || 'No se pudo conectar con /api/news');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNews();
    return () => {
      active = false;
    };
  }, []);

  return { articles, loading, error };
}