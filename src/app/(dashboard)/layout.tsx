import { SignOutButton } from "@/components/shared/sign-out-button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Access is enforced by src/proxy.ts (and by your backend on every API call).
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl justify-end">
          <SignOutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
