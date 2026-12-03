import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// A photo in a gallery. `alt` describes the image for people who can't see
// it; leave it out only when the caption already says everything.
const photos = (image: any) =>
  z
    .array(
      z.object({
        src: image(),
        caption: z.string(),
        credit: z.string().optional(),
        alt: z.string().optional(),
      }),
    )
    .default([]);

// The ten numbered hub stops along Main Street.
const stops = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/stops" }),
  schema: ({ image }) =>
    z.object({
      number: z.number().int(),
      title: z.string(),
      lat: z.number(),
      lng: z.number(),
      audio: z.string().optional(), // file name in public/audio
      partners: z.array(z.string()).default([]), // partner pages to link to
      photos: photos(image),
    }),
});

// Business pages. The folder name is the stop number: businesses/3/vogel.md
const businesses = defineCollection({
  loader: glob({ pattern: "*/*.md", base: "./src/content/businesses" }),
  schema: ({ image }) =>
    z.object({
      stop: z.number().int(),
      order: z.number().default(99),
      title: z.string(),
      listLabel: z.string(), // how it is listed on the stop page
      audio: z.string().optional(),
      photos: photos(image),
    }),
});

// Beacon Hebrew Alliance and Beacon Historical Society.
const partners = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/partners" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      shortName: z.string(),
      lat: z.number(),
      lng: z.number(),
      photos: photos(image),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/pages" }),
  schema: z.object({ title: z.string() }),
});

export const collections = { stops, businesses, partners, pages };
