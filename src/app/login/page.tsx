import { privateMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/auth-form";

export const metadata = privateMetadata("Connexion", "Connectez-vous à votre compte Astra Studio.");

export default function Page() {
  return <AuthForm mode="login" />;
}
