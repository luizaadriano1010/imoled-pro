import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import bcrypt from "bcryptjs";
import {
  users, leads, contactHistory, properties, appointments,
  InsertUser,
} from "../shared/schema";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function createUser(data: { name: string; email: string; password: string; role?: "user" | "admin" }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const passwordHash = await bcrypt.hash(data.password, 10);
  await db.insert(users).values({
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role ?? "user",
    lastSignedIn: new Date(),
  });
}

export async function verifyPassword(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  const db = await getDb();
  if (db) await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
  return user;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUser(id: number, data: { name?: string; email?: string; role?: "user" | "admin"; phone?: string; password?: string }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.email) updateData.email = data.email;
  if (data.role) updateData.role = data.role;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.password) updateData.passwordHash = await bcrypt.hash(data.password, 10);
  await db.update(users).set(updateData).where(eq(users.id, id));
}

export async function deleteUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(users).where(eq(users.id, id));
}

// ─── LEADS ───────────────────────────────────────────────────────────────────

export async function getLeads(filters?: { assignedTo?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters?.assignedTo) conditions.push(eq(leads.assignedTo, filters.assignedTo));
  if (filters?.status) conditions.push(eq(leads.status, filters.status as any));
  const query = db
    .select({
      lead: leads,
      assignee: { id: users.id, name: users.name, email: users.email },
    })
    .from(leads)
    .leftJoin(users, eq(leads.assignedTo, users.id))
    .orderBy(desc(leads.createdAt));
  if (conditions.length > 0) return query.where(and(...conditions));
  return query;
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0];
}

export async function createLead(data: typeof leads.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.insert(leads).values(data);
}

export async function updateLead(id: number, data: Partial<typeof leads.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set(data).where(eq(leads.id, id));
}

export async function deleteLead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(leads).where(eq(leads.id, id));
}

// ─── CONTACT HISTORY ─────────────────────────────────────────────────────────

export async function getContactHistory(leadId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ history: contactHistory, user: { id: users.id, name: users.name } })
    .from(contactHistory)
    .leftJoin(users, eq(contactHistory.userId, users.id))
    .where(eq(contactHistory.leadId, leadId))
    .orderBy(desc(contactHistory.createdAt));
}

export async function addContactHistory(data: typeof contactHistory.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(contactHistory).values(data);
}

// ─── PROPERTIES ──────────────────────────────────────────────────────────────

export async function getProperties(filters?: { assignedTo?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters?.assignedTo) conditions.push(eq(properties.assignedTo, filters.assignedTo));
  if (filters?.status) conditions.push(eq(properties.status, filters.status as any));
  const query = db
    .select({
      property: properties,
      assignee: { id: users.id, name: users.name },
    })
    .from(properties)
    .leftJoin(users, eq(properties.assignedTo, users.id))
    .orderBy(desc(properties.createdAt));
  if (conditions.length > 0) return query.where(and(...conditions));
  return query;
}

export async function getPropertyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
  return result[0];
}

export async function createProperty(data: typeof properties.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.insert(properties).values(data);
}

export async function updateProperty(id: number, data: Partial<typeof properties.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(properties).set(data).where(eq(properties.id, id));
}

export async function deleteProperty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(properties).where(eq(properties.id, id));
}

// ─── APPOINTMENTS ────────────────────────────────────────────────────────────

export async function getAppointments(filters?: { assignedTo?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters?.assignedTo) conditions.push(eq(appointments.assignedTo, filters.assignedTo));
  if (filters?.status) conditions.push(eq(appointments.status, filters.status as any));
  const query = db
    .select({
      appointment: appointments,
      assignee: { id: users.id, name: users.name },
      property: { id: properties.id, title: properties.title, address: properties.address },
    })
    .from(appointments)
    .leftJoin(users, eq(appointments.assignedTo, users.id))
    .leftJoin(properties, eq(appointments.propertyId, properties.id))
    .orderBy(appointments.scheduledAt);
  if (conditions.length > 0) return query.where(and(...conditions));
  return query;
}

export async function createAppointment(data: typeof appointments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.insert(appointments).values(data);
}

export async function updateAppointment(id: number, data: Partial<typeof appointments.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(appointments).set(data).where(eq(appointments.id, id));
}

export async function deleteAppointment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(appointments).where(eq(appointments.id, id));
}

// ─── DASHBOARD / REPORTS ─────────────────────────────────────────────────────

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const [totalLeads] = await db.select({ count: sql<number>`count(*)` }).from(leads);
  const [totalProperties] = await db.select({ count: sql<number>`count(*)` }).from(properties);
  const [totalAppointments] = await db
    .select({ count: sql<number>`count(*)` })
    .from(appointments)
    .where(eq(appointments.status, "agendado"));

  const leadsByStatus = await db
    .select({ status: leads.status, count: sql<number>`count(*)` })
    .from(leads)
    .groupBy(leads.status);

  const propertiesByStatus = await db
    .select({ status: properties.status, count: sql<number>`count(*)` })
    .from(properties)
    .groupBy(properties.status);

  return {
    totalLeads: Number(totalLeads?.count ?? 0),
    totalProperties: Number(totalProperties?.count ?? 0),
    scheduledAppointments: Number(totalAppointments?.count ?? 0),
    leadsByStatus,
    propertiesByStatus,
  };
}

export async function getAgentReport() {
  const db = await getDb();
  if (!db) return [];

  const agentLeads = await db
    .select({
      userId: leads.assignedTo,
      userName: users.name,
      totalLeads: sql<number>`count(*)`,
      angariados: sql<number>`sum(case when ${leads.status} = 'angariado' then 1 else 0 end)`,
      perdidos: sql<number>`sum(case when ${leads.status} = 'perdido' then 1 else 0 end)`,
    })
    .from(leads)
    .leftJoin(users, eq(leads.assignedTo, users.id))
    .groupBy(leads.assignedTo, users.name);

  const agentProperties = await db
    .select({
      userId: properties.assignedTo,
      totalProperties: sql<number>`count(*)`,
      propertiesAngariadas: sql<number>`sum(case when ${properties.status} = 'angariado' then 1 else 0 end)`,
    })
    .from(properties)
    .groupBy(properties.assignedTo);

  const propMap = new Map(
    agentProperties.map((p) => [p.userId, {
      total: Number(p.totalProperties),
      angariadas: Number(p.propertiesAngariadas ?? 0),
    }])
  );

  return agentLeads.map((a) => {
    const propStats = propMap.get(a.userId ?? 0) ?? { total: 0, angariadas: 0 };
    return {
      userId: a.userId,
      userName: a.userName ?? "Sem nome",
      totalLeads: Number(a.totalLeads),
      angariados: Number(a.angariados ?? 0),
      perdidos: Number(a.perdidos ?? 0),
      totalProperties: propStats.total,
      propertiesAngariadas: propStats.angariadas,
      conversionRate:
        Number(a.totalLeads) > 0
          ? Math.round((Number(a.angariados ?? 0) / Number(a.totalLeads)) * 100)
          : 0,
    };
  });
}
