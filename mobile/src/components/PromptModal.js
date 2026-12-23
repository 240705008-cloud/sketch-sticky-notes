import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../ThemeContext';
import { HAND, makeShadow } from '../theme';

const cache = new WeakMap();
function getStyles(c) {
  let s = cache.get(c);
  if (!s) {
    s = StyleSheet.create({
      backdrop: {
        flex: 1,
        backgroundColor: c.modalBackdrop,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      },
      card: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: c.modalBg,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 16,
        borderBottomLeftRadius: 6,
        padding: 18,
        ...makeShadow(c, 3),
      },
      title: {
        fontFamily: HAND,
        fontSize: 24,
        color: c.modalTitle,
        marginBottom: 10,
      },
      input: {
        borderWidth: 2,
        borderColor: c.inputBorder,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        color: c.inputText,
        backgroundColor: c.inputBg,
      },
      actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
        marginTop: 16,
      },
      btn: {
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: c.modalBtnBorder,
        backgroundColor: c.modalBtnBg,
      },
      btnPrimary: {
        backgroundColor: c.modalBtnPrimaryBg,
      },
      btnText: {
        fontWeight: '700',
        fontSize: 14,
        color: c.modalBtnText,
      },
      btnPrimaryText: {
        color: c.modalBtnPrimaryText,
      },
    });
    cache.set(c, s);
  }
  return s;
}

export default function PromptModal({
  title,
  placeholder,
  initialValue = '',
  confirmLabel = 'Simpan',
  onCancel,
  onConfirm,
}) {
  const { colors } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);
  const [value, setValue] = useState(initialValue);

  const submit = () => {
    const v = value.trim().slice(0, 40);
    if (!v) return;
    onConfirm(v);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={s.card}>
          <Text style={s.title}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholder}
            style={s.input}
            autoFocus
            maxLength={40}
            selectTextOnFocus
            onSubmitEditing={submit}
            returnKeyType="done"
            selectionColor={colors.purpleText}
          />
          <View style={s.actions}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [s.btn, pressed && { opacity: 0.75 }]}
            >
              <Text style={s.btnText}>Batal</Text>
            </Pressable>
            <Pressable
              onPress={submit}
              style={({ pressed }) => [s.btn, s.btnPrimary, pressed && { opacity: 0.85 }]}
            >
              <Text style={[s.btnText, s.btnPrimaryText]}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
