import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function Login() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Success banner now shown on Home via navigation state
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // If already authenticated, redirect to home
  useEffect(() => {
    if (session) {
      navigate("/", { replace: true });
    }
  }, [session, navigate]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword(values);
      if (error) {
        console.error("[Login] Error:", error.message);
        setErrorMsg("Invalid email or password. Please try again.");
        return;
      }
      console.log('[Login] Success. session?', Boolean(data?.session));
      // Reset form and navigate
      form.reset();
      navigate("/", { replace: true, state: { loginSuccess: true } });
      // Hard redirect fallback if SPA navigation is blocked for any reason
      setTimeout(() => {
        if (location.pathname === '/login') {
          console.warn('[Login] SPA navigate did not change route, forcing hard redirect');
          window.location.href = '/';
        }
      }, 500);
    } catch (e) {
      console.error('[Login] Unexpected error:', e);
      setErrorMsg("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Enter your credentials to access your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {errorMsg && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMsg}
            </div>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="john.doe@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="********" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600"
                variant="default"
                size="lg"
                disabled={form.formState.isSubmitting}
                aria-label="Login"
              >
                {form.formState.isSubmitting ? 'Logging in…' : 'Login'}
              </Button>
              <div className="text-sm text-slate-600 text-center">
                Don't have an account?{' '}
                <Link to="/signup" className="text-blue-600 hover:underline">Sign up</Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
