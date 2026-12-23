import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import HomeOverview from './HomeOverview';
import PagesPanel from './PagesPanel';
import PageEditor from './PageEditor';
import PromptModal from './PromptModal';
import { HOME, BOARD, htmlToText, uid } from '../data';
import { useTheme } from '../ThemeContext';
import { HAND, SEC_COLORS } from '../theme';

const cache = new WeakMap();
function getStyles(c) {
  let s = cache.get(c);
  if (!s) {
    s = StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: c.dashBg,
      },
      topBar: {
        paddingHorizontal: 14,
        paddingTop: 8,
        paddingBottom: 10,
      },
      brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 6,
      },
      brandGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 1,
        flex: 1,
      },
      brandIcon: {
        width: 30,
        height: 30,
        marginRight: 6,
      },
      brandText: {
        fontFamily: HAND,
        fontSize: 23,
        color: c.topBarText,
      },
      themeBtn: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: c.themeBtnBorder,
        backgroundColor: c.themeBtnBg,
        borderRadius: 10,
      },
      boardBtn: {
        borderWidth: 2,
        borderColor: c.boardBtnBorder,
        backgroundColor: c.boardBtnBg,
        borderRadius: 10,
        paddingVertical: 6,
        paddingHorizontal: 9,
      },
      boardBtnText: {
        color: c.boardBtnText,
        fontWeight: '700',
        fontSize: 12,
      },
      searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 38,
        marginTop: 8,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: c.searchBorder,
        backgroundColor: c.searchBg,
        paddingHorizontal: 8,
      },
      searchIcon: {
        marginRight: 6,
      },
      searchInput: {
        flex: 1,
        color: c.searchText,
        fontSize: 13.5,
        paddingVertical: 0,
      },
      searchClear: {
        paddingLeft: 6,
      },
      chipsWrap: {
        backgroundColor: c.chipsBg,
        paddingBottom: 10,
        paddingTop: 2,
      },
      chipsContent: {
        paddingHorizontal: 10,
        gap: 7,
        alignItems: 'center',
      },
      chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        borderWidth: 2,
        borderColor: c.chipBorder,
        borderRadius: 8,
        borderTopRightRadius: 3,
        paddingVertical: 7,
        paddingHorizontal: 9,
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.28,
        shadowRadius: 0,
        elevation: 2,
      },
      chipActive: {
        borderColor: c.chipActiveBorder,
      },
      chipIcon: {
        fontSize: 12,
      },
      chipText: {
        fontWeight: '700',
        fontSize: 12.5,
        color: c.chipText,
        maxWidth: 130,
      },
      chipCount: {
        backgroundColor: c.chipCountBg,
        borderRadius: 999,
        paddingHorizontal: 6,
        paddingVertical: 1,
      },
      chipCountText: {
        fontSize: 10.5,
        fontWeight: '700',
        color: c.chipCountText,
      },
      addSectionChip: {
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: c.addChipBorder,
        borderRadius: 8,
        paddingVertical: 7,
        paddingHorizontal: 10,
      },
      addSectionText: {
        color: c.addChipText,
        fontWeight: '700',
        fontSize: 12,
      },
      body: {
        flex: 1,
      },
    });
    cache.set(c, s);
  }
  return s;
}

