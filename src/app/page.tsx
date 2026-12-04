import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  Home,
  MapPin,
  MessageCircle,
  Plus,
  PlusSquare,
  Search,
  ShieldCheck,
  Star,
  Store,
  User,
  Wallet,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PhonePreview, type PreviewJob } from "@/components/marketing/PhonePreview";
import { getCurrentProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

const audiences = [
  {
    title: "Students",
    body: "Flexible work around classes, from tutoring to tech help.",
    icon: GraduationCap,
  },
  {
    title: "Job seekers",
    body: "Find nearby shifts and short-term work without the group-chat noise.",
    icon: Search,
  },
  {
    title: "Skilled freelancers",
    body: "Offer cleaning, repairs, design, or software to local clients.",
    icon: Wrench,
  },
  {
    title: "Local businesses",
    body: "Hire reliable help for a day, a week, or a recurring task.",
    icon: Store,
  },
  {
    title: "Households",
    body: "Get a hand with cleaning, errands, tutoring, and small repairs.",
    icon: Home,
  },
];

const steps = [
  {
    title: "Discover",
    body: "Browse jobs by category and barangay, then save the ones that fit.",
    icon: Compass,
  },
  {
    title: "Connect",
    body: "Message the requester and agree on the scope, price, and schedule.",
    icon: MessageCircle,
  },
  {
    title: "Work",
    body: "Keep the deliverables, deadline, and terms in one shared record.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Earn",
    body: "Finish the job, arrange payment directly, and build your local rating.",
    icon: Wallet,
  },
];

const features = [
  {
    title: "Nearby discovery",
    body: "Filter by barangay and see the work around Iligan City.",
    icon: MapPin,
  },
  {
    title: "Post in minutes",
    body: "Describe the job, set a budget, and publish it to the feed.",
    icon: PlusSquare,
  },
  {
    title: "Skill profiles",
    body: "Show what you can do and let your completed work speak.",
    icon: User,
  },
  {
    title: "Job-linked messages",
    body: "Keep the conversation tied to the job instead of scattered chats.",
    icon: MessageCircle,
  },
  {
    title: "Agreement workspace",
    body: "Record the deliverables, deadline, revisions, and payment status.",
    icon: FileText,
  },
  {
    title: "Two-way reviews",
    body: "Rate the work and the handoff after the job is complete.",
    icon: Star,
  },
];

const trust = [
  {
    title: "Student verification",
    body: "Student IDs are reviewed by a moderator before the badge appears.",
  },
  {
    title: "Two-way reviews",
    body: "Workers and requesters rate each other after completion.",
  },
  {
    title: "Recorded agreements",
    body: "Scope and terms stay attached to the job and both profiles.",
  },
  {
    title: "Admin moderation",
    body: "Disputes and reports are reviewed by a person, not a bot.",
  },
];

export default async function LandingPage() {
  const { supabase, profile } = await getCurrentProfile();

  const { data } = await supabase
    .from("jobs")
    .select("id,title,category,budget,budget_unit,barangay")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(3);

  const previewJobs: PreviewJob[] = data ?? [];

  return (
    <div className="min-h-screen bg-brand-navy font-body text-white">
      <header className="border-b border-brand-lineLight bg-brand-navy">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <Link href="/" aria-label="OddJobs home">
            <Logo className="text-[19px]" />
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-white/65 md:flex">
            <a href="#who" className="transition-colors hover:text-white">
              Who it&apos;s for
            </a>
            <a href="#how" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#trust" className="transition-colors hover:text-white">
              Trust
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {profile ? (
              <Link
                href="/discover"
                className="inline-flex h-10 items-center rounded-xl px-3 text-sm font-semibold text-white/75 transition-colors hover:text-white"
              >
                Open app
              </Link>
            ) : (
              <Link
                href="/auth/sign-in"
                className="inline-flex h-10 items-center rounded-xl px-3 text-sm font-semibold text-white/75 transition-colors hover:text-white"
              >
                Sign in
              </Link>
            )}
            <Link
              href="/post"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-orangeSoft"
            >
              <Plus className="h-4 w-4" />
              Post a job
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="px-4 pb-20 pt-14 sm:pt-20">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                Work nearby.
                <br />
                <span className="text-brand-orange">Hire locally.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-white/70">
                OddJobs connects students, skilled locals, and neighborhood
                employers across Iligan City. Find flexible work or hire
                reliable help, right around the corner.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/jobs"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-orange px-6 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-orangeSoft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
                >
                  <Search className="h-4 w-4" />
                  Find nearby jobs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/post"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
                >
                  <Plus className="h-4 w-4" />
                  Post a job
                </Link>
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/50">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-orange" />
                  Student verification
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-brand-orange" />
                  Two-way reviews
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-brand-orange" />
                  Recorded agreements
                </span>
              </p>
            </div>

            <PhonePreview jobs={previewJobs} />
          </div>
        </section>

        <section
          id="who"
          className="border-t border-brand-lineLight px-4 py-20"
        >
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Opportunities for everyone
            </h2>
            <p className="mt-3 max-w-2xl text-white/70">
              One local marketplace for the people who need work and the people
              who need a hand.
            </p>

            <div className="mt-10 grid gap-x-12 sm:grid-cols-2">
              {audiences.map((audience) => {
                const Icon = audience.icon;
                return (
                  <div
                    key={audience.title}
                    className="flex gap-4 border-b border-brand-lineLight py-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {audience.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-white/60">
                        {audience.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how" className="bg-brand-mist px-4 py-20 text-brand-navy">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Four simple steps
            </h2>
            <p className="mt-3 max-w-2xl text-brand-muted">
              From the first search to the final review.
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="border-t border-brand-line pt-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-orange">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-brand-muted">
                      {step.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-20 text-brand-navy">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything local work needs
            </h2>
            <p className="mt-3 max-w-2xl text-brand-muted">
              Discovery, conversation, terms, and reputation in one place.
            </p>

            <div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-mist text-brand-orange">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-brand-muted">
                        {feature.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="trust"
          className="bg-brand-cream px-4 py-20 text-brand-navy"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Built on trust
              </h2>
              <p className="mt-3 max-w-md text-brand-muted">
                Local work works better when both sides know what they agreed
                to.
              </p>

              <div className="mt-7 rounded-2xl border border-brand-line bg-white/70 p-5">
                <p className="font-display text-sm font-bold">
                  A course prototype
                </p>
                <p className="mt-2 text-sm leading-6 text-brand-muted">
                  Accounts, job posts, messages, and agreements use a shared
                  demo database. Payments, escrow, and ID verification are
                  simulated.
                </p>
              </div>
            </div>

            <div className="grid gap-x-8 sm:grid-cols-2">
              {trust.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-3 border-b border-brand-line py-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
                  <div>
                    <h3 className="font-display text-base font-bold">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-brand-muted">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-orange px-4 py-16 text-brand-navy">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                Find work nearby or hire locally.
              </h2>
              <p className="mt-2 text-sm text-brand-navy/70">
                Start with a job, a skill, or a neighbor who needs a hand.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-navy2"
              >
                Browse jobs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/post"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-brand-navy/20 bg-white/40 px-5 text-sm font-semibold text-brand-navy transition-colors hover:bg-white/60"
              >
                Post a job
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-4 py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-5 border-t border-brand-lineLight pt-8 sm:flex-row">
          <div>
            <Logo className="text-[17px]" />
            <p className="mt-2 font-display text-[10px] font-semibold tracking-[0.22em] text-white/50">
              CONNECT · WORK · EARN
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/50">
            <Link href="/jobs" className="hover:text-white">
              Jobs
            </Link>
            <Link href="/post" className="hover:text-white">
              Post a job
            </Link>
            <Link href="/auth/sign-in" className="hover:text-white">
              Sign in
            </Link>
            <span>Demo prototype — payments simulated</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
