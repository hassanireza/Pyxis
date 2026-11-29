import type { SVGProps } from "react";

/** The Pyxis mark. Every other icon in the app comes from lucide-react. */
export const LogoMark = ({ size = 28, ...props }: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
    <rect width="32" height="32" rx="4" fill="#08090c" />
    <rect x="0.5" y="0.5" width="31" height="31" rx="3.5" stroke="#cdd3d8" strokeOpacity="0.3" />
    <path
      d="M11 10.5c0-1.1.9-2 2-2h3c1.1 0 2 .9 2 2v2.2h-5.2v1h7.2c1.1 0 2 .9 2 2V21c0 1.1-.9 2-2 2h-3v-2.2h-2v-3h5.2v-1H12c-1.1 0-2-.9-2-2v-3.3Z"
      fill="#e8e4d8"
    />
    <circle cx="13.1" cy="9.6" r="0.9" fill="#d6c38f" />
    <circle cx="18.9" cy="22.4" r="0.9" fill="#d6c38f" />
  </svg>
);
