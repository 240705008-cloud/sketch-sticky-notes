import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StickyNote from './StickyNote';
import { useTheme } from '../ThemeContext';
import { NOTE_COLORS, NOTE_INK, HAND, makeShadow } from '../theme';
import { uid } from '../data';

const styleCache = new WeakMap();
function getStyles(c) {
  let s = styleCache.get(c);
  if (!s) {
    s = StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: c.bg,
      },
      header: {
        paddingHorizontal: 12,
        paddingTop: 6,
        paddingBottom: 8,
        backgroundColor: c.bg,
        borderBottomWidth: 1,
        borderBottomColor: c.headerBorder,
      },
      headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        gap: 8,
      },
      brand: {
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
      brandTitle: {
        fontFamily: HAND,
        fontSize: 24,
        color: c.ink,
        letterSpacing: 0.2,
      },
      headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      },
      count: {
        fontSize: 12,
        color: c.countText,
        fontWeight: '600',
      },
      iconBtn: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: c.btnBorder,
        borderRadius: 10,
        backgroundColor: c.btnBg,
        ...makeShadow(c, 2),
      },
      actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      },
      btn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: c.btnBorder,
        borderRadius: 10,
        backgroundColor: c.btnBg,
        paddingVertical: 8,
        paddingHorizontal: 8,
        ...makeShadow(c, 2),
      },
      btnText: {
        fontSize: 12,
        fontWeight: '700',
        color: c.btnText,
      },
      btnPrimary: {
        backgroundColor: c.primaryBg,
      },
      btnPrimaryText: {
        color: c.primaryText,
      },
      btnDash: {
        backgroundColor: c.btnDashBg,
      },
      btnGrow: {
        flex: 1,
      },
      btnDisabled: {
        opacity: 0.45,
      },
      pressed: {
        opacity: 0.8,
        transform: [{ translateY: 1 }],
      },
      boardArea: {
        flex: 1,
        backgroundColor: c.bg,
      },
      scroll: {
        flex: 1,
      },
      emptyWrap: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      },
      emptyCard: {
        maxWidth: 300,
        alignItems: 'center',
        backgroundColor: c.boardEmptyBg,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 18,
        borderBottomRightRadius: 6,
        padding: 20,
        ...makeShadow(c, 3),
      },
      emptyEmoji: {
        fontSize: 34,
        marginBottom: 6,
      },
      emptyTitle: {
        fontFamily: HAND,
        fontSize: 24,
        color: c.purpleText,
        marginBottom: 4,
      },
      emptyText: {
        fontSize: 13,
        color: c.textMuted,
        textAlign: 'center',
        lineHeight: 19,
        marginBottom: 12,
      },
      emptyBtn: {
        backgroundColor: c.primaryBg,
        borderWidth: 2,
        borderColor: c.primaryText,
        borderRadius: 10,
        paddingVertical: 9,
        paddingHorizontal: 16,
        ...makeShadow(c, 2),
      },
      emptyBtnText: {
        fontWeight: '700',
        fontSize: 13,
        color: c.primaryText,
      },
    });
    styleCache.set(c, s);
  }
  return s;
}

