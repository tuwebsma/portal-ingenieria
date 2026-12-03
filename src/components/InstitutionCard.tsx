import { InstitutionLogo } from '@/components/InstitutionLogo';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { openExternalLink } from '@/lib/utils';
import { Institution } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

interface InstitutionCardProps {
  institution: Institution;
}

export const InstitutionCard: React.FC<InstitutionCardProps> = ({ institution }) => {
  const [flipped, setFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(flipAnim, {
      toValue: flipped ? 180 : 0,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [flipped, flipAnim]);

  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontBg = institution.logoBackgroundColor ?? COLORS.white;

  // Eventos nativos de mouse en web para que no se dé vuelta al pasar sobre el botón
  const webHoverProps =
    Platform.OS === 'web'
      ? {
          onMouseEnter: () => setFlipped(true),
          onMouseLeave: () => setFlipped(false),
        }
      : {};

  return (
    <View style={styles.cardWrapper} {...webHoverProps}>
      {/* CARA FRONTAL: Logo grande y centrado */}
      <Animated.View
        pointerEvents={flipped ? 'none' : 'auto'}
        style={[
          styles.face,
          styles.frontFace,
          {
            backgroundColor: frontBg,
            transform: [{ perspective: 1000 }, { rotateY: frontRotateY }],
          },
        ]}
      >
        <Pressable
          style={styles.fullPress}
          onPress={() => setFlipped(true)}
          accessibilityLabel={`Ver detalles de ${institution.name}`}
        >
          <InstitutionLogo
            institution={institution}
            style={styles.logo}
            transparentBg
          />
        </Pressable>
      </Animated.View>

      {/* CARA TRASERA: Información + Botón Sitio oficial */}
      <Animated.View
        pointerEvents={flipped ? 'auto' : 'none'}
        style={[
          styles.face,
          styles.backFace,
          {
            transform: [{ perspective: 1000 }, { rotateY: backRotateY }],
          },
        ]}
      >
        <View style={styles.backContent}>
          <View style={styles.backHeader}>
            <Text style={styles.acronym}>{institution.acronym}</Text>
            {Platform.OS !== 'web' && (
              <Pressable onPress={() => setFlipped(false)} hitSlop={8}>
                <Ionicons name="close" size={18} color={COLORS.textMuted} />
              </Pressable>
            )}
          </View>

          <Text style={styles.name} numberOfLines={2}>
            {institution.name}
          </Text>

          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.primary} />
            <Text style={styles.locationText} numberOfLines={1}>
              {institution.city}
            </Text>
          </View>

          <Text style={styles.description} numberOfLines={4}>
            {institution.description}
          </Text>
        </View>

        <Pressable
          style={({ hovered }: any) => [
            styles.websiteButton,
            hovered && styles.websiteButtonHovered,
          ]}
          onPress={() => openExternalLink(institution.websiteUrl)}
          accessibilityLabel={`Visitar sitio oficial de ${institution.name}`}
        >
          <Text style={styles.websiteButtonText}>Sitio oficial</Text>
          <Ionicons name="open-outline" size={14} color={COLORS.white} />
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: '100%',
    height: 280,
    marginBottom: SPACING.md,
    position: 'relative',
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backfaceVisibility: 'hidden',
    ...SHADOWS.card,
  },
  frontFace: {
    overflow: 'hidden',
  },
  fullPress: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  logo: {
    width: '72%',
    height: 110,
  },
  backFace: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    borderTopWidth: 4,
    borderTopColor: COLORS.primary,
  },
  backContent: {
    flex: 1,
  },
  backHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  acronym: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 21,
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  description: {
    fontSize: 12.5,
    color: COLORS.text,
    lineHeight: 18,
  },
  websiteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  websiteButtonHovered: {
    backgroundColor: COLORS.primaryDark,
  },
  websiteButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
});