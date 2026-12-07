"""Réception des bilans OEPRE et consultation locale par l'équipe."""
import csv
import hashlib
import json
import os
import re
import secrets
import sqlite3
import sys
import uuid
from contextlib import closing
from wsgiref.simple_server import make_server

ORIGIN = "https://blaisepascalforbach.github.io"
os.umask(0o077)


def database():
    db = sqlite3.connect(os.environ["BILANS_DB"])
    db.executescript("""
        CREATE TABLE IF NOT EXISTS parents(code_hash TEXT PRIMARY KEY, alias TEXT UNIQUE);
        CREATE TABLE IF NOT EXISTS bilans(parent TEXT, tentative TEXT, niveau TEXT, sujet TEXT,
            competences TEXT, recu TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(parent,tentative));
    """)
    return db


def digest(code):
    return hashlib.sha256(code.encode()).hexdigest()


def application(env, start):
    headers = [("Cache-Control", "no-store"), ("Vary", "Origin")]
    def reply(status):
        start(status, headers)
        return [b""]
    if env["PATH_INFO"] != "/bilans":
        return reply("404 Not Found")
    if env.get("HTTP_ORIGIN") != ORIGIN:
        return reply("403 Forbidden")
    headers += [("Access-Control-Allow-Origin", ORIGIN),
                ("Access-Control-Allow-Methods", "POST, OPTIONS"),
                ("Access-Control-Allow-Headers", "Content-Type")]
    if env["REQUEST_METHOD"] == "OPTIONS":
        return reply("204 No Content")
    if env["REQUEST_METHOD"] != "POST":
        return reply("405 Method Not Allowed")
    if env.get("CONTENT_TYPE") != "application/json":
        return reply("415 Unsupported Media Type")
    try:
        size = int(env.get("CONTENT_LENGTH") or 0)
        if not 0 < size <= 2048:
            return reply("413 Payload Too Large")
        data = json.loads(env["wsgi.input"].read(size))
        code = data["code"]
        attempt = str(uuid.UUID(data["tentative"]))
        level, subject, scores = data["niveau"], data["sujet"], data["competences"]
        if not (isinstance(code, str) and re.fullmatch("[0-9a-f]{12}", code)
                and level in ("B1", "B2") and subject in ("1","2","3","4","5")
                and isinstance(scores, list) and len(scores) == 4):
            raise ValueError()
        for points, maximum in scores:
            if not (type(maximum) is int and 0 < maximum <= 30
                    and type(points) in (float, int) and 0 <= points <= maximum):
                raise ValueError()
    except (ValueError, KeyError, TypeError, AttributeError):
        return reply("400 Bad Request")
    with closing(database()) as db, db:
        parent = digest(code)
        if not db.execute("SELECT 1 FROM parents WHERE code_hash=?", (parent,)).fetchone():
            return reply("403 Forbidden")
        values = (level, subject, json.dumps(scores))
        db.execute("INSERT OR IGNORE INTO bilans(parent,tentative,niveau,sujet,competences) VALUES(?,?,?,?,?)",
                   (parent, attempt, *values))
        saved = db.execute("SELECT niveau,sujet,competences FROM bilans WHERE parent=? AND tentative=?",
                           (parent, attempt)).fetchone()
        if saved != values:
            return reply("409 Conflict")
    return reply("204 No Content")


if __name__ == "__main__":
    command = sys.argv[1:]
    if command == ["servir"]:
        with make_server("127.0.0.1", int(os.getenv("PORT", "8080")), application) as server:
            server.serve_forever()
    elif len(command) == 2 and command[0] == "inviter" and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,31}", command[1]):
        code = secrets.token_hex(6)
        with closing(database()) as db, db:
            db.execute("INSERT INTO parents VALUES (?,?)", (digest(code), command[1]))
        print(code)
    elif command == ["consulter"]:
        writer = csv.writer(sys.stdout, delimiter=";")
        writer.writerow(["Parent","Reçu (UTC)","Niveau","Sujet","Score","Maximum","Compétence 1","Compétence 2","Compétence 3","Compétence 4"])
        with closing(database()) as db:
            for alias, date, level, subject, raw in db.execute(
                    "SELECT alias,recu,niveau,sujet,competences FROM bilans JOIN parents ON parent=code_hash ORDER BY recu"):
                scores = json.loads(raw)
                writer.writerow([alias,date,level,subject,sum(p for p,m in scores),sum(m for p,m in scores),
                                 *(f"{p}/{m}" for p,m in scores)])
    else:
        sys.exit("Utilisation : inviter IDENTIFIANT | consulter | servir")
