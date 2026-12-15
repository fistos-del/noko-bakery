import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./LoginForm";
import AccountDashboard from "./AccountDashboard";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (user) {
    return <AccountDashboard user={user} />;
  }

  return <LoginForm />;
}
