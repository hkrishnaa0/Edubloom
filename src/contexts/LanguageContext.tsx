import React, { createContext, useContext, useState, useEffect } from 'react';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
  isTTSEnabled: boolean;
  setIsTTSEnabled: (enabled: boolean) => void;
  speakText: (text: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation dictionary
const translations = {
  en: {
    // Navigation
    'dashboard': 'Dashboard',
    'students': 'Students',
    'teachers': 'Teachers',
    'attendance': 'Attendance',
    'lessonPlans': 'Lesson Plans',
    'reports': 'Reports',
    'gallery': 'Gallery',
    'notices': 'Notices',
    'institutions': 'Institutions',
    'events': 'Events',
    'settings': 'Settings',
    'profile': 'Profile',
    
    // Common actions
    'add': 'Add',
    'edit': 'Edit',
    'delete': 'Delete',
    'save': 'Save',
    'cancel': 'Cancel',
    'close': 'Close',
    'search': 'Search',
    'filter': 'Filter',
    'export': 'Export',
    'import': 'Import',
    'download': 'Download',
    'upload': 'Upload',
    'viewAll': 'View All',
    
    // Status
    'active': 'Active',
    'inactive': 'Inactive',
    'present': 'Present',
    'absent': 'Absent',
    'late': 'Late',
    'excused': 'Excused',
    
    // User roles
    'admin': 'Administrator',
    'abs-admin': 'Abs. Admin',
    'institute': 'Institute',
    'teacher': 'Teacher',
    'student': 'Student',
    'parent': 'Parent',
    
    // Dashboard
    'welcomeBack': 'Welcome back',
    'totalStudents': 'Total Students',
    'activeStudents': 'Active Students',
    'averageAttendance': 'Average Attendance',
    'totalEvents': 'Total Events',
    'upcomingEvents': 'Upcoming Events',
    'recentNotices': 'Recent Notices',
    'quickActions': 'Quick Actions',
    'recentActivity': 'Recent Activity',
    'overview': 'Overview and statistics',
    'manageStudents': 'Manage student records',
    'manageTeachers': 'Manage teacher records',
    'trackAttendance': 'Track attendance',
    'createLessons': 'Create and manage lessons',
    'viewAnalytics': 'Analytics and reports',
    'photoGallery': 'Photo gallery',
    'announcements': 'Announcements and notices',
    'eventsSchedule': 'Events and schedules',
    'systemPreferences': 'System preferences',
    'manageInstitutions': 'Manage institutions',
    
    // Actions
    'addStudent': 'Add Student',
    'markAttendance': 'Mark Attendance',
    'createNotice': 'Create Notice',
    'viewReports': 'View Reports',
    'registerNewStudent': 'Register a new student',
    'recordDailyAttendance': 'Record daily attendance',
    'postAnnouncements': 'Post announcements',
    'analyticsAndInsights': 'Analytics and insights',
    
    // Messages
    'loggedOut': 'Logged Out',
    'logoutSuccess': 'You have been successfully logged out.',
    'languageChanged': 'Language Changed',
    'languageChangedToEnglish': 'Language changed to English',
    'languageChangedToTamil': 'Language changed to Tamil',
    'ttsEnabled': 'Text to speech enabled',
    'ttsDisabled': 'Text to speech disabled',
    'sidebarExpanding': 'Sidebar expanding',
    'sidebarCollapsing': 'Sidebar collapsing',
    'navigatingTo': 'Navigating to',
    'mobileMenuToggled': 'Mobile menu toggled',
    'toggleSidebar': 'Toggle sidebar',
    'toggleMobileMenu': 'Toggle mobile menu',
    'toggleTextToSpeech': 'Toggle text to speech',

    // Teacher management
    'pendingApprovals': 'Pending Approvals',
    
    // User menu
    'myAccount': 'My Account',
    'signOut': 'Sign Out',
    
    // Statistics
    'enrolledStudents': 'Enrolled students',
    'currentlyActive': 'Currently active',
    'overallRate': 'Overall rate',
    'scheduledEvents': 'Scheduled events',
    'nextEvents': 'Next events',
    'last30Days': 'Last 30 days',
    'commonTasks': 'Common tasks and shortcuts',
    'latestRegistrations': 'Latest student registrations',
    'nextScheduledEvents': 'Next scheduled events',
    
    // Loading states
    'loading': 'Loading...',
    'noData': 'No data available',
    'error': 'Error occurred',
    
    // Form labels
    'name': 'Name',
    'email': 'Email',
    'password': 'Password',
    'confirmPassword': 'Confirm Password',
    'role': 'Role',
    'institution': 'Institution',
    'grade': 'Grade',
    'dateOfBirth': 'Date of Birth',
    'address': 'Address',
    'phone': 'Phone',
    'emergencyContact': 'Emergency Contact',
    'medicalInfo': 'Medical Information',
    
    // Validation messages
    'required': 'This field is required',
    'invalidEmail': 'Please enter a valid email address',
    'invalidCredentials': 'Invalid email or password',
    'passwordMismatch': 'Passwords do not match',
    'minLength': 'Must be at least {min} characters',
    'maxLength': 'Must be no more than {max} characters',
  },
  ta: {
    // Navigation
    'dashboard': 'டாஷ்போர்டு',
    'students': 'மாணவர்கள்',
    'teachers': 'ஆசிரியர்கள்',
    'attendance': 'வருகை',
    'lessonPlans': 'பாட திட்டங்கள்',
    'reports': 'அறிக்கைகள்',
    'gallery': 'படக்காட்சி',
    'notices': 'அறிவிப்புகள்',
    'institutions': 'நிறுவனங்கள்',
    'events': 'நிகழ்வுகள்',
    'settings': 'அமைப்புகள்',
    'profile': 'சுயவிவரம்',
    
    // Common actions
    'add': 'சேர்',
    'edit': 'திருத்து',
    'delete': 'அழி',
    'save': 'சேமி',
    'cancel': 'ரத்து',
    'close': 'மூடு',
    'search': 'தேடு',
    'filter': 'வடிப்பான்',
    'export': 'ஏற்றுமதி',
    'import': 'இறக்குமதி',
    'download': 'பதிவிறக்கு',
    'upload': 'பதிவேற்று',
    'viewAll': 'அனைத்தையும் காண்க',
    
    // Status
    'active': 'செயலில்',
    'inactive': 'செயலற்ற',
    'present': 'வந்துள்ளார்',
    'absent': 'வரவில்லை',
    'late': 'தாமதம்',
    'excused': 'விடுப்பு',
    
    // User roles
    'admin': 'நிர்வாகி',
    'abs-admin': 'Abs. Admin',
    'institute': 'நிறுவனம்',
    'teacher': 'ஆசிரியர்',
    'student': 'மாணவர்',
    'parent': 'பெற்றோர்',
    
    // Dashboard
    'welcomeBack': 'மீண்டும் வரவேற்கிறோம்',
    'totalStudents': 'மொத்த மாணவர்கள்',
    'activeStudents': 'செயலில் உள்ள மாணவர்கள்',
    'averageAttendance': 'சராசரி வருகை',
    'totalEvents': 'மொத்த நிகழ்வுகள்',
    'upcomingEvents': 'வரவிருக்கும் நிகழ்வுகள்',
    'recentNotices': 'சமீபத்திய அறிவிப்புகள்',
    'quickActions': 'விரைவு செயல்கள்',
    'recentActivity': 'சமீபத்திய செயல்பாடு',
    'overview': 'கண்ணோட்டம் மற்றும் புள்ளிவிவரங்கள்',
    'manageStudents': 'மாணவர் பதிவுகளை நிர்வகிக்கவும்',
    'manageTeachers': 'ஆசிரியர் பதிவுகளை நிர்வகிக்கவும்',
    'manageInstitutions': 'நிறுவனங்களை நிர்வகிக்கவும்',
    'trackAttendance': 'வருகையை கண்காணிக்கவும்',
    'createLessons': 'பாடங்களை உருவாக்கி நிர்வகிக்கவும்',
    'viewAnalytics': 'பகுப்பாய்வு மற்றும் அறிக்கைகள்',
    'photoGallery': 'புகைப்பட காட்சி',
    'announcements': 'அறிவிப்புகள் மற்றும் அறிக்கைகள்',
    'eventsSchedule': 'நிகழ்வுகள் மற்றும் அட்டவணைகள்',
    'systemPreferences': 'சிஸ்டம் விருப்பங்கள்',
    
    // Actions
    'addStudent': 'மாணவரை சேர்',
    'markAttendance': 'வருகையை குறி',
    'createNotice': 'அறிவிப்பை உருவாக்கு',
    'viewReports': 'அறிக்கைகளை காண்க',
    'registerNewStudent': 'புதிய மாணவரை பதிவு செய்',
    'recordDailyAttendance': 'தினசரி வருகையை பதிவு செய்',
    'postAnnouncements': 'அறிவிப்புகளை வெளியிடு',
    'analyticsAndInsights': 'பகுப்பாய்வு மற்றும் நுண்ணறிவுகள்',
    
    // Messages
    'loggedOut': 'வெளியேறியது',
    'logoutSuccess': 'நீங்கள் வெற்றிகரமாக வெளியேறியுள்ளீர்கள்.',
    'languageChanged': 'மொழி மாற்றப்பட்டது',
    'languageChangedToEnglish': 'மொழி ஆங்கிலத்திற்கு மாற்றப்பட்டது',
    'languageChangedToTamil': 'மொழி தமிழுக்கு மாற்றப்பட்டது',
    'ttsEnabled': 'உரை முதல் பேச்சு இயக்கப்பட்டது',
    'ttsDisabled': 'உரை முதல் பேச்சு முடக்கப்பட்டது',
    'sidebarExpanding': 'பக்கப்பட்டை விரிவடைகிறது',
    'sidebarCollapsing': 'பக்கப்பட்டை சுருக்குகிறது',
    'navigatingTo': 'செல்கிறது',
    'mobileMenuToggled': 'மொபைல் மெனு மாற்றப்பட்டது',
    'toggleSidebar': 'பக்கப்பட்டையை மாற்று',
    'toggleMobileMenu': 'மொபைல் மெனுவை மாற்று',
    'toggleTextToSpeech': 'உரை முதல் பேச்சை மாற்று',

    // Teacher management
    'pendingApprovals': 'நிலுவையில் உள்ள அனுமதிகள்',
    
    // User menu
    'myAccount': 'என் கணக்கு',
    'signOut': 'வெளியேறு',
    
    // Statistics
    'enrolledStudents': 'பதிவு செய்யப்பட்ட மாணவர்கள்',
    'currentlyActive': 'தற்போது செயலில்',
    'overallRate': 'மொத்த விகிதம்',
    'scheduledEvents': 'அட்டவணைப்படுத்தப்பட்ட நிகழ்வுகள்',
    'nextEvents': 'அடுத்த நிகழ்வுகள்',
    'last30Days': 'கடந்த 30 நாட்கள்',
    'commonTasks': 'பொதுவான பணிகள் மற்றும் குறுக்குவழிகள்',
    'latestRegistrations': 'சமீபத்திய மாணவர் பதிவுகள்',
    'nextScheduledEvents': 'அடுத்த அட்டவணைப்படுத்தப்பட்ட நிகழ்வுகள்',
    
    // Loading states
    'loading': 'ஏற்றுகிறது...',
    'noData': 'தரவு எதுவும் இல்லை',
    'error': 'பிழை ஏற்பட்டது',
    
    // Form labels
    'name': 'பெயர்',
    'email': 'மின்னஞ்சல்',
    'password': 'கடவுச்சொல்',
    'confirmPassword': 'கடவுச்சொல்லை உறுதிப்படுத்து',
    'role': 'பங்கு',
    'institution': 'நிறுவனம்',
    'grade': 'தரம்',
    'dateOfBirth': 'பிறந்த தேதி',
    'address': 'முகவரி',
    'phone': 'தொலைபேசி',
    'emergencyContact': 'அவசர தொடர்பு',
    'medicalInfo': 'மருத்துவ தகவல்',
    
    // Validation messages
    'required': 'இந்த புலம் தேவை',
    'invalidEmail': 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்',
    'invalidCredentials': 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்',
    'passwordMismatch': 'கடவுச்சொற்கள் பொருந்தவில்லை',
    'minLength': 'குறைந்தது {min} எழுத்துக்கள் இருக்க வேண்டும்',
    'maxLength': '{max} எழுத்துக்களுக்கு மேல் இருக்கக்கூடாது',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);

  useEffect(() => {
    // Load language preference from localStorage
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ta')) {
      setLanguageState(savedLanguage);
    }
    
    // Load TTS preference from localStorage
    const savedTTS = localStorage.getItem('ttsEnabled');
    if (savedTTS) {
      setIsTTSEnabled(savedTTS === 'true');
    }
  }, []);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const setIsTTSEnabledState = (enabled: boolean) => {
    setIsTTSEnabled(enabled);
    localStorage.setItem('ttsEnabled', enabled.toString());
  };

  const t = (key: string): string => {
    return translations[language as keyof typeof translations]?.[key] || key;
  };

  const speakText = (text: string) => {
    if (isTTSEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : 'ta-IN';
      utterance.rate = 0.9; // Slightly slower for better clarity
      utterance.pitch = 1.0;
      speechSynthesis.speak(utterance);
    }
  };

  const value = {
    language,
    setLanguage,
    t,
    isTTSEnabled,
    setIsTTSEnabled: setIsTTSEnabledState,
    speakText,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}; 