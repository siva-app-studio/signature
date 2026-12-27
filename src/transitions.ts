import { createAnimation, type AnimationBuilder } from "@ionic/react";

/**
 * Previous and next approval: the content moves up or down while the glass buttons hold still, as in Apple Mail.
 * Opening and closing an approval uses Ionic's own iOS transition, with its swipe back.
 */
export const slide = (direction: "up" | "down"): AnimationBuilder => (_base, opts) => {
  const sign = direction === "up" ? 1 : -1;
  const content = (page?: HTMLElement) => page?.querySelector<HTMLElement>("ion-content") ?? null;
  const bars = (page?: HTMLElement) => [...(page?.querySelectorAll<HTMLElement>(":scope > ion-header, :scope > ion-footer") ?? [])];
  const root = createAnimation().duration(460).easing("cubic-bezier(0.32, 0.72, 0, 1)");
  const { enteringEl, leavingEl } = opts as { enteringEl: HTMLElement; leavingEl?: HTMLElement };
  const entering = content(enteringEl);
  const leaving = content(leavingEl);
  root.addAnimation(createAnimation().addElement(enteringEl).beforeRemoveClass("ion-page-invisible"));
  if (entering) root.addAnimation(createAnimation().addElement(entering).fromTo("transform", `translateY(${sign * 100}%)`, "translateY(0)").afterClearStyles(["transform"]));
  if (leaving) root.addAnimation(createAnimation().addElement(leaving).fromTo("transform", "translateY(0)", `translateY(${sign * -100}%)`).afterClearStyles(["transform"]));
  const old = bars(leavingEl);
  if (old.length) root.addAnimation(createAnimation().addElement(old).beforeStyles({ opacity: "0" }).afterClearStyles(["opacity"]));
  return root;
};
