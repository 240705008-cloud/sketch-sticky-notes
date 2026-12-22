"""
Sketch Sticky Notes - Desktop Widget
------------------------------------
Catatan tempel (sticky notes) yang benar-benar tampil di desktop Windows.
Setiap catatan adalah jendela kecil tanpa bingkai yang bisa:
  - di-drag (bagian selotip / header)
  - ditulis langsung di dalamnya
  - diganti warna (tombol warna)
  - di-pin selalu di atas (tombol PIN)
  - dihapus (tombol X)

Semua catatan & posisinya otomatis tersimpan di notes.json (satu folder).
Jalankan dengan: pythonw sticky_notes_desktop.pyw
"""

import ctypes
import json
import os
import socket
import sys
import uuid
import tkinter as tk
from tkinter import messagebox

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(1)
except Exception:
    pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "notes.json")

COLORS = [
    "#ffe066", "#ffd166", "#ef8354", "#f4a261", "#90be6d",
    "#fec89a", "#ffadad", "#c9ec95", "#a0c4ff",
]
INK = "#2b2620"
NOTE_W, NOTE_H = 252, 232
TEXT_FONT = ("Segoe Print", 11)
UI_FONT = ("Segoe UI", 9, "bold")
TITLE_FONT = ("Segoe UI", 10, "bold")


def uid():
    return uuid.uuid4().hex[:10]


