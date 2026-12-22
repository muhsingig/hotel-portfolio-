declare module 'virtual:media' {
  const media: import('../plugins/media.ts').Media;
  export default media;
}
declare module 'virtual:signs' {
  const signs: Record<string, import('../plugins/signs.ts').SignShape>;
  export default signs;
}
