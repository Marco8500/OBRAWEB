// Imita la parte de Netlify Blobs que usa el panel (get, set, setJSON, delete, list)
// sobre una tabla de D1: kv(k TEXT PRIMARY KEY, v TEXT, bin INTEGER). Lo binario va en base64.
const aB64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

export function almacenD1(db) {
  return {
    async get(k, opts = {}) {
      const fila = await db.prepare("SELECT v, bin FROM kv WHERE k = ?").bind(k).first();
      if (!fila) return null;
      const tipo = opts.type || "text";
      if (tipo === "arrayBuffer") return fila.bin ? deB64(fila.v).buffer : new TextEncoder().encode(fila.v).buffer;
      const txt = fila.bin ? new TextDecoder().decode(deB64(fila.v)) : fila.v;
      return tipo === "json" ? JSON.parse(txt) : txt;
    },
    async set(k, valor) {
      let v, bin = 0;
      if (typeof valor === "string") v = valor;
      else { const u8 = valor instanceof Uint8Array ? valor : new Uint8Array(valor.buffer ? valor.buffer.slice(valor.byteOffset || 0, (valor.byteOffset || 0) + valor.byteLength) : valor); v = aB64(u8); bin = 1; }
      await db.prepare("INSERT OR REPLACE INTO kv (k, v, bin) VALUES (?, ?, ?)").bind(k, v, bin).run();
    },
    async setJSON(k, obj) { await this.set(k, JSON.stringify(obj)); },
    async delete(k) { await db.prepare("DELETE FROM kv WHERE k = ?").bind(k).run(); },
    async list({ prefix = "" } = {}) {
      const { results } = await db.prepare("SELECT k FROM kv WHERE substr(k, 1, ?) = ? ORDER BY k").bind(prefix.length, prefix).all();
      return { blobs: results.map((r) => ({ key: r.k })), directories: [] };
    },
  };
}
