import { z } from 'zod';

export const createRouteSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  area: z.string().optional(),
});

export const updateRouteSchema = createRouteSchema.partial();
export const idParamSchema = z.object({ id: z.string().uuid() });
