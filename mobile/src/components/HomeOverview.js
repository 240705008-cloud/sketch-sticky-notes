import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { htmlToText, wordCount, fmtDate } from '../data';
import { useTheme } from '../ThemeContext';
import { HAND, HAND_REG, NOTE_INK, makeShadow } from '../theme';

const cache = new WeakMap();
function getStyles(c) {
  let s = cache.get(c);
  if (!s) {
    s = StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: c.homeBg,
      },
      hero: {
        borderRadius: 18,
        borderTopRightRadius: 6,
        padding: 20,
        ...makeShadow(c, 3),
      },
      heroTitle: {
        fontFamily: HAND,
        fontSize: 26,
        color: c.heroText,
        marginBottom: 6,
      },
      heroText: {
        fontSize: 13.5,
        lineHeight: 20,
        color: c.heroSubText,
      },
      heroActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 14,
      },
      heroBtn: {
        borderWidth: 2,
        borderRadius: 10,
        paddingVertical: 9,
        paddingHorizontal: 13,
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 0,
        elevation: 2,
      },
      heroBtnPrimary: {
        backgroundColor: c.accent,
        borderColor: c.accentText,
      },
      heroBtnText: {
        fontWeight: '700',
        fontSize: 13,
        color: c.accentText,
      },
      heroBtnLight: {
        backgroundColor: c.surface,
        borderColor: c.border,
      },
      heroBtnLightText: {
        fontWeight: '700',
        fontSize: 13,
        color: c.text,
      },
      pressed: {
        opacity: 0.85,
        transform: [{ translateY: 1 }],
      },
      statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginVertical: 16,
      },
      statCard: {
        flexGrow: 1,
        flexBasis: '46%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: c.surface,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 12,
        borderBottomRightRadius: 4,
        paddingVertical: 11,
        paddingHorizontal: 12,
        ...makeShadow(c, 3),
      },
      statIcon: {
        fontSize: 22,
      },
      statVal: {
        fontFamily: HAND,
        fontSize: 26,
        lineHeight: 27,
        color: c.statValue,
      },
      statLbl: {
        fontSize: 11.5,
        fontWeight: '600',
        color: c.statLabel,
      },
      card: {
        backgroundColor: c.surface,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 12,
        borderBottomRightRadius: 4,
        padding: 14,
        paddingBottom: 10,
        marginBottom: 14,
        ...makeShadow(c, 3),
      },
      cardTitle: {
        fontFamily: HAND,
        fontSize: 21,
        color: c.purpleText,
        marginBottom: 8,
      },
      emptyText: {
        fontSize: 12.5,
        lineHeight: 19,
        color: c.emptyText,
        marginVertical: 4,
      },
      recentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
        paddingHorizontal: 6,
        borderRadius: 8,
      },
      recentPressed: {
        backgroundColor: c.recentPressed,
      },
      recentDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 1.5,
        borderColor: c.recentDotBorder,
      },
      recentTitle: {
        fontWeight: '700',
        fontSize: 13.5,
        color: c.recentTitle,
      },
      recentSub: {
        fontSize: 11,
        color: c.recentSub,
        marginTop: 1,
      },
      secCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        borderWidth: 2,
        borderColor: c.sectionBorder,
        borderRadius: 9,
        borderBottomRightRadius: 3,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 7,
        shadowColor: NOTE_INK,
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.18,
        shadowRadius: 0,
        elevation: 1,
      },
      secCardName: {
        flex: 1,
        fontWeight: '700',
        fontSize: 13.5,
        color: NOTE_INK,
      },
      secCardCnt: {
        fontSize: 11,
        fontWeight: '600',
        color: c.sectionCount,
      },
      linkBtn: {
        alignSelf: 'flex-start',
        paddingVertical: 6,
        marginTop: 4,
      },
      linkText: {
        color: c.linkText,
        fontWeight: '700',
        fontSize: 12.5,
        textDecorationLine: 'underline',
      },
      miniNote: {
        borderWidth: 2,
        borderColor: NOTE_INK,
        borderRadius: 5,
        borderTopRightRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 8,
        shadowColor: NOTE_INK,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 0,
        elevation: 1,
      },
      miniNoteText: {
        fontFamily: HAND_REG,
        fontSize: 18,
        lineHeight: 22,
        color: NOTE_INK,
      },
    });
    cache.set(c, s);
  }
  return s;
}

