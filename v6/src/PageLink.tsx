import { createContext, useContext, type ComponentProps } from 'react';

// The two Phase 6 entry points share assets but keep navigation in their own URL space.
export const PathPrefix = createContext('');

export function PageLink({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  const prefix = useContext(PathPrefix);
  return <a href={prefix + href} {...props} />;
}
