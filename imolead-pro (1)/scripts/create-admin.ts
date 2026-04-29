#!/usr/bin/env tsx
/**
 * Script para criar o primeiro usuário admin.
 * Uso: npx tsx scripts/create-admin.ts
 */
import { drizzle } from "drizzle-orm/mysql2";
import bcrypt from "bcryptjs";
import { users } from "../shared/schema";
import * as readline from "readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q: string) => new Promise<string>((res) => rl.question(q, res));

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ Defina DATABASE_URL no .env");
    process.exit(1);
  }

  const db = drizzle(process.env.DATABASE_URL);

  console.log("\n🏠 ImoLead Pro – Criar Administrador\n");
  const name = await ask("Nome completo: ");
  const email = await ask("Email: ");
  const password = await ask("Senha (mín. 6 caracteres): ");
  rl.close();

  if (!name || !email || password.length < 6) {
    console.error("❌ Dados inválidos.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.insert(users).values({ name, email, passwordHash, role: "admin", lastSignedIn: new Date() });
  console.log(`\n✅ Admin criado com sucesso!\n   Email: ${email}\n   Agora acesse o sistema e faça login.\n`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
