export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">
          Welcome to <span className="text-blue-500">create-nextstack</span>
        </h1>
        <p className="mt-4 text-neutral-400">
          Get started by editing{" "}
          <code className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono">
            src/app/page.tsx
          </code>
          .
        </p>
      </div>
    </main>
  );
}
