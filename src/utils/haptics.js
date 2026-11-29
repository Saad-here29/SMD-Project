import * as Haptics from 'expo-haptics';

// Small wrappers so screens can call one short function. Errors are swallowed
// because some devices (and the web) have no vibration motor.
const safe = (fn) => () => {
  try {
    fn();
  } catch {
    // no haptics available - ignore
  }
};

export const tapFeedback = safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const warnFeedback = safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
export const successFeedback = safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
export const errorFeedback = safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
