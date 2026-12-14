import { PageContainer } from '@/components/PageContainer';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { useConicetNews } from '@/hooks/useConicetNews';
import { openExternalLink } from '@/lib/utils';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

type DateRangeOption = 'all' | 'week' | 'month' | 'year' | 'custom';

const DATE_LABELS: Record<DateRangeOption, string> = {
  all: 'Todas',
  week: 'Última semana',
  month: 'Último mes',
  year: 'Último año',
  custom: 'Personalizado',
};

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAYS_ES = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

const formatCleanDate = (dateStr: string) => {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const formatDateObj = (date: Date | null) => {
  if (!date) return 'Seleccionar';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const isSameDay = (a: Date | null, b: Date | null) => {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

interface CalendarPickerProps {
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
}

const InlineCalendarPicker: React.FC<CalendarPickerProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const baseDate = selectedDate ?? new Date();
  const [viewYear, setViewYear] = useState(baseDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(baseDate.getMonth());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(viewYear, viewMonth, day));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  return (
    <View style={styles.calendarPopover}>
      <View style={styles.calendarHeader}>
        <Pressable style={styles.calNavBtn} onPress={handlePrevMonth}>
          <Ionicons name="chevron-back" size={16} color={COLORS.primaryDark} />
        </Pressable>
        <Text style={styles.calMonthTitle}>
          {MONTHS_ES[viewMonth]} {viewYear}
        </Text>
        <Pressable style={styles.calNavBtn} onPress={handleNextMonth}>
          <Ionicons name="chevron-forward" size={16} color={COLORS.primaryDark} />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS_ES.map((w) => (
          <Text key={w} style={styles.weekDayText}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {calendarDays.map((dayDate, idx) => {
          if (!dayDate) {
            return <View key={`empty-${idx}`} style={styles.dayCell} />;
          }
          const selected = isSameDay(dayDate, selectedDate);
          return (
            <Pressable
              key={dayDate.toISOString()}
              style={[styles.dayCell, selected && styles.dayCellSelected]}
              onPress={() => onSelectDate(dayDate)}
            >
              <Text style={[styles.dayText, selected && styles.dayTextSelected]}>
                {dayDate.getDate()}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default function ActualidadPage() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 620 && width < 960;
  const { articles } = useConicetNews();

  const [selectedType, setSelectedType] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRangeOption>('all');
  const [customFromDate, setCustomFromDate] = useState<Date | null>(null);
  const [customToDate, setCustomToDate] = useState<Date | null>(null);
  const [openDropdown, setOpenDropdown] = useState<
    'type' | 'date' | 'cal-from' | 'cal-to' | null
  >(null);

  const availableTypes = [
    {
      value: 'bio-electronica',
      label: 'Bioingeniería y Electrónica',
      categories: ['bioingenieria', 'ingenieria-electronica'],
    },
    {
      value: 'quimica-alimentos',
      label: 'Química y Alimentos',
      categories: ['ingenieria-quimica', 'ingenieria-en-alimentos'],
    },
    {
      value: 'energia-nuclear',
      label: 'Energía y Nuclear',
      categories: ['ingenieria-en-energia-electrica', 'energia-nuclear'],
    },
    {
      value: 'sistemas-informatica',
      label: 'Sistemas e Informática',
      categories: ['licenciatura-en-analisis-de-sistemas', 'ingenieria-informatica'],
    },
    {
      value: 'naval-mecanica',
      label: 'Naval y Mecánica',
      categories: ['ingenieria-naval', 'ingenieria-mecanica'],
    },
    {
      value: 'agrimensura-civil',
      label: 'Agrimensura y Civil',
      categories: ['ingenieria-en-agrimensura', 'ingenieria-civil'],
    },
    {
      value: 'industrial-petroleo',
      label: 'Industrial y Petróleo',
      categories: ['ingenieria-industrial', 'ingenieria-en-petroleo'],
    },
  ];

  const filteredArticles = useMemo(() => {
    const now = new Date();

    return [...articles]
      .filter((article) => {
        if (selectedType !== 'all') {
          const group = availableTypes.find((t) => t.value === selectedType);
          if (group && !group.categories.includes(article.category)) {
            return false;
          }
        }

        if (dateRange !== 'all') {
          const pubDate = new Date(article.publishedAt);
          if (Number.isNaN(pubDate.getTime())) return false;

          if (dateRange === 'week') {
            const limit = new Date(now);
            limit.setDate(now.getDate() - 7);
            if (pubDate < limit) return false;
          } else if (dateRange === 'month') {
            const limit = new Date(now);
            limit.setMonth(now.getMonth() - 1);
            if (pubDate < limit) return false;
          } else if (dateRange === 'year') {
            const limit = new Date(now);
            limit.setFullYear(now.getFullYear() - 1);
            if (pubDate < limit) return false;
          } else if (dateRange === 'custom') {
            if (customFromDate) {
              const start = new Date(
                customFromDate.getFullYear(),
                customFromDate.getMonth(),
                customFromDate.getDate(),
                0, 0, 0, 0
              );
              if (pubDate < start) return false;
            }
            if (customToDate) {
              const end = new Date(
                customToDate.getFullYear(),
                customToDate.getMonth(),
                customToDate.getDate(),
                23, 59, 59, 999
              );
              if (pubDate > end) return false;
            }
          }
        }

        return true;
      })
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [articles, selectedType, dateRange, customFromDate, customToDate]);

  const activeTypeLabel =
    selectedType === 'all'
      ? 'Tipo'
      : availableTypes.find((t) => t.value === selectedType)?.label ?? 'Tipo';

  const activeDateLabel = dateRange === 'all' ? 'Fecha' : DATE_LABELS[dateRange];

  const cardWidth = isDesktop ? '23.8%' : isTablet ? '49%' : '100%';

  return (
    <PageContainer>
      {/* Cabecera editorial */}
      <View style={styles.headerBlock}>
        <View style={styles.topAccentLine} />
        <View style={styles.kickerBadge}>
          <Text style={styles.kickerText}>NOTICIAS</Text>
        </View>
        <Text style={styles.pageTitle}>Últimas Noticias Tecnológicas</Text>
        <Text style={styles.pageSubtitle}>
          Avances oficiales de organismos, universidades y centros de investigación.
        </Text>
      </View>

      {/* Barra de filtros alineada al margen derecho */}
      <View style={styles.filterBarWrapper}>
        <View style={styles.filterRowRight}>
          <Text style={styles.filterLabel}>Filtros:</Text>

          {/* Dropdown Tipo */}
          <View style={styles.dropdownContainer}>
            <Pressable
              style={styles.dropdownTrigger}
              onPress={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
            >
              <Text
                style={[
                  styles.dropdownTriggerText,
                  selectedType !== 'all' && styles.dropdownTriggerActive,
                ]}
              >
                {activeTypeLabel}
              </Text>
              <Ionicons
                name={openDropdown === 'type' ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={selectedType !== 'all' ? COLORS.primary : COLORS.text}
              />
            </Pressable>

            {openDropdown === 'type' && (
              <View style={styles.dropdownMenuRight}>
                <Pressable
                  style={[styles.dropdownItem, selectedType === 'all' && styles.dropdownItemSelected]}
                  onPress={() => {
                    setSelectedType('all');
                    setOpenDropdown(null);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      selectedType === 'all' && styles.dropdownItemTextSelected,
                    ]}
                  >
                    Todos los tipos
                  </Text>
                </Pressable>

                {availableTypes.map((t) => {
                  const isSelected = selectedType === t.value;
                  return (
                    <Pressable
                      key={t.value}
                      style={[styles.dropdownItem, isSelected && styles.dropdownItemSelected]}
                      onPress={() => {
                        setSelectedType(t.value);
                        setOpenDropdown(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          isSelected && styles.dropdownItemTextSelected,
                        ]}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* Dropdown Fecha */}
          <View style={styles.dropdownContainer}>
            <Pressable
              style={styles.dropdownTrigger}
              onPress={() => setOpenDropdown(openDropdown === 'date' ? null : 'date')}
            >
              <Text
                style={[
                  styles.dropdownTriggerText,
                  dateRange !== 'all' && styles.dropdownTriggerActive,
                ]}
              >
                {activeDateLabel}
              </Text>
              <Ionicons
                name={openDropdown === 'date' ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={dateRange !== 'all' ? COLORS.primary : COLORS.text}
              />
            </Pressable>

            {openDropdown === 'date' && (
              <View style={styles.dropdownMenuRight}>
                {(Object.keys(DATE_LABELS) as DateRangeOption[]).map((option) => {
                  const isSelected = dateRange === option;
                  return (
                    <Pressable
                      key={option}
                      style={[styles.dropdownItem, isSelected && styles.dropdownItemSelected]}
                      onPress={() => {
                        setDateRange(option);
                        setOpenDropdown(option === 'custom' ? 'cal-from' : null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          isSelected && styles.dropdownItemTextSelected,
                        ]}
                      >
                        {DATE_LABELS[option]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {(selectedType !== 'all' || dateRange !== 'all') && (
            <Pressable
              style={styles.clearButton}
              onPress={() => {
                setSelectedType('all');
                setDateRange('all');
                setCustomFromDate(null);
                setCustomToDate(null);
                setOpenDropdown(null);
              }}
            >
              <Text style={styles.clearButtonText}>Limpiar</Text>
            </Pressable>
          )}
        </View>

        {/* Selector de período con calendario desplegable */}
        {dateRange === 'custom' && (
          <View style={styles.customRangeBoxRight}>
            <Text style={styles.customRangeTitle}>Período:</Text>

            <View style={styles.dateButtonWrapper}>
              <Text style={styles.inputLabel}>Desde</Text>
              <Pressable
                style={[
                  styles.datePickerButton,
                  openDropdown === 'cal-from' && styles.datePickerButtonActive,
                ]}
                onPress={() =>
                  setOpenDropdown(openDropdown === 'cal-from' ? null : 'cal-from')
                }
              >
                <Ionicons name="calendar-outline" size={15} color={COLORS.primary} />
                <Text
                  style={[
                    styles.datePickerButtonText,
                    !customFromDate && styles.datePickerPlaceholder,
                  ]}
                >
                  {formatDateObj(customFromDate)}
                </Text>
              </Pressable>

              {openDropdown === 'cal-from' && (
                <InlineCalendarPicker
                  selectedDate={customFromDate}
                  onSelectDate={(d) => {
                    setCustomFromDate(d);
                    setOpenDropdown('cal-to');
                  }}
                />
              )}
            </View>

            <View style={styles.dateButtonWrapper}>
              <Text style={styles.inputLabel}>Hasta</Text>
              <Pressable
                style={[
                  styles.datePickerButton,
                  openDropdown === 'cal-to' && styles.datePickerButtonActive,
                ]}
                onPress={() =>
                  setOpenDropdown(openDropdown === 'cal-to' ? null : 'cal-to')
                }
              >
                <Ionicons name="calendar-outline" size={15} color={COLORS.primary} />
                <Text
                  style={[
                    styles.datePickerButtonText,
                    !customToDate && styles.datePickerPlaceholder,
                  ]}
                >
                  {formatDateObj(customToDate)}
                </Text>
              </Pressable>

              {openDropdown === 'cal-to' && (
                <InlineCalendarPicker
                  selectedDate={customToDate}
                  onSelectDate={(d) => {
                    setCustomToDate(d);
                    setOpenDropdown(null);
                  }}
                />
              )}
            </View>
          </View>
        )}
      </View>

      {/* Grilla uniforme de 4 columnas */}
      {filteredArticles.length > 0 ? (
        <View style={styles.newsGrid}>
          {filteredArticles.map((article) => {
            const imgSource = article.imageUrl
              ? typeof article.imageUrl === 'string'
                ? { uri: article.imageUrl }
                : article.imageUrl
              : null;

            return (
              <Pressable
                key={article.id}
                style={[styles.equalCard, { width: cardWidth }]}
                onPress={() => openExternalLink(article.originalUrl)}
              >
                <View style={styles.cardImageWrap}>
                  {imgSource ? (
                    <Image source={imgSource} style={styles.cardImage} contentFit="cover" />
                  ) : (
                    <View style={[styles.cardImage, styles.imagePlaceholder]}>
                      <Ionicons name="newspaper-outline" size={32} color={COLORS.primary} />
                    </View>
                  )}
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.cardMetaRow}>
                    <Text style={styles.cardSource}>{article.sourceName}</Text>
                    <Text style={styles.cardDot}>•</Text>
                    <Text style={styles.cardDate}>{formatCleanDate(article.publishedAt)}</Text>
                  </View>

                  <Text style={styles.cardTitle} numberOfLines={3}>
                    {article.title}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="newspaper-outline" size={34} color={COLORS.primary} />
          <Text style={styles.emptyTitle}>No hay noticias para este filtro</Text>
          <Text style={styles.emptySubtitle}>
            Probá cambiando el tipo o ampliando el período seleccionado.
          </Text>
        </View>
      )}
    </PageContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.lg,
  },
  topAccentLine: {
    height: 4,
    backgroundColor: COLORS.primary,
    marginBottom: SPACING.md,
  },
  kickerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 10,
  },
  kickerText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primaryDark,
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
  },

  // Filtros alineados al margen derecho
  filterBarWrapper: {
    marginBottom: SPACING.lg,
    zIndex: 50,
    alignItems: 'flex-end',
  },
  filterRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 22,
    flexWrap: 'wrap',
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  dropdownContainer: {
    position: 'relative',
    zIndex: 60,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  dropdownTriggerText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  dropdownTriggerActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  dropdownMenuRight: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: 4,
    minWidth: 245,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 4,
    zIndex: 120,
    ...SHADOWS.cardHover,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownItemSelected: {
    backgroundColor: COLORS.primarySoft,
  },
  dropdownItemText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  dropdownItemTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  clearButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // Barra de período personalizado alineada a la derecha
  customRangeBoxRight: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 14,
    flexWrap: 'wrap',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    zIndex: 55,
    ...SHADOWS.card,
  },
  customRangeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  dateButtonWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    position: 'relative',
    zIndex: 70,
  },
  inputLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: COLORS.surfaceAlt,
    minWidth: 125,
  },
  datePickerButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  datePickerButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  datePickerPlaceholder: {
    color: COLORS.textLight,
    fontWeight: '500',
  },

  // Calendario desplegable
  calendarPopover: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: 6,
    width: 266,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    zIndex: 200,
    ...SHADOWS.cardHover,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calNavBtn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calMonthTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.sm,
  },
  dayCellSelected: {
    backgroundColor: COLORS.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  dayTextSelected: {
    color: COLORS.white,
    fontWeight: '800',
  },

  // Grilla de 4 columnas iguales
  newsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: '1.6%' as any,
    rowGap: SPACING.md,
    zIndex: 1,
  },
  equalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    height: 295,
    ...SHADOWS.card,
  },
  cardImageWrap: {
    width: '100%',
    height: 165,
    backgroundColor: COLORS.surfaceAlt,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'flex-start',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  cardSource: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardDot: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  cardDate: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 19,
  },

  // Vacío
  emptyState: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 48,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  emptySubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});