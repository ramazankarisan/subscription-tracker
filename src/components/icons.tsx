/**
 * The one glyph the app draws. Everything else is a word; add an icon only
 * where a word can't go.
 */
import type { SVGProps } from 'react';

export function CloseIcon({
  size = 20,
  ...rest
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
