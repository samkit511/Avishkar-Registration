import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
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
import { AnimatedBackground } from "@/components/ui/animated-background";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Link, useNavigate } from "react-router-dom";
import jodoPaymentService from "@/lib/jodoPayment";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formSchema = z.object({
  first_name: z.string().min(2, { message: "First name must be at least 2 characters." }),
  last_name: z.string().min(2, { message: "Last name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  phone_number: z.string().min(10, { message: "Phone number must be at least 10 digits." }),
  date_of_birth: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format." }),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  department_id: z.string().min(2, { message: "Please enter your department name." }),
  campus_id: z.string().min(2, { message: "Please enter your school/institution name." }),
  program_id: z.string().min(2, { message: "Please enter your program/course name." }),
  year_of_study: z.number().int().min(1).max(5),
  student_id: z.string().min(5, { message: "Student ID must be at least 5 characters." }),
  membership_type: z.enum(["Basic", "Teachers", "Alumni"], { 
    required_error: "Please select a membership type.",
    invalid_type_error: "Please select a valid membership type." 
  }),
  photo: z.instanceof(FileList)
    .refine((files) => files && files.length > 0, "Student photo is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine((files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Only .jpg, .jpeg, .png and .webp formats are supported."),
  id_card: z.instanceof(FileList)
    .refine((files) => files && files.length > 0, "ID card photo is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine((files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Only .jpg, .jpeg, .png and .webp formats are supported."),
  payment_screenshot: z.instanceof(FileList)
    .optional()
    .refine((files) => !files || files.length === 0 || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine((files) => !files || files.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Only .jpg, .jpeg, .png and .webp formats are supported."),
})
.superRefine((data, ctx) => {
  // Conditional validation: payment screenshot is required for Basic membership
  if (data.membership_type === "Basic" && (!data.payment_screenshot || data.payment_screenshot.length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Payment screenshot is required for Basic membership",
      path: ["payment_screenshot"],
    });
  }
});

export default function Register() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [campuses, setCampuses] = useState<any[]>([]);
  const [loading, setLoading] = useState({ departments: true, programs: true, campuses: true });
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState<string>("");
  
  // Membership types with pricing info
  const membershipTypes = [
    { 
      value: "Basic", 
      label: "Basic Membership", 
      price: "TBD", 
      description: "Access to innovation resources and basic mentorship",
      paymentRequired: true
    },
    { 
      value: "Teachers", 
      label: "Teachers Membership", 
      price: "Free", 
      description: "Special access for educators and faculty members",
      paymentRequired: false
    },
    { 
      value: "Alumni", 
      label: "Alumni Membership", 
      price: "Free", 
      description: "Exclusive access for university alumni",
      paymentRequired: false
    }
  ];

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

  // Watch membership type for conditional rendering
  const watchedMembershipType = useWatch({
    control: form.control,
    name: "membership_type",
    defaultValue: "Basic"
  });

  // Debug: Log membership type changes
  useEffect(() => {
    console.log('Membership type changed to:', watchedMembershipType);
  }, [watchedMembershipType]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setSubmitStatus("loading");
    setSubmitMessage("");
    
    const { photo, id_card, payment_screenshot, address, first_name, last_name, ...studentData } = values;

    const uploadFile = async (file: File, bucket: string) => {
      const fileName = `${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file, {
        upsert: false,
      });
      if (uploadError) {
        console.error(`Error uploading ${bucket}:`, uploadError);
        return null;
      }
      const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return data.publicUrl;
    };

    const photoSelected = Boolean(photo?.[0]);
    const idCardSelected = Boolean(id_card?.[0]);
    const paymentScreenshotSelected = Boolean(payment_screenshot?.[0]);
    
    const photoUrl = photoSelected ? await uploadFile(photo![0], 'student_photos') : null;
    const idCardUrl = idCardSelected ? await uploadFile(id_card![0], 'id_cards') : null;
    const paymentScreenshotUrl = paymentScreenshotSelected ? await uploadFile(payment_screenshot![0], 'payment_screenshots') : null;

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
    if (paymentScreenshotSelected && !paymentScreenshotUrl) {
      setSubmitStatus("error");
      setSubmitMessage("Payment screenshot upload failed. Please try again.");
      return;
    }

    const coerceId = (value: string) => (/^\d+$/.test(value) ? Number(value) : value);

    const finalData = {
      full_name: `${first_name} ${last_name}`,
      email: studentData.email,
      phone_number: studentData.phone_number,
      date_of_birth: studentData.date_of_birth,
      address: address,
      year_of_study: studentData.year_of_study,
      year: studentData.year_of_study,
      student_id: studentData.student_id,
      membership_type: studentData.membership_type,
      campus_id: studentData.campus_id, // Store school name directly as string
      department_id: studentData.department_id, // Store department name directly as string  
      program_id: studentData.program_id, // Store program name directly as string
      photo_url: photoUrl,
      id_card_url: idCardUrl,
    } as const;

    // Check if payment is required for this membership type
    const requiresPayment = jodoPaymentService.requiresPayment(studentData.membership_type);
    
    try {
      if (requiresPayment) {
        // For Basic membership, initiate payment flow
        console.log('[Register] Basic membership selected - initiating payment');
        
        const pricing = jodoPaymentService.getMembershipPricing();
        const membershipPricing = pricing[studentData.membership_type];
        
        setSubmitMessage('Creating payment request...');
        
        const paymentRequest = {
          amount: membershipPricing.amount,
          currency: membershipPricing.currency,
          studentId: studentData.student_id,
          email: studentData.email,
          phone: studentData.phone_number,
          description: membershipPricing.description,
          membershipType: studentData.membership_type
        };
        
        const paymentResponse = await jodoPaymentService.createPayment(paymentRequest);
        
        if (paymentResponse.status === 'failed') {
          setSubmitStatus('error');
          setSubmitMessage(`Payment creation failed: ${paymentResponse.message}`);
          return;
        }
        
        // Save student data with payment pending status
        const dataWithPayment = {
          ...finalData,
          payment_status: 'pending',
          payment_id: paymentResponse.paymentId,
          payment_amount: membershipPricing.amount
        };
        
        const { error: insertError } = await supabase.from('students').insert([dataWithPayment]);
        
        if (insertError) {
          console.error('Error saving student data:', insertError);
          setSubmitStatus('error');
          setSubmitMessage(insertError.message || 'Registration failed');
          return;
        }
        
        // Redirect to payment page
        if (paymentResponse.paymentUrl) {
          setSubmitMessage('Redirecting to payment gateway...');
          window.location.href = paymentResponse.paymentUrl;
        } else {
          // Fallback - go to payment success page for mock payments
          navigate(`/payment/success?paymentId=${paymentResponse.paymentId}`);
        }
        
      } else {
        // For free memberships (Teachers, Alumni), proceed with direct registration
        console.log('[Register] Free membership selected - direct registration');
        
        const dataWithPayment = {
          ...finalData,
          payment_status: 'completed',
          payment_amount: 0
        };
        
        const { error } = await supabase.from('students').insert([dataWithPayment]);
        
        if (error) {
          console.error('Error inserting data:', error);
          setSubmitStatus('error');
          setSubmitMessage(error.message || 'Registration failed');
          return;
        }
        
        setSubmitStatus('success');
        setSubmitMessage('Successfully registered! Welcome to AVISHKAR!');
        form.reset();
      }
      
    } catch (e: any) {
      console.error('Unexpected registration error:', e);
      setSubmitStatus('error');
      setSubmitMessage(e?.message || 'Unexpected error occurred');
    }
  }

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12 animate-fadeInUp">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full animate-pulse bg-blue-600 dark:bg-blue-400" />
              Join AVISHKAR Community
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Student Registration
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Begin your innovation journey with us. Fill out the form below to become part of the AVISHKAR ecosystem.
            </p>
          </div>

          <div className="mx-auto w-full max-w-4xl">
            <Card className="backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-0 shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="text-white p-8" style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-3xl">📝</span>
                  </div>
                  <div>
                    <CardTitle className="text-2xl md:text-3xl font-bold">
                      Registration Form
                    </CardTitle>
                    <CardDescription className="text-lg" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      Your gateway to innovation and entrepreneurship
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                    {/* Personal Information Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                          <span className="font-bold text-blue-600 dark:text-blue-400">1</span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="first_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">👤 First Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your first name" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300" 
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">👤 Last Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your last name" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300" 
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">📧 Email Address *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="email"
                                  placeholder="your.email@example.com" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300" 
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">📞 Phone Number *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="+91 99999 99999" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🎂 Date of Birth *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="date" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🎫 Student ID *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="S12345" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🏠 Address *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="123 Main Street, City, State, PIN Code" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Academic Information Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                          <span className="font-bold text-blue-600 dark:text-blue-400">2</span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Academic Information</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="campus_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🏫 School/Institution Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your school or institution name"
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="program_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">📚 Program/Course Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your program or course name"
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="department_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🏢 Department Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your department name"
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="year_of_study"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">📅 Year of Study *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300"
                                  style={{ focusRingColor: '#1F324B' }}
                                  {...field} 
                                  onChange={e => field.onChange(parseInt(e.target.value))}
                                />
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
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">⭐ Membership Type *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:border-transparent transition-all duration-300">
                                    <SelectValue placeholder="Select your membership type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {membershipTypes.map((membership) => (
                                    <SelectItem key={membership.value} value={membership.value}>
                                      <div className="flex items-center justify-between w-full">
                                        <div>
                                          <div className="font-medium">{membership.label}</div>
                                          <div className="text-sm text-gray-500 dark:text-gray-400">{membership.description}</div>
                                        </div>
                                        <div className="ml-4">
                                          <span className={`text-sm font-semibold ${
                                            membership.paymentRequired 
                                              ? 'text-blue-600 dark:text-blue-400' 
                                              : 'text-green-600 dark:text-green-400'
                                          }`}>
                                            {membership.price}
                                          </span>
                                        </div>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                              {/* Display selected membership info */}
                              {field.value && (
                                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                  {(() => {
                                    const selected = membershipTypes.find(m => m.value === field.value);
                                    return selected ? (
                                      <div>
                                        <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                          {selected.label} - {selected.price}
                                        </div>
                                        <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                          {selected.description}
                                          {selected.paymentRequired && (
                                            <span className="block mt-1 font-medium">
                                              💳 Payment will be required before activation
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    ) : null;
                                  })()
                                  }
                                </div>
                              )}
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Document Upload Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                          <span className="font-bold text-blue-600 dark:text-blue-400">3</span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Document Upload</h3>
                      </div>
                      
                      {/* Debug Info - Remove this in production */}
                      <div className="mb-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-700 dark:text-yellow-300">
                          <strong>Debug:</strong> Current membership type: {watchedMembershipType || 'Not selected'}
                        </p>
                        <p className="text-xs text-yellow-600 dark:text-yellow-400">
                          Payment screenshot should {watchedMembershipType === "Basic" ? 'show' : 'be hidden'}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="photo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">📸 Student Photo *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="file" 
                                  accept="image/*" 
                                  required
                                  className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                  onChange={(e) => field.onChange(e.target.files)} 
                                />
                              </FormControl>
                              <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="id_card"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">🆔 ID Card *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="file" 
                                  accept="image/*" 
                                  required
                                  className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                  onChange={(e) => field.onChange(e.target.files)} 
                                />
                              </FormControl>
                              <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {/* Conditional Payment Screenshot Upload - Only for Basic Membership */}
                        {watchedMembershipType === "Basic" && (
                          <FormField
                            control={form.control}
                            name="payment_screenshot"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel className="text-gray-700 dark:text-gray-300 font-medium">💳 Payment Screenshot *</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="file" 
                                    accept="image/*" 
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                    onChange={(e) => field.onChange(e.target.files)} 
                                  />
                                </FormControl>
                                <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                                <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                                  <div className="text-sm text-amber-700 dark:text-amber-300">
                                    <div className="font-medium mb-1">💡 Payment Required for Basic Membership</div>
                                    <div className="text-xs">Please upload a screenshot of your payment confirmation after completing the payment process.</div>
                                  </div>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    </div>

                    {/* Submit Section */}
                    <div className="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                      {submitStatus !== "idle" && (
                        <div
                          className={`p-4 rounded-xl text-center font-semibold ${
                            submitStatus === "error"
                              ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800"
                              : submitStatus === "success"
                              ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
                              : "bg-slate-50 dark:bg-slate-900/20 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          {submitMessage}
                        </div>
                      )}
                      
                      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                        <Link 
                          to="/"
                          className="px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                        >
                          ← Back to Home
                        </Link>
                        
                        <Button 
                          type="submit" 
                          disabled={submitStatus === "loading"} 
                          className="px-8 py-3 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                          style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}
                        >
                          {submitStatus === "loading" ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              🚀 Complete Registration
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
