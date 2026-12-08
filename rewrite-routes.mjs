import { readFileSync, writeFileSync } from 'node:fs';

const map = {
  HomePage: 'home',
  SignInPage: 'signIn',
  ChooseCategory: 'chooseCategory',
  MyAccount: 'account',
  admin: 'admin',
  FinalPage: 'finalResult',
  GameScreen: 'game',
};
const files = process.argv.slice(2);
for (const file of files) {
  let src = readFileSync(file, 'utf8');
  for (const [old, key] of Object.entries(map)) {
    src = src.replaceAll(`="/${old}"`, `={ROUTES.${key}}`).replaceAll(`'/${old}'`, `ROUTES.${key}`);
  }
  if (src.includes('ROUTES.') && !src.includes("from '@/lib/navigation'")) {
    const lines = src.split('\n');
    let last = -1;
    lines.forEach((line, i) => {
      if (line.startsWith('import ')) last = i;
    });
    while (last >= 0 && !lines[last].includes(' from ')) last++;
    lines.splice(last + 1, 0, "import { ROUTES } from '@/lib/navigation';");
    src = lines.join('\n');
  }
  writeFileSync(file, src);
}
