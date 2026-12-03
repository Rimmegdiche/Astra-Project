import { privateMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/auth-form";

export const metadata = privateMetadata("Inscription", "Créez votre compte Astra Studio.");

export default function Page() {
  return <AuthForm mode="signup" />;
}
