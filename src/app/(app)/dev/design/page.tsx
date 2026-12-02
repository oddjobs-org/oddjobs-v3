import { notFound } from "next/navigation";
import {
  Bookmark,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { IconTile } from "@/components/ui/IconTile";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

const tokens = [
  { name: "Navy", value: "#071B33", className: "bg-brand-navy" },
  { name: "Navy 2", value: "#0B2444", className: "bg-brand-navy2" },
  { name: "Orange", value: "#FF8A1E", className: "bg-brand-orange" },
  { name: "Orange soft", value: "#FFB25E", className: "bg-brand-orangeSoft" },
  { name: "Mist", value: "#F2F6FA", className: "bg-brand-mist" },
  { name: "Cream", value: "#FFF7ED", className: "bg-brand-cream" },
  { name: "Muted", value: "#4C5D73", className: "bg-brand-muted" },
  { name: "White", value: "#FFFFFF", className: "bg-white" },
];

export default function DesignPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="space-y-14 pb-8">
      <header className="space-y-3">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Design system
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-white/70">
          Phase 0 preview for the OddJobs revamp. These tokens and components
          are the base for the new app shell; product screens land in Phase 2.
        </p>
      </header>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">Logo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-brand-lineLight bg-brand-navy2 p-6">
            <Logo className="text-[40px] sm:text-[56px]" showTagline />
          </div>
          <Card className="flex min-h-40 items-center justify-center">
            <Logo className="text-[36px] sm:text-[48px]" tone="light" showTagline />
          </Card>
        </div>
        <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-brand-lineLight bg-brand-navy2 p-5">
          <Logo className="text-[15px]" />
          <Logo className="text-[25px]" />
          <Logo className="text-[32px] sm:text-[40px]" />
          <Logo className="text-[36px] sm:text-[48px]" />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">Color</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tokens.map((token) => (
            <div key={token.name}>
              <div
                className={cn(
                  "h-16 rounded-xl border border-white/15",
                  token.className,
                )}
              />
              <p className="mt-2 text-xs font-semibold text-white">
                {token.name}
              </p>
              <p className="text-xs text-white/50">{token.value}</p>
            </div>
          ))}
        </div>
        <p className="max-w-2xl text-xs leading-5 text-white/50">
          Orange on navy is 7.34:1. White on orange is 2.36:1, so primary
          buttons use navy text on orange.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">Type</h2>
        <div className="rounded-2xl border border-brand-lineLight bg-brand-navy2 p-6">
          <h3 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Work nearby. Hire locally.
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
            A local marketplace connecting students, skilled individuals, and
            nearby employers through flexible work opportunities.
          </p>
          <p className="mt-4 font-display text-xs font-semibold tracking-[0.22em] text-brand-orange">
            CONNECT · WORK · EARN
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">Actions</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Search className="h-4 w-4" />
            Find nearby jobs
          </Button>
          <Button variant="secondary">Post a job</Button>
          <Button variant="ghost">Cancel</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip selected>Tutoring</Chip>
          <Chip>Home help</Chip>
          <Chip>Cleaning</Chip>
          <Chip>Tech support</Chip>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">
          Job card
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-start justify-between gap-3">
              <Badge tone="orange">Tutoring</Badge>
              <button
                type="button"
                aria-label="Save job"
                className="rounded-lg p-1.5 text-brand-muted transition-colors hover:bg-brand-mist hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <Bookmark className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold leading-snug">
              Math Tutor (Calculus 1)
            </h3>
            <p className="mt-1 text-sm text-brand-muted">
              Derrick Tan · MSU-IIT
            </p>
            <p className="mt-3 text-sm leading-6 text-brand-navy/80">
              Looking for an engineering or math student to tutor differential
              calculus for midterm exam prep. Two to three sessions a week.
            </p>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-brand-line pt-4">
              <div>
                <p className="font-display text-lg font-extrabold">
                  ₱300{" "}
                  <span className="text-xs font-medium text-brand-muted">
                    / session
                  </span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-brand-muted">
                  <MapPin className="h-3 w-3" />
                  Tibanga, Iligan · 2h ago
                </p>
              </div>
              <Button size="sm">Quick apply</Button>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-3">
              <Badge tone="orange">Tech support</Badge>
              <Badge tone="success">Verified</Badge>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold leading-snug">
              Laptop Setup and Data Transfer
            </h3>
            <p className="mt-1 text-sm text-brand-muted">
              Kape sa Tibanga · Local business
            </p>
            <p className="mt-3 text-sm leading-6 text-brand-navy/80">
              Help set up two new laptops, move files from an old machine, and
              install the shop&apos;s printer.
            </p>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-brand-line pt-4">
              <div>
                <p className="font-display text-lg font-extrabold">
                  ₱400{" "}
                  <span className="text-xs font-medium text-brand-muted">
                    / visit
                  </span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-brand-muted">
                  <MapPin className="h-3 w-3" />
                  Poblacion, Iligan · 5h ago
                </p>
              </div>
              <Button size="sm" variant="secondary">
                View job
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">
          Form controls
        </h2>
        <Card className="max-w-md space-y-4">
          <Input
            label="Job title"
            placeholder="e.g. Math Tutor (Calculus 1)"
            hint="Keep it specific so nearby workers can find it."
          />
          <Input
            label="Budget"
            placeholder="300"
            error="Enter a budget before publishing."
          />
          <div className="space-y-1.5">
            <label
              htmlFor="preview-description"
              className="block text-sm font-medium text-brand-navy"
            >
              Description
            </label>
            <textarea
              id="preview-description"
              rows={3}
              placeholder="What needs to be done?"
              className="w-full rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-brand-navy placeholder:text-brand-muted/70 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
            />
          </div>
          <Button className="w-full">Publish job</Button>
        </Card>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">
          Badges and icons
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">Draft</Badge>
          <Badge tone="orange">Tutoring</Badge>
          <Badge tone="success">Verified student</Badge>
          <Badge tone="warning">Pending review</Badge>
        </div>
        <div className="flex flex-wrap gap-3">
          <IconTile>
            <GraduationCap className="h-5 w-5" />
          </IconTile>
          <IconTile>
            <Wrench className="h-5 w-5" />
          </IconTile>
          <IconTile>
            <Sparkles className="h-5 w-5" />
          </IconTile>
        </div>
      </section>

      <section className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
        <h2 className="font-display text-lg font-bold text-white">
          Navigation
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          The five-tab bottom navigation is live in this shell. The Discover,
          Jobs, Post, Messages, and Profile screens are built in Phase 2.
        </p>
        <p className="mt-3 text-sm">
          <a
            href="/dev/data"
            className="font-medium text-brand-orange underline-offset-4 hover:underline"
          >
            Open the local data dashboard
          </a>
        </p>
      </section>
    </div>
  );
}
