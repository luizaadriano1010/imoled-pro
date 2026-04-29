import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  router, publicProcedure, protectedProcedure, adminProcedure,
} from "./trpc";
import {
  verifyPassword, createUser, getAllUsers, updateUser, deleteUser,
  getLeads, getLeadById, createLead, updateLead, deleteLead,
  getContactHistory, addContactHistory,
  getProperties, getPropertyById, createProperty, updateProperty, deleteProperty,
  getAppointments, createAppointment, updateAppointment, deleteAppointment,
  getDashboardStats, getAgentReport,
} from "./db";

// ─── AUTH ─────────────────────────────────────────────────────────────────────

const authRouter = router({
  me: publicProcedure.query(({ ctx }) => ctx.user),

  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const user = await verifyPassword(input.email, input.password);
      if (!user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Email ou senha incorretos." });
      (ctx.req.session as any).userId = user.id;
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    }),

  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.req.session.destroy(() => {});
    return { success: true };
  }),
});

// ─── LEADS ────────────────────────────────────────────────────────────────────

const leadsRouter = router({
  list: protectedProcedure
    .input(z.object({ assignedTo: z.number().optional(), status: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const filter = ctx.user.role === "admin" ? input : { ...input, assignedTo: ctx.user.id };
      return getLeads(filter);
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const lead = await getLeadById(input.id);
      if (!lead) throw new TRPCError({ code: "NOT_FOUND" });
      return lead;
    }),

  create: protectedProcedure
    .input(z.object({
      ownerName: z.string().min(1),
      ownerPhone: z.string().optional(),
      ownerEmail: z.string().email().optional().or(z.literal("")),
      propertyAddress: z.string().optional(),
      propertyType: z.enum(["casa", "apartamento", "terreno", "comercial", "outro"]).optional(),
      estimatedValue: z.string().optional(),
      notes: z.string().optional(),
      assignedTo: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await createLead({
        ...input,
        ownerEmail: input.ownerEmail || undefined,
        estimatedValue: input.estimatedValue ? (input.estimatedValue as any) : undefined,
        assignedTo: input.assignedTo ?? ctx.user.id,
        createdBy: ctx.user.id,
        status: "novo",
      });
      return { success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      ownerName: z.string().min(1).optional(),
      ownerPhone: z.string().optional(),
      ownerEmail: z.string().optional(),
      propertyAddress: z.string().optional(),
      propertyType: z.enum(["casa", "apartamento", "terreno", "comercial", "outro"]).optional(),
      estimatedValue: z.string().optional(),
      status: z.enum(["novo", "em contato", "visitado", "angariado", "perdido"]).optional(),
      notes: z.string().optional(),
      assignedTo: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, estimatedValue, ...rest } = input;
      await updateLead(id, { ...rest, estimatedValue: estimatedValue ? (estimatedValue as any) : undefined });
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteLead(input.id); return { success: true }; }),

  addContact: protectedProcedure
    .input(z.object({
      leadId: z.number(),
      type: z.enum(["ligação", "whatsapp", "email", "visita", "outro"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await addContactHistory({ ...input, userId: ctx.user.id });
      return { success: true };
    }),

  getHistory: protectedProcedure
    .input(z.object({ leadId: z.number() }))
    .query(async ({ input }) => getContactHistory(input.leadId)),
});

// ─── PROPERTIES ───────────────────────────────────────────────────────────────

const propertiesRouter = router({
  list: protectedProcedure
    .input(z.object({ assignedTo: z.number().optional(), status: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const filter = ctx.user.role === "admin" ? input : { ...input, assignedTo: ctx.user.id };
      return getProperties(filter);
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const p = await getPropertyById(input.id);
      if (!p) throw new TRPCError({ code: "NOT_FOUND" });
      return p;
    }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      type: z.enum(["casa", "apartamento", "terreno", "comercial", "outro"]),
      address: z.string().min(1),
      neighborhood: z.string().optional(),
      city: z.string().optional(),
      state: z.string().max(2).optional(),
      zipCode: z.string().optional(),
      value: z.string().optional(),
      area: z.string().optional(),
      bedrooms: z.number().optional(),
      bathrooms: z.number().optional(),
      parkingSpots: z.number().optional(),
      description: z.string().optional(),
      photos: z.array(z.string()).optional(),
      status: z.enum(["em negociação", "angariado", "perdido"]).optional(),
      assignedTo: z.number().optional(),
      leadId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await createProperty({
        ...input,
        value: input.value ? (input.value as any) : undefined,
        area: input.area ? (input.area as any) : undefined,
        photos: input.photos ?? [],
        assignedTo: input.assignedTo ?? ctx.user.id,
        createdBy: ctx.user.id,
      });
      return { success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      type: z.enum(["casa", "apartamento", "terreno", "comercial", "outro"]).optional(),
      address: z.string().optional(),
      neighborhood: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      value: z.string().optional(),
      area: z.string().optional(),
      bedrooms: z.number().optional(),
      bathrooms: z.number().optional(),
      parkingSpots: z.number().optional(),
      description: z.string().optional(),
      photos: z.array(z.string()).optional(),
      status: z.enum(["em negociação", "angariado", "perdido"]).optional(),
      assignedTo: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, value, area, ...rest } = input;
      await updateProperty(id, {
        ...rest,
        value: value ? (value as any) : undefined,
        area: area ? (area as any) : undefined,
      });
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteProperty(input.id); return { success: true }; }),

  forMap: protectedProcedure.query(async () => {
    const all = await getProperties();
    return all
      .filter((p) => p.property.latitude && p.property.longitude)
      .map((p) => ({
        id: p.property.id,
        title: p.property.title,
        address: p.property.address,
        type: p.property.type,
        status: p.property.status,
        value: p.property.value,
        lat: Number(p.property.latitude),
        lng: Number(p.property.longitude),
        assignee: p.assignee,
      }));
  }),
});

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

const appointmentsRouter = router({
  list: protectedProcedure
    .input(z.object({ assignedTo: z.number().optional(), status: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const filter = ctx.user.role === "admin" ? input : { ...input, assignedTo: ctx.user.id };
      return getAppointments(filter);
    }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      propertyId: z.number().optional(),
      leadId: z.number().optional(),
      assignedTo: z.number().optional(),
      scheduledAt: z.number(),
      duration: z.number().default(60),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await createAppointment({
        ...input,
        scheduledAt: new Date(input.scheduledAt),
        assignedTo: input.assignedTo ?? ctx.user.id,
        createdBy: ctx.user.id,
        status: "agendado",
      });
      return { success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      scheduledAt: z.number().optional(),
      duration: z.number().optional(),
      status: z.enum(["agendado", "realizado", "cancelado"]).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, scheduledAt, ...rest } = input;
      await updateAppointment(id, { ...rest, scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined });
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteAppointment(input.id); return { success: true }; }),
});

// ─── DASHBOARD / REPORTS ─────────────────────────────────────────────────────

const dashboardRouter = router({
  stats: protectedProcedure.query(async () => getDashboardStats()),
});

const reportsRouter = router({
  agents: adminProcedure.query(async () => getAgentReport()),
});

// ─── USERS ────────────────────────────────────────────────────────────────────

const usersRouter = router({
  list: adminProcedure.query(async () => getAllUsers()),

  create: adminProcedure
    .input(z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(["user", "admin"]).default("user"),
    }))
    .mutation(async ({ input }) => {
      await createUser(input);
      return { success: true };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      email: z.string().email().optional(),
      role: z.enum(["user", "admin"]).optional(),
      phone: z.string().optional(),
      password: z.string().min(6).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...rest } = input;
      await updateUser(id, rest);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteUser(input.id); return { success: true }; }),
});

// ─── PUBLIC CAPTATION ─────────────────────────────────────────────────────────

const publicCaptationRouter = router({
  submitLead: publicProcedure
    .input(z.object({
      ownerName: z.string().min(2),
      ownerPhone: z.string().min(8),
      ownerEmail: z.string().email().optional().or(z.literal("")).optional(),
      propertyAddress: z.string().min(5),
      neighborhood: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      propertyType: z.enum(["casa", "apartamento", "terreno", "comercial", "outro"]).optional(),
      estimatedValue: z.string().optional(),
      area: z.string().optional(),
      bedrooms: z.number().optional(),
      bathrooms: z.number().optional(),
      parkingSpots: z.number().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const fullAddress = [input.propertyAddress, input.neighborhood, input.city, input.state]
        .filter(Boolean).join(", ");
      await createLead({
        ownerName: input.ownerName,
        ownerPhone: input.ownerPhone || undefined,
        ownerEmail: input.ownerEmail || undefined,
        propertyAddress: fullAddress,
        propertyType: input.propertyType ?? "casa",
        estimatedValue: input.estimatedValue ? (input.estimatedValue as any) : undefined,
        notes: [
          input.notes,
          input.area ? `Área: ${input.area}m²` : null,
          input.bedrooms ? `Quartos: ${input.bedrooms}` : null,
          input.bathrooms ? `Banheiros: ${input.bathrooms}` : null,
          input.parkingSpots ? `Vagas: ${input.parkingSpots}` : null,
        ].filter(Boolean).join("\n") || undefined,
        status: "novo",
      });
      return { success: true };
    }),
});

// ─── APP ROUTER ───────────────────────────────────────────────────────────────

export const appRouter = router({
  auth: authRouter,
  leads: leadsRouter,
  properties: propertiesRouter,
  appointments: appointmentsRouter,
  dashboard: dashboardRouter,
  reports: reportsRouter,
  users: usersRouter,
  publicCaptation: publicCaptationRouter,
});

export type AppRouter = typeof appRouter;
