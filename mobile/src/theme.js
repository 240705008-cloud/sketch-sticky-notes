// Font tulisan tangan (dimuat dari @expo-google-fonts/caveat)
export const HAND = 'Caveat_700Bold';
export const HAND_REG = 'Caveat_400Regular';

// Tinta gelap tetap untuk kertas sticky note & kartu bagian berwarna
export const NOTE_INK = '#2b2620';

// Warna catatan tempel (sama persis dengan COLORS di versi web)
export const NOTE_COLORS = [
  '#ffe066',
  '#ffd166',
  '#ef8354',
  '#f4a261',
  '#90be6d',
  '#fec89a',
  '#ffadad',
  '#c9ec95',
  '#a0c4ff',
];

// Warna bagian dashboard (sama persis dengan SEC_COLORS di versi web)
export const SEC_COLORS = [
  '#ffd166',
  '#ffadad',
  '#a0c4ff',
  '#c9ec95',
  '#fec89a',
  '#d0bfff',
  '#90e0ef',
  '#ffc6ff',
];

const LIGHT_COLORS = {
  // dasar
  bg: '#e7e3da',
  ink: '#2b2620',
  text: '#2b2620',
  textMuted: '#6b6459',
  textFaint: '#8a8395',
  surface: '#ffffff',
  border: '#2b2620',
  shadowColor: '#2b2620',
  shadowOpacity: 0.22,
  gridLine: 'rgba(120,110,90,.12)',
  headerBorder: 'rgba(43,38,32,.08)',
  spinner: '#7a2fa3',
  placeholder: 'rgba(43,38,32,.3)',

  // papan tempel
  boardEmptyBg: 'rgba(255,253,248,.92)',
  countText: '#6b6459',
  btnBg: '#ffffff',
  btnBorder: '#2b2620',
  btnText: '#2b2620',
  btnDashBg: '#eadcff',
  primaryBg: '#ffd166',
  primaryText: '#2b2620',

  // aksen umum
  accent: '#ffd166',
  accentText: '#2b2620',
  purpleText: '#4a1d6e',
  purpleText2: '#5b2a86',
  linkText: '#5b2a86',
  dangerText: '#b00020',
  dangerPressed: '#ffb3b3',

  // dashboard - header & chips
  dashBg: '#f4f1f7',
  homeBg: '#f7f3fb',
  pagesBg: '#f3eef8',
  editorBg: '#fffdf8',
  topGradLight: '#4a1d6e',
  topGradDark: '#7a2fa3',
  heroGradLight: '#4a1d6e',
  heroGradDark: '#8a3fb8',
  topBarText: '#ffffff',
  heroText: '#ffffff',
  heroSubText: 'rgba(255,255,255,.92)',
  chipsBg: '#361454',
  chipText: '#2b1a3a',
  chipBorder: 'rgba(0,0,0,.4)',
  chipActiveBorder: '#ffffff',
  chipCountBg: 'rgba(255,255,255,.55)',
  chipCountText: '#2b1a3a',
  addChipBorder: 'rgba(255,255,255,.55)',
  addChipText: '#ffffff',
  boardBtnBg: '#ffd166',
  boardBtnBorder: '#ffd166',
  boardBtnText: '#3a2a00',
  themeBtnBg: 'rgba(255,255,255,.14)',
  themeBtnBorder: 'rgba(255,255,255,.45)',
  themeBtnIcon: '#ffffff',
  searchBg: 'rgba(255,255,255,.14)',
  searchBorder: 'rgba(255,255,255,.35)',
  searchText: '#ffffff',
  searchPlaceholder: 'rgba(255,255,255,.7)',
  searchIcon: 'rgba(255,255,255,.8)',
  searchClear: 'rgba(255,255,255,.85)',

  // beranda
  statLabel: '#777777',
  statValue: '#4a1d6e',
  emptyText: '#777777',
  recentTitle: '#2d2340',
  recentSub: '#8b8498',
  recentDotBorder: 'rgba(0,0,0,.35)',
  recentPressed: '#f4eefb',
  recentArrow: '#8b8498',
  sectionBorder: '#2b2620',
  sectionCount: 'rgba(43,38,32,.75)',
  linkHover: '#f4eefb',

  // daftar halaman
  iconBtnBg: 'rgba(255,255,255,.75)',
  iconBtnBorder: 'rgba(43,38,32,.25)',
  addPageBg: '#ffd166',
  addPageBorder: '#2b2620',
  addPageText: '#2b2620',
  pageCardBg: 'rgba(255,255,255,.82)',
  pageCardActiveBg: '#ffffff',
  pageCardBorder: 'rgba(43,38,32,.16)',
  pageLeftBorder: '#b9a6d6',
  pageLeftActive: '#7a2fa3',
  pageTitle: '#2d2340',
  pagePreview: '#6b6478',
  pageDate: '#9a93a8',
  pageDeleteIcon: '#8a8395',
  emptyBoxBg: 'rgba(255,255,255,.7)',
  emptyBoxBorder: 'rgba(43,38,32,.18)',
  emptyBoxIcon: '#9a93a8',

  // editor halaman
  backText: '#4a1d6e',
  pinBtnBg: '#ffe9a8',
  pinBtnBorder: '#2b2620',
  pinBtnText: '#2b2620',
  delBtnBg: '#ffffff',
  delBtnBorder: '#2b2620',
  titleBorder: 'rgba(43,38,32,.22)',
  metaText: '#8a8395',
  toolbarBg: '#f6f1e4',
  toolbarBorder: '#2b2620',
  toolbarBtnBg: '#ffffff',
  toolbarBtnBorder: 'rgba(43,38,32,.5)',
  toolbarBtnPressed: '#ffe9c7',
  toolbarText: '#2b2620',
  separator: 'rgba(43,38,32,.25)',

  // modal, input, toast
  modalBackdrop: 'rgba(30,20,40,.5)',
  modalBg: '#fffdf8',
  modalTitle: '#4a1d6e',
  inputBg: '#ffffff',
  inputBorder: 'rgba(43,38,32,.35)',
  inputText: '#2b2620',
  modalBtnBg: '#ffffff',
  modalBtnBorder: '#2b2620',
  modalBtnText: '#2b2620',
  modalBtnPrimaryBg: '#ffd166',
  modalBtnPrimaryText: '#2b2620',
  toastBg: '#2b2620',
  toastText: '#ffffff',

  // pemilih tema
  themeCardBg: '#ffffff',
  themeCardBorder: 'rgba(43,38,32,.18)',
  themeCardActiveBorder: '#7a2fa3',
  themeCardActiveBg: '#faf6ff',
  themeCheck: '#7a2fa3',
  themePreviewBg: '#e7e3da',

  // webview editor
  webBg: '#fffdf8',
  webText: '#2b2620',
  webPlaceholder: '#aaaaaa',
  webH2: '#4a1d6e',
  webH3: '#5b2a86',
  webQuoteBorder: '#ffd166',
  webQuoteText: '#5b5364',
  webQuoteBg: '#fff7dd',
  webLink: '#5b2a86',
  webAccent: '#7a2fa3',
  webDoneText: '#9a93a8',
  webCaret: '#2b2620',
  webScrollBg: '#fffdf8',
};

