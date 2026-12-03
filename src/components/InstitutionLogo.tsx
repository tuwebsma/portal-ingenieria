import React, { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/theme';
import { Institution } from '@/types';

interface InstitutionLogoProps {
  institution: Institution;
  style: StyleProp<ViewStyle>;
}

export const InstitutionLogo: React.FC<InstitutionLogoProps> = ({ institution, style }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [institution.logoUrl]);

  return (
    <View
      style={[
        styles.container,
        style,
        { backgroundColor: institution.logoBackgroundColor ?? COLORS.surfaceAlt },
      ]}
    >
      {institution.logoUrl && !failed ? (
        <Image
          source={{ uri: institution.logoUrl }}
          style={styles.image}
          contentFit="contain"
          transition={200}
          onError={() => setFailed(true)}
          accessibilityLabel={`Logo de ${institution.name}`}
        />
      ) : (
        <Text style={styles.fallback} numberOfLines={2}>
          {institution.acronym}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  fallback: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
    padding: 6,
  },
});
