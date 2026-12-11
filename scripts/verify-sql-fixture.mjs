import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const { query, rows } = JSON.parse(readFileSync(0, 'utf8'));
if (typeof query !== 'string' || !/^\s*SELECT\s+/iu.test(query) || query.length > 1000 ||
    /;|--|\/\*|\b(?:sqlite_|pragma_|load_extension|readfile|writefile|attach|insert|delete|update)\w*/iu.test(query)) {
  throw new Error('Only a single fixture SELECT is supported.');
}
const db = new DatabaseSync(':memory:', { allowExtension: false });
try {
  db.exec("CREATE TABLE samples (id INTEGER PRIMARY KEY, value INTEGER, category TEXT); INSERT INTO samples VALUES (1,2,'a'),(2,NULL,'a'),(3,2,'b'),(4,8,'b');");
  db.exec('PRAGMA query_only = ON;');
  const result = db.prepare(query).all().map(row => Object.values(row));
  if (JSON.stringify(result) !== JSON.stringify(rows)) process.exitCode = 1;
} finally {
  db.close();
}
