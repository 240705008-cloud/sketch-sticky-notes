import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { buildEditorHtml } from '../editorHtml';
import { htmlToText, fmtDate, wordCount } from '../data';
import { useTheme } from '../ThemeContext';
import { HAND, makeShadow } from '../theme';

const TOOLBAR = [
  { cmd: 'bold', label: 'B', textStyle: { fontWeight: '900' } },
  { cmd: 'italic', label: 'I', textStyle: { fontStyle: 'italic', fontWeight: '700' } },
  { cmd: 'underline', label: 'U', textStyle: { textDecorationLine: 'underline', fontWeight: '700' } },
  {
    cmd: 'strikeThrough',
    label: 'S',
    textStyle: { textDecorationLine: 'line-through', fontWeight: '700' },
  },
  { sep: true },
  { cmd: 'insertUnorderedList', label: '• Daftar' },
  { cmd: 'insertOrderedList', label: '1. Daftar' },
  { sep: true },
  { cmd: 'formatBlock', value: '<h2>', label: 'Judul' },
  { cmd: 'formatBlock', value: '<h3>', label: 'Subjudul' },
  { cmd: 'formatBlock', value: '<blockquote>', label: 'Kutipan' },
  { cmd: 'formatBlock', value: '<p>', label: 'Paragraf' },
  { cmd: 'removeFormat', label: 'Hapus Format' },
  { sep: true },
  { cmd: 'insertChecklist', label: '☑ Checklist' },
];

const cache = new WeakMap();
function getStyles(c) {
  let s = cache.get(c);
  if (!s) {
    s = StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: c.editorBg,
      },
      topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingTop: 10,
        paddingBottom: 2,
      },
      backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        maxWidth: '34%',
        paddingVertical: 6,
        paddingRight: 4,
      },
      backText: {
        color: c.backText,
        fontWeight: '700',
        fontSize: 14,
      },
      pinBtn: {
        backgroundColor: c.pinBtnBg,
        borderWidth: 2,
        borderColor: c.pinBtnBorder,
        borderRadius: 9,
        paddingVertical: 7,
        paddingHorizontal: 9,
        ...makeShadow(c, 2),
      },
      pinText: {
        fontWeight: '700',
        fontSize: 12,
        color: c.pinBtnText,
      },
      delBtn: {
        width: 34,
        height: 34,
        borderWidth: 2,
        borderColor: c.delBtnBorder,
        borderRadius: 9,
        backgroundColor: c.delBtnBg,
        alignItems: 'center',
        justifyContent: 'center',
      },
      title: {
        marginHorizontal: 14,
        paddingVertical: 4,
        paddingHorizontal: 0,
        fontFamily: HAND,
        fontSize: 28,
        color: c.ink,
        borderBottomWidth: 2,
        borderBottomColor: c.titleBorder,
      },
      meta: {
        fontSize: 11.5,
        color: c.metaText,
        marginTop: 6,
        marginBottom: 2,
        paddingHorizontal: 14,
      },
      toolbar: {
        marginHorizontal: 12,
        marginTop: 8,
        flexGrow: 0,
        backgroundColor: c.toolbarBg,
        borderWidth: 2,
        borderColor: c.toolbarBorder,
        borderRadius: 10,
        ...makeShadow(c, 2),
      },
      toolbarContent: {
        alignItems: 'center',
        paddingHorizontal: 6,
        height: 42,
      },
      toolBtn: {
        borderWidth: 1.5,
        borderColor: c.toolbarBtnBorder,
        backgroundColor: c.toolbarBtnBg,
        borderRadius: 7,
        paddingHorizontal: 9,
        paddingVertical: 5,
        marginRight: 6,
      },
      toolText: {
        fontSize: 12.5,
        fontWeight: '600',
        color: c.toolbarText,
      },
      sep: {
        width: 1,
        height: 20,
        backgroundColor: c.separator,
        marginRight: 6,
      },
      webWrap: {
        flex: 1,
        marginTop: 10,
        backgroundColor: c.webBg,
      },
      web: {
        flex: 1,
        backgroundColor: c.webBg,
      },
    });
    cache.set(c, s);
  }
  return s;
}

