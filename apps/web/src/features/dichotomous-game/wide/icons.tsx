import type { ReactNode } from 'react';

/**
 * Iconos de trazo de la maqueta grande, del mismo juego que los de `@wkg/ui`
 * pero a su tamaño. Decorativos: el texto del botón ya dice qué hace.
 */
function Stroke({
  size = 20,
  width = 2,
  children,
}: {
  size?: number | undefined;
  width?: number | undefined;
  children: ReactNode;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type P = { size?: number | undefined };

export const Play = ({ size }: P) => (
  <Stroke size={size}>
    <path d="M6 4l14 8-14 8z" />
  </Stroke>
);
export const Chevron = ({ size }: P) => (
  <Stroke size={size}>
    <path d="M9 5l7 7-7 7" />
  </Stroke>
);
export const Trophy = ({ size }: P) => (
  <Stroke size={size}>
    <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6" />
  </Stroke>
);
export const House = ({ size }: P) => (
  <Stroke size={size}>
    <path d="M3 11l9-8 9 8v10H3zM9 21v-7h6v7" />
  </Stroke>
);
export const Lock = ({ size = 17 }: P) => (
  <Stroke size={size}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Stroke>
);
export const Undo = ({ size = 18 }: P) => (
  <Stroke size={size}>
    <path d="M3 8h11a6 6 0 0 1 0 12H8M3 8l5-5M3 8l5 5" />
  </Stroke>
);
export const Zoom = ({ size = 18 }: P) => (
  <Stroke size={size}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-5-5M11 8v6M8 11h6" />
  </Stroke>
);
export const Exit = ({ size = 22 }: P) => (
  <Stroke size={size}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </Stroke>
);
export const Miss = ({ size = 30 }: P) => (
  <Stroke size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M15 9l-6 6M9 9l6 6" />
  </Stroke>
);
export const Retry = ({ size }: P) => (
  <Stroke size={size}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
  </Stroke>
);
export const Check = ({ size = 50 }: P) => (
  <Stroke size={size} width={3.2}>
    <path d="M4 12l6 6L20 6" />
  </Stroke>
);
export const Warn = ({ size = 22 }: P) => (
  <Stroke size={size}>
    <path d="M12 3L2 20h20zM12 10v4M12 17v.1" />
  </Stroke>
);
export const UserPlus = ({ size = 18 }: P) => (
  <Stroke size={size}>
    <circle cx="9" cy="8" r="4" />
    <path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6" />
  </Stroke>
);
export const Install = ({ size = 18 }: P) => (
  <Stroke size={size}>
    <path d="M12 3v12M7 10l5 5 5-5M4 19h16" />
  </Stroke>
);
