import React from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, SHADOWS } from '@/constants/theme';
import { Institution } from '@/types';
import { openExternalLink } from '@/lib/utils';
import { InstitutionLogo } from '@/components/InstitutionLogo';

interface InstitutionCardProps {
  institution: Institution;
}

export const InstitutionCard: React.FC<InstitutionCardProps> = ({ institution }) => {
  const { width } = useWindowDimensions();
  const logoWidth = width >= 1200 ? 110 : width >= 600 ? 120 : 100;

  return (
    <View style={styles.card}>
      <InstitutionLogo
        institution={institution}
        style={[styles.logo, { width: logoWidth }]}
      />
      <View style={styles.infoColumn}>
        <Text style={styles.name} numberOfLines={2}>{institution.name}</Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={COLORS.primary} />
          <Text style={styles.locationText} numberOfLines={2}>{institution.city}</Text>
        </View>
        <Text style={styles.description} numberOfLines={3}>{institution.description}</Text>
        <Pressable
          style={styles.websiteButton}
          onPress={() => openExternalLink(institution.websiteUrl)}
          accessibilityLabel={`Visitar sitio oficial de ${institution.name}`}
        >
          <Text style={styles.websiteButtonText}>Sitio oficial</Text>
          <Ionicons name="open-outline" size={14} color={COLORS.primary} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: 250,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  logo: {
    height: 132,
    flexShrink: 0,
    borderRadius: RADIUS.sm,
    marginRight: SPACING.md,
    padding: 6,
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 20,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.textMuted,
  },
  description: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
    marginTop: 6,
    marginBottom: 8,
  },
  websiteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  websiteButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
