import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Clipboard } from 'react-native';
import { HAND_REG, NOTE_INK } from '../theme';

// Catatan tempel selalu memakai kertas berwarna terang + tinta gelap,
// sehingga tampilannya sama di tema terang maupun gelap.
export default function StickyNote({
  note,
  width,
  height,
  boardWidth,
  maxY,
  onChange,
  onDelete,
  onCycleColor,
  onRotate,
  onBringToFront,
  onDragStateChange,
  autoFocus,
}) {
  const [text, setText] = useState(note.text || '');
  const [dragging, setDragging] = useState(false);
  const [ejected, setEjected] = useState(false);

  const clampX = (x, bw, w) => {
    const maxX = Math.max(4, bw - w - 4);
    return Math.min(Math.max(4, x), maxX);
  };

  const posRef = useRef({
    x: clampX(note.x ?? 8, boardWidth, width),
    y: Math.max(4, note.y ?? 8),
  });
  const [pos, setPos] = useState(posRef.current);
  const startRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);

  const latest = useRef({});
  latest.current = {
    note,
    width,
    height,
    boardWidth,
    maxY,
    onChange,
    onBringToFront,
    onDragStateChange,
  };

  // Sinkronkan posisi dari data (mis. setelah data dimuat / layar berubah)
  useEffect(() => {
    if (draggingRef.current) return;
    const p = {
      x: clampX(note.x ?? 8, boardWidth, width),
      y: Math.max(4, note.y ?? 8),
    };
    posRef.current = p;
    setPos(p);
  }, [note.x, note.y, boardWidth, width]);

  // Sinkronkan teks dari luar (mis. hasil tempel halaman)
  useEffect(() => {
    setText(note.text || '');
  }, [note.text]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        // Allow pan to start
        setDragging(true);
        setEjected(false);
        // Reset drag distance tracker
        dragStartRef.current = {
          x: posRef.current.x,
          y: posRef.current.y,
        };
        return true;
      },
      onMoveShouldSetPanResponder: (event) => {
        // Only start drag if user moves more than 8px (prevents press from being captured)
        const dx = Math.abs(event.dx);
        const dy = Math.abs(event.dy);
        return dx > 8 || dy > 8;
      },
      onPanResponderGrant: () => {
        draggingRef.current = true;
        startRef.current = { ...posRef.current };
        dragStartRef.current = {
          x: posRef.current.x,
          y: posRef.current.y,
        };
        setDragging(true);
        setEjected(false);
        const l = latest.current;
        l.onBringToFront && l.onBringToFront(l.note.id);
        l.onDragStateChange && l.onDragStateChange(true);
      },
      onPanResponderMove: (event, gesture) => {
        if (ejected.current) return;
        const l = latest.current;
        // Calculate drag distance from start
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        // Check if dragged past threshold toward edge (80px from center)
        const boardCenterX = l.boardWidth / 2;
        const boardCenterY = (l.maxY || 9999) / 2;
        const distFromCenterX = Math.abs(posRef.current.x - boardCenterX);
        const distFromCenterY = Math.abs(posRef.current.y - boardCenterY);
        // If dragged past 80px threshold toward edge, eject
        if (!ejected.current && (distFromCenterX > 80 || distFromCenterY > 80)) {
          ejected.current = true;
          // Copy text to clipboard
          Clipboard.setString(note.text || '').then(() => {
            // Feedback rendered via opacity change
          }).catch(() => {
            // Clipboard not available, continue without
          });
        }
        const nx = clampX(startRef.current.x + gesture.dx, l.boardWidth, l.width);
        const limitY = Math.max(8, (l.maxY || 9999) - l.height);
        const ny = Math.min(Math.max(4, startRef.current.y + gesture.dy), limitY);
        posRef.current = { x: nx, y: ny };
        setPos({ x: nx, y: ny });
      },
      onPanResponderRelease: (_, gesture) => {
        // If ejected, finish without drag behavior - keep ejected state visible
        if (ejected.current) {
          setDragging(false);
          // Dont reset ejected - keep it visible as "copied" state
          // Finish drag to reset position state
          finishDrag(gesture);
          return;
        }
        // If user didn't move far enough, treat as press (Pressable onPress will fire)
        // If moved far enough, finish drag
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        if (dx <= 8 && dy <= 8) {
          // Short movement - treat as press, let Pressable handle it
          // Reset dragging state so UI goes back to normal
          draggingRef.current = false;
          setDragging(false);
          posRef.current = {
            x: clampX(startRef.current.x, (latest.current).boardWidth, (latest.current).width),
            y: Math.max(4, (latest.current).note.y ?? 8),
          };
          setPos({ x: clampX(startRef.current.x, (latest.current).boardWidth, (latest.current).width), y: Math.max(4, (latest.current).note.y ?? 8) });
        } else {
          finishDrag(gesture);
        }
      },
      onPanResponderTerminate: (_, gesture) => {
        finishDrag(gesture);
      },
    })
  ).current;

  function finishDrag(gesture) {
    const l = latest.current;
    const nx = clampX(startRef.current.x + (gesture.dx || 0), l.boardWidth, l.width);
    const limitY = Math.max(8, (l.maxY || 9999) - l.height);
    const ny = Math.min(Math.max(4, startRef.current.y + (gesture.dy || 0)), limitY);
    draggingRef.current = false;
    setDragging(false);
    posRef.current = { x: nx, y: ny };
    setPos({ x: nx, y: ny });
    l.onDragStateChange && l.onDragStateChange(false);
    l.onChange && l.onChange({ x: nx, y: ny });
  }

  const confirmDelete = () => {
    Alert.alert('Hapus Catatan', 'Hapus catatan tempel ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: onDelete },
    ]);
  };

  const handleText = (v) => {
    setText(v);
    onChange({ text: v });
  };

  return (
    <View
      style={[
        styles.note,
        {
          left: pos.x,
          top: pos.y,
          width,
          height,
          backgroundColor: note.color || '#ffe066',
          opacity: ejected.current ? 0.5 : 1,
          transform: [{ rotate: `${note.rot || 0}deg` }],
          zIndex: ejected.current ? 50 : (dragging ? 999 : 1),
        },
        dragging && styles.noteDragging,
      ]}
    >
      {/* selotip di atas */}
      <View style={styles.tapeWrap} pointerEvents="none">
        <View style={styles.tape} />
      </View>

      {/* area geser */}
      <View style={styles.head} {...panResponder.panHandlers}>
        <Ionicons name="reorder-two" size={18} color="rgba(43,38,32,.45)" />
        <Text style={styles.headHint}>geser</Text>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={confirmDelete}
          hitSlop={8}
          style={({ pressed }) => [styles.delBtn, pressed && { backgroundColor: '#ffb3b3' }]}
          accessibilityLabel="Hapus catatan"
        >
          <Ionicons name="close" size={15} color={NOTE_INK} />
        </Pressable>
      </View>

      <TextInput
        value={text}
        onChangeText={handleText}
        placeholder="Tulis target kamu di sini..."
        placeholderTextColor="rgba(43,38,32,.38)"
        style={styles.input}
        multiline
        textAlignVertical="top"
        autoFocus={autoFocus}
        scrollEnabled
        selectionColor={NOTE_INK}
        underlineColorAndroid="transparent"
      />

      <View style={styles.footer}>
        <Pressable
          onPress={onCycleColor}
          hitSlop={10}
          style={[styles.swatch, { backgroundColor: note.color || '#ffe066' }]}
          accessibilityLabel="Ganti warna catatan"
        />
        <Pressable
          onPress={onRotate}
          hitSlop={10}
          style={styles.rotBtn}
          accessibilityLabel="Putar catatan"
        >
          <Ionicons name="refresh" size={17} color="rgba(43,38,32,.55)" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: NOTE_INK,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    paddingTop: 22,
    paddingHorizontal: 10,
    paddingBottom: 8,
    shadowColor: NOTE_INK,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 0,
    elevation: 3,
  },
  noteDragging: {
    shadowOffset: { width: 8, height: 10 },
    shadowOpacity: 0.32,
    elevation: 12,
  },
  tapeWrap: {
    position: 'absolute',
    top: -11,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tape: {
    width: 70,
    height: 20,
    backgroundColor: 'rgba(255,255,255,.55)',
    borderWidth: 1,
    borderColor: 'rgba(43,38,32,.18)',
    transform: [{ rotate: '-2deg' }],
  },
  head: {
    height: 26,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headHint: {
    fontSize: 10,
    color: 'rgba(43,38,32,.42)',
    marginLeft: 2,
    fontWeight: '600',
  },
  delBtn: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: NOTE_INK,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    padding: 0,
    margin: 0,
    fontFamily: HAND_REG,
    fontSize: 20,
    lineHeight: 23,
    color: NOTE_INK,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  swatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: NOTE_INK,
  },
  rotBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
