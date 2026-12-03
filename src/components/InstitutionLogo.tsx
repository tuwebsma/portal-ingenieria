import { COLORS } from '@/constants/theme';
import { Institution } from '@/types';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

interface InstitutionLogoProps {
  institution: Institution;
  style?: StyleProp<ViewStyle>;
  transparentBg?: boolean;
}

export const InstitutionLogo: React.FC<InstitutionLogoProps> = ({
  institution,
  style,
  transparentBg = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [institution.logoUrl]);

  return (
    <View
      style={[
        styles.container,
        style,
        !transparentBg && { backgroundColor: institution.logoBackgroundColor ?? COLORS.surfaceAlt },
      ]}
    >
      {institution.logoUrl && !failed ? (
        <Image
          source={typeof institution.logoUrl === 'string' ? { uri: institution.logoUrl } : institution.logoUrl}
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
    width: '100%',
    height: '100%',
  },
  fallback: {
    color: COLORS.primaryDark,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});