/**
 * Type shim for static image imports used by tested site components.
 *
 * The site project gets these declarations from `next-env.d.ts`. The root-level
 * Vitest project has its own tsconfig and does not include that file, so the
 * same asset shape is declared here. At runtime Next.js provides an image
 * object while Vitest's Vite asset plugin provides a URL string; components
 * handle both forms.
 */
declare module "*.png" {
  /** Static image metadata (Next.js) or URL string (Vitest). */
  const image: { src: string; width: number; height: number } | string;
  export default image;
}
