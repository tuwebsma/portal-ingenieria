import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { EngineeringBranch } from '@/types';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface CategoryCardProps {
  branch: EngineeringBranch;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ branch }) => {
  return (
    <Link href={`/ingenierias/${branch.slug}` as any} asChild>
      <Pressable style={styles.card}>
        <View style={styles.background}>
          {branch.bannerImage ? (
            <Image
              source={typeof branch.bannerImage === 'string' ? { uri: branch.bannerImage } : branch.bannerImage}
              style={styles.bannerImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={styles.placeholderImage} />
          )}
          <View style={styles.overlay} />
          <View style={styles.content}>
            <Text style={styles.name}>{branch.name}</Text>
            <View style={styles.exploreButton}>
              <Text style={styles.exploreText}>EXPLORAR</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: 340,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  background: {
    flex: 1,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.surfaceAlt,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#3F5C78',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(16,35,63,0.58)',
  },
  content: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  name: {
    maxWidth: 260,
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  exploreText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.white,
  },
});