function GridLines({ width, height, color }) {
  const size = 28;
  const vLines = [];
  const hLines = [];
  for (let x = size; x < width; x += size) vLines.push(x);
  for (let y = size; y < height; y += size) hLines.push(y);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {vLines.map((x) => (
        <View
          key={'v' + x}
          style={{
            position: 'absolute',
            left: x,
            top: 0,
            width: 1,
            height,
            backgroundColor: color,
          }}
        />
      ))}
      {hLines.map((y) => (
        <View
          key={'h' + y}
          style={{
            position: 'absolute',
            left: 0,
            top: y,
            width,
            height: 1,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

export default function Board({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onClearNotes,
  onBringToFront,
  onOpenDashboard,
  onOpenTheme,
}) {
  const { colors, isDark } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const win = Dimensions.get('window');
  const [boardWidth, setBoardWidth] = useState(win.width);
  const [boardHeight, setBoardHeight] = useState(Math.max(320, win.height - 180));
  const [draggingId, setDraggingId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const focusTimer = useRef(null);

  // Ukuran catatan mengikuti lebar layar (2 kolom di ponsel)
  const noteWidth = useMemo(() => {
    const twoCols = (boardWidth - 36) / 2;
    return Math.round(Math.min(230, Math.max(136, twoCols)));
  }, [boardWidth]);
  const noteHeight = useMemo(
    () => Math.round(Math.min(230, Math.max(172, noteWidth * 1.05))),
    [noteWidth]
  );

  const maxNoteBottom = notes.reduce(
    (m, n) => Math.max(m, Math.max(4, n.y || 0) + noteHeight),
    0
  );
  const contentHeight = Math.max(boardHeight, maxNoteBottom + 36 + insets.bottom, 320);

  const handleAdd = () => {
    const colW = noteWidth + 12;
    const cols = Math.max(1, Math.floor((boardWidth - 12) / colW));
    const idx = notes.length;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 12 + col * colW;
    const y = 16 + row * (noteHeight + 16);
    const note = {
      id: uid(),
      x,
      y,
      rot: +(Math.random() * 7 - 3.5).toFixed(1),
      color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
      text: '',
    };
    onAddNote(note);
    setFocusId(note.id);
    if (focusTimer.current) clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(() => setFocusId(null), 800);
  };

  const handleClear = () => {
    if (!notes.length) return;
    Alert.alert('Hapus Semua', 'Yakin hapus semua catatan tempel?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: onClearNotes },
    ]);
  };

  const cycleColor = (id) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    const i = NOTE_COLORS.indexOf(n.color);
    const next = NOTE_COLORS[(i + 1) % NOTE_COLORS.length];
    onUpdateNote(id, { color: next });
  };

  const rotateNote = (id) => {
    const rot = +(Math.random() * 8 - 4).toFixed(1);
    onUpdateNote(id, { rot });
  };

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.brand}>
            <Image
              source={require('../../assets/brand-icon.png')}
              style={s.brandIcon}
              resizeMode="contain"
            />
            <Text style={s.brandTitle}>Catatan Target</Text>
          </View>
          <View style={s.headerRight}>
            <Text style={s.count}>{notes.length} catatan</Text>
            <Pressable
              onPress={onOpenTheme}
              style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}
              hitSlop={6}
              accessibilityLabel="Ganti tema"
            >
              <Ionicons
                name={isDark ? 'moon' : 'sunny-outline'}
                size={17}
                color={colors.btnText}
              />
            </Pressable>
          </View>
        </View>
        <View style={s.actionsRow}>
          <Pressable
            onPress={handleAdd}
            style={({ pressed }) => [s.btn, s.btnPrimary, s.btnGrow, pressed && s.pressed]}
          >
            <Text style={[s.btnText, s.btnPrimaryText]} numberOfLines={1}>
              + Catatan Baru
            </Text>
          </Pressable>
          <Pressable
            onPress={onOpenDashboard}
            style={({ pressed }) => [s.btn, s.btnDash, pressed && s.pressed]}
          >
            <Ionicons name="stats-chart" size={13} color={colors.btnText} />
            <Text style={s.btnText} numberOfLines={1}>
              {' '}
              Dashboard
            </Text>
          </Pressable>
          <Pressable
            onPress={handleClear}
            disabled={!notes.length}
            style={({ pressed }) => [
              s.btn,
              !notes.length && s.btnDisabled,
              pressed && s.pressed,
            ]}
          >
            <Text style={s.btnText} numberOfLines={1}>
              Hapus Semua
            </Text>
          </Pressable>
        </View>
      </View>

      <View
        style={s.boardArea}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && Math.abs(width - boardWidth) > 0.5) setBoardWidth(width);
          if (height > 0 && Math.abs(height - boardHeight) > 0.5) setBoardHeight(height);
        }}
      >
        <ScrollView
          style={s.scroll}
          contentContainerStyle={{ width: boardWidth, height: contentHeight }}
          scrollEnabled={!draggingId}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <GridLines width={boardWidth} height={contentHeight} color={colors.gridLine} />

          {notes.map((note) => (
            <StickyNote
              key={note.id}
              note={note}
              width={noteWidth}
              height={noteHeight}
              boardWidth={boardWidth}
              maxY={contentHeight}
              autoFocus={focusId === note.id}
              onChange={(patch) => onUpdateNote(note.id, patch)}
              onDelete={() => onDeleteNote(note.id)}
              onCycleColor={() => cycleColor(note.id)}
              onRotate={() => rotateNote(note.id)}
              onBringToFront={onBringToFront}
              onDragStateChange={(active) => setDraggingId(active ? note.id : null)}
            />
          ))}

          {!notes.length && (
            <View style={s.emptyWrap} pointerEvents="box-none">
              <View style={s.emptyCard}>
                <Text style={s.emptyEmoji}>📝</Text>
                <Text style={s.emptyTitle}>Papan masih kosong</Text>
                <Text style={s.emptyText}>
                  Buat catatan target pertamamu, lalu geser-geser sesukamu.
                </Text>
                <Pressable
                  onPress={handleAdd}
                  style={({ pressed }) => [s.emptyBtn, pressed && s.pressed]}
                >
                  <Text style={s.emptyBtnText}>+ Catatan Baru</Text>
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}
