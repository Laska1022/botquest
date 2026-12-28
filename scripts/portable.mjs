import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const read = (file) => readFileSync(join('dist', file))
const text = (file) => read(file).toString('utf8')
const data = (file, type) => 'data:' + type + ';base64,' + read(file).toString('base64')

// Keep the web build and its precache untouched. A single-file game needs no server.
const html = text('index.html')
const [entry] = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
const [sheet] = [...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)"/g)]
if (!entry || !sheet) throw Error('Could not locate production entry points')
const js = text(entry[1]).replaceAll(/<\/script/gi, '<\\/script')
const css = text(sheet[1]).replace(
  /url\(["']?\.\/([^"')]+\.woff2?)["']?\)/g,
  (_, file) => 'url(' + data('assets/' + file, file.endsWith('2') ? 'font/woff2' : 'font/woff') + ')',
)
if (/url\(["']?\.?\//.test(css)) throw Error('Missing inline stylesheet asset')
const files = {}
for (const file of readdirSync('dist')) {
  if (file.endsWith('.webp')) files[file] = data(file, 'image/webp')
}
for (const file of readdirSync('dist/pip')) {
  if (file.endsWith('.wav')) files['pip/' + file] = data('pip/' + file, 'audio/wav')
}
const licenses = readdirSync('dist/licenses')
  .map((file) => file + '\n' + text('licenses/' + file))
  .join('\n\n')
const content = html
  .replace(/\s*<link[^>]+>/g, '')
  .replace(/<script[^>]+><\/script>/, () =>
    [
      '<link rel="icon" href="' + data('icon.svg', 'image/svg+xml') + '">',
      '<style>' + css + '</style>',
      '<script type="application/json" id="licenses">' +
        JSON.stringify(licenses).replaceAll('<', '\\u003c') +
        '</script>',
      '<script type="module">globalThis.botquestFiles=' + JSON.stringify(files) + ';\n' + js + '\n</script>',
    ].join('\n'),
  )
writeFileSync('BotQuest.html', content)
console.log('Wrote BotQuest.html with ' + Object.keys(files).length + ' embedded images and voice clips.')
