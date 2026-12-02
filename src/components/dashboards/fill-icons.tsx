import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function FillGauge(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 3C6.48 3 2 7.48 2 13c0 2.86 1.2 5.44 3.12 7.26.4.38 1.03.35 1.4-.07l1.25-1.41A7.96 7.96 0 0 1 6 13c0-3.31 2.69-6 6-6s6 2.69 6 6c0 1.98-.96 3.74-2.44 4.83l1.26 1.43c.37.42 1.01.44 1.41.06A9.96 9.96 0 0 0 22 13c0-5.52-4.48-10-10-10Zm3.7 7.3a1 1 0 0 0-1.4 0l-2.55 2.55A2 2 0 1 0 13.15 14.25l2.55-2.55a1 1 0 0 0 0-1.4Z" />
    </svg>
  );
}

export function FillRefresh(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 4a8 8 0 0 1 7.45 5.09l-2.29-.58 2.83 4.24 3.01-4.12-1.89.48A10 10 0 1 0 21.8 14h-2.06A8 8 0 1 1 12 4Z" />
    </svg>
  );
}

export function FillFilter(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M3 4a1 1 0 0 1 1-1h16a1 1 0 0 1 .78 1.62L14 13.35V19a1 1 0 0 1-.55.89l-3 1.5A1 1 0 0 1 9 20.5v-7.15L3.22 4.62A1 1 0 0 1 3 4Z" />
    </svg>
  );
}

export function FillSchool(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3Zm-7 9.18V17l7 3.82L19 17v-4.82L12 16l-7-3.82Z" />
    </svg>
  );
}

export function FillInfo(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 12 7Zm-1 4.5a1 1 0 0 1 2 0V17a1 1 0 1 1-2 0v-5.5Z"
      />
    </svg>
  );
}

export function FillUsers(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 19a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1H2v-1Zm15.5-4c2.49 0 4.5 2.01 4.5 4.5V20h-4v-1a6.97 6.97 0 0 0-1.56-4.4c.34-.06.7-.1 1.06-.1Z" />
    </svg>
  );
}

export function FillArrowUpCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.71 9.71a1 1 0 0 1-1.42 0L13 10.41V16a1 1 0 1 1-2 0v-5.59l-1.29 1.3a1 1 0 0 1-1.42-1.42l3-3a1 1 0 0 1 1.42 0l3 3a1 1 0 0 1 0 1.42Z"
      />
    </svg>
  );
}

export function FillArrowDownCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-3.71 10.29a1 1 0 0 1 1.42 0L11 13.59V8a1 1 0 1 1 2 0v5.59l1.29-1.3a1 1 0 1 1 1.42 1.42l-3 3a1 1 0 0 1-1.42 0l-3-3a1 1 0 0 1 0-1.42Z"
      />
    </svg>
  );
}

export function FillBus(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-1 1.73V20a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-2.27A2 2 0 0 1 4 16V6Zm2 1v5h12V7H6Zm1.5 9a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Zm9 0a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
      />
    </svg>
  );
}

export function FillCalendarClock(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v5.35A6.5 6.5 0 0 0 11.35 21H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm10 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-.75 2.25a.75.75 0 0 1 1.5 0v2.44l1.53 1.02a.75.75 0 1 1-.83 1.25l-1.87-1.25a.75.75 0 0 1-.33-.62v-2.84Z"
      />
    </svg>
  );
}

export function FillUserCheck(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1H3Zm18.71-9.29a1 1 0 0 0-1.42-1.42L17.5 12.09l-1.29-1.3a1 1 0 0 0-1.42 1.42l2 2a1 1 0 0 0 1.42 0l3.5-3.5Z" />
    </svg>
  );
}

export function FillClock(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5a1 1 0 1 0-2 0v5.41l3.3 3.3a1 1 0 0 0 1.4-1.42L13 11.59V7Z"
      />
    </svg>
  );
}

export function FillPlayCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.5 6.57 5.5 3.43-5.5 3.43V8.57Z"
      />
    </svg>
  );
}

export function FillXCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.71 6.29a1 1 0 0 0-1.42 0L12 10.59 9.71 8.29a1 1 0 1 0-1.42 1.42L10.59 12l-2.3 2.29a1 1 0 1 0 1.42 1.42L12 13.41l2.29 2.3a1 1 0 0 0 1.42-1.42L13.41 12l2.3-2.29a1 1 0 0 0 0-1.42Z"
      />
    </svg>
  );
}

