import { CategoryCard } from '@/components/CategoryCard';
import { InstitutionLogoStrip } from '@/components/InstitutionLogoStrip';
import { NewsBentoSection } from '@/components/NewsBentoSection';
import { PageContainer } from '@/components/PageContainer';
import { COLORS, SPACING } from '@/constants/theme';
import { ENGINEERING_BRANCHES } from '@/data/engineering';
import { INSTITUTIONS } from '@/data/institutions';
import { useConicetNews } from '@/hooks/useConicetNews';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const { articles } = useConicetNews();

  const featuredCareers = ENGINEERING_BRANCHES.filter((branch) =>
    ['ingenieria-civil', 'ingenieria-electronica', 'ingenieria-mecanica', 'ingenieria-informatica'].includes(branch.slug)
  ).slice(0, 4);

  const featuredInstitutions = INSTITUTIONS.filter((institution) =>
    institution.country?.includes('Argentina')
  );

  return (
    <PageContainer>
      {/* 01. Portada y Noticias (CONICET - 1 grande + 2 apiladas + 4 abajo) */}
      <View style={styles.heroSection}>
        <View style={styles.issueLine}>
          <Text style={styles.issueKicker}>PORTADA · EDICIÓN DIGITAL</Text>
          <View style={styles.issueRight}>
            <Text style={styles.issueDate}>
              {new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}
            </Text>
            <Link href="/actualidad" asChild>
              <Pressable style={styles.textLink}>
                <Text style={styles.textLinkLabel}>VER TODAS</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
              </Pressable>
            </Link>
          </View>
        </View>

        <View style={styles.bentoWrapper}>
          <NewsBentoSection articles={articles} />
        </View>
      </View>

      {/* 02. Carreras que transforman */}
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

      {/* 03. Instituciones argentinas */}
      <View style={styles.institutionSection}>
        <Text style={[styles.sectionTitle, styles.centeredTitle]}>
          Instituciones argentinas
        </Text>
        <View style={styles.rightLinkRow}>
          <Link href="/instituciones" asChild>
            <Pressable style={styles.textLink}>
              <Text style={styles.textLinkLabel}>VER TODAS LAS INSTITUCIONES</Text>
              <Ionicons name="arrow-forward" size={15} color={COLORS.primary} />
            </Pressable>
          </Link>
        </View>
        <InstitutionLogoStrip institutions={featuredInstitutions} />
      </View>
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    marginBottom: SPACING.xl,
  },
  issueLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 5,
    borderTopColor: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  issueKicker: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  issueRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  issueDate: {
    color: COLORS.textMuted,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  bentoWrapper: {
    paddingTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryDark,
    paddingBottom: 10,
    marginBottom: SPACING.md,
  },
  sectionIndex: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginBottom: 3,
  },
  sectionTitle: {
    color: COLORS.primaryDark,
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  textLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  textLinkLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  careersSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  careersGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'stretch',
  },
  careersGridMobile: {
    flexDirection: 'column',
  },
  careerItem: {
    flex: 1,
  },
  careerItemLarge: {
    flex: 1.25,
  },
  institutionSection: {
    marginBottom: SPACING.sm,
  },
  centeredTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
  rightLinkRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: SPACING.sm,
  },
});