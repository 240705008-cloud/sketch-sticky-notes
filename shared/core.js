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
  };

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
  };
});
