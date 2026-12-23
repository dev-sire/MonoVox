import { SignIn } from "@clerk/nextjs";

import { AuthShell } from "@/components/auth-shell";

export default function SignInPage() {
  return (
    <AuthShell>
      <SignIn
        appearance={{
          variables: { colorPrimary: "#2068d5" },
          elements: {
            rootBox: "mx-auto",
            card: "shadow-none! border-0!",
            cardBox: "shadow-none! border! border-border!",
          },
        }}
      />
    </AuthShell>
  );
}
