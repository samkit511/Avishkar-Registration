import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { AnimatedBackground } from '../components/ui/animated-background';
import { OptimizedImage } from '../components/ui/optimized-image';
import { ChevronLeft, ChevronRight, Users, Award, Mail, Phone } from 'lucide-react';

// Define Innovation Council Member type
type CouncilMember = {
  id: string;
  name: string;
  photo: string;
  title: string;
  description: string;
  department?: string;
  expertise?: string[];
};

export default function Alumni() {
  // Innovation Council Members
  const [councilMembers] = useState<CouncilMember[]>([
    {
      id: '1',
      name: 'Dr. K Thammi Reddy',
      photo: '/Innovation counselling/Dr. K Thammi Reddy.jpg',
      title: 'Senior Faculty & Innovation Advisor',
      description: 'Leading research in innovation and entrepreneurship with years of experience in guiding students and startups. Specializes in technology transfer and startup incubation.',
      department: 'Innovation & Incubation Cell',
      expertise: ['Entrepreneurship', 'Technology Transfer', 'Startup Mentoring']
    },
    {
      id: '2',
      name: 'Dr. Satya',
      photo: '/Innovation counselling/Dr. Satya.jpg', 
      title: 'Innovation Council Member',
      description: 'Specialist in academic innovation programs and research methodology development. Focuses on bridging theoretical knowledge with practical applications.',
      department: 'Academic Affairs',
      expertise: ['Research Methodology', 'Academic Innovation', 'Program Development']
    },
    {
      id: '3', 
      name: 'Dr. Prerna',
      photo: '/Innovation counselling/Dr. Prerna.jpg',
      title: 'Research Head & Innovation Specialist',
      description: 'Expert in technology innovation and startup mentoring with a focus on sustainable solutions. Drives research initiatives in emerging technologies.',
      department: 'Research & Development',
      expertise: ['Sustainable Technology', 'Research Management', 'Innovation Strategy']
    },
    {
      id: '4',
      name: 'G Srininivas',
      photo: '/Innovation counselling/G Srininivas.jpg',
      title: 'Industry Liaison & Innovation Expert', 
      description: 'Bridging industry-academia collaboration to foster real-world innovation applications. Facilitates partnerships and technology commercialization.',
      department: 'Industry Relations',
      expertise: ['Industry Partnership', 'Technology Commercialization', 'Business Development']
    },
    {
      id: '5',
      name: 'Mr Krishna Kumar Gupta',
      photo: '/Innovation counselling/Mr Krishna Kumar Gupta- Lecturer~4.JPG',
      title: 'Innovation Lecturer & Mentor',
      description: 'Teaching innovation methodologies and startup culture to nurture entrepreneurial mindsets. Mentors students in developing innovative solutions.',
      department: 'Innovation Studies',
      expertise: ['Innovation Pedagogy', 'Student Mentoring', 'Entrepreneurial Education']
    },
    {
      id: '6',
      name: 'PR Pradhan',
      photo: '/Innovation counselling/PR Pradhan_SoAS.JPG', 
      title: 'School of Applied Sciences Representative',
      description: 'Innovation advocate in applied sciences, focusing on practical technology applications. Leads interdisciplinary research projects.',
      department: 'School of Applied Sciences',
      expertise: ['Applied Sciences', 'Interdisciplinary Research', 'Technology Applications']
    },
    {
      id: '7',
      name: 'Aayush',
      photo: '/Innovation counselling/Aayush.jpeg',
      title: 'Student Innovation Lead',
      description: 'Student representative and innovation champion, leading peer-to-peer learning initiatives. Organizes innovation events and student startup programs.',
      department: 'Student Affairs',
      expertise: ['Student Leadership', 'Peer Learning', 'Event Organization']
    }
  ]);

  // Student Innovation Council Members (SIC)
  const [sicMembers] = useState<CouncilMember[]>([
    {
      id: 'sic-1',
      name: 'Samkit',
      photo: '/Student Innovation Council/SAMKIT.jpeg',
      title: 'Student Innovation Council President',
      description: 'Leading student innovation initiatives and driving technological advancement in the council. Passionate about emerging technologies and startup ecosystem development.',
      department: 'Student Innovation Council',
      expertise: ['Leadership', 'Technology Innovation', 'Startup Ecosystem']
    },
    {
      id: 'sic-2',
      name: 'Aadrika Khandelwal',
      photo: '/Student Innovation Council/AADRIKA KHANDELWAL.jpg',
      title: 'SIC Vice President',
      description: 'Supporting innovation programs and coordinating student engagement activities. Focuses on building collaborative innovation networks among students.',
      department: 'Student Innovation Council',
      expertise: ['Student Engagement', 'Program Coordination', 'Innovation Networks']
    },
    {
      id: 'sic-3',
      name: 'Aryan Kaushik',
      photo: '/Student Innovation Council/Aryan Kaushik.jpg',
      title: 'Technical Lead',
      description: 'Leading technical initiatives and managing technology-driven projects. Specializes in software development and digital innovation solutions.',
      department: 'Student Innovation Council',
      expertise: ['Software Development', 'Technical Management', 'Digital Innovation']
    },
    {
      id: 'sic-4',
      name: 'Prachi Shah',
      photo: '/Student Innovation Council/Prachi Shah.jpg',
      title: 'Innovation Coordinator',
      description: 'Coordinating innovation workshops and mentoring programs. Passionate about fostering creative thinking and problem-solving among students.',
      department: 'Student Innovation Council',
      expertise: ['Workshop Coordination', 'Creative Thinking', 'Mentoring']
    },
    {
      id: 'sic-5',
      name: 'Sarthak Singh',
      photo: '/Student Innovation Council/Sarthak Singh.jpg',
      title: 'Research & Development Head',
      description: 'Leading research initiatives and prototype development projects. Focuses on translating innovative ideas into practical solutions.',
      department: 'Student Innovation Council',
      expertise: ['Research & Development', 'Prototype Development', 'Innovation Strategy']
    },
    {
      id: 'sic-6',
      name: 'Kritika Verma',
      photo: '/Student Innovation Council/Kritika Verma.jpg',
      title: 'Community Outreach Lead',
      description: 'Managing community partnerships and external collaboration programs. Connects student innovations with industry and social impact opportunities.',
      department: 'Student Innovation Council',
      expertise: ['Community Outreach', 'Partnership Development', 'Social Impact']
    },
    {
      id: 'sic-7',
      name: 'Himanshu Majumdar',
      photo: '/Student Innovation Council/Himanshu Majumdar.jpg',
      title: 'Event Management Head',
      description: 'Organizing innovation competitions, hackathons, and tech talks. Creates engaging platforms for students to showcase their innovative projects.',
      department: 'Student Innovation Council',
      expertise: ['Event Management', 'Competition Organization', 'Public Speaking']
    },
    {
      id: 'sic-8',
      name: 'Muskan Sharma',
      photo: '/Student Innovation Council/Muskan Sharma.jpg',
      title: 'Marketing & Communications Lead',
      description: 'Managing council communications and promoting innovation initiatives. Specializes in digital marketing and content strategy for student engagement.',
      department: 'Student Innovation Council',
      expertise: ['Digital Marketing', 'Content Strategy', 'Communications']
    },
    {
      id: 'sic-9',
      name: 'Divyanshu Pandey',
      photo: '/Student Innovation Council/Divyanshu Pandey.jpg',
      title: 'Innovation Project Manager',
      description: 'Managing multiple innovation projects and ensuring successful completion. Focuses on agile project management and cross-team collaboration.',
      department: 'Student Innovation Council',
      expertise: ['Project Management', 'Agile Methodology', 'Team Collaboration']
    },
    {
      id: 'sic-10',
      name: 'Utkarsh Srivastava',
      photo: '/Student Innovation Council/Utkarsh Srivastava.HEIC',
      title: 'Technology Integration Specialist',
      description: 'Integrating cutting-edge technologies into student projects and council operations. Expert in emerging tech trends and their practical applications.',
      department: 'Student Innovation Council',
      expertise: ['Technology Integration', 'Emerging Technologies', 'System Architecture']
    }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [sicCurrentIndex, setSicCurrentIndex] = useState(0);
  
  const currentMember = councilMembers[currentIndex];
  const currentSicMember = sicMembers[sicCurrentIndex];
  
  const handlePrevious = () => {
    setCurrentIndex(prev => prev === 0 ? councilMembers.length - 1 : prev - 1);
  };
  
  const handleNext = () => {
    setCurrentIndex(prev => prev === councilMembers.length - 1 ? 0 : prev + 1);
  };

  const handleSicPrevious = () => {
    setSicCurrentIndex(prev => prev === 0 ? sicMembers.length - 1 : prev - 1);
  };
  
  const handleSicNext = () => {
    setSicCurrentIndex(prev => prev === sicMembers.length - 1 ? 0 : prev + 1);
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="text-center mb-16 animate-fadeInUp">
          <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl mb-8 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 shadow-lg">
            <Users className="h-6 w-6" />
            <span className="font-bold text-lg">Innovation Council</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-8 tracking-tight">
            AVISHKAR Innovation Council
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-5xl mx-auto leading-relaxed">
            Meet our distinguished Innovation Council members who guide and mentor the next generation of innovators and entrepreneurs with their expertise and vision.
          </p>
        </div>

        {/* Member Counter */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {currentIndex + 1} of {councilMembers.length}
            </span>
          </div>
        </div>

        {/* Profile Display */}
        <div className="max-w-6xl mx-auto">
          <div className="relative flex items-center justify-center">
            {/* Previous Button */}
            <Button
              onClick={handlePrevious}
              size="lg"
              variant="outline"
              className="absolute left-0 z-10 rounded-full w-12 h-12 p-0 border-2 transition-all duration-300 hover:scale-110 shadow-lg"
              style={{
                borderColor: '#1F324B',
                backgroundColor: '#1F324B',
                backdropFilter: 'blur(10px)'
              }}
            >
              <ChevronLeft className="h-6 w-6 text-white" />
            </Button>

            {/* Main Profile Card */}
            <div className="w-full max-w-4xl mx-16">
              <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 shadow-2xl overflow-hidden">
                <div className="grid md:grid-cols-5 gap-0">
                  {/* Photo Section */}
                  <div className="md:col-span-2 relative">
                    <div className="council-image-container aspect-[4/5] md:aspect-auto md:h-full">
                    <OptimizedImage 
                      src={currentMember.photo} 
                      alt={`${currentMember.name} - ${currentMember.title}`}
                      className="council-member-image"
                      objectFit="cover"
                      objectPosition="center center"
                      loading="eager"
                      fallbackSrc="/av_logo.svg"
                    />
                    </div>
                    <div className="absolute top-4 left-4">
                      <div className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: '#1F324B' }}>
                        Council Member
                      </div>
                    </div>
                  </div>
                  
                  {/* Details Section */}
                  <div className="md:col-span-3 p-8 lg:p-10">
                    <div className="h-full flex flex-col justify-center">
                      {/* Name and Title */}
                      <div className="mb-6">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                          {currentMember.name}
                        </h2>
                        <p className="text-xl font-semibold mb-2" style={{ color: '#1F324B' }}>
                          {currentMember.title}
                        </p>
                        {currentMember.department && (
                          <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
                            {currentMember.department}
                          </p>
                        )}
                      </div>

                      {/* Description */}
                      <div className="mb-6">
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                          {currentMember.description}
                        </p>
                      </div>

                      {/* Expertise Tags */}
                      {currentMember.expertise && (
                        <div className="mb-6">
                          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                            Areas of Expertise
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {currentMember.expertise.map((skill, index) => (
                              <span 
                                key={index}
                                className="px-3 py-1 rounded-full text-sm font-medium text-white"
                                style={{ backgroundColor: '#1F324B' }}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Award Icon */}
                      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                        <Award className="h-5 w-5" />
                        <span className="text-sm font-medium">Innovation Council Member</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Next Button */}
            <Button
              onClick={handleNext}
              size="lg"
              variant="outline"
              className="absolute right-0 z-10 rounded-full w-12 h-12 p-0 border-2 transition-all duration-300 hover:scale-110 shadow-lg"
              style={{
                borderColor: '#1F324B',
                backgroundColor: '#1F324B',
                backdropFilter: 'blur(10px)'
              }}
            >
              <ChevronRight className="h-6 w-6 text-white" />
            </Button>
          </div>
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {councilMembers.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className="w-3 h-3 rounded-full transition-all duration-300 hover:scale-110"
              style={{
                backgroundColor: index === currentIndex ? '#4F5D6D' : '#1F324B',
                opacity: index === currentIndex ? 1 : 0.6
              }}
            />
          ))}
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
          <p>Use the arrow buttons or dots to navigate through our Innovation Council members</p>
        </div>

        {/* Student Innovation Council Section */}
        <div className="mt-20">
          {/* SIC Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
              <Users className="h-5 w-5" />
              <span className="font-semibold">Student Innovation Council</span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Student Innovation Council (SIC)
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-4xl mx-auto leading-relaxed">
              Meet our dynamic student leaders who drive innovation initiatives and inspire their peers to create impactful solutions.
            </p>
          </div>

          {/* SIC Member Counter */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {sicCurrentIndex + 1} of {sicMembers.length}
              </span>
            </div>
          </div>

          {/* SIC Profile Display */}
          <div className="max-w-6xl mx-auto">
            <div className="relative flex items-center justify-center">
              {/* Previous Button */}
              <Button
                onClick={handleSicPrevious}
                size="lg"
                variant="outline"
                className="absolute left-0 z-10 rounded-full w-12 h-12 p-0 border-2 transition-all duration-300 hover:scale-110 shadow-lg"
                style={{
                  borderColor: '#059669',
                  backgroundColor: '#059669',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <ChevronLeft className="h-6 w-6 text-white" />
              </Button>

              {/* Main SIC Profile Card */}
              <div className="w-full max-w-4xl mx-16">
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 shadow-2xl overflow-hidden">
                  <div className="grid md:grid-cols-5 gap-0">
                    {/* Photo Section */}
                    <div className="md:col-span-2 relative">
                      <div className="council-image-container aspect-[4/5] md:aspect-auto md:h-full">
                      <OptimizedImage 
                        src={currentSicMember.photo} 
                        alt={`${currentSicMember.name} - ${currentSicMember.title}`}
                        className="council-member-image"
                        objectFit="cover"
                        objectPosition="center center"
                        loading="eager"
                        fallbackSrc="/av_logo.svg"
                      />
                      </div>
                      <div className="absolute top-4 left-4">
                        <div className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: '#059669' }}>
                          Student Council
                        </div>
                      </div>
                    </div>
                    
                    {/* Details Section */}
                    <div className="md:col-span-3 p-8 lg:p-10">
                      <div className="h-full flex flex-col justify-center">
                        {/* Name and Title */}
                        <div className="mb-6">
                          <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                            {currentSicMember.name}
                          </h3>
                          <p className="text-xl font-semibold mb-2" style={{ color: '#059669' }}>
                            {currentSicMember.title}
                          </p>
                          {currentSicMember.department && (
                            <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
                              {currentSicMember.department}
                            </p>
                          )}
                        </div>

                        {/* Description */}
                        <div className="mb-6">
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                            {currentSicMember.description}
                          </p>
                        </div>

                        {/* Expertise Tags */}
                        {currentSicMember.expertise && (
                          <div className="mb-6">
                            <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                              Areas of Expertise
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {currentSicMember.expertise.map((skill, index) => (
                                <span 
                                  key={index}
                                  className="px-3 py-1 rounded-full text-sm font-medium text-white"
                                  style={{ backgroundColor: '#059669' }}
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Award Icon */}
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                          <Award className="h-5 w-5" />
                          <span className="text-sm font-medium">Student Innovation Council Member</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Next Button */}
              <Button
                onClick={handleSicNext}
                size="lg"
                variant="outline"
                className="absolute right-0 z-10 rounded-full w-12 h-12 p-0 border-2 transition-all duration-300 hover:scale-110 shadow-lg"
                style={{
                  borderColor: '#059669',
                  backgroundColor: '#059669',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <ChevronRight className="h-6 w-6 text-white" />
              </Button>
            </div>
          </div>

          {/* SIC Navigation Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {sicMembers.map((_, index) => (
              <button
                key={index}
                onClick={() => setSicCurrentIndex(index)}
                className="w-3 h-3 rounded-full transition-all duration-300 hover:scale-110"
                style={{
                  backgroundColor: index === sicCurrentIndex ? '#10B981' : '#059669',
                  opacity: index === sicCurrentIndex ? 1 : 0.6
                }}
              />
            ))}
          </div>

          {/* SIC Instructions */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
            <p>Use the arrow buttons or dots to navigate through our Student Innovation Council members</p>
          </div>
        </div>
      </div>
    </div>
  );
}
