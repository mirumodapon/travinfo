import { IconNotebook, IconPlane } from '@tabler/icons-react';
import type { BookletType } from '@travinfo/core';
import { useT } from '../i18n/I18nProvider.js';

export function BookletTypeIcon({ type, size = 16 }: { type: BookletType; size?: number }) {
  const t = useT();
  const label = t.booklet[type];
  const Icon = type === 'trip' ? IconPlane : IconNotebook;
  return (
    <span className="type-icon" role="img" aria-label={label} title={label}>
      <Icon size={size} stroke={1.75} aria-hidden />
    </span>
  );
}
