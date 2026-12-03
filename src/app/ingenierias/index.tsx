import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { PageContainer } from '@/components/PageContainer';
import { CategoryCard } from '@/components/CategoryCard';
import { SPACING } from '@/constants/theme';
import { ENGINEERING_BRANCHES } from '@/data/engineering';

export default function IngenieriasScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const isTablet = width >= 600 && width < 900;

  return (
    <PageContainer>
      <View style={[styles.grid, isDesktop ? styles.grid3Cols : isTablet ? styles.grid2Cols : styles.grid1Col]}>
        {ENGINEERING_BRANCHES.map((branch) => (
          <View
            key={branch.slug}
            style={[
              styles.branchTile,
              { width: isDesktop ? '31.5%' : isTablet ? '48%' : '100%' },
            ]}
          >
            <CategoryCard branch={branch} />
          </View>
        ))}
      </View>
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  grid: {
    display: 'flex',
    gap: SPACING.md,
  },
  grid1Col: {
    flexDirection: 'column',
  },
  grid2Cols: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  grid3Cols: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  branchTile: {
    flexGrow: 0,
    flexShrink: 0,
  },
});
