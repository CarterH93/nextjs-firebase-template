import { Button } from "@/components/ui/button";
import { ArrowRight, HomeIcon } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-6rem)] bg-[radial-gradient(circle_at_top,rgba(14,116,144,0.22),transparent_45%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] px-6 py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-xl backdrop-blur sm:p-12">
        <div className="flex items-center gap-3 text-sky-900">
          <HomeIcon className="size-8" />
          <span className="text-sm font-semibold uppercase tracking-[0.35em]">
            Fire Homes
          </span>
        </div>

        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-700">
            Find your next place
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
            A simple home search experience for buyers and renters.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-600">
            Browse the app, create an account, and sign in to access protected
            property tools and account features.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg" className="gap-2">
            <Link href="/properties">
              View properties <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="gap-2">
            <Link href="/notes">
              View notes <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
