import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const htmlFiles = (await readdir(root)).filter((name) => name.endsWith('.html'));
const localReferences = /\b(?:src|href)=["']([^"'#?][^"']*)["']/gi;
let checked = 0;

for (const htmlFile of htmlFiles) {
  const content = await readFile(path.join(root, htmlFile), 'utf8');
  for (const match of content.matchAll(localReferences)) {
    const reference = match[1];
    if (!reference || /^(?:https?:|data:|mailto:|tel:|javascript:|\/\/)/i.test(reference)) continue;
    const target = path.resolve(root, path.dirname(htmlFile), reference.split(/[?#]/, 1)[0]);
    if (target !== root && !target.startsWith(root + path.sep)) throw new Error(`${htmlFile}: 경로가 저장소 밖을 가리킵니다 (${reference})`);
    await access(target);
    checked += 1;
  }
}

if (htmlFiles.length === 0) throw new Error('검증할 HTML 파일이 없습니다.');
console.log(`정적 보고서 무결성 통과: HTML ${htmlFiles.length}개, 로컬 참조 ${checked}개`);
