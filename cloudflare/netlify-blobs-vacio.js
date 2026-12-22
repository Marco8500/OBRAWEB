// Sustituye a @netlify/blobs al empaquetar para Cloudflare (allí se usa D1).
export function getStore() { throw new Error("En Cloudflare el panel usa D1, no Netlify Blobs"); }
