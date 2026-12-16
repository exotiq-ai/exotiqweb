import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    excerpt: z.string(),
    tldrShort: z.string().optional(),
    tldrBullets: z.array(z.string()).default([]),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    author: z.object({
      name: z.string(),
      role: z.string(),
      bio: z.string().optional(),
    }),
    publishDate: z.string(),
    updatedDate: z.string().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    faqItems: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { blog };
