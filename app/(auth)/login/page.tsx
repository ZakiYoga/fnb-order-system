import { LoginForm } from "@/components/login-form";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-3xl">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">

            {/* Form */}
            <LoginForm />

            {/* Image panel */}
            <div className="relative hidden bg-muted md:block">
              <Image
                fill
                src="/placeholder.svg"
                alt="Warung Kita"
                className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
              />
            </div>

          </CardContent>
        </Card>
      </div>
    </main>
  );
}