import React, { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { HAND, THEME_OPTIONS, THEMES, makeShadow } from '../theme';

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
        padding: 22,
      },
      card: {
        width: '100%',
        maxWidth: 430,
        backgroundColor: c.modalBg,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 18,
        borderBottomLeftRadius: 6,
        padding: 18,
        ...makeShadow(c, 4),
      },
      title: {
        fontFamily: HAND,
        fontSize: 27,
        color: c.modalTitle,
      },
      subtitle: {
        fontSize: 12.5,
        color: c.textMuted,
        marginTop: 2,
        marginBottom: 14,
        lineHeight: 18,
      },
      option: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: c.themeCardBg,
        borderWidth: 2,
        borderColor: c.themeCardBorder,
        borderRadius: 12,
        paddingVertical: 11,
        paddingHorizontal: 12,
        marginBottom: 9,
      },
      optionActive: {
        borderColor: c.themeCardActiveBorder,
        backgroundColor: c.themeCardActiveBg,
      },
      iconWrap: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.themePreviewBg,
        borderWidth: 1.5,
        borderColor: c.themeCardBorder,
      },
      optionText: {
        flex: 1,
      },
      optionLabel: {
        fontWeight: '700',
        fontSize: 14.5,
        color: c.text,
      },
      optionDesc: {
        fontSize: 11.5,
        color: c.textMuted,
        marginTop: 1,
      },
      checkWrap: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: c.themeCardBorder,
      },
      checkWrapActive: {
        borderColor: c.themeCheck,
        backgroundColor: c.themeCheck,
      },
      dots: {
        flexDirection: 'row',
        gap: 4,
      },
      dot: {
        width: 9,
        height: 9,
        borderRadius: 5,
      },
      closeBtn: {
        marginTop: 6,
        alignSelf: 'flex-end',
        backgroundColor: c.modalBtnPrimaryBg,
        borderWidth: 2,
        borderColor: c.border,
        borderRadius: 10,
        paddingVertical: 9,
        paddingHorizontal: 18,
        ...makeShadow(c, 2),
      },
      closeText: {
        fontWeight: '700',
        fontSize: 13.5,
        color: c.modalBtnPrimaryText,
      },
    });
    cache.set(c, s);
  }
  return s;
}

export default function ThemeModal({ visible, onClose }) {
  const { colors, preference, setPreference, themeKey } = useTheme();
  const s = useMemo(() => getStyles(colors), [colors]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={s.card}>
          <Text style={s.title}>Tampilan & Tema</Text>
          <Text style={s.subtitle}>
            Pilih tampilan yang paling nyaman untuk matamu. Pengaturan tema tersimpan otomatis di
            perangkat.
          </Text>

          {THEME_OPTIONS.map((opt) => {
            const selected = preference === opt.key;
            const isSystemResolved =
              opt.key === 'system' ? themeKey : opt.key;
            const preview = THEMES[isSystemResolved] || THEMES.light;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setPreference(opt.key)}
                style={({ pressed }) => [
                  s.option,
                  selected && s.optionActive,
                  pressed && { opacity: 0.85 },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`Tema ${opt.label}`}
              >
                <View style={s.iconWrap}>
                  <Ionicons name={opt.icon} size={19} color={preview.colors.purpleText} />
                </View>
                <View style={s.optionText}>
                  <Text style={s.optionLabel}>{opt.label}</Text>
                  <Text style={s.optionDesc}>{opt.description}</Text>
                  <View style={[s.dots, { marginTop: 5 }]}>
                    <View style={[s.dot, { backgroundColor: preview.colors.bg }]} />
                    <View style={[s.dot, { backgroundColor: preview.colors.surface }]} />
                    <View style={[s.dot, { backgroundColor: preview.colors.purpleText }]} />
                    <View style={[s.dot, { backgroundColor: preview.colors.accent }]} />
                  </View>
                </View>
                <View style={[s.checkWrap, selected && s.checkWrapActive]}>
                  {selected && <Ionicons name="checkmark" size={15} color="#fff" />}
                </View>
              </Pressable>
            );
          })}

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [s.closeBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={s.closeText}>Selesai</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
