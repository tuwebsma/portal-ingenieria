import { NEWS_ARTICLES } from '@/data/news';
import { NewsArticle } from '@/types';
import { useEffect, useState } from 'react';

// Caché en memoria compartida entre todas las pantallas
let cachedArticles: NewsArticle[] | null = null;
let inFlightPromise: Promise<NewsArticle[]> | null = null;

async function fetchConicetArticles(): Promise<NewsArticle[]> {
  if (cachedArticles && cachedArticles.length > 0) {
    return cachedArticles;
  }

  if (!inFlightPromise) {
    inFlightPromise = fetch('/api/news')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data.articles) && data.articles.length > 0) {
          cachedArticles = data.articles;
          return data.articles as NewsArticle[];
        }
        return NEWS_ARTICLES;
      })
      .catch(() => NEWS_ARTICLES)
      .finally(() => {
        inFlightPromise = null;
      });
  }

  return inFlightPromise;
}

export function useConicetNews() {
  const [articles, setArticles] = useState<NewsArticle[]>(() => cachedArticles ?? []);
  const [loading, setLoading] = useState<boolean>(() => !cachedArticles);

  useEffect(() => {
    let active = true;

    if (cachedArticles && cachedArticles.length > 0) {
      setArticles(cachedArticles);
      setLoading(false);
      return;
    }

    fetchConicetArticles().then((result) => {
      if (active) {
        setArticles(result);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return { articles, loading };
}