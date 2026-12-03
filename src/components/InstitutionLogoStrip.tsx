import { InstitutionLogo } from '@/components/InstitutionLogo';
import { openExternalLink } from '@/lib/utils';
import { Institution } from '@/types';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

interface InstitutionLogoStripProps {
  institutions: Institution[];
}

const ITEM_WIDTH = 150;
const ITEM_GAP = 36;

export const InstitutionLogoStrip: React.FC<InstitutionLogoStripProps> = ({ institutions }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const totalSetWidth = institutions.length * (ITEM_WIDTH + ITEM_GAP);

  useEffect(() => {
    if (institutions.length === 0) return;

    translateX.setValue(0);
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -totalSetWidth,
        duration: institutions.length * 3200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();
    return () => animation.stop();
  }, [institutions.length, totalSetWidth, translateX]);

  if (institutions.length === 0) return null;

  const loopedInstitutions = [...institutions, ...institutions];

  return (
    <View style={styles.stripContainer}>
      <Animated.View
        style={[
          styles.track,
          { transform: [{ translateX }] },
        ]}
      >
        {loopedInstitutions.map((institution, index) => (
          <Pressable
            key={`${institution.slug}-${index}`}
            style={({ hovered }: any) => [
              styles.logoItem,
              hovered && styles.logoItemHovered,
            ]}
            onPress={() => openExternalLink(institution.websiteUrl)}
            accessibilityLabel={`Visitar sitio oficial de ${institution.name}`}
          >
            <InstitutionLogo
              institution={institution}
              style={styles.logo}
              transparentBg
            />
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  stripContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    paddingVertical: 28,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ITEM_GAP,
  },
  logoItem: {
    width: ITEM_WIDTH,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.88,
  },
  logoItemHovered: {
    opacity: 1,
    transform: [{ scale: 1.06 }],
  },
  logo: {
    width: 145,
    height: 44,
  },
});