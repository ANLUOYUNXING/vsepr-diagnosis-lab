import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface BackLinkProps {
  href: string;
  children: ReactNode;
  /** Use the light variant on dark full-bleed sections such as the method page. */
  tone?: 'dark' | 'light';
}

/** Shared, always-visible way back from every inner page. */
export function BackLink({ href, children, tone = 'dark' }: BackLinkProps) {
  return (
    <a className={`page-back page-back--${tone}`} href={href}>
      <ArrowLeft size={15} strokeWidth={2.3} aria-hidden="true" />
      <span>{children}</span>
    </a>
  );
}
