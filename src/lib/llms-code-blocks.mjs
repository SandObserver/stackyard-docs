import { readFileSync, writeFileSync, existsSync, globSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const LINE = '\u007f';
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] !== '#') return ENTITIES[e] ?? m;
    return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
  });

export const codeBlocks = (html) =>
  [...html.matchAll(/data-code="([^"]*)"/g)].map((m) => decode(m[1])).filter((c) => c.includes(LINE));

export function restoreLines(md, blocks) {
  const byFlat = new Map(blocks.map((code) => [code.replaceAll(LINE, ''), code.replaceAll(LINE, '\n')]));
  return md.replace(/^(```[^\n]*\n)([\s\S]*?)\n```$/gm, (whole, fence, body) => {
    const lines = byFlat.get(body.replaceAll('\n', ''));
    return lines === undefined ? whole : `${fence}${lines}\n\`\`\``;
  });
}

const mdFor = (dist, htmlFile) => {
  const page = relative(dist, htmlFile).replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  return join(dist, page === '' ? 'index.md' : `${page}.md`);
};

/* Must run after astro-llms-md. */
export default function llmsCodeBlocks() {
  return {
    name: 'llms-code-blocks',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const dist = fileURLToPath(dir);
        const all = [];
        for (const htmlFile of globSync(`${dist}/**/*.html`)) {
          const blocks = codeBlocks(readFileSync(htmlFile, 'utf8'));
          if (blocks.length === 0) continue;
          all.push(...blocks);
          const md = mdFor(dist, htmlFile);
          if (existsSync(md)) writeFileSync(md, restoreLines(readFileSync(md, 'utf8'), blocks));
        }
        const full = join(dist, 'llms-full.txt');
        if (existsSync(full)) writeFileSync(full, restoreLines(readFileSync(full, 'utf8'), all));
      },
    },
  };
}
