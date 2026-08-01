import { z } from 'zod';

export const createGameSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(100),
    description: z.string().max(2000).optional().default(''),
    thumbnail: z.string().url().optional().or(z.literal('')).default(''),
    coverImage: z.string().url().optional().or(z.literal('')).default(''),
    category: z.string().min(1, 'Category is required'),
    tags: z.array(z.string()).optional().default([]),
    developer: z.string().optional().default('Unknown'),
    gameUrl: z.string().min(1, 'Game URL is required'),
    status: z.enum(['active', 'inactive', 'maintenance']).optional().default('active'),
    isFeatured: z.boolean().optional().default(false),
    isTrending: z.boolean().optional().default(false),
    rating: z.number().min(0).max(5).optional().default(0),
  }),
});

export const updateGameSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().max(2000).optional(),
    thumbnail: z.string().optional(),
    coverImage: z.string().optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    developer: z.string().optional(),
    gameUrl: z.string().optional(),
    status: z.enum(['active', 'inactive', 'maintenance']).optional(),
    isFeatured: z.boolean().optional(),
    isTrending: z.boolean().optional(),
    rating: z.number().min(0).max(5).optional(),
  }),
  params: z.object({
    id: z.string().min(1, 'Game ID is required'),
  }),
});
