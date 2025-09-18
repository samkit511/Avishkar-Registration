import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z
  .object({
    fullName: z.string().min(2, { message: "Please enter your full name." }),
    // Keep phone as a string to match RHF defaultValues and resolver generics
    phone: z
      .string()
      .refine((v) => v === '' || /^\+?[0-9\-()\s]{7,}$/.test(v), {
        message: "Please enter a valid phone number.",
      }),
    role: z.enum(["user", "admin"]),
    email: z.string().email({ message: "Invalid email address." }),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string().min(6, { message: "Password must be at least 6 characters." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function SignUp() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [message, setMessage] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      role: "user",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("loading");
    setMessage("Creating your account… If email verification is enabled, please check your inbox for the verification link.");

    try {
      console.log('[SignUp] Submitting with values:', { ...values, password: '***', confirmPassword: '***' });
      // Timeout guard so UI never hangs
      const timeoutId = setTimeout(() => {
        console.warn('[SignUp] Sign up taking longer than expected, showing guidance to user');
        setStatus("error");
        setMessage("Taking longer than expected. If you received a verification email, please verify and then log in. Otherwise, try again.");
      }, 10000);

      const { email, password, fullName, phone, role } = values;
      const signUpPromise = supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone || undefined,
            role,
          },
        },
      });
      // Hard timeout at 8s to avoid perceived hangs
      const raced = (await Promise.race([
        signUpPromise,
        new Promise((resolve) => setTimeout(() => resolve({ data: null, error: null, __timedOut: true }), 8000)),
      ])) as any;
      const data = raced?.data ?? null;
      const error = raced?.error ?? null;

      clearTimeout(timeoutId);

      if (error) {
        setStatus("error");
        setMessage(error.message || "Could not create account. Please try again.");
        return;
      }

      if (!data || raced?.__timedOut) {
        console.warn('[SignUp] No data and no error returned from signUp. Treating as pending verification.');
        setStatus("success");
        setMessage("Account request submitted. Please check your email to verify your account, then log in.");
        form.reset();
        return;
      }

      // If a session/user is available immediately (depends on email confirmation settings), try to create profile row
      const user = data.user;
      if (user) {
        // Prevent long waits on profile insert from blocking UI feedback
        const { error: profileError } = await Promise.race([
          supabase
            .from("profiles")
            .insert({ id: user.id, role })
            .select()
            .single(),
          new Promise<{ error: null }>((resolve) => setTimeout(() => resolve({ error: null }), 3000)),
        ]) as { error: any };
        // Ignore conflict/duplicate; policies might also defer this to trigger
        if (profileError && profileError.code !== "23505") {
          // 23505 unique violation; otherwise show but do not block flow
          console.warn("Profile insert warning:", profileError.message);
        }
      }

      // Success UI feedback
      setStatus("success");
      if (data.session) {
        setMessage("Account created and signed in successfully. Redirecting to dashboard...");
      } else {
        setMessage("Account created. Please check your email to verify your account, then log in.");
      }

      // Reset form
      form.reset();

      // Navigate only if session exists (email confirmation disabled)
      if (data.session) {
        setTimeout(() => {
          // Redirect admin users to admin panel, regular users to home
          if (role === 'admin') {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 1200);
      }
    } catch (e) {
      console.error("[SignUp] Unexpected error:", e);
      setStatus("error");
      setMessage("Something went wrong while creating your account. Please try again.");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign Up</CardTitle>
          <CardDescription>Create your account to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1 555 123 4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john.doe@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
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
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="********" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {status !== "idle" && (
                <div
                  className={`mb-2 rounded-md px-3 py-2 text-sm border ${
                    status === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : status === "success"
                      ? "border-green-200 bg-green-50 text-green-700 dark:text-green-300"
                      : "border-slate-200 bg-slate-50 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {message}
                </div>
              )}

              <Button type="submit" className="w-full text-white" style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }} disabled={status === "loading"}>
                {status === "loading" ? "Creating..." : "Sign Up"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
