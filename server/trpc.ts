import { initTRPC, TRPCError } from "@trpc/server";
import { Request, Response } from "express";
import superjson from "superjson";
import { getUserById } from "./db";

export type Context = {
  req: Request;
  res: Response;
  user: { id: number; name: string; email: string; role: "user" | "admin" } | null;
};

export async function createContext({ req, res }: { req: Request; res: Response }): Promise<Context> {
  const userId = (req.session as any)?.userId;
  if (!userId) return { req, res, user: null };
  try {
    const user = await getUserById(userId);
    if (!user) return { req, res, user: null };
    return { req, res, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  } catch {
    return { req, res, user: null };
  }
}

const t = initTRPC.context<Context>().create({ transformer: superjson });

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Não autenticado." });
  return next({ ctx: { ...ctx, user: ctx.user } });
});
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Acesso restrito a administradores." });
  return next({ ctx });
});
