import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeOutDown, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, palettes, popIn, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';

interface ToastOptions {
  message: string;
  icon?: IconName;
  /** Optional action, e.g. Undo. */
  action?: { label: string; onPress: () => void };
  duration?: number;
}

interface ToastApi {
  show: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => {} });

/** Show a short confirmation (and an optional Undo) at the bottom. */
export const useToast = () => useContext(ToastContext);

/** Space kept for the floating tab bar, so toasts sit just above it. */
const TAB_BAR_CLEARANCE = 84;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { colors, spacing, radius, shadows, scheme } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [toast, setToast] = useState<(ToastOptions & { id: number }) | null>(
    null,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((options: ToastOptions) => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    setToast({ ...options, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), options.duration ?? 3200);
  }, []);

  const api = useMemo(() => ({ show }), [show]);

  // Inverted surface: dark toast on the light theme, light on the dark one.
  const bg = colors.text;
  const ink = colors.background;
  // The action uses the red that reads on that inverted surface.
  const actionInk = palettes[scheme === 'dark' ? 'light' : 'dark'].primaryText;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <View
        pointerEvents="box-none"
        style={[
          styles.host,
          { bottom: bottom + TAB_BAR_CLEARANCE, paddingHorizontal: spacing.lg },
        ]}
      >
        {toast ? (
          <Animated.View
            key={toast.id}
            entering={popIn()}
            exiting={FadeOutDown.duration(motion.base).reduceMotion(
              ReduceMotion.System,
            )}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={[
              styles.toast,
              {
                backgroundColor: bg,
                borderRadius: radius.md,
                paddingLeft: spacing.lg,
                paddingRight: toast.action ? spacing.xs : spacing.lg,
                gap: spacing.md,
              },
              shadows.lg,
            ]}
          >
            {toast.icon ? (
              <Icon name={toast.icon} size={18} rawColor={ink} />
            ) : null}
            <AppText style={[styles.flex, { color: ink }]} numberOfLines={2}>
              {toast.message}
            </AppText>
            {toast.action ? (
              <Pressable
                onPress={() => {
                  toast.action?.onPress();
                  setToast(null);
                }}
                accessibilityRole="button"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.action,
                  {
                    paddingHorizontal: spacing.md,
                    borderRadius: radius.sm,
                    opacity: pressed ? 0.6 : 1,
                  },
                ]}
              >
                <AppText variant="label" style={{ color: actionInk }}>
                  {toast.action.label}
                </AppText>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    width: '100%',
    maxWidth: 520,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: { flex: 1, paddingVertical: 14 },
  action: { minHeight: 44, justifyContent: 'center' },
});
