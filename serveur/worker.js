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
    const identified = path === "/bilans/identifie";
    if (path !== "/bilans" && !identified) return reply(404);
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
    const statements = [];
    if (identified) {
      const clean = value => typeof value === "string" ? value.trim().normalize("NFC") : "";
      const prenom = clean(data.prenom);
      const nom = clean(data.nom);
      if (data.atelier !== undefined) {
        if (!env.CODE_ATELIER || data.atelier !== env.CODE_ATELIER) return reply(403);
        if (!prenom || !nom || prenom.length > 80 || nom.length > 80 ||
            /[\x00-\x1f\x7f]/.test(prenom + nom)) return reply(422);
        statements.push(env.DB.prepare("INSERT INTO parents(code_hash,alias) VALUES(?,?) ON CONFLICT(code_hash) DO NOTHING")
          .bind(hash, "OEPREB1B2-" + hash));
      }
      if (prenom && nom && prenom.length <= 80 && nom.length <= 80 &&
          !/[\\x00-\\x1f\\x7f]/.test(prenom + nom)) {
        statements.push(env.DB.prepare("INSERT INTO identites(parent,prenom,nom) SELECT code_hash,?,? FROM parents WHERE code_hash=? ON CONFLICT(parent) DO NOTHING").bind(prenom, nom, hash));
      }
      statements.push(env.DB.prepare("SELECT EXISTS(SELECT 1 FROM parents WHERE code_hash=?) AS connu, EXISTS(SELECT 1 FROM identites WHERE parent=?) AS identifie").bind(hash, hash));
    }
    const source = identified ? "identites WHERE parent=?" : "parents WHERE code_hash=?";
    const key = identified ? "parent" : "code_hash";
    statements.push(
      env.DB.prepare(`INSERT INTO bilans(parent,tentative,niveau,sujet,competences) SELECT ${key},?,?,?,? FROM ${source} ON CONFLICT(parent,tentative) DO NOTHING`)
        .bind(data.tentative, data.niveau, data.sujet, scores, hash),
      env.DB.prepare("SELECT niveau,sujet,competences FROM bilans WHERE parent=? AND tentative=?").bind(hash, data.tentative)
    );
    const results = await env.DB.batch(statements);
    if (identified) {
      const identity = results.at(-3).results[0];
      if (!identity.connu) return reply(403);
      if (!identity.identifie) return reply(422);
    }
    const row = results.at(-1).results[0];
    if (!row) return reply(403);
    return reply(row.niveau === data.niveau && row.sujet === data.sujet && row.competences === scores ? 204 : 409);
  }
};