class NoteWindow(tk.Toplevel):
    """Satu sticky note = satu jendela kecil tanpa bingkai."""

    def __init__(self, app, data):
        super().__init__(app.root)
        self.app = app
        self.data = data
        self._dx = 0
        self._dy = 0
        self._moved = False

        self.overrideredirect(True)
        self.configure(bg=INK)
        self.attributes("-topmost", bool(data.get("topmost", True)))
        x, y = int(data.get("x", 140)), int(data.get("y", 160))
        self.geometry(f"{NOTE_W}x{NOTE_H}+{x}+{y}")

        # klik di mana saja pada catatan -> naikkan ke depan
        self.bind("<Button-1>", self._on_click, add="+")

        self.wrap = tk.Frame(self, bg=INK)
        self.wrap.pack(fill="both", expand=True)

        self.card = tk.Frame(self.wrap, bg=data["color"])
        self.card.pack(fill="both", expand=True, padx=2, pady=2)

        # ---- selotip di atas ----
        self.tape = tk.Canvas(
            self.card, height=14, bg=data["color"],
            highlightthickness=0, bd=0, cursor="fleur",
        )
        self.tape.pack(fill="x")
        self.tape.bind("<Configure>", self._draw_tape)
        self._bind_drag(self.tape)

        # ---- bar tombol ----
        self.bar = tk.Frame(self.card, bg=data["color"])
        self.bar.pack(fill="x", padx=8, pady=(2, 0))
        self._bind_drag(self.bar)

        self.grip = tk.Label(
            self.bar, text="≡", bg=data["color"], fg=INK,
            font=("Segoe UI", 11, "bold"), cursor="fleur", padx=2,
        )
        self.grip.pack(side="left")
        self._bind_drag(self.grip)

        self.pin_lbl = self._make_btn("PIN", "Semat / lepas selalu di atas", self.toggle_pin)
        self.pin_lbl.pack(side="right", padx=(4, 0))
        self.color_lbl = self._make_btn("warna", "Ganti warna catatan", self.cycle_color)
        self.color_lbl.pack(side="right", padx=(4, 0))
        self.del_lbl = self._make_btn("✕", "Hapus catatan ini", self.delete)
        self.del_lbl.pack(side="right", padx=(4, 0))

        # ---- area tulis ----
        self.text = tk.Text(
            self.card, bg=data["color"], fg=INK, font=TEXT_FONT,
            wrap="word", bd=0, highlightthickness=0, padx=10, pady=2,
            insertbackground=INK, selectbackground="#ffffff",
            selectforeground=INK, undo=True,
        )
        self.text.pack(fill="both", expand=True, padx=4, pady=(0, 6))
        self.text.insert("1.0", data.get("text", ""))
        self.text.bind("<KeyRelease>", self._on_text_change)
        self.text.bind("<FocusOut>", self._on_text_change)

        self._update_pin_style()

    # ---------- helpers ----------
    def _make_btn(self, text, tip, cmd):
        lbl = tk.Label(
            self.bar, text=text, bg=self.data["color"], fg=INK,
            font=UI_FONT, cursor="hand2", padx=5, pady=1,
            highlightthickness=1, highlightbackground=INK, highlightcolor=INK,
        )
        lbl.bind("<Button-1>", lambda e: (cmd(), "break")[1])
        lbl.bind("<Enter>", lambda e: lbl.configure(bg="#ffffff"))
        lbl.bind("<Leave>", lambda e: lbl.configure(bg=self.data["color"]))
        return lbl

    def _draw_tape(self, _e=None):
        c = self.tape
        c.delete("all")
        w = max(c.winfo_width(), 120)
        cx = w // 2
        c.create_rectangle(cx - 40, 1, cx + 40, 13, fill="#f6f0e2", outline="#cfc6b4")

    def _bind_drag(self, widget):
        widget.bind("<Button-1>", self._drag_start)
        widget.bind("<B1-Motion>", self._drag_move)
        widget.bind("<ButtonRelease-1>", self._drag_end)

    def _on_click(self, _e=None):
        self.lift()

    # ---------- drag ----------
    def _drag_start(self, e):
        self._dx = e.x_root - self.winfo_x()
        self._dy = e.y_root - self.winfo_y()
        self._moved = False
        self.lift()
        return "break"

    def _drag_move(self, e):
        self._moved = True
        sw, sh = self.winfo_screenwidth(), self.winfo_screenheight()
        x = max(-NOTE_W + 70, min(e.x_root - self._dx, sw - 70))
        y = max(0, min(e.y_root - self._dy, sh - 50))
        self.geometry(f"+{x}+{y}")
        self.data["x"], self.data["y"] = x, y

    def _drag_end(self, _e=None):
        if self._moved:
            self.app.schedule_save(0)
        self._moved = False

    # ---------- text ----------
    def _on_text_change(self, _e=None):
        self.data["text"] = self.text.get("1.0", "end-1c")
        self.app.schedule_save()

    # ---------- warna ----------
    def cycle_color(self):
        cur = self.data.get("color")
        i = COLORS.index(cur) if cur in COLORS else -1
        self.data["color"] = COLORS[(i + 1) % len(COLORS)]
        self._apply_color()
        self.app.schedule_save(0)

    def _apply_color(self):
        c = self.data["color"]
        for w in (self.card, self.tape, self.bar, self.grip, self.text,
                  self.pin_lbl, self.color_lbl, self.del_lbl):
            w.configure(bg=c)
        self._draw_tape()

    # ---------- pin ----------
    def toggle_pin(self):
        val = not bool(self.data.get("topmost", True))
        self.data["topmost"] = val
        self.attributes("-topmost", val)
        self._update_pin_style()
        self.app.schedule_save(0)

    def _update_pin_style(self):
        on = bool(self.data.get("topmost", True))
        self.pin_lbl.configure(fg="#c0392b" if on else "#8a8a8a")

    # ---------- hapus ----------
    def delete(self):
        if not messagebox.askyesno(
            "Hapus catatan", "Hapus catatan ini?", parent=self.app.toolbar
        ):
            return
        self.app.notes_data = [
            n for n in self.app.notes_data if n["id"] != self.data["id"]
        ]
        self.app.windows.pop(self.data["id"], None)
        self.app.schedule_save(0)
        self.destroy()


