import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-sand px-6 text-center">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-dark">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-navy">Halaman tidak ditemukan.</h1>
        <Link href="/" className="btn-primary mt-7">Kembali ke Beranda</Link>
      </div>
    </main>
  );
}
