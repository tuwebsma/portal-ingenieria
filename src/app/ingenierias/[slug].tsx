import { NewsCard } from '@/components/NewsCard';
import { PageContainer } from '@/components/PageContainer';
import { SectionTitle } from '@/components/SectionTitle';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { ENGINEERING_BRANCHES } from '@/data/engineering';
import { useConicetNews } from '@/hooks/useConicetNews';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export default function EngineeringDetailPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 620 && width < 960;
  const [slideIndex, setSlideIndex] = useState(0);
  const { articles } = useConicetNews();

  const branch = ENGINEERING_BRANCHES.find((b) => b.slug === slug);

  const player = useVideoPlayer(branch?.bannerVideo ?? null, (p) => {
    p.loop = true;
    p.muted = true;
  });

  useEffect(() => {
    if (!branch?.bannerVideo) {
      player.pause();
      return;
    }

    player.replace(branch.bannerVideo);
    player.loop = true;
    player.muted = true;
    player.play();
  }, [branch?.bannerVideo, player]);

  // Carrusel con la imagen principal de la carrera + imágenes locales de apoyo
  const extraCarouselImages: Record<string, any[]> = {
    'ingenieria-en-agrimensura': [
      require('../../../assets/images/ingenierias/agrimensura.jpeg'),
      require('../../../assets/images/ingenierias/agrimensura (2).jpeg'),
      require('../../../assets/images/ingenierias/agrimensura (3).jpeg'),
    ],
    'ingenieria-en-alimentos': [
      require('../../../assets/images/ingenierias/alimentos.jpeg'),
      require('../../../assets/images/ingenierias/alimentos (2).jpeg'),
      require('../../../assets/images/ingenierias/alimentos (3).jpeg'),
    ],
    'ingenieria-industrial': [
      require('../../../assets/images/ingenierias/industrial.jpeg'),
      require('../../../assets/images/ingenierias/industrial (2).jpeg'),
      require('../../../assets/images/ingenierias/industrial (3).jpeg'),
    ],
  };

  const carouselImages = branch
    ? [branch.bannerImage, ...(extraCarouselImages[branch.slug] ?? [])].filter(Boolean)
    : [];

  useEffect(() => {
    setSlideIndex(0);
  }, [slug]);

  useEffect(() => {
    if (branch?.bannerVideo || branch?.bannerGif || carouselImages.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [branch?.bannerVideo, branch?.bannerGif, carouselImages.length]);

  if (!branch) {
    return (
      <PageContainer>
        <View style={styles.notFound}>
          <Text style={styles.branchTitle}>Carrera no encontrada</Text>
          <Text style={styles.branchSubtitle}>
            La ruta solicitada no corresponde a una carrera de este directorio.
          </Text>
          <Link href="/ingenierias" asChild>
            <Pressable style={styles.backButton}>
              <Ionicons name="arrow-back" size={16} color={COLORS.white} />
              <Text style={styles.backButtonText}>Volver a Ingenierías</Text>
            </Pressable>
          </Link>
        </View>
      </PageContainer>
    );
  }

  const keywordsByCareer: Record<string, string[]> = {
    'bioingenieria': ['medicina', 'médica', 'médico', 'salud', 'biología', 'biologica', 'cáncer', 'cancer', 'biomédica', 'neuronal', 'célula', 'genética'],
    'ingenieria-civil': ['infraestructura', 'civil', 'puente', 'vial', 'construcción', 'construccion', 'obra', 'estructura', 'transporte', 'hídrica', 'hormigón'],
    'ingenieria-mecanica': ['máquina', 'maquina', 'mecánica', 'mecanica', 'manufactura', 'motor', 'turbina', 'robótica', 'robotica', 'satélite', 'invap'],
    'ingenieria-en-agrimensura': ['geodesia', 'catastro', 'cartografía', 'cartografia', 'observación de la tierra', 'satélite', 'satelite', 'suelo', 'territorio'],
    'ingenieria-industrial': ['producción', 'produccion', 'industria', 'manufactura', 'logística', 'logistica', 'proceso', 'convenio', 'pyme'],
    'ingenieria-naval': ['naval', 'barco', 'buque', 'marino', 'marina', 'puerto', 'oceánico', 'oceanico', 'submarina', 'mar'],
    'ingenieria-en-energia-electrica': ['energía', 'energia', 'eléctrica', 'electrica', 'reactor', 'nuclear', 'eléctrico', 'electrico', 'solar', 'eólica', 'batería'],
    'ingenieria-quimica': ['química', 'quimica', 'material', 'litio', 'batería', 'bateria', 'procesos', 'molécula', 'catalizador'],
    'ingenieria-electronica': ['electrónica', 'electronica', 'electrónico', 'electronico', 'circuito', 'sensor', 'telecomunicaciones', 'radar', 'memoria'],
    'licenciatura-en-analisis-de-sistemas': ['software', 'computación', 'computacion', 'datos', 'informática', 'informatica', 'sistemas', 'plataforma', 'digital'],
    'ingenieria-informatica': ['software', 'computación', 'computacion', 'datos', 'informática', 'informatica', 'inteligencia artificial', 'sistemas', 'plataforma', 'digital'],
    'ingenieria-en-alimentos': ['alimento', 'alimentaria', 'nutrición', 'nutricion', 'agroalimentaria', 'cultivo', 'agroindustria'],
    'ingenieria-en-petroleo': ['petróleo', 'petroleo', 'pozo', 'hidrocarburo', 'energía', 'energia', 'gas', 'yacimiento'],
  };

  const keywords = keywordsByCareer[branch.slug] ?? [];
  const relatedNews = articles
    .filter((article) => {
      if (article.category === branch.slug) return true;
      const haystack = `${article.title} ${article.summary} ${article.categoryName}`.toLowerCase();
      return keywords.some((keyword) => haystack.includes(keyword));
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 8);

  const currentImage = carouselImages[slideIndex];

  return (
    <PageContainer>
      {/* Breadcrumb */}
      <View style={styles.breadcrumbRow}>
        <Link href="/" asChild>
          <Pressable style={styles.breadcrumbLink}>
            <Text style={styles.breadcrumbText}>Inicio</Text>
          </Pressable>
        </Link>
        <Ionicons name="chevron-forward" size={12} color={COLORS.textLight} />
        <Link href="/ingenierias" asChild>
          <Pressable style={styles.breadcrumbLink}>
            <Text style={styles.breadcrumbText}>Ingenierías</Text>
          </Pressable>
        </Link>
        <Ionicons name="chevron-forward" size={12} color={COLORS.textLight} />
        <Text style={styles.breadcrumbCurrent}>{branch.name}</Text>
      </View>

      {/* Banner superior con video, GIF o carrusel automático sin puntitos */}
      <View style={styles.heroFullBanner}>
        {branch.bannerVideo ? (
          <VideoView
            player={player}
            style={styles.heroBannerImage}
            contentFit="cover"
            nativeControls={false}
          />
        ) : branch.bannerGif ? (
          <Image
            source={branch.bannerGif}
            style={styles.heroBannerImage}
            contentFit="cover"
          />
        ) : currentImage ? (
          <Image
            source={typeof currentImage === 'string' ? { uri: currentImage } : currentImage}
            style={styles.heroBannerImage}
            contentFit="cover"
            transition={450}
          />
        ) : (
          <View style={styles.heroPlaceholder}>
            <Ionicons name={branch.icon as any} size={56} color={COLORS.primary} />
          </View>
        )}

        <View style={styles.heroBottomBar}>
          <View style={styles.iconCircle}>
            <Ionicons name={branch.icon as any} size={24} color={COLORS.white} />
          </View>
          <View style={styles.heroTitleTexts}>
            <Text style={styles.kicker}>{branch.knowledgeArea}</Text>
            <Text style={styles.branchTitle}>{branch.name}</Text>
          </View>
        </View>
      </View>

      {/* Layout Principal: Descripción ancha + Sidebar compacto a la derecha */}
      <View style={[styles.mainLayout, isDesktop && styles.mainLayoutRow]}>
        <View style={styles.mainContent}>
          <View style={styles.cardSection}>
            <Text style={styles.sectionHeader}>Sobre la carrera</Text>
            {branch.fullDescription.split('\n\n').map((paragraph, index) => (
              <Text key={index} style={styles.bodyParagraph}>
                {paragraph}
              </Text>
            ))}
          </View>
        </View>

        <View style={[styles.sidebar, !isDesktop && styles.sidebarFull]}>
          <View style={styles.sidebarCard}>
            <Text style={styles.sidebarTitle}>Otras Especialidades</Text>
            {ENGINEERING_BRANCHES.filter((b) => b.slug !== branch.slug).slice(0, 6).map((other) => (
              <Link key={other.slug} href={`/ingenierias/${other.slug}` as any} asChild>
                <Pressable style={styles.otherBranchItem}>
                  <Ionicons name={other.icon as any} size={15} color={COLORS.primary} />
                  <Text style={styles.otherBranchText} numberOfLines={1}>
                    {other.name}
                  </Text>
                </Pressable>
              </Link>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.relatedSection}>
        <SectionTitle
          title="Noticias relacionadas"
          subtitle={`Artículos vinculados de manera verificable a ${branch.name}`}
          viewAllLink="/actualidad"
        />
        {relatedNews.length > 0 ? (
          <View
            style={[
              styles.grid,
              isDesktop ? styles.grid4Cols : isTablet ? styles.grid2Cols : styles.grid1Col,
            ]}
          >
            {relatedNews.map((article) => (
              <NewsCard key={article.id} article={article} variant="vertical" />
            ))}
          </View>
        ) : (
          <View style={styles.newsEmpty}>
            <Text style={styles.newsEmptyText}>PRÓXIMAMENTE NOTICIAS</Text>
          </View>
        )}
      </View>
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  notFound: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
  },
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
    flexWrap: 'wrap',
  },
  breadcrumbLink: {
    paddingVertical: 2,
  },
  breadcrumbText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  breadcrumbCurrent: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  heroFullBanner: {
    height: 440,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.primaryDark,
    marginBottom: SPACING.xl,
    overflow: 'hidden',
  },
  heroBannerImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
  },
  heroBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
  },
  heroTitleTexts: {
    flex: 1,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    color: '#93C5FD',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  branchTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  branchSubtitle: {
    fontSize: 15,
    color: '#CBD5E1',
    lineHeight: 22,
  },
  mainLayout: {
    gap: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  mainLayoutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mainContent: {
    flex: 2.6,
  },
  sidebar: {
    flex: 0.75,
    minWidth: 230,
    maxWidth: 270,
  },
  sidebarFull: {
    width: '100%',
    maxWidth: '100%',
  },
  cardSection: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 14,
  },
  bodyParagraph: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 25,
    marginBottom: 14,
  },
  sidebarCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sidebarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 10,
  },
  otherBranchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  otherBranchText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
  },
  relatedSection: {
    marginTop: SPACING.lg,
  },
  newsEmpty: {
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  newsEmptyText: {
    color: COLORS.primaryDark,
    fontSize: 16,
    fontWeight: '800',
  },
  grid: {
    justifyContent: 'flex-start',
    gap: '1.6%' as any,
    rowGap: SPACING.md,
  },
  grid1Col: {
    flexDirection: 'column',
  },
  grid2Cols: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  grid4Cols: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});