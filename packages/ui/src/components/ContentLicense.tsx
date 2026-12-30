import { Block } from 'framework7-react';

export function ContentLicense({ license }: { license: string | undefined }) {
  if (!license) return null;
  return (
    <Block className="content-license">
      <p>內容授權：{license}</p>
    </Block>
  );
}
