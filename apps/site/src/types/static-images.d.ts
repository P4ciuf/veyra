/**
 * Static asset typings for the site project.
 *
 * Next.js generates and gitignores `next-env.d.ts`, so a fresh CI checkout has
 * no `*.png` module declarations when `tsc -p apps/site --noEmit` runs before
 * `next build`. This tracked file references the same ambient declarations that
 * Next.js uses, keeping local and CI typechecks identical without duplicating
 * the `*.png` module.
 */
/// <reference types="next/image-types/global" />
