/* Small pieces shared by the Calm view's components. */

/** Raw public files need the basePath; next/image isn't used for these. */
export const asset = (path: string) => `/studio${path}`;

export function Arrow({ className }: { className?: string }) {
  return (
    <svg className={className} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M1 6h9.5M6.5 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
