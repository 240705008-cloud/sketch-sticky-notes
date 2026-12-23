import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pagePreview, fmtDate } from '../data';
import { useTheme } from '../ThemeContext';
import { HAND, makeShadow } from '../theme';

const cache = new WeakMap();
function getStyles(c) {
  let s = cache.get(c);
  if (!s) {
    s = StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: c.pagesBg,
      },
      head: {
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 8,
      },
      headTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      },
      title: {
        flex: 1,
        fontFamily: HAND,
        fontSize: 25,
        color: c.purpleText,
      },
      iconBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.iconBtnBg,
        borderWidth: 1.5,
        borderColor: c.iconBtnBorder,
      },
      addPageBtn: {
        backgroundColor: c.addPageBg,
        borderWidth: 2,
        borderColor: c.addPageBorder,
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 9,
        ...makeShadow(c, 2),
      },
      addPageText: {
        fontWeight: '700',
        fontSize: 12,
        color: c.addPageText,
      },
      subTitle: {
        fontSize: 11.5,
        color: c.textFaint,
        marginTop: 2,
        fontWeight: '600',
      },
      pageCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: c.pageCardBg,
        borderWidth: 1.5,
        borderColor: c.pageCardBorder,
        borderLeftWidth: 4,
        borderLeftColor: c.pageLeftBorder,
        borderRadius: 10,
        ...makeShadow(c, 2),
      },
      pageCardActive: {
        backgroundColor: c.pageCardActiveBg,
        borderLeftColor: c.pageLeftActive,
      },
      pageMain: {
        flex: 1,
        minWidth: 0,
        paddingVertical: 10,
        paddingLeft: 12,
        paddingRight: 4,
      },
      pageTitle: {
        fontWeight: '700',
        fontSize: 14.5,
        color: c.pageTitle,
      },
      pagePreview: {
        fontSize: 12,
        lineHeight: 17,
        color: c.pagePreview,
        marginTop: 2,
      },
      pageDate: {
        fontSize: 10.5,
        color: c.pageDate,
        marginTop: 4,
      },
      pageDelBtn: {
        width: 42,
        alignSelf: 'stretch',
        alignItems: 'center',
        justifyContent: 'center',
      },
      emptyBox: {
        alignItems: 'center',
        marginTop: 28,
        padding: 22,
        backgroundColor: c.emptyBoxBg,
        borderWidth: 2,
        borderColor: c.emptyBoxBorder,
        borderStyle: 'dashed',
        borderRadius: 14,
      },
      emptyTitle: {
        fontFamily: HAND,
        fontSize: 22,
        color: c.purpleText,
        marginTop: 6,
      },
      emptyText: {
        fontSize: 12.5,
        lineHeight: 19,
        color: c.textMuted,
        textAlign: 'center',
        marginTop: 2,
        marginBottom: 12,
      },
      emptyBtn: {
        backgroundColor: c.accent,
        borderWidth: 2,
        borderColor: c.addPageBorder,
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 14,
        ...makeShadow(c, 2),
      },
      emptyBtnText: {
        fontWeight: '700',
        fontSize: 13,
        color: c.addPageText,
      },
    });
    cache.set(c, s);
  }
  return s;
}

export default function PagesPanel({
  mode,
  title,
  section,
  pages,
  sections,
  activePageId,
  onOpenPage,
  onDeletePage,
  onAddPage,
  onRenameSection,
  onDeleteSection,
}) {
  const { colors } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const isSearch = mode === 'search';
  const sectionOf = (id) => sections.find((x) => x.id === id);

  return (
    <View style={s.root}>
      <View style={s.head}>
        <View style={s.headTop}>
          <Text style={s.title} numberOfLines={1}>
            {title}
          </Text>
          {!isSearch && section && (
            <>
              <Pressable
                onPress={onRenameSection}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
                hitSlop={6}
                accessibilityLabel="Ganti nama bagian"
              >
                <Ionicons name="pencil" size={16} color={colors.purpleText} />
              </Pressable>
              <Pressable
                onPress={onDeleteSection}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
                hitSlop={6}
                accessibilityLabel="Hapus bagian"
              >
                <Ionicons name="trash-outline" size={17} color={colors.dangerText} />
              </Pressable>
            </>
          )}
          {!isSearch && onAddPage && (
            <Pressable
              onPress={onAddPage}
              style={({ pressed }) => [s.addPageBtn, pressed && { opacity: 0.85 }]}
              accessibilityLabel="Buat halaman baru"
            >
              <Text style={s.addPageText}>+ Halaman</Text>
            </Pressable>
          )}
        </View>
        <Text style={s.subTitle}>
          {isSearch ? `${pages.length} halaman cocok` : `${pages.length} halaman`}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 2,
          paddingBottom: insets.bottom + 28,
          gap: 8,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {pages.length ? (
          pages.map((p) => {
            const sec = sectionOf(p.sectionId);
            return (
              <View
                key={p.id}
                style={[s.pageCard, p.id === activePageId && s.pageCardActive]}
              >
                <Pressable
                  onPress={() => onOpenPage(p.id)}
                  style={({ pressed }) => [s.pageMain, pressed && { opacity: 0.75 }]}
                >
                  <Text style={s.pageTitle} numberOfLines={1}>
                    {p.title || '(Tanpa judul)'}
                  </Text>
                  <Text style={s.pagePreview} numberOfLines={2}>
                    {pagePreview(p)}
                  </Text>
                  <Text style={s.pageDate} numberOfLines={1}>
                    {isSearch && sec ? `${sec.name} • ` : ''}
                    {fmtDate(p.updated)}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onDeletePage(p.id)}
                  style={({ pressed }) => [s.pageDelBtn, pressed && { opacity: 0.6 }]}
                  hitSlop={8}
                  accessibilityLabel="Hapus halaman"
                >
                  <Ionicons name="close" size={18} color={colors.pageDeleteIcon} />
                </Pressable>
              </View>
            );
          })
        ) : (
          <View style={s.emptyBox}>
            <Ionicons
              name={isSearch ? 'search-outline' : 'document-text-outline'}
              size={40}
              color={colors.emptyBoxIcon}
            />
            <Text style={s.emptyTitle}>
              {isSearch ? 'Tidak ditemukan' : 'Belum ada halaman'}
            </Text>
            <Text style={s.emptyText}>
              {isSearch
                ? 'Tidak ada halaman yang cocok dengan pencarian.'
                : 'Belum ada halaman di bagian ini. Tekan "+ Halaman" untuk membuatnya.'}
            </Text>
            {!isSearch && onAddPage && (
              <Pressable
                onPress={onAddPage}
                style={({ pressed }) => [s.emptyBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={s.emptyBtnText}>+ Halaman Baru</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
