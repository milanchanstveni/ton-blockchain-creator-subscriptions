import { z } from 'zod';

export const addressSchema = z.string().regex(/^[0-9A-Za-z_-]{48}$/);

export const createPlanSchema = z.object({
  planId: z.number().int().positive(),
  priceNanoTon: z.string().transform((val) => BigInt(val)),
  periodSeconds: z.number().int().positive(),
  metadataHash: z.string().length(64),
});

export const updatePlanSchema = z.object({
  priceNanoTon: z.string().transform((val) => BigInt(val)).optional(),
  periodSeconds: z.number().int().positive().optional(),
  metadataHash: z.string().length(64).optional(),
  active: z.boolean().optional(),
});

export const setSplitsSchema = z.object({
  recipients: z
    .array(
      z.object({
        recipientWallet: addressSchema,
        bps: z.number().int().min(0).max(10000),
      })
    )
    .min(1)
    .max(10),
  platformFeeBps: z.number().int().min(0).max(10000).optional(),
});

export const subscribeSchema = z.object({
  creatorWallet: addressSchema,
  planId: z.number().int().positive(),
});

export const registerPluginSchema = z.object({
  creatorWallet: addressSchema,
  planId: z.number().int().positive(),
  pluginAddress: addressSchema,
});

export const authVerifySchema = z.object({
  address: addressSchema,
  signature: z.string(),
  message: z.string(),
});
