const origin = "https://blaisepascalforbach.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  "Vary": "Origin"
};

function reply(status) {
  return new Response(null, {status, headers});
}

function validScores(scores) {
  return Array.isArray(scores) && scores.length === 4 && scores.every(pair =>
    Array.isArray(pair) && pair.length === 2 &&
    Number.isInteger(pair[1]) && pair[1] > 0 && pair[1] <= 30 &&
    Number.isFinite(pair[0]) && pair[0] >= 0 && pair[0] <= pair[1]);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/" && request.method === "GET") {
      return new Response("Service de réception des bilans DELF.", {headers: {"Content-Type":"text/plain; charset=utf-8"}});
    }
    if (path !== "/bilans") return reply(404);
    if (request.headers.get("Origin") !== origin) return reply(403);
    if (request.method === "OPTIONS") return reply(204);
    if (request.method !== "POST") return reply(405);
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") return reply(415);
    const length = Number(request.headers.get("Content-Length"));
    if (!length || length > 2048) return reply(413);
    let data;
    try {
      data = await request.json();
    } catch {
      return reply(400);
    }
    if (!data || typeof data.code !== "string" || !/^[0-9a-f]{12}$/.test(data.code) ||
        typeof data.tentative !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(data.tentative) ||
        !["B1","B2"].includes(data.niveau) || !["1","2","3","4","5"].includes(data.sujet) ||
        !validScores(data.competences)) return reply(400);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.code));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const scores = JSON.stringify(data.competences);
    const [, lookup] = await env.DB.batch([
      env.DB.prepare("INSERT INTO bilans(parent,tentative,niveau,sujet,competences) SELECT code_hash,?,?,?,? FROM parents WHERE code_hash=? ON CONFLICT(parent,tentative) DO NOTHING")
        .bind(data.tentative, data.niveau, data.sujet, scores, hash),
      env.DB.prepare("SELECT niveau,sujet,competences FROM bilans WHERE parent=? AND tentative=?").bind(hash, data.tentative)
    ]);
    const row = lookup.results[0];
    if (!row) return reply(403);
    return reply(row.niveau === data.niveau && row.sujet === data.sujet && row.competences === scores ? 204 : 409);
  }
};
