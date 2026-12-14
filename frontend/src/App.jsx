import { Store } from 'lucide-react';

function App() {
  return (
    <main className="min-h-screen bg-[#F0E7D6] text-[#5A3E2B] flex items-center justify-center px-4 py-12 font-sans">
      <section className="max-w-xl w-full bg-white rounded-2xl border border-[#5A3E2B]/15 shadow-sm p-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E7D6] text-[#D5851F]">
          <Store className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#87A96B]">
          Frontend Initialization Shell · Phase 01.2
        </p>

        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#5A3E2B]">
          Ramesh Sweet Shop
        </h1>

        <p className="mt-2 text-lg font-medium text-[#D5851F]">
          Har Khushi Mein Mithaas.
        </p>

        <p className="mt-4 text-sm leading-relaxed text-[#5A3E2B]/80">
          Near Chunar Tehsil / Kachari, Chunar, Mirzapur, Uttar Pradesh
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F0E7D6] px-4 py-1.5 text-xs font-medium text-[#5A3E2B]">
          <span className="h-2 w-2 rounded-full bg-[#87A96B]" />
          React + Vite + Tailwind CSS (JavaScript) Ready
        </div>
      </section>
    </main>
  );
}

export default App;