function Chip({ s, label, icon, color, count, active, onPress, onLongPress }) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => [
        s.chip,
        { backgroundColor: color },
        active && s.chipActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      {icon ? <Text style={s.chipIcon}>{icon}</Text> : null}
      <Text style={s.chipText} numberOfLines={1}>
        {label}
      </Text>
      {count != null ? (
        <View style={s.chipCount}>
          <Text style={s.chipCountText}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function Dashboard({
  dash,
  setDash,
  notes,
  onOpenBoard,
  onPinPage,
  showToast,
  onOpenTheme,
}) {
  const { colors, isDark } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const [search, setSearch] = useState('');
  const [openPageId, setOpenPageId] = useState(null);
  const [prompt, setPrompt] = useState(null);

  const q = search.trim();
  const searching = q.length > 0;
  const activeSection = dash.activeSection || HOME;
  const isHome = activeSection === HOME;
  const currentSection = dash.sections.find((sec) => sec.id === activeSection) || null;
  const openPage = openPageId ? dash.pages.find((p) => p.id === openPageId) || null : null;

  const searchResults = useMemo(() => {
    if (!searching) return [];
    const lower = q.toLowerCase();
    return dash.pages
      .filter((p) =>
        ((p.title || '') + ' ' + htmlToText(p.html)).toLowerCase().includes(lower)
      )
      .sort((a, b) => b.updated - a.updated);
  }, [searching, q, dash.pages]);

  const sectionPages = useMemo(() => {
    if (!currentSection) return [];
    return dash.pages
      .filter((p) => p.sectionId === currentSection.id)
      .sort((a, b) => b.updated - a.updated);
  }, [dash.pages, currentSection]);

  const selectSection = useCallback(
    (id) => {
      if (id === BOARD) {
        onOpenBoard();
        return;
      }
      setPrompt(null);
      setSearch('');
      setOpenPageId(null);
      setDash((prev) => ({ ...prev, activeSection: id, activePage: null }));
    },
    [onOpenBoard, setDash]
  );

  const openPageById = useCallback(
    (id) => {
      const p = dash.pages.find((x) => x.id === id);
      if (!p) return;
      setSearch('');
      setOpenPageId(p.id);
      setDash((prev) => ({ ...prev, activeSection: p.sectionId, activePage: p.id }));
    },
    [dash.pages, setDash]
  );

  const closeEditor = useCallback(() => {
    setOpenPageId(null);
    setDash((prev) => ({ ...prev, activePage: null }));
  }, [setDash]);

  const updatePage = useCallback(
    (id, patch) => {
      setDash((prev) => ({
        ...prev,
        pages: prev.pages.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [setDash]
  );

  const handleAddPage = useCallback(
    (sectionId) => {
      const targetId =
        sectionId || (currentSection ? currentSection.id : dash.sections[0] && dash.sections[0].id);
      let sec = dash.sections.find((x) => x.id === targetId);
      let newSec = null;
      if (!sec) {
        sec = {
          id: uid(),
          name: 'Catatan',
          color: SEC_COLORS[dash.sections.length % SEC_COLORS.length],
        };
        newSec = sec;
      }
      const now = Date.now();
      const page = {
        id: uid(),
        sectionId: sec.id,
        title: '',
        html: '',
        created: now,
        updated: now,
      };
      setDash((prev) => ({
        ...prev,
        sections: newSec ? [...prev.sections, newSec] : prev.sections,
        pages: [...prev.pages, page],
        activeSection: sec.id,
        activePage: page.id,
      }));
      setSearch('');
      setOpenPageId(page.id);
      showToast('Halaman baru dibuat');
    },
    [dash.sections, currentSection, setDash, showToast]
  );

  const handleDeletePage = useCallback(
    (id) => {
      const p = dash.pages.find((x) => x.id === id);
      if (!p) return;
      Alert.alert('Hapus Halaman', `Hapus halaman "${p.title || '(Tanpa judul)'}"?`, [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            setDash((prev) => {
              const remaining = prev.pages.filter((x) => x.id !== id);
              const rest = remaining
                .filter((x) => x.sectionId === p.sectionId)
                .sort((a, b) => b.updated - a.updated);
              return {
                ...prev,
                pages: remaining,
                activePage:
                  prev.activePage === id ? (rest[0] ? rest[0].id : null) : prev.activePage,
              };
            });
            setOpenPageId((cur) => (cur === id ? null : cur));
            showToast('Halaman dihapus');
          },
        },
      ]);
    },
    [dash.pages, setDash, showToast]
  );

  const submitPrompt = (name) => {
    if (!prompt) return;
    if (prompt.mode === 'add') {
      const newSection = {
        id: uid(),
        name,
        color: SEC_COLORS[dash.sections.length % SEC_COLORS.length],
      };
      setDash((prev) => ({
        ...prev,
        sections: [...prev.sections, newSection],
        activeSection: newSection.id,
        activePage: null,
      }));
      setSearch('');
      setOpenPageId(null);
      showToast('Bagian ditambahkan');
    } else if (prompt.mode === 'rename') {
      setDash((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) =>
          sec.id === prompt.section.id ? { ...sec, name } : sec
        ),
      }));
      showToast('Nama bagian diganti');
    }
    setPrompt(null);
  };

  const requestDeleteSection = useCallback(
    (section) => {
      const cnt = dash.pages.filter((p) => p.sectionId === section.id).length;
      Alert.alert(
        'Hapus Bagian',
        `Hapus bagian "${section.name}" beserta ${cnt} halamannya?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Hapus',
            style: 'destructive',
            onPress: () => {
              setDash((prev) => {
                const next = {
                  ...prev,
                  sections: prev.sections.filter((sec) => sec.id !== section.id),
                  pages: prev.pages.filter((p) => p.sectionId !== section.id),
                };
                if (next.activeSection === section.id) {
                  next.activeSection = HOME;
                  next.activePage = null;
                }
                return next;
              });
              setOpenPageId(null);
              setSearch('');
              showToast('Bagian dihapus');
            },
          },
        ]
      );
    },
    [dash.pages, setDash, showToast]
  );

  const handleSearchChange = (text) => {
    setSearch(text);
    if (text.trim().length > 0 && openPageId) {
      setOpenPageId(null);
      setDash((prev) => ({ ...prev, activePage: null }));
    }
  };

  // Tombol back Android: tutup editor / pencarian / kembali ke Beranda
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (search.trim()) {
        setSearch('');
        return true;
      }
      if (openPageId) {
        closeEditor();
        return true;
      }
      if (activeSection !== HOME) {
        selectSection(HOME);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [search, openPageId, activeSection, closeEditor, selectSection]);

  const showChips = !openPage || searching;

  return (
    <View style={s.root}>
      <LinearGradient
        colors={[colors.topGradLight, colors.topGradDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.topBar}
      >
        <View style={s.brandRow}>
          <View style={s.brandGroup}>
            <Image
              source={require('../../assets/brand-icon.png')}
              style={s.brandIcon}
              resizeMode="contain"
            />
            <Text style={s.brandText} numberOfLines={1}>
              Catatan Target
            </Text>
          </View>
          <Pressable
            onPress={onOpenTheme}
            style={({ pressed }) => [s.themeBtn, pressed && { opacity: 0.8 }]}
            hitSlop={6}
            accessibilityLabel="Ganti tema"
          >
            <Ionicons
              name={isDark ? 'moon' : 'sunny-outline'}
              size={17}
              color={colors.themeBtnIcon}
            />
          </Pressable>
          <Pressable
            onPress={onOpenBoard}
            style={({ pressed }) => [s.boardBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={s.boardBtnText}>📌 Papan Tempel</Text>
          </Pressable>
        </View>
        <View style={s.searchWrap}>
          <Ionicons
            name="search"
            size={16}
            color={colors.searchIcon}
            style={s.searchIcon}
          />
          <TextInput
            value={search}
            onChangeText={handleSearchChange}
            placeholder="Cari halaman..."
            placeholderTextColor={colors.searchPlaceholder}
            style={s.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            selectionColor={colors.accent}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={10} style={s.searchClear}>
              <Ionicons name="close-circle" size={18} color={colors.searchClear} />
            </Pressable>
          )}
        </View>
      </LinearGradient>

      {showChips && (
        <View style={s.chipsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.chipsContent}
          >
            <Chip
              s={s}
              label="Beranda"
              icon="🏠"
              color="#ffd166"
              active={!searching && isHome && !openPage}
              onPress={() => selectSection(HOME)}
            />
            <Chip
              s={s}
              label="Papan Tempel"
              icon="📌"
              color="#c9ec95"
              count={notes.length}
              onPress={() => selectSection(BOARD)}
            />
            {dash.sections.map((sec) => (
              <Chip
                key={sec.id}
                s={s}
                label={sec.name}
                color={sec.color}
                count={dash.pages.filter((p) => p.sectionId === sec.id).length}
                active={!searching && activeSection === sec.id && !openPage}
                onPress={() => selectSection(sec.id)}
                onLongPress={() => setPrompt({ mode: 'rename', section: sec })}
              />
            ))}
            <Pressable
              onPress={() => setPrompt({ mode: 'add' })}
              style={({ pressed }) => [s.addSectionChip, pressed && { opacity: 0.8 }]}
            >
              <Text style={s.addSectionText}>+ Bagian Baru</Text>
            </Pressable>
          </ScrollView>
        </View>
      )}

      <View style={s.body}>
        {searching ? (
          <PagesPanel
            mode="search"
            title={`🔎 Hasil: ${q}`}
            pages={searchResults}
            sections={dash.sections}
            activePageId={dash.activePage}
            onOpenPage={openPageById}
            onDeletePage={handleDeletePage}
          />
        ) : openPage ? (
          <PageEditor
            key={openPage.id}
            page={openPage}
            section={dash.sections.find((sec) => sec.id === openPage.sectionId)}
            onBack={closeEditor}
            onUpdatePage={(patch) => updatePage(openPage.id, patch)}
            onDelete={() => handleDeletePage(openPage.id)}
            onPin={() => onPinPage(openPage)}
          />
        ) : isHome || !currentSection ? (
          <HomeOverview
            dash={dash}
            notes={notes}
            onNewPage={() => handleAddPage(null)}
            onOpenBoard={onOpenBoard}
            onOpenPage={openPageById}
            onSelectSection={selectSection}
            onAddSection={() => setPrompt({ mode: 'add' })}
          />
        ) : (
          <PagesPanel
            mode="section"
            title={currentSection.name}
            section={currentSection}
            pages={sectionPages}
            sections={dash.sections}
            activePageId={dash.activePage}
            onOpenPage={openPageById}
            onDeletePage={handleDeletePage}
            onAddPage={() => handleAddPage(currentSection.id)}
            onRenameSection={() => setPrompt({ mode: 'rename', section: currentSection })}
            onDeleteSection={() => requestDeleteSection(currentSection)}
          />
        )}
      </View>

      {prompt && (
        <PromptModal
          title={prompt.mode === 'add' ? 'Bagian Baru' : 'Ganti Nama Bagian'}
          placeholder="Nama bagian / buku catatan"
          initialValue={prompt.mode === 'rename' ? prompt.section.name : ''}
          confirmLabel="Simpan"
          onCancel={() => setPrompt(null)}
          onConfirm={submitPrompt}
        />
      )}
    </View>
  );
}
