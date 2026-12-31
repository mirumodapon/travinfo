import { Block, Link, Navbar, Page } from 'framework7-react';
import { useSite } from '../site.js';
import { useT } from '../i18n/I18nProvider.js';

export function NotFoundPage() {
  const { config } = useSite();
  const t = useT();
  return (
    <Page name="not-found">
      <Navbar title={t.notFound.title} />
      <Block>
        <p>{t.notFound.text}</p>
        <p>
          <Link href={config.base}>{t.notFound.back}</Link>
        </p>
      </Block>
    </Page>
  );
}
