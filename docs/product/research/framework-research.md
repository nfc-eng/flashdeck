# Framework research

Decision: Next.js App Router and Tailwind CSS v4. Recorded November 28, 2026, before the first build.

## What the app has to do

A shared deck link has to render on the server so a chat preview shows the title, the card count, and an image. The study screen is a client component: it owns the swipe, the rating strip, and the offline review queue. The same codebase has to run as a Docker container with SQLite and as a Vercel deployment with Postgres.

## What we compared

| Option                      | Why it was in the running                                                                                                                                                                                                                                | Why it lost                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Next.js App Router          | `generateMetadata` and `next/og` cover the link preview. Vercel runs it as a first-class app. `output: "standalone"` is the Docker path. React has the largest pool of contributors for an open-source project. Tailwind v4 has a Next.js install guide. | Heavier client bundle. Server Components take care to keep the study UI on the client. |
| SvelteKit                   | Smaller bundles and a clean adapter-node. The closest rival.                                                                                                                                                                                             | Switching after the App Router choice would cost more than the bundle savings.         |
| Nuxt                        | A solid Vue option with server rendering.                                                                                                                                                                                                                | Same switching cost, and the team is writing React.                                    |
| React Router framework mode | Familiar client routing.                                                                                                                                                                                                                                 | Thinner Vercel support for metadata and image generation.                              |
| Astro                       | Fast content sites.                                                                                                                                                                                                                                      | A poor fit for an editor and a study session.                                          |
| Vite SPA                    | Simple client app.                                                                                                                                                                                                                                       | Link previews need a server, so the SPA would grow a second app.                       |
| TanStack Start              | Promising server model.                                                                                                                                                                                                                                  | Too young for the first public release.                                                |

## What we accepted

The client bundle is larger than a SvelteKit build. Study and swipe stay in client components so pointer events and IndexedDB are ordinary browser code. Deck pages, Open Graph images, and the review API stay on the server.

Tailwind v4 tokens live in `apps/web/src/app/globals.css`. A later palette changes that file. Components do not carry raw color values.

## Sources

- Next.js metadata and Open Graph images: https://nextjs.org/docs/app/getting-started/metadata-and-og-images
- Next.js self-hosting: https://nextjs.org/docs/app/guides/self-hosting
- Vercel full-stack frameworks: https://vercel.com/docs/frameworks/full-stack
- Tailwind framework guides: https://tailwindcss.com/docs/installation/framework-guides
