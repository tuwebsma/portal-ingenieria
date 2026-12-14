import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { openExternalLink } from '@/lib/utils';
import { NewsArticle } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

interface NewsBentoSectionProps {
  articles: NewsArticle[];
}

const getImageSource = (imageUrl: string | any) => {
  if (!imageUrl) return null;
  return typeof imageUrl === 'string' ? { uri: imageUrl } : imageUrl;
};

const formatCleanDate = (dateStr: string) => {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const NewsBentoSection: React.FC<NewsBentoSectionProps> = ({ articles }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 600 && width < 960;

  // Filtramos solo CONICET y ordenamos de más reciente a más antigua
  const conicetArticles = [...articles]
    .filter((a) => a.sourceName?.toUpperCase().includes('CONICET'))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 7);

  if (conicetArticles.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>PRÓXIMAMENTE NOTICIAS</Text>
      </View>
    );
  }

  const mainArticle = conicetArticles[0];
  const sideArticles = conicetArticles.slice(1, 3);
  const bottomArticles = conicetArticles.slice(3, 7);

  const mainImg = getImageSource(mainArticle.imageUrl);

  return (
    <View style={styles.container}>
      {/* FILA SUPERIOR: 1 Grande a la izquierda + 2 Apiladas a la derecha */}
      <View style={[styles.topRow, !isDesktop && styles.topRowMobile]}>
        {/* Noticia Principal (#1) */}
        <Pressable
          style={[styles.mainCard, isDesktop && styles.mainCardDesktop]}
          onPress={() => openExternalLink(mainArticle.originalUrl)}
        >
          <View style={styles.mainImageWrap}>
            {mainImg ? (
              <Image source={mainImg} style={styles.coverImage} contentFit="cover" />
            ) : (
              <View style={[styles.coverImage, styles.placeholderBg]}>
                <Ionicons name="newspaper-outline" size={44} color={COLORS.primary} />
              </View>
            )}
            <View style={styles.sourceBadge}>
              <Text style={styles.sourceBadgeText}>{mainArticle.sourceName}</Text>
            </View>
          </View>

          <View style={styles.mainBody}>
            <View style={styles.metaRow}>
              <Text style={styles.sourceSmall}>{mainArticle.sourceName}</Text>
              <Text style={styles.dot}>•</Text>
              <Text style={styles.dateLabel}>{formatCleanDate(mainArticle.publishedAt)}</Text>
            </View>
            <Text style={styles.mainTitle} numberOfLines={3}>
              {mainArticle.title}
            </Text>
          </View>
        </Pressable>

        {/* 2 Noticias Apiladas a la derecha (#2 y #3) */}
        {sideArticles.length > 0 && (
          <View style={[styles.sideCol, isDesktop && styles.sideColDesktop]}>
            {sideArticles.map((art) => {
              const sideImg = getImageSource(art.imageUrl);
              return (
                <Pressable
                  key={art.id}
                  style={styles.sideCard}
                  onPress={() => openExternalLink(art.originalUrl)}
                >
                  <View style={styles.sideImageWrap}>
                    {sideImg ? (
                      <Image source={sideImg} style={styles.coverImage} contentFit="cover" />
                    ) : (
                      <View style={[styles.coverImage, styles.placeholderBg]}>
                        <Ionicons name="newspaper-outline" size={26} color={COLORS.primary} />
                      </View>
                    )}
                  </View>
                  <View style={styles.sideBody}>
                    <View style={styles.metaRow}>
                      <Text style={styles.sourceSmall}>{art.sourceName}</Text>
                      <Text style={styles.dot}>•</Text>
                      <Text style={styles.dateLabel}>{formatCleanDate(art.publishedAt)}</Text>
                    </View>
                    <Text style={styles.sideTitle} numberOfLines={3}>
                      {art.title}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* FILA INFERIOR: 4 Tarjetas iguales (#4, #5, #6 y #7) */}
      {bottomArticles.length > 0 && (
        <View style={styles.bottomGrid}>
          {bottomArticles.map((art) => {
            const bottomImg = getImageSource(art.imageUrl);
            return (
              <Pressable
                key={art.id}
                style={[
                  styles.bottomCard,
                  { width: isDesktop ? '23.8%' : isTablet ? '48.5%' : '100%' },
                ]}
                onPress={() => openExternalLink(art.originalUrl)}
              >
                <View style={styles.bottomImageWrap}>
                  {bottomImg ? (
                    <Image source={bottomImg} style={styles.coverImage} contentFit="cover" />
                  ) : (
                    <View style={[styles.coverImage, styles.placeholderBg]}>
                      <Ionicons name="newspaper-outline" size={28} color={COLORS.primary} />
                    </View>
                  )}
                </View>

                <View style={styles.bottomBody}>
                  <View style={styles.metaRow}>
                    <Text style={styles.sourceSmall}>{art.sourceName}</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.dateLabel}>{formatCleanDate(art.publishedAt)}</Text>
                  </View>
                  <Text style={styles.bottomTitle} numberOfLines={3}>
                    {art.title}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  emptyBox: {
    minHeight: 160,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  topRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'stretch',
  },
  topRowMobile: {
    flexDirection: 'column',
  },
  mainCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  mainCardDesktop: {
    flex: 1.85,
  },
  mainImageWrap: {
    height: 330,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.surfaceAlt,
  },
  mainBody: {
    padding: SPACING.lg,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primaryDark,
    lineHeight: 29,
    letterSpacing: -0.4,
  },
  sideCol: {
    gap: SPACING.md,
  },
  sideColDesktop: {
    flex: 1,
  },
  sideCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  sideImageWrap: {
    height: 135,
    width: '100%',
    backgroundColor: COLORS.surfaceAlt,
  },
  sideBody: {
    padding: SPACING.md,
    justifyContent: 'center',
  },
  sideTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 20,
  },
  bottomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  bottomCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  bottomImageWrap: {
    height: 150,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.surfaceAlt,
  },
  bottomBody: {
    padding: SPACING.md,
  },
  bottomTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 19,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBg: {
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  sourceBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  sourceSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  dot: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  dateLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
});