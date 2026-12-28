// The optional single-file build embeds the same artwork and sounds as the web release.
export function asset(name: string) {
  const portable = (globalThis as { botquestFiles?: Record<string, string> }).botquestFiles
  return portable?.[name] ?? './' + name
}
