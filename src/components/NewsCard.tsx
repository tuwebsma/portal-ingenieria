import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { openExternalLink } from '@/lib/utils';
import { NewsArticle } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'vertical' | 'horizontal' | 'compact';
}

const formatCleanDate = (dateStr: string) => {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const NewsCard: React.FC<NewsCardProps> = ({ article, variant = 'vertical' }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 620 && width < 960;

  const imgSource = article.imageUrl
    ? typeof article.imageUrl === 'string'
      ? { uri: article.imageUrl }
      : article.imageUrl
    : null;

  if (variant === 'compact') {
    return (
      <Pressable style={styles.compactCard} onPress={() => openExternalLink(article.originalUrl)}>
        {imgSource ? (
          <Image source={imgSource} style={styles.compactImage} contentFit="cover" />
        ) : (
          <View style={[styles.compactImage, styles.imagePlaceholder]}>
            <Ionicons name="newspaper-outline" size={18} color={COLORS.primary} />
          </View>
        )}
        <View style={styles.compactContent}>
          <Text style={styles.compactTitle} numberOfLines={2}>
            {article.title}
          </Text>
          <Text style={styles.metaText}>
            {article.sourceName} • {formatCleanDate(article.publishedAt)}
          </Text>
        </View>
      </Pressable>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Pressable style={styles.horizontalCard} onPress={() => openExternalLink(article.originalUrl)}>
        {imgSource ? (
          <Image source={imgSource} style={styles.horizontalImage} contentFit="cover" />
        ) : (
          <View style={[styles.horizontalImage, styles.imagePlaceholder]}>
            <Ionicons name="newspaper-outline" size={28} color={COLORS.primary} />
          </View>
        )}
        <View style={styles.horizontalContent}>
          <View style={styles.cardMetaRow}>
            <Text style={styles.cardSource}>{article.sourceName}</Text>
            <Text style={styles.cardDot}>•</Text>
            <Text style={styles.cardDate}>{formatCleanDate(article.publishedAt)}</Text>
          </View>
          <Text style={styles.horizontalTitle} numberOfLines={3}>
            {article.title}
          </Text>
        </View>
      </Pressable>
    );
  }

  // Default: Mismo diseño y tamaño que en Noticias (4 columnas en escritorio)
  const cardWidth = isDesktop ? '23.8%' : isTablet ? '49%' : '100%';

  return (
    <Pressable
      style={[styles.equalCard, { width: cardWidth }]}
      onPress={() => openExternalLink(article.originalUrl)}
    >
      <View style={styles.cardImageWrap}>
        {imgSource ? (
          <Image source={imgSource} style={styles.cardImage} contentFit="cover" />
        ) : (
          <View style={[styles.cardImage, styles.imagePlaceholder]}>
            <Ionicons name="newspaper-outline" size={32} color={COLORS.primary} />
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardMetaRow}>
          <Text style={styles.cardSource}>{article.sourceName}</Text>
          <Text style={styles.cardDot}>•</Text>
          <Text style={styles.cardDate}>{formatCleanDate(article.publishedAt)}</Text>
        </View>

        <Text style={styles.cardTitle} numberOfLines={3}>
          {article.title}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
  },

  // Tarjeta estándar uniforme (idéntica a Noticias)
  equalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    height: 295,
    ...SHADOWS.card,
  },
  cardImageWrap: {
    width: '100%',
    height: 165,
    backgroundColor: COLORS.surfaceAlt,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'flex-start',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  cardSource: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardDot: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  cardDate: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 19,
  },

  // Horizontal card
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  horizontalImage: {
    width: 220,
    height: '100%',
    minHeight: 140,
  },
  horizontalContent: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'center',
  },
  horizontalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 22,
  },

  // Compact card
  compactCard: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  compactImage: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
  },
  compactContent: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 17,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 11,
    color: COLORS.textLight,
  },
});