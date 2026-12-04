import { SignInForm } from "@/components/auth/SignInForm";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Sign in to find work, post a job, and keep your agreements in one
          place.
        </p>
      </div>
      <SignInForm next={next} />
    </div>
  );
}
