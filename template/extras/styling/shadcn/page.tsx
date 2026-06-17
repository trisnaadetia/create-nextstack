import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold sm:text-5xl">
        Welcome to <span className="text-primary">create-nextstack</span>
      </h1>
      <p className="opacity-70">
        Edit <code className="rounded bg-accent px-1.5 py-0.5">src/app/page.tsx</code> to
        get started.
      </p>
      <div className="flex gap-3">
        <Button>Get started</Button>
        <Button variant="outline">Documentation</Button>
      </div>
    </main>
  );
}
