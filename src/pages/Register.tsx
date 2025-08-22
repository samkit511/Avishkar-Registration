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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formSchema = z.object({
  first_name: z.string().min(2, { message: "First name must be at least 2 characters." }),
  last_name: z.string().min(2, { message: "Last name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  phone_number: z.string().min(10, { message: "Phone number must be at least 10 digits." }),
  date_of_birth: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format." }),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  // Treat relational IDs as strings to support UUID/text keys and avoid NaN parse issues
  department_id: z.string().min(1, { message: "Please select a department." }),
  campus_id: z.string().min(1, { message: "Please select a school." }),
  program_id: z.string().min(1, { message: "Please select a program." }),
  year_of_study: z.number().int().min(1).max(5),
  student_id: z.string().min(5, { message: "Student ID must be at least 5 characters." }),
  membership_type: z.enum(["Basic", "Premium", "Alumni"]),
  // Make file uploads optional; validate only when provided
  photo: z.instanceof(FileList).optional()
    .refine((files) => !files || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine((files) => !files || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Only .jpg, .jpeg, .png and .webp formats are supported."),
  id_card: z.instanceof(FileList).optional()
    .refine((files) => !files || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine((files) => !files || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Only .jpg, .jpeg, .png and .webp formats are supported."),
});

export default function Register() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [campuses, setCampuses] = useState<any[]>([]);
  const [loading, setLoading] = useState({ departments: true, programs: true, campuses: true });
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading({ departments: true, programs: true, campuses: true });
      try {
        const [departmentsRes, programsRes, campusesRes] = await Promise.all([
          supabase.from("departments").select("*"),
          supabase.from("programs").select("*"),
          supabase.from("campuses").select("*"),
        ]);

        setDepartments(departmentsRes.data || []);
        setPrograms(programsRes.data || []);
        setCampuses(campusesRes.data || []);

        if (departmentsRes.error) console.error("Departments fetch error:", departmentsRes.error.message);
        if (programsRes.error) console.error("Programs fetch error:", programsRes.error.message);
        if (campusesRes.error) console.error("Campuses fetch error:", campusesRes.error.message);
      } catch (e: any) {
        console.error("Error fetching dropdown data:", e?.message || e);
      } finally {
        setLoading({ departments: false, programs: false, campuses: false });
      }
    };
    fetchData();
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      address: "",
      year_of_study: 1,
      student_id: "",
      membership_type: "Basic",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setSubmitStatus("loading");
    setSubmitMessage("");
    // Exclude raw first/last name; we store full_name. Keep address to insert into DB column.
    const { photo, id_card, address, first_name, last_name, ...studentData } = values;

    const uploadFile = async (file: File, bucket: string) => {
      const fileName = `${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file, {
        upsert: false,
      });
      if (uploadError) {
        console.error(`Error uploading ${bucket}:`, uploadError);
        return null;
      }
      // Return public URL from a public bucket
      const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return data.publicUrl;
    };

    const photoSelected = Boolean(photo?.[0]);
    const idCardSelected = Boolean(id_card?.[0]);
    const photoUrl = photoSelected ? await uploadFile(photo![0], 'student_photos') : null;
    const idCardUrl = idCardSelected ? await uploadFile(id_card![0], 'id_cards') : null;

    // If a file was selected but upload failed, stop and show a clear error
    if (photoSelected && !photoUrl) {
      setSubmitStatus("error");
      setSubmitMessage("Photo upload failed. Please try again.");
      return;
    }
    if (idCardSelected && !idCardUrl) {
      setSubmitStatus("error");
      setSubmitMessage("ID card upload failed. Please try again.");
      return;
    }

    // Coerce IDs: if purely numeric, send as number; otherwise keep string
    const coerceId = (value: string) => (/^\d+$/.test(value) ? Number(value) : value);

    // Whitelist fields we expect in the students table schema
    const finalData = {
      full_name: `${first_name} ${last_name}`,
      email: studentData.email,
      phone_number: studentData.phone_number,
      date_of_birth: studentData.date_of_birth,
      address: address,
      year_of_study: studentData.year_of_study,
      // Also set 'year' for compatibility with existing dashboards/queries
      year: studentData.year_of_study,
      student_id: studentData.student_id,
      membership_type: studentData.membership_type,
      campus_id: coerceId(studentData.campus_id as unknown as string),
      department_id: coerceId(studentData.department_id as unknown as string),
      program_id: coerceId(studentData.program_id as unknown as string),
      photo_url: photoUrl,
      id_card_url: idCardUrl,
    } as const;

    try {
      const { error } = await supabase.from("students").insert([finalData]);
      if (error) {
        console.error("Error inserting data:", error);
        setSubmitStatus("error");
        setSubmitMessage(error.message || "Insert failed");
        return;
      }
      setSubmitStatus("success");
      setSubmitMessage("Successfully registered!");
      form.reset();
    } catch (e: any) {
      console.error("Unexpected insert error:", e);
      setSubmitStatus("error");
      setSubmitMessage(e?.message || "Unexpected error");
    }
  }

  return (
    <section className="container mx-auto py-10">
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-2xl p-1 bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 shadow-lg">
          <Card className="rounded-2xl">
            <CardHeader className="rounded-t-2xl bg-gradient-to-r from-sky-50 to-blue-50 dark:from-slate-900/60 dark:to-slate-900/40">
              <CardTitle className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
                Student Registration
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">
                Fill out the form to register as a new student for the AVISHKAR Center of Innovation & Incubation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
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
                      <Input placeholder="john.doe@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date_of_birth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Birth</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main St, Anytown, USA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="campus_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>School</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value)} value={field.value ?? undefined} disabled={loading.campuses}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a school" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-sky-50 dark:bg-slate-900/80 border border-sky-100 dark:border-slate-800">
                        {loading.campuses ? (
                          <SelectItem value="loading" disabled>Loading…</SelectItem>
                        ) : campuses.length ? (
                          campuses.map((camp) => (
                            <SelectItem key={camp.id} value={String(camp.id)}>{camp.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="empty" disabled>No schools found</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="program_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value)} value={field.value ?? undefined} disabled={loading.programs}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a program" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-sky-50 dark:bg-slate-900/80 border border-sky-100 dark:border-slate-800">
                        {loading.programs ? (
                          <SelectItem value="loading" disabled>Loading…</SelectItem>
                        ) : programs.length ? (
                          programs.map((prog) => (
                            <SelectItem key={prog.id} value={String(prog.id)}>{prog.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="empty" disabled>No programs found</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="department_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value)} value={field.value ?? undefined} disabled={loading.departments}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a department" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-sky-50 dark:bg-slate-900/80 border border-sky-100 dark:border-slate-800">
                        {loading.departments ? (
                          <SelectItem value="loading" disabled>Loading…</SelectItem>
                        ) : departments.length ? (
                          departments.map((dept) => (
                            <SelectItem key={dept.id} value={String(dept.id)}>{dept.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="empty" disabled>No departments found</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="year_of_study"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year of Study</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="student_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student ID</FormLabel>
                    <FormControl>
                      <Input placeholder="S12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="membership_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Membership Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a membership type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Basic">Basic</SelectItem>
                        <SelectItem value="Premium">Premium</SelectItem>
                        <SelectItem value="Alumni">Alumni</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="photo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student Photo</FormLabel>
                    <FormControl>
                      <Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="id_card"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Card</FormLabel>
                    <FormControl>
                      <Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
                  {submitStatus !== "idle" && (
                    <div
                      className={`text-sm font-semibold ${
                        submitStatus === "error"
                          ? "text-red-600"
                          : submitStatus === "success"
                          ? "text-green-700 dark:text-green-300"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {submitMessage}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <Button type="submit" disabled={submitStatus === "loading"} className="px-6 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60">
                      {submitStatus === "loading" ? "Submitting..." : "Register"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
