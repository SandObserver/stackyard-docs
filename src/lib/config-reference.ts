import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { readRepoFile, repoPath } from './repo';

type Field = {
  key: string;
  type?: string;
  label?: string;
  hint?: string;
  optional?: boolean;
  cosmetic?: boolean;
  options?: { value: string | number | boolean }[];
  showIf?: { field: string; equals?: unknown; in?: unknown[] };
  fields?: Field[];
};

const code = (v: unknown) => (v === '' ? '`""`' : `\`${String(v).replace(/`/g, "'")}\``);
const cell = (v: string) => v.replace(/\|/g, '\\|').replace(/\n/g, ' ');

const readJson = (relativePath: string): any => {
  const raw = readRepoFile(relativePath);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

async function importRepoModule(relativePath: string): Promise<any> {
  const source = readRepoFile(relativePath);
  if (!source) return null;
  try {
    return await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  } catch {
    return null;
  }
}

function itemsSection(demo: any): string | null {
  const items: any[] = Array.isArray(demo?.items) ? demo.items : [];
  const app = items.find((i) => i?.type === 'app' && i.monitoring?.healthcheck?.enabled);
  const folder = items.find((i) => i?.type === 'folder' && Array.isArray(i.children));
  const widget = items.find((i) => i?.type === 'widget' && i.widgetType === 'dns') ?? items.find((i) => i?.type === 'widget');
  if (!app || !folder || !widget) return null;
  const block = (v: unknown) => '```json\n' + JSON.stringify(v, null, 2) + '\n```';
  return [
    '## Items',
    'Every entry in `items` needs a unique `id` and a `type`: `app`, `folder` or `widget`. These examples are taken from the public demo.',
    '### App',
    'A health check needs `container`, `pingUrl` or `proxmoxGuest` while `enabled` is `true`.',
    block(app),
    '### Folder',
    '`children` lists the ids of apps. Only apps can be in a folder.',
    block(folder),
    '### Widget',
    '`widgetType` names a widget below. `widgetConfig` holds its fields. `widgetSize` is one of its sizes.',
    block(widget),
  ].join('\n\n');
}

type SettingContext = { schema: any; hosts: any; languages: string[] };

const SETTING_VALUES: Record<string, string | ((c: SettingContext) => string)> = {
  background:
    'Object. `type` is `unsplash`, `url` or `color`. `brightness` is a number, 0.1 to 1 in the editor, `0.62` when unset. A color background ignores it. For `unsplash`: `collection`, Unsplash collection ids or `""`. Set the Unsplash key with `POST /api/settings/unsplash-key` and `{"apiKey": "..."}`. Reads never return it. For `url`: `url`, an image address or `/icons/wallpaper/<file>`, and `fit`, which is `fill` or `fit`. For `color`: `color`, a hex, `rgb()` or `hsl()` value or a color name.',
  showLabels:
    'Object: `desktop` and `ios`, both boolean. Labels show on a desktop unless `desktop` is `false`. Labels show on a phone only when `ios` is `true`.',
  keepAwake: 'Boolean. On only when `true`. Any other value is stored as `false`.',
  wallpaperPick:
    'String of 1 to 32 lowercase hex digits, or absent. Names the current Unsplash photo. `POST /api/wallpaper/next` sets a new one, and open dashboards then load that photo. Any other value is dropped.',
  typeToSearch: 'Boolean. Off only when `false`. Any other value is stored as `true`.',
  stats:
    'Object. `networkInterface` names the interface `GET /api/network-stats` reads, `eth0` when unset. `diskMount` is the mount System Summary reads when it names no disk, `/` when unset.',
  server: 'Object. Holds the `settings.server` keys in this table.',
  auth: 'Kept by the server. Set the password through the sign-in routes.',
  theme: 'Kept as saved. Nothing in this release reads it.',
  layout: 'Kept as saved. Nothing in this release reads it.',
  search: 'Kept as saved. Nothing in this release reads it.',
  greeting: 'Kept as saved. Nothing in this release reads it.',
  logLevel: ({ schema }) => (Array.isArray(schema.LOG_LEVELS) ? schema.LOG_LEVELS.map(code).join(', ') : ''),
  language: ({ languages }) => `${languages.map(code).join(', ')}. Another language tag is saved and shows English.`,
  hostIp:
    "Text. This server's own IP address. When it is an IP address, requests to it pass the private address block.",
  healthChecks: 'Boolean. Off only when `false`. Then `GET /api/health` returns `{}`.',
  socketProxyUrl:
    'Text. The Docker socket proxy URL, such as `http://socket-proxy:2375`. A `tcp://` URL is read as `http://`. Empty uses `SOCKET_PROXY_URL`.',
  hideHealthyBadge: 'Boolean. The healthy dot is hidden unless it is `false`.',
  proxmox:
    'Object: `url`, `tokenId`, `secret` and `skipTlsVerify`, a boolean. Reads never return `secret`. Leave it out to keep the stored one. A change to `url`, `tokenId` or `skipTlsVerify` drops the stored one, and the reply names `proxmox` in `withheld`.',
  allowedHosts: ({ hosts }) =>
    `Array of host names${Number.isInteger(hosts?.ALLOWED_HOSTS_MAX) ? `, at most ${hosts.ALLOWED_HOSTS_MAX}` : ''}. A scheme, port or path is removed. Names are stored in lower case, once each. Leave the key out to keep the stored list.`,
  skipTlsVerify:
    'Boolean. When `true`, widget requests that make no choice of their own skip the certificate check. Only for `localhost`, a container name or a private address.',
  portMap:
    'Object keyed by port, such as `{"8080": {"host": "jellyfin", "port": "8096"}}`. A request to `hostIp` on that port goes to that host and port. No Settings control writes it. A change to it, or to `hostIp` while it is set, drops the stored Proxmox secret and Unsplash key. The reply names them in `withheld`.',
};

function settingsSection(schema: any, hosts: any, languages: string[]): string | null {
  const specs: any[] = Array.isArray(schema?.SETTINGS) ? schema.SETTINGS : [];
  if (!specs.length) return null;
  const rows = specs.map((s) => {
    const path = s.place === schema.SERVER ? `settings.server.${s.key}` : `settings.${s.key}`;
    const value = SETTING_VALUES[s.key];
    const note =
      typeof value === 'function'
        ? value({ schema, hosts, languages })
        : (value ?? `<span data-setting-undescribed="${s.key}">Not described.</span>`);
    return `| ${code(path)} | ${cell(s.general ? `${note} Set in General.` : note)} |`;
  });
  return [
    '## Settings',
    'A save keeps only these keys and drops any other. A known key with a value it cannot use is refused with `invalid.bad-setting`. What each setting does is on [Settings reference](/docs/settings-reference/).',
    '| Key | Values |\n| --- | --- |\n' + rows.join('\n'),
  ].join('\n\n');
}

function widgetsSection(types: string[]): string | null {
  const parts: string[] = [];
  for (const type of types) {
    const manifest = readJson(`ui/widgets/${type}/widget.json`);
    if (!manifest) continue;
    const en = readJson(`ui/widgets/${type}/i18n/en.json`) ?? {};
    const text = (key?: string) => (key && typeof en[key] === 'string' ? en[key] : '');
    const row = (f: Field, path: string) => {
      const shown = f.showIf
        ? `${code(f.showIf.field)} is ${(f.showIf.in ?? [f.showIf.equals]).map(code).join(' or ')}`
        : '';
      const options = Array.isArray(f.options) ? f.options.map((o) => code(o.value)).join(', ') : '';
      const about = [text(f.label), text(f.hint)].filter(Boolean).join('. ');
      const nested = Array.isArray(f.fields);
      const type = f.type === 'group' ? 'List of rows' : f.type === 'secret' ? 'Secret, kept when left out' : (f.type ?? 'text').replace(/^./, (c) => c.toUpperCase());
      const required = nested ? '' : f.optional || f.cosmetic ? 'Optional.' : 'Required.';
      const accepts = [`${options ? `${type}: ${options}` : type}.`, required].filter(Boolean).join(' ');
      return `| ${code(path)} | ${cell(accepts)} | ${cell(shown)} | ${cell(about)} |`;
    };
    const rows: string[] = [];
    for (const f of Array.isArray(manifest.fields) ? (manifest.fields as Field[]) : []) {
      rows.push(row(f, f.key));
      const prefix = f.type === 'group' ? `${f.key}[].` : `${f.key}.`;
      for (const sub of f.fields ?? []) rows.push(row(sub, prefix + sub.key));
    }
    const sizes = Array.isArray(manifest.sizes) ? manifest.sizes.map(code).join(', ') : '';
    parts.push(
      [
        `### ${text(manifest.label) || type}`,
        `\`widgetType\`: ${code(type)}. Sizes: ${sizes}.`,
        rows.length
          ? '| Field | Accepts | Shown when | About |\n| --- | --- | --- | --- |\n' + rows.join('\n')
          : 'No fields.',
      ].join('\n\n'),
    );
  }
  if (!parts.length) return null;
  return ['## Widgets', 'The keys of `widgetConfig` for each widget. A required field is only required while it is shown.', ...parts].join('\n\n');
}

function codesSection(errors: any, en: any): string | null {
  const byCode = errors?.BY_CODE;
  if (!byCode || typeof byCode !== 'object') return null;
  const sentence = (key: string) =>
    key.split('.').reduce((v: any, k) => (v && typeof v === 'object' ? v[k] : undefined), en) ?? '';
  const rows = Object.keys(byCode)
    .sort()
    .map((c) => `| ${code(c)} | ${cell(String(sentence(byCode[c])))} |`);
  return [
    '## Error codes',
    'Every refusal carries a `code`. The second column is what the admin shows for it. See [API errors](/docs/contributing/api-errors/) for the shape.',
    '| Code | Meaning |\n| --- | --- |\n' + rows.join('\n'),
  ].join('\n\n');
}

export async function configReferenceMarkdown(): Promise<string | null> {
  const widgetsDir = repoPath('ui/widgets');
  const i18nDir = repoPath('ui/i18n');
  if (!widgetsDir || !existsSync(widgetsDir) || !i18nDir || !existsSync(i18nDir)) return null;
  const types = readdirSync(widgetsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(resolve(widgetsDir, d.name, 'widget.json')))
    .map((d) => d.name)
    .sort();
  const languages = readdirSync(i18nDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .sort();
  const sections = [
    itemsSection(readJson('api/demo/demo-config.json')),
    settingsSection(
      await importRepoModule('ui/js/settings-schema.js'),
      await importRepoModule('ui/js/host-names.js'),
      languages,
    ),
    widgetsSection(types),
    codesSection(await importRepoModule('ui/js/admin-error.js'), readJson('ui/i18n/en.json')),
  ];
  if (sections.some((s) => s === null)) return null;
  return sections.join('\n\n');
}