export default function HomeOverview({
  dash,
  notes,
  onNewPage,
  onOpenBoard,
  onOpenPage,
  onSelectSection,
  onAddSection,
}) {
  const { colors } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  const pages = useMemo(
    () => dash.pages.slice().sort((a, b) => b.updated - a.updated),
    [dash.pages]
  );
  const totalWords = useMemo(
    () => dash.pages.reduce((n, p) => n + wordCount(htmlToText(p.html)), 0),
    [dash.pages]
  );

  const stats = [
    { icon: '📄', label: 'Halaman', value: dash.pages.length },
    { icon: '📚', label: 'Bagian', value: dash.sections.length },
    { icon: '📌', label: 'Catatan Tempel', value: notes.length },
    { icon: '✍️', label: 'Total Kata', value: totalWords },
  ];

  const recent = pages.slice(0, 5);
  const stickies = notes.slice(0, 4);
  const sectionOf = (id) => dash.sections.find((x) => x.id === id);

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={{ padding: 14, paddingBottom: insets.bottom + 30 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[colors.heroGradLight, colors.heroGradDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <Text style={s.heroTitle}>Selamat datang di Catatan Target 👋</Text>
        <Text style={s.heroText}>
          Dashboard pribadimu: kelola bagian dan halaman catatan seperti OneNote, lalu tempel
          halaman penting ke Papan Tempel.
        </Text>
        <View style={s.heroActions}>
          <Pressable
            onPress={onNewPage}
            style={({ pressed }) => [s.heroBtn, s.heroBtnPrimary, pressed && s.pressed]}
          >
            <Text style={s.heroBtnText}>+ Halaman Baru</Text>
          </Pressable>
          <Pressable
            onPress={onOpenBoard}
            style={({ pressed }) => [s.heroBtn, s.heroBtnLight, pressed && s.pressed]}
          >
            <Text style={s.heroBtnLightText}>📌 Buka Papan Tempel</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <View style={s.statsGrid}>
        {stats.map((st) => (
          <View key={st.label} style={s.statCard}>
            <Text style={s.statIcon}>{st.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.statVal}>{st.value}</Text>
              <Text style={s.statLbl}>{st.label}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Halaman Terbaru</Text>
        {recent.length ? (
          recent.map((p) => {
            const sec = sectionOf(p.sectionId);
            return (
              <Pressable
                key={p.id}
                onPress={() => onOpenPage(p.id)}
                style={({ pressed }) => [s.recentItem, pressed && s.recentPressed]}
              >
                <View style={[s.recentDot, { backgroundColor: sec ? sec.color : '#ddd' }]} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={s.recentTitle} numberOfLines={1}>
                    {p.title || '(Tanpa judul)'}
                  </Text>
                  <Text style={s.recentSub} numberOfLines={1}>
                    {sec ? sec.name : ''} • {fmtDate(p.updated)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.recentArrow} />
              </Pressable>
            );
          })
        ) : (
          <Text style={s.emptyText}>Belum ada halaman. Mulai dengan membuat halaman baru.</Text>
        )}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Bagian Catatan</Text>
        {dash.sections.length ? (
          dash.sections.map((sec) => {
            const cnt = dash.pages.filter((p) => p.sectionId === sec.id).length;
            return (
              <Pressable
                key={sec.id}
                onPress={() => onSelectSection(sec.id)}
                style={({ pressed }) => [
                  s.secCard,
                  { backgroundColor: sec.color },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={s.secCardName} numberOfLines={1}>
                  {sec.name}
                </Text>
                <Text style={s.secCardCnt}>{cnt} halaman</Text>
              </Pressable>
            );
          })
        ) : (
          <Text style={s.emptyText}>Belum ada bagian catatan.</Text>
        )}
        <Pressable onPress={onAddSection} style={s.linkBtn} hitSlop={6}>
          <Text style={s.linkText}>+ Tambah Bagian</Text>
        </Pressable>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Catatan Tempel di Papan</Text>
        {stickies.length ? (
          stickies.map((n) => {
            const raw = n.text || '';
            const t = (raw || '(kosong)').slice(0, 80);
            return (
              <Pressable
                key={n.id}
                onPress={onOpenBoard}
                style={({ pressed }) => [
                  s.miniNote,
                  { backgroundColor: n.color || '#ffe066' },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={s.miniNoteText} numberOfLines={3}>
                  {t}
                  {raw.length > 80 ? '…' : ''}
                </Text>
              </Pressable>
            );
          })
        ) : (
          <Text style={s.emptyText}>Belum ada catatan tempel di papan.</Text>
        )}
        <Pressable onPress={onOpenBoard} style={s.linkBtn} hitSlop={6}>
          <Text style={s.linkText}>Buka Papan Tempel →</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
