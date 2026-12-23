import AsyncStorage from '@react-native-async-storage/async-storage';

// Kunci penyimpanan sama dengan versi web, memudahkan sinkronisasi/ekspor-impor nanti
export const NOTES_KEY = 'sketch-sticky-notes-v1';
export const DASH_KEY = 'sketch-dashboard-v1';
export const THEME_KEY = 'sketch-theme-pref-v1';

export async function loadNotes() {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // abaikan, pakai data default
  }
  return null;
}

export async function saveNotes(notes) {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (e) {
    // abaikan error penyimpanan
  }
}

export async function loadDashboard() {
  try {
    const raw = await AsyncStorage.getItem(DASH_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // abaikan, pakai data default
  }
  return null;
}

export async function saveDashboard(state) {
  try {
    await AsyncStorage.setItem(DASH_KEY, JSON.stringify(state));
  } catch (e) {
    // abaikan error penyimpanan
  }
}

export async function loadThemePref() {
  try {
    const value = await AsyncStorage.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch (e) {
    // abaikan, pakai default
  }
  return null;
}

export async function saveThemePref(pref) {
  try {
    await AsyncStorage.setItem(THEME_KEY, pref);
  } catch (e) {
    // abaikan error penyimpanan
  }
}
