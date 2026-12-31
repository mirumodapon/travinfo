import { Block } from 'framework7-react';
import { useT } from '../i18n/I18nProvider.js';

export function ContentLicense({ license }: { license: string | undefined }) {
  const t = useT();
  if (!license) return null;
  return (
    <Block className="content-license">
      <p>{t.booklet.license(license)}</p>
    </Block>
  );
}
