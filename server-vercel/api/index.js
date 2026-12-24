import { createClient } from "@libsql/client/web";
import { makeDb } from "../lib/db.js";
import core from "../lib/core.js";

async function sendMail({ to, subject, text, attachments }) {
  const user = process.env.GMAIL_USER;
  const pass = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!user || !pass) throw new Error("GMAIL_USER / GMAIL_APP_PASSWORD belum diatur");
  const nodemailer = (await import("nodemailer")).default;
  const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  await t.sendMail({ from: `Proxy Pidz <${user}>`, to, subject, text, attachments });
}

let db = null;
function getDb() {
  if (db) return db;
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  const norm = (r) => ({ columns: r.columns, rows: r.rows.map((row) => r.columns.map((_, i) => row[i])) });
  db = makeDb(
    async (sql, args) => norm(await client.execute({ sql, args })),
    async (list) => { await client.batch(list.map((x) => ({ sql: x.sql, args: x.args })), "write"); }
  );
  return db;
}

async function handle(request) {
  if (!process.env.TURSO_DATABASE_URL) {
    return new Response("TURSO_DATABASE_URL belum diatur di Vercel (Settings > Environment Variables).", { status: 500 });
  }
  const env = {
    DB: getDb(),
    sendMail,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    BACKUP_TO: process.env.BACKUP_EMAIL || process.env.GMAIL_USER,
    CONTACT_TEXT: process.env.CONTACT_TEXT,
    APK_URL: process.env.APK_URL,
    WA_NUMBER: process.env.WA_NUMBER,
    PAY_TEXT: process.env.PAY_TEXT,
    PRICE_1D: process.env.PRICE_1D,
    PRICE_7D: process.env.PRICE_7D,
    PRICE_30D: process.env.PRICE_30D,
    PRICE_12H: process.env.PRICE_12H,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    QRIS_STATIC: process.env.QRIS_STATIC,
    WEBHOOK_SECRET: process.env.WEBHOOK_SECRET,
  };
  return core.fetch(request, env);
}

export const GET = handle;
export const POST = handle;
