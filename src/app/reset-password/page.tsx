import { privateMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/auth-form";

export const metadata = privateMetadata("Réinitialiser le mot de passe", "Choisissez un nouveau mot de passe.");

export default function Page() {
  return <AuthForm mode="reset-password" />;
}
