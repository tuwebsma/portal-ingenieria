import { FeaturedNews } from '@/components/FeaturedNews';
import { NewsCard } from '@/components/NewsCard';
import { PageContainer } from '@/components/PageContainer';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { CATEGORIES } from '@/data/categories';
import { NEWS_SOURCES } from '@/data/news-sources';
import { distributeNewsBySource, fetchAllNews, filterRecentNews } from '@/lib/newsIntegration';
import { NewsArticle, NewsSourceDiagnostic } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

export default function ActualidadScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const isTablet = width >= 600 && width < 900;
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [category, setCategory] = useState('Todas');

  useEffect(() => {
    let active = true;
    setLoading(true);

    const loadNews = Platform.OS === 'web'
      ? fetch('/api/news', { headers: { Accept: 'application/json' } }).then(async (response) => {
          if (!response.ok) throw new Error(`Noticias: respuesta HTTP ${response.status}`);
          return response.json() as Promise<{ articles: NewsArticle[]; errors: string[]; diagnostics: NewsSourceDiagnostic[] }>;
        })
      : fetchAllNews(NEWS_SOURCES);

    loadNews
      .then((result) => {
        if (!active) return;
        setArticles(distributeNewsBySource(result.articles));
        setErrors(result.errors);
      })
      .catch((error) => {
        if (!active) return;
        setErrors([error instanceof Error ? error.message : 'No se pudo actualizar Noticias.']);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const generalArticles = useMemo(
    () => distributeNewsBySource(filterRecentNews(articles)),
    [articles]
  );

  const categoryArticles = useMemo(() => {
    if (category === 'Todas') return [];
    const selected = CATEGORIES.find((item) => item.name === category);
    const terms = `${selected?.name ?? category} ${selected?.description ?? ''}`
      .toLowerCase()
      .split(/[^a-záéíóúñ0-9]+/)
      .filter((term) => term.length > 3);

    return articles
      .filter((article) => {
        const haystack = `${article.title} ${article.summary} ${article.categoryName} ${article.category} ${(article.tags ?? []).join(' ')}`
          .toLowerCase();
        return terms.some((term) => haystack.includes(term));
      })
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, 8);
  }, [articles, category]);

  const featuredArticle = category === 'Todas'
    ? (generalArticles[0] ?? null)
    : (categoryArticles[0] ?? null);
  const visibleArticles = category === 'Todas'
    ? generalArticles.slice(1)
    : categoryArticles.slice(1);

  return (
    <PageContainer>
      <View style={styles.issueHeader}>
        <View style={styles.issueNumber}>
          <Text style={styles.issueNumberText}>NOTICIAS</Text>
        </View>
        <Text style={styles.title}>Últimas Noticias Tecnológicas</Text>
        <Text style={styles.deck}>
          Avances oficiales de organismos, universidades y centros de investigación.
        </Text>
      </View>

      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryNav}>
        {['Todas', ...CATEGORIES.map((item) => item.name)].map((name) => (
          <Pressable
            key={name}
            style={[styles.categoryButton, category === name && styles.categoryButtonActive]}
            onPress={() => setCategory(name)}
          >
            <Text style={[styles.categoryButtonText, category === name && styles.categoryButtonTextActive]}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.emptyTitle}>Actualizando las fuentes oficiales</Text>
        </View>
      ) : category !== 'Todas' && categoryArticles.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="newspaper-outline" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>No hay noticias disponibles para {category}</Text>
          <Text style={styles.emptyText}>
            No se encontraron publicaciones de esta categoría en las fuentes oficiales disponibles.
          </Text>
        </View>
      ) : featuredArticle ? (
        <View>
          <FeaturedNews article={featuredArticle} />
          {visibleArticles.length > 0 && (
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Últimas publicaciones</Text>
              <Text style={styles.resultsMeta}>
                {visibleArticles.length} novedades · {category}
              </Text>
            </View>
          )}
          <View
            style={[
              styles.newsGrid,
              isDesktop ? styles.grid3 : isTablet ? styles.grid2 : styles.grid1,
            ]}
          >
            {visibleArticles.map((article) => (
              <NewsCard key={article.id} article={article} variant="vertical" />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="newspaper-outline" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>Todavía no hay publicaciones disponibles</Text>
          <Text style={styles.emptyText}>
            Las fuentes oficiales no devolvieron novedades en este momento.
          </Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => setRefreshKey((current) => current + 1)}
          >
            <Ionicons name="refresh-outline" size={15} color={COLORS.white} />
            <Text style={styles.retryButtonText}>Actualizar</Text>
          </Pressable>
        </View>
      )}

      {errors.length > 0 && !loading && (
        <View style={styles.sourceWarning}>
          <Ionicons name="information-circle-outline" size={17} color={COLORS.primary} />
          <Text style={styles.sourceWarningText}>
            Algunas fuentes no pudieron actualizarse: {errors.join(' · ')}
          </Text>
        </View>
      )}

      
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  issueHeader: {
    borderTopWidth: 5,
    borderTopColor: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  issueNumber: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryDark,
    marginTop: 12,
    marginBottom: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  issueNumberText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  categoryNav: {
    gap: 8,
    paddingBottom: SPACING.md,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryButtonText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  categoryButtonTextActive: {
    color: COLORS.white,
  },
  kicker: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  title: {
    color: COLORS.primaryDark,
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '900',
    letterSpacing: -1,
  },
  deck: {
    color: COLORS.textMuted,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 760,
    marginTop: 8,
  },
  emptyState: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  emptyText: {
    maxWidth: 620,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  resultsHeader: {
    borderTopWidth: 2,
    borderTopColor: COLORS.primaryDark,
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  resultsTitle: {
    color: COLORS.primaryDark,
    fontSize: 22,
    fontWeight: '900',
  },
  resultsMeta: {
    color: COLORS.textLight,
    fontSize: 12,
    marginTop: 2,
  },
  newsGrid: {
    display: 'flex',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  grid1: {
    flexDirection: 'column',
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  grid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sourceWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sourceWarningText: {
    flex: 1,
    color: COLORS.primaryDark,
    fontSize: 12,
    lineHeight: 18,
  },
  editorialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  panel: {
    flexGrow: 1,
    flexBasis: 300,
    backgroundColor: COLORS.white,
    borderTopWidth: 2,
    borderTopColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  categoryName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryCount: {
    color: COLORS.textLight,
    fontSize: 11,
  },
  sourceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  sourceName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  sourceMeta: {
    color: COLORS.textLight,
    fontSize: 11,
  },
  sourceStatus: {
    color: COLORS.textLight,
    fontSize: 9,
    fontWeight: '800',
  },
  sourceStatusOk: {
    color: '#059669',
  },
  directoryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  directoryLinkText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
});
