import { InstitutionCard } from '@/components/InstitutionCard';
import { PageContainer } from '@/components/PageContainer';
import { SearchBar } from '@/components/SearchBar';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { INSTITUTIONS } from '@/data/institutions';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export default function InstitucionesScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1200;
  const isTablet = width >= 600 && width < 1200;
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInstitutions = useMemo(() => {
    if (!searchQuery.trim()) return INSTITUTIONS;

    const q = searchQuery.toLowerCase().trim();
    return INSTITUTIONS.filter((inst) => {
      const inName = inst.name.toLowerCase().includes(q);
      const inAcronym = inst.acronym.toLowerCase().includes(q);
      const inCity = inst.city.toLowerCase().includes(q);
      const inFocus = inst.focusAreas.some((fa) => fa.toLowerCase().includes(q));
      const inProjects = inst.flagshipProjects.some((fp) => fp.toLowerCase().includes(q));
      return inName || inAcronym || inCity || inFocus || inProjects;
    });
  }, [searchQuery]);

  return (
    <PageContainer>
      {/* Cabecera editorial compacta */}
      <View style={[styles.headerRow, !isDesktop && !isTablet && styles.headerRowMobile]}>
        <View style={styles.titleBlock}>
          <View style={styles.titleLine}>
            <Text style={styles.title}>Instituciones</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{filteredInstitutions.length}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>
            Organismos, agencias espaciales y centros de I+D en ingeniería y tecnología.
          </Text>
        </View>

        <View style={[styles.searchWrapper, !isDesktop && !isTablet && styles.searchWrapperMobile]}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar por nombre, sigla o área..."
          />
        </View>
      </View>

      {/* Grilla de tarjetas */}
      <View style={styles.grid}>
        {filteredInstitutions.map((inst) => (
          <View
            key={inst.slug}
            style={[
              styles.institutionTile,
              { width: isDesktop ? '32%' : isTablet ? '48%' : '100%' },
            ]}
          >
            <InstitutionCard institution={inst} />
          </View>
        ))}
      </View>

      {filteredInstitutions.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No se encontraron instituciones</Text>
          <Text style={styles.emptyText}>
            No hay resultados para "{searchQuery}".
          </Text>
          <Pressable style={styles.resetButton} onPress={() => setSearchQuery('')}>
            <Text style={styles.resetButtonText}>Limpiar búsqueda</Text>
          </Pressable>
        </View>
      )}
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: SPACING.lg,
    paddingBottom: SPACING.md,
    marginBottom: SPACING.xl,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primaryDark,
  },
  headerRowMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  titleBlock: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primaryDark,
    letterSpacing: -0.6,
  },
  countBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full ?? 999,
  },
  countText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  searchWrapper: {
    width: 340,
  },
  searchWrapperMobile: {
    width: '100%',
  },
  grid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  institutionTile: {
    flexGrow: 0,
    flexShrink: 0,
  },
  emptyState: {
    backgroundColor: COLORS.white,
    padding: SPACING.xxl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 14,
  },
  resetButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
  },
  resetButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});