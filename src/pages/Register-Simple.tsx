import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatedBackground } from "../components/ui/animated-background";
import { apiService } from "../services/apiService";
import { RegistrationFormData, MEMBERSHIP_TYPES } from "../types/registration";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function RegisterSimple() {

  const [formData, setFormData] = useState<RegistrationFormData>({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    address: '',
    department_id: '',
    campus_id: '',
    program_id: '',
    year_of_study: 1,
    student_id: '',
    membership_type: 'Basic',
    photo: null,
    id_card: null,
    payment_screenshot: null
  });

  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState<string>("");

  // Using membership types from our centralized configuration

  // Handle form submission with database integration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus("loading");
    setSubmitMessage("Processing registration...");
    
    // Frontend validation
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.student_id) {
      setSubmitStatus('error');
      setSubmitMessage('Please fill in all required fields (Name, Email, and Student ID).');
      return;
    }

    // Validate file sizes
    if (formData.photo && formData.photo.size > MAX_FILE_SIZE) {
      setSubmitStatus('error');
      setSubmitMessage('Student photo file size must be less than 5MB.');
      return;
    }

    if (formData.id_card && formData.id_card.size > MAX_FILE_SIZE) {
      setSubmitStatus('error');
      setSubmitMessage('ID card file size must be less than 5MB.');
      return;
    }

    if (formData.payment_screenshot && formData.payment_screenshot.size > MAX_FILE_SIZE) {
      setSubmitStatus('error');
      setSubmitMessage('Payment screenshot file size must be less than 5MB.');
      return;
    }

    // Validate file types
    if (formData.photo && !ACCEPTED_IMAGE_TYPES.includes(formData.photo.type)) {
      setSubmitStatus('error');
      setSubmitMessage('Student photo must be a valid image file (JPEG, JPG, PNG, WebP).');
      return;
    }

    if (formData.id_card && !ACCEPTED_IMAGE_TYPES.includes(formData.id_card.type)) {
      setSubmitStatus('error');
      setSubmitMessage('ID card must be a valid image file (JPEG, JPG, PNG, WebP).');
      return;
    }

    if (formData.payment_screenshot && !ACCEPTED_IMAGE_TYPES.includes(formData.payment_screenshot.type)) {
      setSubmitStatus('error');
      setSubmitMessage('Payment screenshot must be a valid image file (JPEG, JPG, PNG, WebP).');
      return;
    }

    // Validate payment screenshot is required for Basic membership
    if (formData.membership_type === 'Basic' && !formData.payment_screenshot) {
      setSubmitStatus('error');
      setSubmitMessage('Payment screenshot is required for Basic membership.');
      return;
    }

    try {
      // Check if email or student ID already exists
      const uniqueCheck = await apiService.checkUnique(formData.email, formData.student_id);
      
      if (uniqueCheck.emailExists) {
        setSubmitStatus('error');
        setSubmitMessage('This email address is already registered.');
        return;
      }

      if (uniqueCheck.studentIdExists) {
        setSubmitStatus('error');
        setSubmitMessage('This student ID is already registered.');
        return;
      }

      // Upload files if provided
      let photoUrl = '';
      let idCardUrl = '';
      let paymentScreenshotUrl = '';

      // Upload files if provided (using multiple upload for efficiency)
      if (formData.photo || formData.id_card || formData.payment_screenshot) {
        setSubmitMessage('Uploading files...');
        const uploadResults = await apiService.uploadMultipleFiles(formData.photo || undefined, formData.id_card || undefined, formData.payment_screenshot || undefined);
        
        if (uploadResults.photo?.error) {
          setSubmitStatus('error');
          setSubmitMessage(`Failed to upload photo: ${uploadResults.photo.error}`);
          return;
        }
        
        if (uploadResults.idCard?.error) {
          setSubmitStatus('error');
          setSubmitMessage(`Failed to upload ID card: ${uploadResults.idCard.error}`);
          return;
        }
        
        if (uploadResults.paymentScreenshot?.error) {
          setSubmitStatus('error');
          setSubmitMessage(`Failed to upload payment screenshot: ${uploadResults.paymentScreenshot.error}`);
          return;
        }
        
        photoUrl = uploadResults.photo?.publicUrl || '';
        idCardUrl = uploadResults.idCard?.publicUrl || '';
        paymentScreenshotUrl = uploadResults.paymentScreenshot?.publicUrl || '';
      }

      // Create registration record
      setSubmitMessage('Saving registration data...');
      const registrationData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone_number: formData.phone_number || undefined,
        date_of_birth: formData.date_of_birth || undefined,
        student_id: formData.student_id,
        address: formData.address || undefined,
        campus_id: formData.campus_id || undefined,
        program_id: formData.program_id || undefined,
        department_id: formData.department_id || undefined,
        year_of_study: formData.year_of_study,
        membership_type: formData.membership_type,
        photo_url: photoUrl || undefined,
        id_card_url: idCardUrl || undefined,
        payment_screenshot_url: paymentScreenshotUrl || undefined,
        status: 'pending' as const
      };

      const result = await apiService.createRegistration(registrationData);

      if (result.error) {
        setSubmitStatus('error');
        setSubmitMessage(`Registration failed: ${result.error}`);
        return;
      }

      // Success!
      setSubmitStatus('success');
      const fullName = `${formData.first_name} ${formData.last_name}`;
      const membershipInfo = formData.membership_type === 'Basic' 
        ? 'For Basic membership, payment details will be shared via email.' 
        : `${formData.membership_type} membership is free!`;
      
      setSubmitMessage(`Registration completed successfully!\n\nName: ${fullName}\nEmail: ${formData.email}\nStudent ID: ${formData.student_id}\nMembership: ${formData.membership_type}\n\n${membershipInfo}\n\nYour registration has been submitted and is pending review. You will receive an email confirmation shortly.`);
      
      // Reset form after 5 seconds
      setTimeout(() => {
        setFormData({
          first_name: '',
          last_name: '',
          email: '',
          phone_number: '',
          date_of_birth: '',
          address: '',
          department_id: '',
          campus_id: '',
          program_id: '',
          year_of_study: 1,
          student_id: '',
          membership_type: 'Basic',
          photo: null,
          id_card: null,
          payment_screenshot: null
        });
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 8000);

    } catch (error) {
      console.error('Registration error:', error);
      setSubmitStatus('error');
      setSubmitMessage('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <section className="relative py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-16 animate-fadeInUp">
            <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 font-bold text-lg mb-8 shadow-lg">
              <span className="w-3 h-3 rounded-full animate-pulse bg-blue-600 dark:bg-blue-400" />
              Join AVISHKAR Community
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">
              Student Registration
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Begin your innovation journey with us. Fill out the form below to become part of the AVISHKAR ecosystem and unlock your potential.
            </p>
          </div>

          {/* Simple Form */}
          <div className="mx-auto w-full max-w-4xl animate-slideInUp">
            <div className="backdrop-blur-lg bg-white/95 dark:bg-gray-900/95 border border-gray-200/50 dark:border-gray-700/50 shadow-2xl rounded-3xl overflow-hidden">
              
              {/* Form Header */}
              <div className="text-white p-10 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center shadow-lg">
                    <span className="text-4xl">📝</span>
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">Registration Form</h2>
                    <p className="text-lg font-medium" style={{ color: 'rgba(255, 255, 255, 0.95)' }}>
                      Your gateway to innovation and entrepreneurship
                    </p>
                  </div>
                </div>
                {/* Decorative elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5"></div>
              </div>

              {/* Form Content */}
              <div className="p-10">
                <form onSubmit={handleSubmit} className="space-y-10">
                  
                  {/* Personal Information Section */}
                  <div className="space-y-8">
                    <div className="flex items-center gap-4 pb-6 border-b-2 border-gray-200 dark:border-gray-700">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                        <span className="font-bold text-lg">1</span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Personal Information</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          👤 First Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.first_name}
                          onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your first name"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          👤 Last Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.last_name}
                          onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your last name"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          📧 Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="your.email@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          📞 Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone_number}
                          onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="+91 99999 99999"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🎂 Date of Birth *
                        </label>
                        <input
                          type="date"
                          required
                          value={formData.date_of_birth}
                          onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🎫 Student ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.student_id}
                          onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="S12345"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🏠 Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.address}
                          onChange={(e) => setFormData({...formData, address: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="123 Main Street, City, State, PIN Code"
                        />
                      </div>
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
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🏫 School/Institution Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.campus_id}
                          onChange={(e) => setFormData({...formData, campus_id: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your school or institution name"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          📚 Program/Course Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.program_id}
                          onChange={(e) => setFormData({...formData, program_id: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your program or course name"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🏢 Department Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.department_id}
                          onChange={(e) => setFormData({...formData, department_id: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your department name"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          📅 Year of Study *
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          required
                          value={formData.year_of_study}
                          onChange={(e) => setFormData({...formData, year_of_study: parseInt(e.target.value)})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          ⭐ Membership Type *
                        </label>
                        <select
                          value={formData.membership_type}
                          onChange={(e) => setFormData({...formData, membership_type: e.target.value as 'Basic' | 'Teachers' | 'Alumni'})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        >
                          {MEMBERSHIP_TYPES.map((membership) => (
                            <option key={membership.value} value={membership.value}>
                              {membership.label} - {membership.price}
                            </option>
                          ))}
                        </select>
                      </div>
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
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          📸 Student Photo *
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          required
                          onChange={(e) => setFormData({...formData, photo: e.target.files?.[0] || null})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        />
                        <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                      </div>
                      <div>
                        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                          🆔 ID Card *
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          required
                          onChange={(e) => setFormData({...formData, id_card: e.target.files?.[0] || null})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        />
                        <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                      </div>
                      
                      {/* Conditional Payment Screenshot Upload - Only for Basic Membership */}
                      {formData.membership_type === 'Basic' && (
                        <div className="md:col-span-2">
                          <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                            💳 Payment Screenshot *
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            required
                            onChange={(e) => setFormData({...formData, payment_screenshot: e.target.files?.[0] || null})}
                            className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          />
                          <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                          <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                            <div className="text-sm text-amber-700 dark:text-amber-300">
                              <div className="font-medium mb-1">💡 Payment Required for Basic Membership</div>
                              <div className="text-xs">Please upload a screenshot of your payment confirmation after completing the payment process.</div>
                            </div>
                          </div>
                        </div>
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
                      
                      <button 
                        type="submit" 
                        disabled={submitStatus === "loading"}
                        className="px-8 py-3 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}
                      >
                        {submitStatus === "loading" ? (
                          <>
                            <span className="inline-block animate-spin mr-2">⏳</span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            🚀 Complete Registration
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}