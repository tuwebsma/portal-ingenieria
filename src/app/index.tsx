import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { PageContainer } from '@/components/PageContainer';
import { CategoryCard } from '@/components/CategoryCard';
import { NewsCard } from '@/components/NewsCard';
import { InstitutionLogoStrip } from '@/components/InstitutionLogoStrip';
import { COLORS, SPACING } from '@/constants/theme';
import { ENGINEERING_BRANCHES } from '@/data/engineering';
import { INSTITUTIONS } from '@/data/institutions';
import { NEWS_SOURCES } from '@/data/news-sources';
import { fetchAllNews, balanceNewsForEditorial } from '@/lib/newsIntegration';
import { formatDate, openExternalLink } from '@/lib/utils';
import { NewsArticle } from '@/types';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    let active = true;
    const load = Platform.OS === 'web'
      ? fetch('/api/news', { headers: { Accept: 'application/json' } }).then(async (response) => {
          if (!response.ok) throw new Error(`Noticias: respuesta HTTP ${response.status}`);
          return response.json() as Promise<{ articles: NewsArticle[] }>;
        }).then((result) => result.articles)
      : fetchAllNews(NEWS_SOURCES).then((result) => result.articles);

    load.then((articles) => {
      if (active) setNews(balanceNewsForEditorial(articles, 6));
    }).finally(() => {
      if (active) setLoadingNews(false);
    });

    return () => { active = false; };
  }, []);

  const featuredCareers = ENGINEERING_BRANCHES.filter((branch) =>
    ['ingenieria-civil', 'ingenieria-electronica', 'ingenieria-mecanica', 'ingenieria-informatica'].includes(branch.slug)
  ).slice(0, 4);
  const featuredInstitutions = INSTITUTIONS.filter((institution) => institution.country === 'Argentina').slice(0, 10);
  const lead = news[0];
  const sideNews = news.slice(1, 3);
  const latestNews = news.slice(3, 6);

  return (
    <PageContainer>
      {loadingNews ? (
        <View style={styles.heroLoading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Preparando la portada oficial</Text>
        </View>
      ) : lead ? (
        <View style={styles.heroSection}>
          <View style={styles.issueLine}>
            <Text style={styles.issueKicker}>PORTADA · EDICIÓN DIGITAL</Text>
            <Text style={styles.issueDate}>{new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}</Text>
          </View>
          <View style={[styles.heroGrid, !isDesktop && styles.heroGridMobile]}>
            <Pressable style={[styles.leadStory, !isDesktop && styles.leadStoryMobile]} onPress={() => openExternalLink(lead.originalUrl)}>
              <View style={styles.leadImageWrap}>
                {lead.imageUrl ? (
                  <Image source={{ uri: lead.imageUrl }} style={styles.leadImage} contentFit="cover" transition={250} />
                ) : (
                  <View style={[styles.leadImage, styles.imagePlaceholder]}>
                    <Ionicons name="newspaper-outline" size={48} color={COLORS.primary} />
                  </View>
                )}
              </View>
              <View style={styles.leadOverlay}>
                <Text style={styles.leadCategory}>{lead.categoryName}</Text>
                <Text style={styles.leadTitle}>{lead.title}</Text>
                <View style={styles.leadMeta}>
                  <Text style={styles.leadSource}>{lead.sourceName}</Text>
                  <Text style={styles.leadMetaText}>{formatDate(lead.publishedAt)}</Text>
                </View>
              </View>
            </Pressable>

            <View style={styles.sideColumn}>
              {sideNews.map((article, index) => (
                <Pressable key={article.id} style={[styles.sideStory, index === 1 && styles.sideStoryAlt]} onPress={() => openExternalLink(article.originalUrl)}>
                  {article.imageUrl ? (
                    <Image source={{ uri: article.imageUrl }} style={styles.sideImage} contentFit="cover" transition={200} />
                  ) : (
                    <View style={[styles.sideImage, styles.imagePlaceholder]}>
                      <Ionicons name="newspaper-outline" size={24} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={styles.sideContent}>
                    <Text style={styles.sideCategory}>{article.categoryName}</Text>
                    <Text style={styles.sideTitle} numberOfLines={3}>{article.title}</Text>
                    <Text style={styles.sideMeta}>{article.sourceName} · {formatDate(article.publishedAt)}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.newsEmpty}>
          <Ionicons name="newspaper-outline" size={34} color={COLORS.primary} />
          <Text style={styles.emptyTitle}>PRÓXIMAMENTE NOTICIAS</Text>
        </View>
      )}

      {latestNews.length > 0 && (
        <View style={styles.latestSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionIndex}>01</Text>
              <Text style={styles.sectionTitle}>Últimas noticias</Text>
            </View>
            <Link href="/actualidad" asChild>
              <Pressable style={styles.textLink}>
                <Text style={styles.textLinkLabel}>VER TODAS</Text>
                <Ionicons name="arrow-forward" size={15} color={COLORS.primary} />
              </Pressable>
            </Link>
          </View>
          <View style={[styles.latestGrid, !isDesktop && styles.latestGridMobile]}>
            {latestNews.map((article, index) => (
              <View key={article.id} style={[styles.latestItem, index === 0 && styles.latestFeature]}>
                <NewsCard article={article} variant={index === 0 ? 'horizontal' : 'vertical'} />
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.careersSection}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionIndex}>02</Text>
            <Text style={styles.sectionTitle}>Carreras que transforman</Text>
          </View>
          <Link href="/ingenierias" asChild>
            <Pressable style={styles.textLink}>
              <Text style={styles.textLinkLabel}>VER TODAS LAS CARRERAS</Text>
              <Ionicons name="arrow-forward" size={15} color={COLORS.primary} />
            </Pressable>
          </Link>
        </View>
        <View style={[styles.careersGrid, !isDesktop && styles.careersGridMobile]}>
          {featuredCareers.map((branch, index) => (
            <View key={branch.slug} style={[styles.careerItem, index === 0 && styles.careerItemLarge]}>
              <CategoryCard branch={branch} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.institutionSection}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionIndex}>03</Text>
            <Text style={styles.sectionTitle}>Instituciones argentinas</Text>
          </View>
        </View>
        <InstitutionLogoStrip institutions={featuredInstitutions} />
      </View>
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  heroLoading: { height: 420, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryDark },
  loadingText: { color: COLORS.white, marginTop: 12, fontWeight: '700' },
  heroSection: { marginBottom: SPACING.xl },
  issueLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 5, borderTopColor: COLORS.primary, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 10 },
  issueKicker: { color: COLORS.primary, fontSize: 11, fontWeight: '900', letterSpacing: 1.4 },
  issueDate: { color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase' },
  heroGrid: { flexDirection: 'row', gap: SPACING.sm, paddingTop: SPACING.sm, minHeight: 520 },
  heroGridMobile: { flexDirection: 'column' },
  leadStory: { flex: 1.55, minHeight: 520, position: 'relative', overflow: 'hidden', backgroundColor: COLORS.primaryDark },
  leadStoryMobile: { minHeight: 430 },
  leadImageWrap: { position: 'absolute', inset: 0 },
  leadImage: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primarySoft },
  leadOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: SPACING.lg, backgroundColor: 'rgba(16,35,63,0.92)' },
  leadCategory: { color: '#93C5FD', fontSize: 11, fontWeight: '900', letterSpacing: 1.2, marginBottom: 8, textTransform: 'uppercase' },
  leadTitle: { color: COLORS.white, fontSize: 32, lineHeight: 38, fontWeight: '900', maxWidth: 760 },
  leadMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  leadSource: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  leadMetaText: { color: '#CBD5E1', fontSize: 12 },
  sideColumn: { flex: 0.45, gap: SPACING.sm },
  sideStory: { flex: 1, flexDirection: 'row', backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, minHeight: 252 },
  sideStoryAlt: { backgroundColor: '#EFF6FF' },
  sideImage: { width: '42%', height: '100%' },
  sideContent: { flex: 1, justifyContent: 'center', padding: SPACING.md },
  sideCategory: { color: COLORS.primary, fontSize: 10, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 },
  sideTitle: { color: COLORS.primaryDark, fontSize: 16, lineHeight: 21, fontWeight: '800' },
  sideMeta: { color: COLORS.textLight, fontSize: 10, marginTop: 10 },
  newsEmpty: { height: 220, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primarySubtle, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.xl },
  emptyTitle: { marginTop: 10, color: COLORS.primaryDark, fontSize: 17, fontWeight: '900' },
  latestSection: { marginBottom: SPACING.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottomWidth: 3, borderBottomColor: COLORS.primaryDark, paddingBottom: 10, marginBottom: SPACING.md },
  sectionIndex: { color: COLORS.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 3 },
  sectionTitle: { color: COLORS.primaryDark, fontSize: 27, lineHeight: 32, fontWeight: '900', letterSpacing: -0.8 },
  textLink: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6 },
  textLinkLabel: { color: COLORS.primary, fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
  latestGrid: { flexDirection: 'row', alignItems: 'stretch', gap: SPACING.sm },
  latestGridMobile: { flexDirection: 'column' },
  latestItem: { flex: 1 },
  latestFeature: { flex: 1.6 },
  careersSection: { marginTop: SPACING.lg, marginBottom: SPACING.xl },
  careersGrid: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'stretch' },
  careersGridMobile: { flexDirection: 'column' },
  careerItem: { flex: 1 },
  careerItemLarge: { flex: 1.25 },
  institutionSection: { marginBottom: SPACING.sm },
});
