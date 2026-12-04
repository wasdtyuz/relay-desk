"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <main className="grid min-h-screen place-content-center gap-5 text-center"><h1 className="text-2xl">Something went wrong</h1><p className="text-muted">Please try loading this page again.</p><button className="btn" onClick={reset}>Try again</button></main>; }
