/**
 * Landing page served at `/`.
 *
 * The page remains a placeholder: the catalog described in `README.md` and
 * `ROADMAP.md` is not implemented yet. The sign-in entry point was removed
 * together with the account APIs, so the page is now a server component with
 * no interactive controls.
 *
 * @returns The placeholder home page
 */
export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h1>Veyra</h1>
    </div>
  );
}
