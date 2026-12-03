import { privateMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/auth-form";

export const metadata = privateMetadata("Mot de passe oublié", "Demandez un lien de réinitialisation.");

export default function Page() {
  return <AuthForm mode="forgot-password" />;
}
