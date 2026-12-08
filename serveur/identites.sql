CREATE TABLE IF NOT EXISTS identites (
  parent TEXT NOT NULL PRIMARY KEY REFERENCES parents(code_hash),
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL
);