export default function PageEditor({ page, section, onBack, onUpdatePage, onDelete, onPin }) {
  const { colors, themeKey } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const source = useMemo(() => ({ html: buildEditorHtml(colors) }), [colors]);

  const webRef = useRef(null);
  // Selalu simpan HTML terbaru untuk dikirim ulang saat WebView (re)load
  const latestHtmlRef = useRef(page.html || '');
  latestHtmlRef.current = page.html || '';
  const initializedRef = useRef(false);

  // Saat tema berganti, WebView dibuat ulang (key=themeKey) dan HTML dikirim ulang
  useEffect(() => {
    initializedRef.current = false;
  }, [themeKey]);

  const words = useMemo(() => wordCount(htmlToText(page.html)), [page.html]);

  // Kirim HTML awal sekali saja ke WebView (dipicu 'ready' atau onLoadEnd)
  const initEditor = useCallback(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    webRef.current &&
      webRef.current.postMessage(
        JSON.stringify({ type: 'setHtml', html: latestHtmlRef.current })
      );
  }, []);

  const handleMessage = useCallback(
    (event) => {
      let data;
      try {
        data = JSON.parse(event.nativeEvent.data);
      } catch (e) {
        return;
      }
      if (!data || !data.type) return;
      if (data.type === 'ready') {
        initEditor();
      } else if (data.type === 'html') {
        onUpdatePage({ html: data.html, updated: Date.now() });
      }
    },
    [initEditor, onUpdatePage]
  );

  const sendCmd = (cmd, value) => {
    webRef.current &&
      webRef.current.postMessage(JSON.stringify({ type: 'cmd', cmd, value }));
  };

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.topRow}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.7 }]}
          hitSlop={8}
          accessibilityLabel="Kembali ke daftar halaman"
        >
          <Ionicons name="chevron-back" size={20} color={colors.backText} />
          <Text style={s.backText} numberOfLines={1}>
            {section ? section.name : 'Halaman'}
          </Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={onPin}
          style={({ pressed }) => [s.pinBtn, pressed && { opacity: 0.85 }]}
          accessibilityLabel="Tempel halaman ke papan"
        >
          <Text style={s.pinText}>📌 Tempel ke Papan</Text>
        </Pressable>
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [s.delBtn, pressed && { opacity: 0.7 }]}
          hitSlop={6}
          accessibilityLabel="Hapus halaman"
        >
          <Ionicons name="trash-outline" size={18} color={colors.dangerText} />
        </Pressable>
      </View>

      <TextInput
        value={page.title || ''}
        onChangeText={(text) => onUpdatePage({ title: text, updated: Date.now() })}
        placeholder="Judul halaman"
        placeholderTextColor={colors.placeholder}
        style={s.title}
        maxLength={120}
        autoFocus={!page.title && !page.html}
        returnKeyType="done"
        selectionColor={colors.purpleText}
      />

      <Text style={s.meta}>
        Terakhir diubah {fmtDate(page.updated)} • {words} kata
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        style={s.toolbar}
        contentContainerStyle={s.toolbarContent}
      >
        {TOOLBAR.map((t, i) =>
          t.sep ? (
            <View key={'sep' + i} style={s.sep} />
          ) : (
            <Pressable
              key={t.cmd + (t.value || '')}
              onPress={() => sendCmd(t.cmd, t.value)}
              style={({ pressed }) => [
                s.toolBtn,
                pressed && { backgroundColor: colors.toolbarBtnPressed },
              ]}
              accessibilityLabel={t.label}
            >
              <Text style={[s.toolText, t.textStyle]}>{t.label}</Text>
            </Pressable>
          )
        )}
      </ScrollView>

      <View style={s.webWrap}>
        <WebView
          key={themeKey}
          ref={webRef}
          source={source}
          originWhitelist={['*']}
          javaScriptEnabled
          onMessage={handleMessage}
          onLoadEnd={initEditor}
          style={s.web}
          containerStyle={s.web}
          keyboardDisplayRequiresUserAction={false}
          hideKeyboardAccessoryView={false}
          automaticallyAdjustContentInsets={false}
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
          textZoom={100}
          setSupportMultipleWindows={false}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
