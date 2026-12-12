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

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function dashboard(request, env) {
  const headers = {
    "Cache-Control": "no-store",
    "Content-Type": "text/html; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer"
  };
  if (request.method !== "GET") return new Response(null, {status: 405, headers});
  if (!env.FORMATEUR_SECRET || !/^[!-~]{20,}$/.test(env.FORMATEUR_SECRET)) {
    return new Response("Espace formateur indisponible.", {status: 503, headers});
  }
  const supplied = request.headers.get("Authorization") ?? "";
  const expected = "Basic " + btoa("formateur:" + env.FORMATEUR_SECRET);
  const bytes = value => new TextEncoder().encode(value);
  const [actual, target] = await Promise.all([supplied, expected].map(value =>
    crypto.subtle.digest("SHA-256", bytes(value))));
  const candidate = new Uint8Array(actual);
  const reference = new Uint8Array(target);
  let mismatch = 0;
  for (let index = 0; index < reference.length; index++) mismatch |= candidate[index] ^ reference[index];
  if (mismatch) {
    headers["WWW-Authenticate"] = 'Basic realm="Bilans DELF", charset="UTF-8"';
    return new Response("Connexion formateur requise.", {status: 401, headers});
  }

  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  const {results} = await env.DB.prepare(
    "SELECT i.parent, i.prenom, i.nom, b.niveau, b.sujet, b.competences, b.recu " +
    "FROM identites i JOIN bilans b ON b.parent=i.parent ORDER BY i.nom, i.prenom, b.recu DESC"
  ).all();
  const people = new Map();
  const search = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const terms = search(query).split(/\s+/).filter(Boolean);
  for (const row of results) {
    const name = row.prenom + " " + row.nom;
    if (!terms.every(term => search(name).includes(term))) continue;
    if (!people.has(row.parent)) people.set(row.parent, {name, rows: []});
    people.get(row.parent).rows.push(row);
  }
  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris"
  });
  const resultRows = rows => rows.map(row => {
    const scores = JSON.parse(row.competences);
    const total = scores.reduce(([points, max], [p, m]) => [points + p, max + m], [0, 0]);
    const received = new Date(row.recu.replace(" ", "T") + "Z");
    return `<tr><td>${date.format(received)}</td><td>${escapeHtml(row.niveau)}</td><td>${escapeHtml(row.sujet)}</td>
      <td>${total.join("/")}</td>${scores.map(pair => `<td>${escapeHtml(pair.join("/"))}</td>`).join("")}</tr>`;
  }).join("");
  const sections = Array.from(people.values(), person => `
    <details ${people.size === 1 ? "open" : ""}><summary>${escapeHtml(person.name)} · ${person.rows.length} bilan(s)</summary>
    <div class="scroll"><table><thead><tr><th>Reçu le</th><th>Niveau</th><th>Sujet</th><th>Total</th>
    <th>Compétence 1</th><th>Compétence 2</th><th>Compétence 3</th><th>Compétence 4</th></tr></thead>
    <tbody>${resultRows(person.rows)}</tbody></table></div></details>`).join("");
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="60">
    <title>Bilans DELF de l’atelier</title>
    <style>body{font:1rem/1.5 system-ui,sans-serif;background:#f6f7f2;color:#173b31;margin:1.5rem}
    main{max-width:65rem;margin:auto}form,details{background:#fff;padding:1rem;margin:1rem 0;border-radius:.75rem}
    input,button{font:inherit;padding:.45rem;margin:.25rem}summary{cursor:pointer;font-weight:650}
    .scroll{overflow:auto}table{border-collapse:collapse;width:100%;margin-top:.75rem}
    th,td{text-align:left;padding:.55rem;border-bottom:1px solid #ddd;white-space:nowrap}</style></head>
    <body><main><h1>Bilans DELF de l’atelier</h1>
    <form><label for="q">Prénom ou nom</label><input id="q" name="q" type="search" value="${escapeHtml(query)}">
    <button>Rechercher</button> <a href="/formateurs">Tous les bilans</a></form>
    <p>${people.size} participant(s). La page s’actualise chaque minute.</p>
    ${sections || "<p>Aucun bilan trouvé.</p>"}</main></body></html>`, {headers});
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/formateurs") return dashboard(request, env);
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
          !/[\x00-\x1f\x7f]/.test(prenom + nom)) {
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
