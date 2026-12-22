/** A tiny HTML writer. Everything interpolated is escaped unless it is already HTML. */
export class Html { readonly text: string; constructor(text: string) { this.text = text; } toString(): string { return this.text; } }
type Part = Html | string | number | false | null | undefined | Part[];

export const escape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Typewriter quotes in the content file become proper ones on the page. */
export const curly = (s: string): string =>
  s.replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[“])'/g, '$1‘').replace(/'/g, '’');

function write(part: Part): string {
  if (part === false || part === null || part === undefined) return '';
  if (Array.isArray(part)) return part.map(write).join('');
  if (part instanceof Html) return part.text;
  return escape(curly(String(part)));
}

export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  return new Html(strings.reduce((out, s, i) => out + s + (i < parts.length ? write(parts[i]) : ''), ''));
}

/** For attributes and addresses that must not have their quotes changed. */
export const raw = (s: string): Html => new Html(escape(s));
export const json = (value: unknown): Html => new Html(JSON.stringify(value).replace(/</g, '\\u003c'));
