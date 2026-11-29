import { AppLayout } from "@/components/layout/AppLayout";
import { CategoriesPage } from "@/pages/CategoriesPage";
import { SignInPage } from "@/pages/SignInPage";
import { TodoDetailPage } from "@/pages/TodoDetailPage";
import { TodosPage } from "@/pages/TodosPage";
import {
  ClerkFailed,
  ClerkLoaded,
  ClerkLoading,
  SignedIn,
  SignedOut,
} from "@clerk/clerk-react";
import { Navigate, Route, Routes } from "react-router-dom";

function App() {
  return (
    <>
      <ClerkLoading>
        <div className="min-h-screen bg-background text-muted-foreground flex items-center justify-center text-sm">
          Loading authentication...
        </div>
      </ClerkLoading>

      <ClerkFailed>
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
          <div className="max-w-md rounded-lg border border-destructive/40 bg-card p-6 space-y-2 text-center">
            <h1 className="text-lg font-semibold text-destructive">
              Failed to load Clerk
            </h1>
            <p className="text-sm text-muted-foreground">
              Check your <code className="text-xs">VITE_CLERK_PUBLISHABLE_KEY</code>{" "}
              in <code className="text-xs">apps/frontend/.env.local</code> and
              network connectivity.
            </p>
          </div>
        </div>
      </ClerkFailed>

      <ClerkLoaded>
        <SignedOut>
          <SignInPage />
        </SignedOut>

        <SignedIn>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<TodosPage />} />
              <Route path="/todos/:id" element={<TodoDetailPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </SignedIn>
      </ClerkLoaded>
    </>
  );
}

export default App;
