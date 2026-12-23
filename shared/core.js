/**
 * Sketch Sticky Notes — inti bersama (shared core)
 *
 * Satu sumber kebenaran untuk konstanta, kunci penyimpanan, data default,
 * dan helper yang dipakai oleh SEMUA platform:
 *   - web/desktop : dimuat lewat <script src="../shared/core.js"> -> window.SketchCore
 *   - mobile      : di-import lewat Metro (watchFolders) -> import core from '../../shared/core'
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SketchCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ---------- kunci penyimpanan lokal (sama di semua platform) ----------
  const STORAGE_KEYS = {
    NOTES: 'sketch-sticky-notes-v1',
    DASHBOARD: 'sketch-dashboard-v1',
    THEME: 'sketch-theme-pref-v1',
    APPEARANCE: 'sketch-appearance-v1',
  };

  // ---------- tema warna & tipografi (web + desktop) ----------
  // Setiap tema adalah palet token warna yang dipetakan ke CSS variable --nama-token.
  const THEME_PRESETS = [
    {
      id: 'classic',
      name: 'Ungu Klasik',
      dark: false,
      preview: ['#4a1d6e', '#7a2fa3', '#ffd166', '#f3eef8'],
      palette: {
        appBg: '#e7e3da',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #eef3f8 0%, transparent 50%), radial-gradient(circle at 80% 90%, #fbeff2 0%, transparent 50%)',
        uiInk: '#2b2620',
        muted: '#6b6478',
        faint: '#8a8395',
        surface: '#ffffff',
        surface2: '#f6f1e4',
        panel: '#f3eef8',
        paper: '#fffdf8',
        line: 'rgba(43,38,32,.22)',
        borderStrong: '#2b2620',
        shadow: 'rgba(43,38,32,.22)',
        topA: '#4a1d6e',
        topB: '#7a2fa3',
        railA: '#4a1d6e',
        railB: '#361454',
        heroA: '#4a1d6e',
        heroB: '#8a3fb8',
        accent: '#7a2fa3',
        accentStrong: '#4a1d6e',
        accentHover: 'rgba(122,47,163,.09)',
        accentSoftStrong: '#eadcff',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#3a2a00',
        quoteBg: '#fff7dd',
        toolbarBg: 'rgba(255,255,255,.85)',
        dangerBg: '#ffb3b3',
        dangerInk: '#7a0b1e',
        modalBackdrop: 'rgba(30,20,40,.55)',
        toastBg: '#2b2620',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'light',
      name: 'Terang Biru',
      dark: false,
      preview: ['#1d4e89', '#3a7bd5', '#ffd166', '#eef4fb'],
      palette: {
        appBg: '#e8f0f8',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #ffffff 0%, transparent 55%), radial-gradient(circle at 85% 90%, #e3effc 0%, transparent 55%)',
        uiInk: '#1e2a3a',
        muted: '#5c6f86',
        faint: '#8296ad',
        surface: '#ffffff',
        surface2: '#eef4fb',
        panel: '#f3f8fe',
        paper: '#fcfdff',
        line: 'rgba(30,42,58,.2)',
        borderStrong: '#1e2a3a',
        shadow: 'rgba(30,42,58,.2)',
        topA: '#1d4e89',
        topB: '#3a7bd5',
        railA: '#1d4e89',
        railB: '#163b6a',
        heroA: '#1d4e89',
        heroB: '#3f80d8',
        accent: '#2563eb',
        accentStrong: '#1d4e89',
        accentHover: 'rgba(37,99,235,.09)',
        accentSoftStrong: '#dbeafe',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#3a2a00',
        quoteBg: '#eef6ff',
        toolbarBg: 'rgba(255,255,255,.88)',
        dangerBg: '#ffc2c2',
        dangerInk: '#8a1020',
        modalBackdrop: 'rgba(12,30,52,.55)',
        toastBg: '#1e2a3a',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'dark',
      name: 'Gelap Malam',
      dark: true,
      preview: ['#271146', '#5b2a86', '#ffd166', '#15121e'],
      palette: {
        appBg: '#100e17',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #1f1735 0%, transparent 55%), radial-gradient(circle at 80% 90%, #2b1626 0%, transparent 55%)',
        uiInk: '#f1e9ff',
        muted: '#b9afcd',
        faint: '#9389a8',
        surface: '#262133',
        surface2: '#211c2e',
        panel: '#1a1625',
        paper: '#15121e',
        line: 'rgba(255,255,255,.16)',
        borderStrong: '#b8a8d9',
        shadow: 'rgba(0,0,0,.45)',
        topA: '#271146',
        topB: '#5b2a86',
        railA: '#1b1030',
        railB: '#261843',
        heroA: '#2c1550',
        heroB: '#6a2fa3',
        accent: '#c59bff',
        accentStrong: '#e0c8ff',
        accentHover: 'rgba(197,155,255,.14)',
        accentSoftStrong: '#3a2a55',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#2b1a00',
        quoteBg: '#2a2318',
        toolbarBg: 'rgba(34,29,48,.92)',
        dangerBg: '#7a2a3a',
        dangerInk: '#ffd9e0',
        modalBackdrop: 'rgba(0,0,0,.66)',
        toastBg: '#f1e9ff',
        toastInk: '#15121e',
      },
    },
    {
      id: 'sepia',
      name: 'Krem Hangat',
      dark: false,
      preview: ['#6b4a2f', '#9c6b3f', '#ffd166', '#f3e9d2'],
      palette: {
        appBg: '#efe4cc',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #fbf3e3 0%, transparent 55%), radial-gradient(circle at 85% 90%, #f3e0c4 0%, transparent 55%)',
        uiInk: '#3a2c1d',
        muted: '#75634f',
        faint: '#95846e',
        surface: '#fffaf0',
        surface2: '#f3e8d2',
        panel: '#f5ecd9',
        paper: '#fffaf0',
        line: 'rgba(58,44,29,.22)',
        borderStrong: '#3a2c1d',
        shadow: 'rgba(58,44,29,.22)',
        topA: '#6b4a2f',
        topB: '#9c6b3f',
        railA: '#5a3d26',
        railB: '#3f2a19',
        heroA: '#6b4a2f',
        heroB: '#a87445',
        accent: '#9a5b13',
        accentStrong: '#6b3d0c',
        accentHover: 'rgba(154,91,19,.1)',
        accentSoftStrong: '#f0dcbb',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#3a2a00',
        quoteBg: '#f7ecd4',
        toolbarBg: 'rgba(255,250,240,.9)',
        dangerBg: '#e8b4a8',
        dangerInk: '#6b1d12',
        modalBackdrop: 'rgba(40,28,15,.55)',
        toastBg: '#3a2c1d',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'mint',
      name: 'Hijau Mint',
      dark: false,
      preview: ['#0f766e', '#14b8a6', '#ffe066', '#eaf7f1'],
      palette: {
        appBg: '#e6f5ef',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #f7fffc 0%, transparent 55%), radial-gradient(circle at 85% 90%, #d9f2e8 0%, transparent 55%)',
        uiInk: '#17342d',
        muted: '#55756c',
        faint: '#7a968e',
        surface: '#ffffff',
        surface2: '#e6f4ee',
        panel: '#eef9f4',
        paper: '#fbfffd',
        line: 'rgba(23,52,45,.2)',
        borderStrong: '#17342d',
        shadow: 'rgba(23,52,45,.2)',
        topA: '#0f766e',
        topB: '#14b8a6',
        railA: '#0f5e58',
        railB: '#0b4843',
        heroA: '#0f766e',
        heroB: '#1fb8a6',
        accent: '#0f766e',
        accentStrong: '#0b5c55',
        accentHover: 'rgba(15,118,110,.1)',
        accentSoftStrong: '#c9efe4',
        highlight: '#ffe066',
        highlightHover: '#fff0a3',
        highlightInk: '#2f2a00',
        quoteBg: '#e9faf3',
        toolbarBg: 'rgba(255,255,255,.88)',
        dangerBg: '#ffc2c2',
        dangerInk: '#7a1020',
        modalBackdrop: 'rgba(10,40,36,.55)',
        toastBg: '#17342d',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'pink',
      name: 'Merah Muda',
      dark: false,
      preview: ['#9d2c6b', '#d9539b', '#ffe066', '#fdf0f6'],
      palette: {
        appBg: '#fbe8f2',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #fff8fc 0%, transparent 55%), radial-gradient(circle at 85% 90%, #f7d8e9 0%, transparent 55%)',
        uiInk: '#3b1f2d',
        muted: '#7d5a6b',
        faint: '#a17d8f',
        surface: '#ffffff',
        surface2: '#fbeaf4',
        panel: '#fdf2f8',
        paper: '#fffbfd',
        line: 'rgba(59,31,45,.2)',
        borderStrong: '#3b1f2d',
        shadow: 'rgba(59,31,45,.2)',
        topA: '#9d2c6b',
        topB: '#d9539b',
        railA: '#7a2254',
        railB: '#5a183c',
        heroA: '#9d2c6b',
        heroB: '#dd6aa8',
        accent: '#c03681',
        accentStrong: '#8f2360',
        accentHover: 'rgba(192,54,129,.1)',
        accentSoftStrong: '#f9d6ea',
        highlight: '#ffe066',
        highlightHover: '#fff0a3',
        highlightInk: '#3a2a00',
        quoteBg: '#fff0f7',
        toolbarBg: 'rgba(255,255,255,.88)',
        dangerBg: '#ffc2cf',
        dangerInk: '#7a102a',
        modalBackdrop: 'rgba(48,12,32,.55)',
        toastBg: '#3b1f2d',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'ocean',
      name: 'Biru Samudra',
      dark: false,
      preview: ['#0c4a6e', '#0284c7', '#ffd166', '#e8f3fa'],
      palette: {
        appBg: '#e3f1fa',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #f7fcff 0%, transparent 55%), radial-gradient(circle at 85% 90%, #d4eaf7 0%, transparent 55%)',
        uiInk: '#122a3b',
        muted: '#4e6c82',
        faint: '#7591a6',
        surface: '#ffffff',
        surface2: '#e7f2fa',
        panel: '#eef7fd',
        paper: '#fbfeff',
        line: 'rgba(18,42,59,.2)',
        borderStrong: '#122a3b',
        shadow: 'rgba(18,42,59,.2)',
        topA: '#0c4a6e',
        topB: '#0284c7',
        railA: '#0a3f5f',
        railB: '#072f48',
        heroA: '#0c4a6e',
        heroB: '#1e90d6',
        accent: '#0369a1',
        accentStrong: '#0c4a6e',
        accentHover: 'rgba(3,105,161,.1)',
        accentSoftStrong: '#cde8fa',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#3a2a00',
        quoteBg: '#e8f5fd',
        toolbarBg: 'rgba(255,255,255,.88)',
        dangerBg: '#ffc2c2',
        dangerInk: '#7a1020',
        modalBackdrop: 'rgba(6,28,42,.55)',
        toastBg: '#122a3b',
        toastInk: '#ffffff',
      },
    },
    {
      id: 'sunset',
      name: 'Senja Oranye',
      dark: false,
      preview: ['#9a3412', '#ea580c', '#ffd166', '#fff1e6'],
      palette: {
        appBg: '#ffe9d6',
        appBgImage:
          'radial-gradient(circle at 20% 10%, #fff8f1 0%, transparent 55%), radial-gradient(circle at 85% 90%, #ffe0c2 0%, transparent 55%)',
        uiInk: '#3d2112',
        muted: '#805c47',
        faint: '#a4806a',
        surface: '#fffdfb',
        surface2: '#ffeedf',
        panel: '#fff5eb',
        paper: '#fffbf7',
        line: 'rgba(61,33,18,.2)',
        borderStrong: '#3d2112',
        shadow: 'rgba(61,33,18,.2)',
        topA: '#9a3412',
        topB: '#ea580c',
        railA: '#7c2d12',
        railB: '#5a2110',
        heroA: '#9a3412',
        heroB: '#f97316',
        accent: '#c2410c',
        accentStrong: '#8a2e09',
        accentHover: 'rgba(194,65,12,.1)',
        accentSoftStrong: '#ffd9bd',
        highlight: '#ffd166',
        highlightHover: '#ffe08a',
        highlightInk: '#3a2a00',
        quoteBg: '#fff0e2',
        toolbarBg: 'rgba(255,253,251,.88)',
        dangerBg: '#ffc2c2',
        dangerInk: '#7a1020',
        modalBackdrop: 'rgba(50,22,8,.55)',
        toastBg: '#3d2112',
        toastInk: '#ffffff',
      },
    },
  ];

  const FONT_FAMILIES = [
    { id: 'system', name: 'Sistem (Segoe UI)', stack: "'Segoe UI', Tahoma, sans-serif" },
    { id: 'hand', name: 'Tulisan Tangan (Segoe Print)', stack: "'Segoe Print', 'Comic Sans MS', cursive" },
    { id: 'comic', name: 'Komik (Comic Sans MS)', stack: "'Comic Sans MS', 'Segoe Print', cursive" },
    { id: 'serif', name: 'Georgia (Serif)', stack: "Georgia, 'Times New Roman', serif" },
    { id: 'trebuchet', name: 'Trebuchet MS', stack: "'Trebuchet MS', 'Segoe UI', sans-serif" },
    { id: 'verdana', name: 'Verdana', stack: "Verdana, 'Segoe UI', sans-serif" },
    { id: 'arial', name: 'Arial', stack: 'Arial, Helvetica, sans-serif' },
    { id: 'courier', name: 'Courier New (Mono)', stack: "'Courier New', Consolas, monospace" },
  ];

  const FONT_WEIGHTS = [
    { value: 400, label: 'Normal' },
    { value: 500, label: 'Sedang' },
    { value: 600, label: 'Semi Tebal' },
    { value: 700, label: 'Tebal' },
  ];

  const DEFAULT_APPEARANCE = {
    theme: 'classic',
    bodyFont: 'system',
    headingFont: 'hand',
    fontSize: 15.5,
    lineHeight: 1.7,
    fontWeight: 400,
    noteFontSize: 15,
  };

  function defaultAppearance() {
    return {
      theme: DEFAULT_APPEARANCE.theme,
      bodyFont: DEFAULT_APPEARANCE.bodyFont,
      headingFont: DEFAULT_APPEARANCE.headingFont,
      fontSize: DEFAULT_APPEARANCE.fontSize,
      lineHeight: DEFAULT_APPEARANCE.lineHeight,
      fontWeight: DEFAULT_APPEARANCE.fontWeight,
      noteFontSize: DEFAULT_APPEARANCE.noteFontSize,
    };
  }

  function clampNumber(value, min, max, fallback, decimals) {
    let n = Number(value);
    if (!isFinite(n)) n = fallback;
    if (n < min) n = min;
    if (n > max) n = max;
    const p = Math.pow(10, decimals || 0);
    return Math.round(n * p) / p;
  }

  function normalizeAppearance(a) {
    const out = defaultAppearance();
    if (!a || typeof a !== 'object') return out;
    if (THEME_PRESETS.some(function (t) { return t.id === a.theme; })) out.theme = a.theme;
    if (FONT_FAMILIES.some(function (f) { return f.id === a.bodyFont; })) out.bodyFont = a.bodyFont;
    if (FONT_FAMILIES.some(function (f) { return f.id === a.headingFont; })) out.headingFont = a.headingFont;
    out.fontSize = clampNumber(a.fontSize, 12, 24, out.fontSize, 1);
    out.lineHeight = clampNumber(a.lineHeight, 1.2, 2.2, out.lineHeight, 2);
    out.noteFontSize = clampNumber(a.noteFontSize, 12, 24, out.noteFontSize, 1);
    const w = Number(a.fontWeight);
    if (FONT_WEIGHTS.some(function (f) { return f.value === w; })) out.fontWeight = w;
    return out;
  }

  // ---------- warna ----------
  // Warna catatan tempel (9 warna sketsa)
  const NOTE_COLORS = [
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

  // Warna bagian dashboard (gaya tab section OneNote)
  const SEC_COLORS = [
    '#ffd166',
    '#ffadad',
    '#a0c4ff',
    '#c9ec95',
    '#fec89a',
    '#d0bfff',
    '#90e0ef',
    '#ffc6ff',
  ];

  // Tinta gelap tetap untuk kertas sticky note & kartu bagian berwarna
  const NOTE_INK = '#2b2620';

  // ---------- id bagian spesial dashboard ----------
  const HOME = '__home';
  const BOARD = '__board';

  // Snippet checklist yang sama untuk editor web & mobile
  const CHECKLIST_HTML =
    '<ul class="todo-list"><li><input type="checkbox" contenteditable="false"><span>Tugas baru</span></li></ul>';

  // ---------- helper umum ----------
  function uid() {
    return 'n' + Date.now() + Math.random().toString(36).slice(2, 7);
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  const ENTITIES = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
  };

  // Ubah HTML halaman menjadi teks biasa (dipakai preview, pencarian, & pin ke papan)
  function htmlToText(html) {
    const s = String(html == null ? '' : html)
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|h[1-6]|li|blockquote|ul|ol|tr)>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&(nbsp|amp|lt|gt|quot|#39|#x27);/g, function (m) {
        return ENTITIES[m] || ' ';
      });
    return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function fmtDate(ts) {
    if (!ts) return '-';
    try {
      return new Date(ts).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      try {
        return new Date(ts).toLocaleString();
      } catch (e2) {
        return '-';
      }
    }
  }

  function wordCount(text) {
    const t = (text || '').trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function pagePreview(p, maxLen) {
    const limit = typeof maxLen === 'number' ? maxLen : 90;
    const txt = htmlToText(p && p.html);
    if (!txt) return '(kosong)';
    return txt.length > limit ? txt.slice(0, limit) + '…' : txt;
  }

  // Teks sticky note hasil "Tempel ke Papan"
  function pageToStickyText(page) {
    const title = ((page && page.title) || '').trim();
    const body = htmlToText(page && page.html).trim();
    const text = ((title ? title + '\n' : '') + body).trim() || '(Halaman kosong)';
    return text.slice(0, 280);
  }

  // ---------- data sticky notes ----------
  function randomNoteColor() {
    return NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
  }

  function randomRotation() {
    return +(Math.random() * 7 - 3.5).toFixed(1);
  }

  function defaultNotes(opts) {
    const compact = !!(opts && opts.compact);
    return [
      {
        id: uid(),
        x: compact ? 12 : 120,
        y: compact ? 16 : 150,
        rot: -2,
        color: '#ffe066',
        text: 'Target minggu ini:\n• Selesai revisi laporan\n• Olahraga 3x',
      },
      {
        id: uid(),
        x: compact ? 195 : 430,
        y: compact ? 120 : 260,
        rot: 2.5,
        color: '#a0c4ff',
        text: 'Hal penting: jangan lupa deadline hari Jumat!',
      },
    ];
  }

  // Buat sticky note dari halaman dashboard pada posisi (x, y) tertentu
  function createPageNote(page, x, y) {
    return {
      id: uid(),
      x: x,
      y: y,
      rot: randomRotation(),
      color: randomNoteColor(),
      text: pageToStickyText(page),
    };
  }

  // ---------- data dashboard ----------
  function defaultDashState() {
    const t = Date.now();
    const sTarget = uid();
    const sIde = uid();
    const sJurnal = uid();
    return {
      activeSection: HOME,
      activePage: null,
      sections: [
        { id: sTarget, name: 'Target', color: '#ffd166' },
        { id: sIde, name: 'Ide', color: '#a0c4ff' },
        { id: sJurnal, name: 'Jurnal', color: '#c9ec95' },
      ],
      pages: [
        {
          id: uid(),
          sectionId: sTarget,
          title: 'Target Minggu Ini',
          created: t,
          updated: t,
          html:
            '<h2>Fokus Minggu Ini</h2><p>Tiga hal yang paling penting untuk diselesaikan:</p>' +
            '<ul class="todo-list"><li><input type="checkbox" contenteditable="false"><span>Selesaikan revisi laporan</span></li>' +
            '<li><input type="checkbox" contenteditable="false"><span>Olahraga 3x</span></li>' +
            '<li><input type="checkbox" contenteditable="false"><span>Review keuangan bulanan</span></li></ul>' +
            '<blockquote>Sedikit progres setiap hari lebih baik daripada sempurna tapi tertunda.</blockquote>',
        },
        {
          id: uid(),
          sectionId: sTarget,
          title: 'Target Bulan Ini',
          created: t,
          updated: t - 3600000,
          html:
            '<h2>Target Bulan Ini</h2><ul><li>Menabung 20% dari pemasukan</li>' +
            '<li>Menyelesaikan satu buku</li><li>Belajar hal baru tiap minggu</li></ul>',
        },
        {
          id: uid(),
          sectionId: sIde,
          title: 'Ide Konten',
          created: t,
          updated: t - 7200000,
          html:
            '<h2>Ide Konten</h2><p>Kumpulan ide yang bisa dikembangkan kapan saja:</p>' +
            '<ul><li>Tutorial membuat sticky notes sendiri</li><li>Tips produktivitas mingguan</li>' +
            '<li>Behind the scene proyek</li></ul>',
        },
        {
          id: uid(),
          sectionId: sJurnal,
          title: 'Jurnal Hari Ini',
          created: t,
          updated: t - 10800000,
          html:
            '<h2>Jurnal Hari Ini</h2><p>Hari ini saya ingin lebih fokus pada hal yang benar-benar penting.</p>' +
            '<blockquote>Yang penting bukan sibuk, tapi selesai.</blockquote>' +
            '<p><b>Syukur:</b> masih diberi waktu untuk belajar hal baru.</p>',
        },
      ],
    };
  }

  function normalizeDashState(d) {
    if (!d || !Array.isArray(d.sections) || !Array.isArray(d.pages)) {
      return defaultDashState();
    }
    const sections = d.sections
      .filter(function (s) {
        return s && s.id;
      })
      .map(function (s, i) {
        return {
          id: s.id,
          name: s.name || 'Tanpa Nama',
          color: s.color || SEC_COLORS[i % SEC_COLORS.length],
        };
      });
    const pages = d.pages
      .filter(function (p) {
        return p && p.id;
      })
      .map(function (p) {
        return {
          id: p.id,
          sectionId: p.sectionId,
          title: p.title || '',
          html: p.html || '',
          created: p.created || Date.now(),
          updated: p.updated || Date.now(),
        };
      });
    let activeSection = d.activeSection || HOME;
    if (activeSection === BOARD) activeSection = HOME;
    if (activeSection !== HOME && !sections.some(function (s) { return s.id === activeSection; })) {
      activeSection = HOME;
    }
    let activePage = d.activePage || null;
    if (activePage && !pages.some(function (p) { return p.id === activePage; })) {
      activePage = null;
    }
    return {
      activeSection: activeSection,
      activePage: activePage,
      sections: sections,
      pages: pages,
    };
  }

  return {
    STORAGE_KEYS: STORAGE_KEYS,
    NOTE_COLORS: NOTE_COLORS,
    SEC_COLORS: SEC_COLORS,
    NOTE_INK: NOTE_INK,
    HOME: HOME,
    BOARD: BOARD,
    CHECKLIST_HTML: CHECKLIST_HTML,
    uid: uid,
    escHtml: escHtml,
    htmlToText: htmlToText,
    fmtDate: fmtDate,
    wordCount: wordCount,
    pagePreview: pagePreview,
    pageToStickyText: pageToStickyText,
    randomNoteColor: randomNoteColor,
    randomRotation: randomRotation,
    defaultNotes: defaultNotes,
    createPageNote: createPageNote,
    defaultDashState: defaultDashState,
    normalizeDashState: normalizeDashState,
    THEME_PRESETS: THEME_PRESETS,
    FONT_FAMILIES: FONT_FAMILIES,
    FONT_WEIGHTS: FONT_WEIGHTS,
    DEFAULT_APPEARANCE: DEFAULT_APPEARANCE,
    defaultAppearance: defaultAppearance,
    normalizeAppearance: normalizeAppearance,
  };
});
