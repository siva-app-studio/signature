import type { IconName, Kind, Outcome } from "../data";

/** Line icons on a 24 grid, drawn for this app. */
const PATHS = {
  expense: "M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8.5h6M9 12.5h6",
  change: "M4 9h14l-3.5-3.5M20 15H6l3.5 3.5",
  request: "M12 3.5l8 4.2v8.6l-8 4.2-8-4.2V7.700zM4.300 7.900l7.700 4 7.700-4M12 12v8.300",
  inbox: "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2.500h4l1-2.500h5",
  activity: "M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 7.500V12l3 2",
  delegate: "M9 5a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM3 19c0-3.500 2.500-5.500 6-5.500 1.500 0 2.800.4 3.800 1.100M15 17.500h6M18.500 15l2.500 2.500-2.500 2.500",
  search: "M11 4.500a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM16 16l4.500 4.500",
  flight: "M20.500 4.500c-1-1-2.500-.8-3.500.2L14 7.700 5.500 5.500 4 7l6.500 4-3 3-2.500-.5L3.700 15l3.300 2 2 3.300 1.500-1.300-.5-2.500 3-3 4 6.500 1.500-1.500L16.300 10l3-3c1-1 1.200-2.500 1.200-2.500z",
  hotel: "M3.500 19V6M3.500 16h17v3M20.500 16v-2.500a3 3 0 00-3-3H10V16M6.500 12.500h.1",
  meal: "M7 4v16M4.500 4v4.500a2.500 2.500 0 005 0V4M17 20v-6M17 14c-2 0-2.500-2-2.500-4.500S15.500 4 17 4z",
  cab: "M5 17v2M19 17v2M4 17h16v-5l-2-1-1.500-4.500h-9L6 11l-2 1zM7.500 14h.1M16.500 14h.1M6 11h12",
  venue: "M5 20V5h9v15M14 9.500h5V20M3 20h18M8 8.500h3M8 12h3M8 15.500h3",
  phone: "M8 3.5h8a1.500 1.500 0 011.500 1.500v14a1.500 1.500 0 01-1.500 1.500H8A1.500 1.500 0 016.500 19V5A1.500 1.500 0 018 3.500zM11 17.500h2",
  wifi: "M4 10c4.500-4.300 11.500-4.300 16 0M7 13.300c2.900-2.700 7.100-2.700 10 0M12 17.500v.1",
  lock: "M7 10.500h10a1.500 1.500 0 011.500 1.500v6.500A1.500 1.500 0 0117 20H7a1.500 1.500 0 01-1.500-1.500V12A1.500 1.500 0 017 10.500zM8 10.500V8a4 4 0 018 0v2.500",
  more: "M5.500 12h.1M12 12h.1M18.500 12h.1",
  ask: "M4.500 5h15v11h-8l-4 3.500V16h-3zM10 9.200c.3-1.800 4-1.800 4 .1 0 1.300-2 1.300-2 2.600M12 13.700v.1",
  clock: "M12 5a7.500 7.500 0 100 15 7.500 7.500 0 000-15zM12 8.500v4.200l2.700 1.700M4 5.500L6.500 3.500M20 5.500l-2.500-2",
  comment: "M4.500 5h15v11h-8l-4 3.500V16h-3zM8.500 9h7M8.500 12h4.500",
  flag: "M6 21V4M6 4.500h11.500l-2.500 4 2.500 4H6",
  shield: "M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2.200 2.200L15 10.300",
  approved: "M5 12.500l5 5L19.500 7",
  back: "M9 5L4.500 9.500 9 14M5 9.500h9.500a4.700 4.700 0 010 9.500H11",
  rejected: "M6 6l12 12M18 6L6 18",
  alert: "M12 5v8M12 18.500v.1",
  chevronBack: "M14.500 5l-7 7 7 7",
  chevronNext: "M9.500 5l7 7-7 7",
  up: "M5 14.500l7-7 7 7",
  down: "M5 9.500l7 7 7-7",
  arrow: "M4 12h15M13 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  face: "M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2M9 9v1.500M15 9v1.500M12 9v4h-1M9 15.500c1.800 1.300 4.200 1.300 6 0",
} satisfies Record<Kind | Outcome | IconName | string, string>;

export type Glyph = keyof typeof PATHS;

interface Props {
  name: Glyph;
  size?: number;
  weight?: number;
  className?: string;
}

export function Icon({ name, size = 22, weight = 1.9, className }: Props) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
