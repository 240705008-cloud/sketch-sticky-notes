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
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        draggingRef.current = true;
        startRef.current = { ...posRef.current };
        setDragging(true);
        const l = latest.current;
        l.onBringToFront && l.onBringToFront(l.note.id);
        l.onDragStateChange && l.onDragStateChange(true);
      },
      onPanResponderMove: (_, gesture) => {
        const l = latest.current;
        const nx = clampX(startRef.current.x + gesture.dx, l.boardWidth, l.width);
        const limitY = Math.max(8, (l.maxY || 9999) - l.height);
        const ny = Math.min(Math.max(4, startRef.current.y + gesture.dy), limitY);
        posRef.current = { x: nx, y: ny };
        setPos({ x: nx, y: ny });
      },
      onPanResponderRelease: (_, gesture) => {
        finishDrag(gesture);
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
          transform: [{ rotate: `${note.rot || 0}deg` }],
          zIndex: dragging ? 999 : 1,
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
