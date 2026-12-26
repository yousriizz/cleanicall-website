'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const currentYear = () => String(new Date().getFullYear());
const serverYear = () => '';

export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, currentYear, serverYear);
  return <>{year && `${year} `}</>;
}
