import { SignInButton, SignUpButton } from "@clerk/clerk-react";
import { CheckSquare } from "lucide-react";

export function SignInPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm space-y-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CheckSquare className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to Tasker
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in with Clerk to access your todos, categories, comments, and
            file attachments.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <SignInButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Sign in
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors cursor-pointer"
            >
              Create account
            </button>
          </SignUpButton>
        </div>
      </div>
    </div>
  );
}
