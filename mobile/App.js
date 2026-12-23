import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Caveat_400Regular, Caveat_700Bold } from '@expo-google-fonts/caveat';
import Board from './src/components/Board';
import Dashboard from './src/components/Dashboard';
import ThemeModal from './src/components/ThemeModal';
import { ThemeProvider } from './src/ThemeContext';
import {
  loadNotes,
  loadDashboard,
  loadThemePref,
  saveNotes,
  saveDashboard,
  saveThemePref,
} from './src/storage';
import {
  defaultNotes,
  defaultDashState,
  normalizeDashState,
  pageToStickyText,
  randomNoteColor,
  uid,
} from './src/data';
import { DEFAULT_THEME_PREF, resolveTheme } from './src/theme';

function AppInner({ fontsReady }) {
  const insets = useSafeAreaInsets();
  const systemScheme = useColorScheme();

  const [hydrated, setHydrated] = useState(false);
  const [notes, setNotes] = useState([]);
  const [dash, setDash] = useState(() => defaultDashState());
  const [themePref, setThemePref] = useState(DEFAULT_THEME_PREF);
  const [view, setView] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [themeOpen, setThemeOpen] = useState(false);

  const notesRef = useRef(notes);
  const dashRef = useRef(dash);
  const themePrefRef = useRef(themePref);
  notesRef.current = notes;
  dashRef.current = dash;
  themePrefRef.current = themePref;
  const toastTimer = useRef(null);

  const theme = useMemo(
    () => resolveTheme(themePref, systemScheme),
    [themePref, systemScheme]
  );
  const colors = theme.colors;

  const changeThemePref = useCallback((pref) => {
    setThemePref(pref);
    saveThemePref(pref);
  }, []);

  const themeValue = useMemo(
    () => ({
      colors,
      isDark: theme.isDark,
      themeKey: theme.key,
      preference: themePref,
      setPreference: changeThemePref,
    }),
    [colors, theme.isDark, theme.key, themePref, changeThemePref]
  );

  // Muat data dari penyimpanan lokal (format & kunci sama dengan versi web)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [savedNotes, savedDash, savedTheme] = await Promise.all([
        loadNotes(),
        loadDashboard(),
        loadThemePref(),
      ]);
      if (cancelled) return;
      setNotes(Array.isArray(savedNotes) ? savedNotes : defaultNotes());
      if (savedDash) setDash(normalizeDashState(savedDash));
      if (savedTheme) setThemePref(savedTheme);
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Simpan otomatis (debounce) setiap ada perubahan
  useEffect(() => {
    if (!hydrated) return undefined;
    const t = setTimeout(() => saveNotes(notes), 200);
    return () => clearTimeout(t);
  }, [notes, hydrated]);

  useEffect(() => {
    if (!hydrated) return undefined;
    const t = setTimeout(() => saveDashboard(dash), 250);
    return () => clearTimeout(t);
  }, [dash, hydrated]);

  // Pastikan tersimpan saat aplikasi masuk background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') {
        saveNotes(notesRef.current);
        saveDashboard(dashRef.current);
        saveThemePref(themePrefRef.current);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    []
  );

  const showToast = useCallback((msg) => {
    setToast({ msg, id: Date.now() });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2300);
  }, []);

  // ---------- aksi sticky notes ----------
  const addNote = useCallback((note) => {
    setNotes((prev) => [...prev, note]);
  }, []);

  const updateNote = useCallback((id, patch) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotes = useCallback(() => {
    setNotes([]);
  }, []);

  const bringNoteToFront = useCallback((id) => {
    setNotes((prev) => {
      const i = prev.findIndex((n) => n.id === id);
      if (i < 0 || i === prev.length - 1) return prev;
      const copy = prev.slice();
      const [n] = copy.splice(i, 1);
      copy.push(n);
      return copy;
    });
  }, []);

  const pinPage = useCallback(
    (page) => {
      const note = {
        id: uid(),
        x: 12 + Math.round(Math.random() * 40),
        y: 16 + Math.round(Math.random() * 90),
        rot: +(Math.random() * 7 - 3.5).toFixed(1),
        color: randomNoteColor(),
        text: pageToStickyText(page),
      };
      setNotes((prev) => [...prev, note]);
      showToast('Halaman ditempel ke Papan Tempel 📌');
    },
    [showToast]
  );

  if (!hydrated || !fontsReady) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.spinner} />
        <Text style={[styles.loadingText, { color: colors.textMuted }]}>
          Menyiapkan Catatan Target...
        </Text>
      </View>
    );
  }

  const isDash = view === 'dashboard';

  return (
    <ThemeProvider value={themeValue}>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: isDash ? colors.topGradLight : colors.bg }]}
        edges={['top', 'left', 'right']}
      >
        {view === 'board' ? (
          <Board
            notes={notes}
            onAddNote={addNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
            onClearNotes={clearNotes}
            onBringToFront={bringNoteToFront}
            onOpenDashboard={() => setView('dashboard')}
            onOpenTheme={() => setThemeOpen(true)}
          />
        ) : (
          <Dashboard
            dash={dash}
            setDash={setDash}
            notes={notes}
            onOpenBoard={() => setView('board')}
            onPinPage={pinPage}
            showToast={showToast}
            onOpenTheme={() => setThemeOpen(true)}
          />
        )}

        {toast && (
          <View
            pointerEvents="none"
            style={[styles.toastWrap, { bottom: insets.bottom + 22 }]}
          >
            <View style={[styles.toast, { backgroundColor: colors.toastBg }]}>
              <Text style={[styles.toastText, { color: colors.toastText }]}>{toast.msg}</Text>
            </View>
          </View>
        )}

        <ThemeModal visible={themeOpen} onClose={() => setThemeOpen(false)} />

        <StatusBar style={isDash || theme.isDark ? 'light' : 'dark'} />
      </SafeAreaView>
    </ThemeProvider>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Caveat_400Regular,
    Caveat_700Bold,
  });

  return (
    <SafeAreaProvider>
      <AppInner fontsReady={fontsLoaded || !!fontError} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 30000,
    elevation: 30,
  },
  toast: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