class StickyApp:
    def __init__(self):
        self.root = tk.Tk()
        self.root.withdraw()
        self._save_job = None
        self.windows = {}

        loaded = self._load()
        if loaded is None:
            sw = self.root.winfo_screenwidth()
            self.notes_data = [
                {
                    "id": uid(), "x": sw - NOTE_W - 40, "y": 96,
                    "color": "#ffe066", "topmost": True,
                    "text": "Target minggu ini:\n- Selesaikan laporan\n- Olahraga 3x",
                },
                {
                    "id": uid(), "x": sw - NOTE_W - 320, "y": 180,
                    "color": "#a0c4ff", "topmost": True,
                    "text": "Jangan lupa deadline hari Jumat!",
                },
            ]
            self._save_now()
        else:
            self.notes_data = loaded

        self._build_toolbar()
        for d in self.notes_data:
            self._open_note(d)

    # ---------- penyimpanan ----------
    def _load(self):
        """Hasil: list catatan, atau None kalau file belum ada / rusak."""
        if not os.path.exists(DATA_FILE):
            return None
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, list) else None
        except Exception:
            return None

    def _save_now(self):
        self._save_job = None
        try:
            tmp = DATA_FILE + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self.notes_data, f, ensure_ascii=False, indent=2)
            os.replace(tmp, DATA_FILE)
        except Exception as exc:  # pragma: no cover
            print("Gagal menyimpan:", exc)

    def schedule_save(self, delay=350):
        if self._save_job is not None:
            try:
                self.root.after_cancel(self._save_job)
            except Exception:
                pass
        self._save_job = self.root.after(max(delay, 1), self._save_now)

    # ---------- toolbar ----------
    def _build_toolbar(self):
        tb = tk.Toplevel(self.root)
        tb.overrideredirect(True)
        tb.attributes("-topmost", True)
        tb.configure(bg=INK)
        self.toolbar = tb

        inner = tk.Frame(tb, bg="#fffdf5")
        inner.pack(padx=2, pady=2)

        title = tk.Label(
            inner, text="Sketch Sticky Notes", bg="#fffdf5", fg=INK,
            font=TITLE_FONT, padx=12, pady=7, cursor="fleur",
        )
        title.pack(side="left")

        count = tk.Label(
            inner, text=f"{len(self.notes_data)} catatan", bg="#fffdf5",
            fg="#777777", font=("Segoe UI", 8), padx=4,
        )
        count.pack(side="left")
        self.count_lbl = count

        def make(text, cmd, bg="#ffffff"):
            b = tk.Label(
                inner, text=text, bg=bg, fg=INK, font=UI_FONT,
                padx=10, pady=5, cursor="hand2",
                highlightthickness=1, highlightbackground=INK,
            )
            b.bind("<Button-1>", lambda e: (cmd(), "break")[1])
            return b

        self.quit_lbl = make("✕", self.quit)
        self.quit_lbl.pack(side="right", padx=(0, 8), pady=6)
        self.clear_lbl = make("Hapus Semua", self.clear_all)
        self.clear_lbl.pack(side="right", padx=(0, 6), pady=6)
        self.new_lbl = make("+ Catatan", self.add_note, "#ffd166")
        self.new_lbl.pack(side="right", padx=(0, 10), pady=6)

        # drag toolbar lewat judulnya
        def start(e):
            tb._dx = e.x_root - tb.winfo_x()
            tb._dy = e.y_root - tb.winfo_y()

        def move(e):
            tb.geometry(f"+{e.x_root - tb._dx}+{e.y_root - tb._dy}")

        for w in (title, tb, inner):
            w.bind("<Button-1>", start)
            w.bind("<B1-Motion>", move)

        tb.update_idletasks()
        sw = tb.winfo_screenwidth()
        x = max(10, (sw - tb.winfo_reqwidth()) // 2)
        tb.geometry(f"+{x}+16")

    def _update_count(self):
        self.count_lbl.configure(text=f"{len(self.notes_data)} catatan")

    # ---------- aksi ----------
    def _open_note(self, data):
        win = NoteWindow(self, data)
        self.windows[data["id"]] = win
        return win

    def add_note(self):
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        n = len(self.notes_data)
        x = max(10, min(sw - NOTE_W - 30 - (n % 6) * 36, sw - NOTE_W - 10))
        y = max(70, min(96 + (n % 6) * 32, sh - NOTE_H - 60))
        data = {
            "id": uid(), "x": x, "y": y,
            "color": COLORS[n % len(COLORS)],
            "topmost": True, "text": "",
        }
        self.notes_data.append(data)
        win = self._open_note(data)
        self._update_count()
        self.schedule_save(0)
        win.lift()
        win.text.focus_force()

    def clear_all(self):
        if not self.notes_data:
            return
        if not messagebox.askyesno(
            "Hapus semua", "Yakin hapus SEMUA catatan?", parent=self.toolbar
        ):
            return
        for w in list(self.windows.values()):
            w.destroy()
        self.windows.clear()
        self.notes_data = []
        self._update_count()
        self.schedule_save(0)

    def quit(self):
        if self._save_job is not None:
            try:
                self.root.after_cancel(self._save_job)
            except Exception:
                pass
        self._save_now()
        self.root.destroy()

    def run(self):
        self.root.mainloop()


def main():
    # cegah aplikasi terbuka dua kali (biar notes.json tidak bentrok)
    lock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        lock.bind(("127.0.0.1", 48765))
        lock.listen(1)
    except OSError:
        try:
            messagebox.showinfo(
                "Sketch Sticky Notes",
                "Aplikasi Sketch Sticky Notes sudah berjalan di desktop.",
            )
        except Exception:
            pass
        sys.exit(0)

    app = StickyApp()
    app.run()
    lock.close()


if __name__ == "__main__":
    main()
