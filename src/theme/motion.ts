import {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
  WithSpringConfig,
  WithTimingConfig,
} from 'react-native-reanimated';
import { motion } from './tokens';

/**
 * Reanimated versions of the motion tokens. Every animation respects the
 * system "reduce motion" setting (ReduceMotion.System).
 */
export const EASE_OUT = Easing.bezier(...motion.easing);

export const spring = {
  snappy: {
    ...motion.spring.snappy,
    // Never bounce past the target: motion settles once, no wiggle.
    overshootClamping: true,
    reduceMotion: ReduceMotion.System,
  } satisfies WithSpringConfig,
  gentle: {
    ...motion.spring.gentle,
    overshootClamping: true,
    reduceMotion: ReduceMotion.System,
  } satisfies WithSpringConfig,
};

export const timing = (duration: number = motion.base): WithTimingConfig => ({
  duration,
  easing: EASE_OUT,
  reduceMotion: ReduceMotion.System,
});

/** Content rising into place, e.g. form fields or cards. `i` staggers it. */
export const enterUp = (i = 0) =>
  FadeInDown.duration(motion.slow)
    .delay(i * motion.stagger)
    .easing(EASE_OUT)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 16 }] })
    .reduceMotion(ReduceMotion.System);

export const fadeIn = (delay = 0) =>
  FadeIn.duration(motion.base)
    .delay(delay)
    .easing(EASE_OUT)
    .reduceMotion(ReduceMotion.System);

export const fadeOut = () =>
  FadeOut.duration(motion.fast).reduceMotion(ReduceMotion.System);

/** Size/position changes (layout transitions): eased, no spring overshoot. */
export const smoothLayout = LinearTransition.duration(motion.base)
  .easing(EASE_OUT)
  .reduceMotion(ReduceMotion.System);

/** Small things appearing in place (photo tiles, toasts). */
export const popIn = () =>
  ZoomIn.duration(motion.base)
    .easing(EASE_OUT)
    .withInitialValues({ transform: [{ scale: 0.92 }] })
    .reduceMotion(ReduceMotion.System);
