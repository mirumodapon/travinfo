import { Block, Link, Navbar, Page } from 'framework7-react';
import { useSite } from '../site.js';

export function NotFoundPage() {
  const { config } = useSite();
  return (
    <Page name="not-found">
      <Navbar title="找不到這頁" />
      <Block>
        <p>這個網址沒有對應的頁面，可能是小書改了名稱或已經移除。</p>
        <p>
          <Link href={config.base}>回到小書清單</Link>
        </p>
      </Block>
    </Page>
  );
}
