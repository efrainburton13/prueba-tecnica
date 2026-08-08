import { useLogin } from '@pty/core';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radii, spacing, typography } from '../theme';

const LOGIN_ERROR = 'No pudimos entrar con esos datos.';

export function LoginScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const login = useLogin();

  const canSubmit = username.trim().length > 0 && password.length > 0 && !login.isPending;

  const submit = (): void => {
    if (!canSubmit) {
      return;
    }
    login.mutate({ username: username.trim(), password });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <Text style={styles.title}>PTY</Text>
          <Text style={styles.subtitle}>Conecta con tu gente.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Usuario</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              editable={!login.isPending}
              style={styles.input}
              accessibilityLabel="Usuario"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
              editable={!login.isPending}
              style={styles.input}
              accessibilityLabel="Contraseña"
            />
          </View>

          {login.isError ? (
            <View style={styles.errorBox} accessibilityLiveRegion="polite">
              <Text style={styles.errorText}>{LOGIN_ERROR}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={submit}
            disabled={!canSubmit}
            accessibilityRole="button"
            accessibilityLabel={login.isPending ? 'Entrando…' : 'Entrar'}
            accessibilityState={{ disabled: !canSubmit, busy: login.isPending }}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              !canSubmit && styles.buttonDisabled,
            ]}
          >
            {login.isPending ? (
              <View style={styles.buttonBusy}>
                <ActivityIndicator color={colors.onBrand} />
                <Text style={styles.buttonText}>Entrando…</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Entrar</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.xxl,
  },
  brand: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: typography.display.fontSize,
    fontWeight: typography.display.fontWeight,
    letterSpacing: typography.display.letterSpacing,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.body.fontSize,
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    minHeight: layout.minTouchTarget + 8,
    color: colors.text,
    fontSize: typography.body.fontSize,
  },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderWidth: layout.hairline,
    borderColor: colors.danger,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.body.fontSize,
  },
  button: {
    backgroundColor: colors.brand,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: layout.minTouchTarget + 8,
    paddingHorizontal: spacing.lg,
  },
  buttonPressed: {
    backgroundColor: colors.brandPressed,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonBusy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttonText: {
    color: colors.onBrand,
    fontSize: typography.heading.fontSize,
    fontWeight: typography.heading.fontWeight,
  },
});
