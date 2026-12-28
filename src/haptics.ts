import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

/** Haptics confirm a decision and never decorate one. Browsers without support stay silent. */
const quiet = (p: Promise<unknown>) => void p.catch(() => undefined);

export const haptic = {
  /** Switching tabs, picking a filter or a reason. */
  select: () => quiet(Haptics.impact({ style: ImpactStyle.Light })),
  /** Pull to refresh has passed the point where it will load. */
  light: () => quiet(Haptics.impact({ style: ImpactStyle.Light })),
  success: () => quiet(Haptics.notification({ type: NotificationType.Success })),
  warning: () => quiet(Haptics.notification({ type: NotificationType.Warning })),
};
