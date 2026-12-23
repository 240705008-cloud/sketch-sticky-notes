// Wrapper tipis: seluruh logika data & helper berasal dari shared/core.js
// (satu sumber kebenaran yang sama dengan versi web & desktop).
import core from '../../shared/core';

export const HOME = core.HOME;
export const BOARD = core.BOARD;
export const CHECKLIST_HTML = core.CHECKLIST_HTML;

export const uid = core.uid;
export const htmlToText = core.htmlToText;
export const fmtDate = core.fmtDate;
export const wordCount = core.wordCount;
export const pagePreview = core.pagePreview;
export const pageToStickyText = core.pageToStickyText;
export const randomNoteColor = core.randomNoteColor;
export const defaultNotes = core.defaultNotes;
export const createPageNote = core.createPageNote;
export const defaultDashState = core.defaultDashState;
export const normalizeDashState = core.normalizeDashState;