const DARK_COLORS = {
  // dasar
  bg: '#121016',
  ink: '#eadfce',
  text: '#f2ece1',
  textMuted: '#b3a9bd',
  textFaint: '#9188a0',
  surface: '#221d2c',
  border: '#eadfce',
  shadowColor: '#000000',
  shadowOpacity: 0.5,
  gridLine: 'rgba(255,255,255,.055)',
  headerBorder: 'rgba(255,255,255,.08)',
  spinner: '#d3b3ff',
  placeholder: 'rgba(242,236,225,.3)',

  // papan tempel
  boardEmptyBg: 'rgba(30,25,40,.94)',
  countText: '#b3a9bd',
  btnBg: '#2a2435',
  btnBorder: '#eadfce',
  btnText: '#f2ece1',
  btnDashBg: '#3d2b58',
  primaryBg: '#ffd166',
  primaryText: '#2b2620',

  // aksen umum
  accent: '#ffd166',
  accentText: '#2b2620',
  purpleText: '#d3b3ff',
  purpleText2: '#c7a1ff',
  linkText: '#d3b3ff',
  dangerText: '#ff8fa3',
  dangerPressed: '#5a2a35',

  // dashboard - header & chips
  dashBg: '#121016',
  homeBg: '#121016',
  pagesBg: '#16131d',
  editorBg: '#191621',
  topGradLight: '#341254',
  topGradDark: '#642799',
  heroGradLight: '#341254',
  heroGradDark: '#642799',
  topBarText: '#ffffff',
  heroText: '#ffffff',
  heroSubText: 'rgba(255,255,255,.9)',
  chipsBg: '#1d0c2e',
  chipText: '#2b1a3a',
  chipBorder: 'rgba(0,0,0,.45)',
  chipActiveBorder: '#ffffff',
  chipCountBg: 'rgba(255,255,255,.55)',
  chipCountText: '#2b1a3a',
  addChipBorder: 'rgba(255,255,255,.4)',
  addChipText: '#ffffff',
  boardBtnBg: '#ffd166',
  boardBtnBorder: '#ffd166',
  boardBtnText: '#3a2a00',
  themeBtnBg: 'rgba(255,255,255,.1)',
  themeBtnBorder: 'rgba(255,255,255,.35)',
  themeBtnIcon: '#ffffff',
  searchBg: 'rgba(255,255,255,.08)',
  searchBorder: 'rgba(255,255,255,.22)',
  searchText: '#ffffff',
  searchPlaceholder: 'rgba(255,255,255,.6)',
  searchIcon: 'rgba(255,255,255,.75)',
  searchClear: 'rgba(255,255,255,.8)',

  // beranda
  statLabel: '#b3a9bd',
  statValue: '#d3b3ff',
  emptyText: '#b3a9bd',
  recentTitle: '#f2ece1',
  recentSub: '#9188a0',
  recentDotBorder: 'rgba(255,255,255,.35)',
  recentPressed: '#2a2336',
  recentArrow: '#9188a0',
  sectionBorder: '#2b2620',
  sectionCount: 'rgba(43,38,32,.75)',
  linkHover: '#2a2336',

  // daftar halaman
  iconBtnBg: '#241f2e',
  iconBtnBorder: 'rgba(255,255,255,.18)',
  addPageBg: '#ffd166',
  addPageBorder: '#2b2620',
  addPageText: '#2b2620',
  pageCardBg: '#221d2c',
  pageCardActiveBg: '#2b2437',
  pageCardBorder: 'rgba(255,255,255,.09)',
  pageLeftBorder: '#4a3c63',
  pageLeftActive: '#c9a4ff',
  pageTitle: '#f2ece1',
  pagePreview: '#b3a9bd',
  pageDate: '#9188a0',
  pageDeleteIcon: '#9188a0',
  emptyBoxBg: 'rgba(34,29,44,.8)',
  emptyBoxBorder: 'rgba(255,255,255,.16)',
  emptyBoxIcon: '#9188a0',

  // editor halaman
  backText: '#d3b3ff',
  pinBtnBg: '#ffd166',
  pinBtnBorder: '#2b2620',
  pinBtnText: '#2b2620',
  delBtnBg: '#241f2e',
  delBtnBorder: '#eadfce',
  titleBorder: 'rgba(255,255,255,.18)',
  metaText: '#9188a0',
  toolbarBg: '#231e2d',
  toolbarBorder: '#eadfce',
  toolbarBtnBg: '#2f283b',
  toolbarBtnBorder: 'rgba(234,223,206,.4)',
  toolbarBtnPressed: '#3d3350',
  toolbarText: '#f2ece1',
  separator: 'rgba(255,255,255,.18)',

  // modal, input, toast
  modalBackdrop: 'rgba(0,0,0,.65)',
  modalBg: '#221d2c',
  modalTitle: '#d3b3ff',
  inputBg: '#17131f',
  inputBorder: 'rgba(255,255,255,.2)',
  inputText: '#f2ece1',
  modalBtnBg: '#2f283b',
  modalBtnBorder: '#eadfce',
  modalBtnText: '#f2ece1',
  modalBtnPrimaryBg: '#ffd166',
  modalBtnPrimaryText: '#2b2620',
  toastBg: '#eadfce',
  toastText: '#1a151f',

  // pemilih tema
  themeCardBg: '#241f2e',
  themeCardBorder: 'rgba(255,255,255,.14)',
  themeCardActiveBorder: '#d3b3ff',
  themeCardActiveBg: '#2a2336',
  themeCheck: '#d3b3ff',
  themePreviewBg: '#121016',

  // webview editor
  webBg: '#191621',
  webText: '#f2ece1',
  webPlaceholder: '#7d748b',
  webH2: '#d3b3ff',
  webH3: '#c7a1ff',
  webQuoteBorder: '#ffd166',
  webQuoteText: '#cfc5db',
  webQuoteBg: '#262032',
  webLink: '#d3b3ff',
  webAccent: '#c9a4ff',
  webDoneText: '#8f8699',
  webCaret: '#f2ece1',
  webScrollBg: '#191621',
};

export const THEMES = {
  light: {
    key: 'light',
    label: 'Terang',
    description: 'Kertas terang & tinta gelap',
    isDark: false,
    colors: LIGHT_COLORS,
  },
  dark: {
    key: 'dark',
    label: 'Gelap',
    description: 'Nyaman untuk mata di malam hari',
    isDark: true,
    colors: DARK_COLORS,
  },
};

export const THEME_OPTIONS = [
  { key: 'light', label: 'Terang', description: 'Kertas terang & tinta gelap', icon: 'sunny-outline' },
  { key: 'dark', label: 'Gelap', description: 'Nyaman untuk mata di malam hari', icon: 'moon-outline' },
  { key: 'system', label: 'Ikuti Sistem', description: 'Menyesuaikan pengaturan perangkat', icon: 'phone-portrait-outline' },
];

export const DEFAULT_THEME_PREF = 'light';

export function resolveTheme(preference, systemScheme) {
  const key =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  return THEMES[key] || THEMES.light;
}

export function makeShadow(colors, size = 3) {
  return {
    shadowColor: colors.shadowColor,
    shadowOffset: { width: size, height: size },
    shadowOpacity: colors.shadowOpacity,
    shadowRadius: 0,
    elevation: 3,
  };
}
