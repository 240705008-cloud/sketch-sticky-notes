import { NOTE_COLORS, SEC_COLORS } from './theme';

export const HOME = '__home';
export const BOARD = '__board';

export function uid() {
  return 'n' + Date.now() + Math.random().toString(36).slice(2, 7);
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

// Ubah HTML halaman menjadi teks biasa (sama seperti htmlToText versi web)
export function htmlToText(html) {
  const s = String(html == null ? '' : html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|blockquote|ul|ol|tr)>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(nbsp|amp|lt|gt|quot|#39|#x27);/g, (m) => ENTITIES[m] || ' ');
  return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export function fmtDate(ts) {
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

export function wordCount(text) {
  const t = (text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

export function pagePreview(p) {
  const txt = htmlToText(p && p.html);
  if (!txt) return '(kosong)';
  return txt.length > 90 ? txt.slice(0, 90) + '…' : txt;
}

// Teks sticky note hasil "Tempel ke Papan" (sama seperti pinPageToBoard di web)
export function pageToStickyText(page) {
  const title = ((page && page.title) || '').trim();
  const body = htmlToText(page && page.html).trim();
  const text = ((title ? title + '\n' : '') + body).trim() || '(Halaman kosong)';
  return text.slice(0, 280);
}

export function defaultNotes() {
  return [
    {
      id: uid(),
      x: 12,
      y: 16,
      rot: -2,
      color: '#ffe066',
      text: 'Target minggu ini:\n• Selesai revisi laporan\n• Olahraga 3x',
    },
    {
      id: uid(),
      x: 195,
      y: 120,
      rot: 2.5,
      color: '#a0c4ff',
      text: 'Hal penting: jangan lupa deadline hari Jumat!',
    },
  ];
}

export function defaultDashState() {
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

export function normalizeDashState(d) {
  if (!d || !Array.isArray(d.sections) || !Array.isArray(d.pages)) {
    return defaultDashState();
  }
  const sections = d.sections
    .filter((s) => s && s.id)
    .map((s, i) => ({
      id: s.id,
      name: s.name || 'Tanpa Nama',
      color: s.color || SEC_COLORS[i % SEC_COLORS.length],
    }));
  const pages = d.pages
    .filter((p) => p && p.id)
    .map((p) => ({
      id: p.id,
      sectionId: p.sectionId,
      title: p.title || '',
      html: p.html || '',
      created: p.created || Date.now(),
      updated: p.updated || Date.now(),
    }));
  let activeSection = d.activeSection || HOME;
  if (activeSection === BOARD) activeSection = HOME;
  if (activeSection !== HOME && !sections.some((s) => s.id === activeSection)) {
    activeSection = HOME;
  }
  return {
    activeSection,
    activePage: d.activePage || null,
    sections,
    pages,
  };
}

export function randomNoteColor() {
  return NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
}
