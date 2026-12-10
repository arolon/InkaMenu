import type { MenuItem } from "@/types/menu";

export interface ItemAvailability {
  isUnavailable: boolean;
  badgeLabel: string | null;
  modalMessage: string | null;
}

export function getItemAvailability(item: MenuItem, isWeekend: boolean): ItemAvailability {
  if (item.isWeekendSpecial) {
    if (!isWeekend) {
      return {
        isUnavailable: true,
        badgeLabel: "Weekends Only",
        modalMessage:
          "Currently unavailable. Weekend specials are only served on Saturdays & Sundays.",
      };
    }

    if (item.enabled === false) {
      return {
        isUnavailable: true,
        badgeLabel: "Unavailable",
        modalMessage:
          "Currently unavailable this weekend. Check back next weekend or ask your server!",
      };
    }

    return {
      isUnavailable: false,
      badgeLabel: null,
      modalMessage: null,
    };
  }

  if (item.enabled === false) {
    return {
      isUnavailable: true,
      badgeLabel: "Unavailable",
      modalMessage: "This item is currently unavailable.",
    };
  }

  return {
    isUnavailable: false,
    badgeLabel: null,
    modalMessage: null,
  };
}