export function FillRoute(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6 3a3 3 0 1 0 1 5.83V15a4 4 0 0 0 4 4h2.17A3 3 0 1 0 16 15a3 3 0 0 0-2.83 2H11a2 2 0 0 1-2-2V8.83A3 3 0 0 0 6 3Zm12 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
    </svg>
  );
}

export function FillShieldAlert(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2 4 5v6c0 5.25 3.4 10.05 8 11 4.6-.95 8-5.75 8-11V5l-8-3Zm1 5v6h-2V7h2Zm0 8v2h-2v-2h2Z"
      />
    </svg>
  );
}

export function FillTablet(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H5Zm7 18a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM6 5h12v11H6V5Z"
      />
    </svg>
  );
}

export function FillBan(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM5.64 7.05A7.96 7.96 0 0 0 4 12a8 8 0 0 0 12.95 6.36L5.64 7.05Zm12.72 9.9A7.96 7.96 0 0 0 20 12 8 8 0 0 0 7.05 5.64l11.31 11.31Z"
      />
    </svg>
  );
}

export function FillHelpCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.5a3.5 3.5 0 0 1 2.47 5.97c-.6.6-.97.96-.97 1.53v.5h-2v-.5c0-1.15.65-1.85 1.4-2.6.38-.38.6-.88.6-1.4a1.5 1.5 0 1 0-3 0h-2a3.5 3.5 0 0 1 3.5-3.5Zm-1 10h2v2h-2v-2Z"
      />
    </svg>
  );
}

export function FillCheckCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.71 7.71a1 1 0 0 0-1.42-1.42L11 12.59l-2.29-2.3a1 1 0 1 0-1.42 1.42l3 3a1 1 0 0 0 1.42 0l5-5Z"
      />
    </svg>
  );
}

export function FillUserMinus(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1H3Zm13-9h6v2h-6v-2Z" />
    </svg>
  );
}

export function FillRotateCcw(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 4a8 8 0 1 1-7.74 10H2.2A10 10 0 1 0 5.05 4.86L3.16 3.5 2.5 8.5l5-.66-1.56-1.12A7.96 7.96 0 0 1 12 4Z" />
    </svg>
  );
}

export function FillMessage(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3v3l4.5-3H20a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm3 5h10v2H7V8Zm0 4h7v2H7v-2Z"
      />
    </svg>
  );
}

export function FillAlertTriangle(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.29 3.86a2 2 0 0 1 3.42 0l8.2 14.14A2 2 0 0 1 20.2 21H3.8a2 2 0 0 1-1.71-3l8.2-14.14ZM13 9h-2v5h2V9Zm0 7h-2v2h2v-2Z"
      />
    </svg>
  );
}

export function FillClose(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18.3 5.71a1 1 0 0 0-1.42 0L12 10.59 7.12 5.7A1 1 0 1 0 5.7 7.12L10.59 12 5.7 16.88a1 1 0 1 0 1.42 1.42L12 13.41l4.88 4.89a1 1 0 0 0 1.42-1.42L13.41 12l4.89-4.88a1 1 0 0 0 0-1.41Z" />
    </svg>
  );
}

export function FillGrip(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="9" cy="6" r="1.75" />
      <circle cx="15" cy="6" r="1.75" />
      <circle cx="9" cy="12" r="1.75" />
      <circle cx="15" cy="12" r="1.75" />
      <circle cx="9" cy="18" r="1.75" />
      <circle cx="15" cy="18" r="1.75" />
    </svg>
  );
}

export function FillMove(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2 8.7 5.3a.8.8 0 0 0 .56 1.36H11v4.34H6.66V9.26a.8.8 0 0 0-1.36-.56L2 12l3.3 3.3a.8.8 0 0 0 1.36-.56V13H11v4.34H9.26a.8.8 0 0 0-.56 1.36L12 22l3.3-3.3a.8.8 0 0 0-.56-1.36H13V13h4.34v1.74a.8.8 0 0 0 1.36.56L22 12l-3.3-3.3a.8.8 0 0 0-1.36.56V11H13V6.66h1.74a.8.8 0 0 0 .56-1.36L12 2Z" />
    </svg>
  );
}
