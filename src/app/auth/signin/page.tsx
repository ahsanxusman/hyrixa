import { LoginForm } from "@/components/auth/login-form";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-blue-50 to-indigo-100">
      <LoginForm />
    </div>
  );
}
