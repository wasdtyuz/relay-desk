import Link from 'next/link';
export default function NotFound() { return <main className="grid min-h-screen place-content-center gap-5 text-center"><h1 className="text-3xl">Page not found</h1><Link className="btn" href="/dashboard">Back to dashboard</Link></main>; }
