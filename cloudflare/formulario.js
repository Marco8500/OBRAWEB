// Formulario de presupuesto de obraweb.es: cada solicitud se guarda como lead nuevo
// en el panel (D1), asignado al administrador (no a los closers).
const t = (v, max = 300) => String(v ?? "").slice(0, max).trim();

export async function formulario(request, env, db) {
  const datos = new URLSearchParams(await request.text());
  // El JavaScript de la web envía con fetch (espera un 200); sin JavaScript es un envío normal (va a /gracias).
  const ok = () => request.headers.get("sec-fetch-mode") === "navigate"
    ? Response.redirect(new URL("/gracias", request.url).toString(), 303)
    : new Response("ok", { status: 200 });
  if (t(datos.get("bot-field"))) return ok();                       // trampa para bots
  const negocio = t(datos.get("negocio"), 120), telefono = t(datos.get("telefono"), 40);
  if (!negocio && !telefono && !t(datos.get("email"))) return new Response("Faltan datos", { status: 400 });

  // como mucho 5 solicitudes por hora desde la misma conexión
  const ip = request.headers.get("cf-connecting-ip") || "desconocida";
  const hora = new Date().toISOString().slice(0, 13);
  const clave = "formulario_ip/" + hora + "/" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip)))].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  const fila = await db.prepare("SELECT v FROM kv WHERE k = ?").bind(clave).first();
  const n = fila ? parseInt(fila.v, 10) || 0 : 0;
  if (n >= 5) return ok();
  await db.prepare("INSERT OR REPLACE INTO kv (k, v, bin) VALUES (?, ?, 0)").bind(clave, String(n + 1)).run();

  let admin = "fundador";
  try { admin = (JSON.parse(env.EQUIPO_USUARIOS || "[]").find((u) => u.rol === "admin") || {}).id || admin; } catch {}
  const ahora = new Date().toISOString();
  const id = Date.now().toString(36) + "-" + [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const notas = [
    "Pidió información desde el formulario de obraweb.es.",
    "Nombre: " + (t(datos.get("nombre"), 120) || "—"),
    "Email: " + (t(datos.get("email"), 160) || "—"),
    "Le interesa: " + (t(datos.get("necesidad"), 80) || "—"),
    "Mensaje: " + (t(datos.get("mensaje"), 1500) || "—"),
  ].join("\n");
  const lead = { id, negocio: negocio || t(datos.get("nombre"), 120) || "(sin nombre)", telefono, sector: "", ciudad: "", estado: 1, intentos: 0,
    proximaAccion: "Contestar: pidió información en la web", fechaProxima: ahora.slice(0, 10), notas, closer: admin,
    fechaAsignacion: ahora.slice(0, 10), comisionPagada: {}, origen: "web", creado: ahora, actualizado: ahora, actualizadoPor: "web" };
  await db.prepare("INSERT OR REPLACE INTO kv (k, v, bin) VALUES (?, ?, 0)").bind("leads/" + id, JSON.stringify(lead)).run();
  return ok();
}
