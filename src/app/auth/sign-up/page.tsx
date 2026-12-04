import { SignUpForm } from "@/components/auth/SignUpForm";

export default function SignUpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Set up a profile, choose your barangay, and start finding work or
          help.
        </p>
      </div>
      <SignUpForm />
    </div>
  );
}
