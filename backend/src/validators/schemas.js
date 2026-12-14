import { z } from 'zod';

const optionalText = (max) =>
  z.string().trim().max(max).optional().nullable()
    .transform((v) => (v ? v : null));

export const createEventSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do evento').max(120),
  description: optionalText(1000),
});

export const updateEventSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: optionalText(1000),
}).refine((d) => d.name !== undefined || d.description !== undefined, 'Nada para atualizar');

export const createParticipantSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(80),
  phone: z.string().trim()
    .regex(/^[0-9+()\-\s]{8,20}$/, 'Telefone inválido')
    .optional().nullable().or(z.literal('').transform(() => null))
    .transform((v) => v || null),
});

export const idSchema = z.string().min(1).max(40);
