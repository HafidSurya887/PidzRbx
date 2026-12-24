// Adapter kecil: bentuk .prepare().bind().first()/all()/run() dan .batch(), di atas fungsi exec(sql, args).
// exec mengembalikan { columns: [...], rows: [[...], ...] }.
// Turso kadang membalas 502/503 atau putus sesaat; ulangi beberapa kali sebelum menyerah.
const transient = (e) => /50[234]|SERVER_ERROR|fetch failed|ECONN|ETIMEDOUT|EAI_AGAIN|socket|network|timeout|terminated/i.test(String((e && (e.message || e.code)) || e));
async function retry(fn) {
  let err;
  for (let i = 0; i < 4; i++) {
    try { return await fn(); } catch (e) {
      err = e;
      if (!transient(e) || i === 3) throw e;
      await new Promise((r) => setTimeout(r, 150 * (i + 1) * (i + 1)));
    }
  }
  throw err;
}

export function makeDb(exec0, execBatch0) {
  const exec = (sql, args) => retry(() => exec0(sql, args));
  const execBatch = (list) => retry(() => execBatch0(list));
  const toObjs = (r) => r.rows.map((row) => Object.fromEntries(r.columns.map((c, i) => [c, row[i]])));
  const stmt = (sql) => {
    let args = [];
    const st = {
      sql,
      get args() { return args; },
      bind(...a) { args = a; return st; },
      async first() { const o = toObjs(await exec(sql, args)); return o[0] ?? null; },
      async all() { return { results: toObjs(await exec(sql, args)) }; },
      async run() { await exec(sql, args); return { success: true }; },
    };
    return st;
  };
  return {
    prepare: stmt,
    async batch(list) { await execBatch(list.map((s) => ({ sql: s.sql, args: s.args }))); return []; },
  };
}
