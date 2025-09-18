import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatedBackground } from "../components/ui/animated-background";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function RegisterSimple() {

  const [formData, setFormData] = useState({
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
    photo: null as File | null,
    id_card: null as File | null
  });

  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState<string>("");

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

  // No data fetching needed - using direct input fields

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus("loading");
    setSubmitMessage("Processing registration...");
    
    // Simple frontend validation
    if (!formData.first_name || !formData.last_name || !formData.email) {
      setSubmitStatus('error');
      setSubmitMessage('Please fill in all required fields.');
      return;
    }

    // Simulate processing delay
    setTimeout(() => {
      setSubmitStatus('success');
      
      const fullName = `${formData.first_name} ${formData.last_name}`;
      const membershipInfo = formData.membership_type === 'Basic' 
        ? 'For Basic membership, payment of ₹500 will be required.' 
        : `${formData.membership_type} membership is free!`;
      
      setSubmitMessage(`Registration form completed successfully!\n\nName: ${fullName}\nEmail: ${formData.email}\nMembership: ${formData.membership_type}\n\n${membershipInfo}\n\nYour information has been recorded. Thank you for your interest in AVISHKAR!`);
      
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
          id_card: null
        });
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 5000);
      
    }, 1500);
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <section className="relative py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-12">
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

          {/* Simple Form */}
          <div className="mx-auto w-full max-w-2xl">
            <div className="backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-0 shadow-2xl rounded-3xl overflow-hidden">
              
              {/* Form Header */}
              <div className="text-white p-8" style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-3xl">📝</span>
                  </div>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold">Registration Form</h2>
                    <p className="text-lg" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      Your gateway to innovation and entrepreneurship
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Personal Information Section */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                        <span className="font-bold text-blue-600 dark:text-blue-400">1</span>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Personal Information</h3>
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
                          onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                          className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        >
                          {membershipTypes.map((membership) => (
                            <option key={membership.value} value={membership.value}>
                              {membership.label} - {membership.price}
                            </option>
                          ))}
                        </select>
                        {/* Display selected membership info */}
                        {formData.membership_type && (
                          <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            {(() => {
                              const selected = membershipTypes.find(m => m.value === formData.membership_type);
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