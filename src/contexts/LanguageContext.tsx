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
    'updates': 'Updates',
    'institutions': 'Institutions',
    'events': 'Events',
    'settings': 'Settings',
    'profile': 'Profile',
    'account': 'Account',
    'child': 'Child',
    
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
    'areYouSure': 'Are you sure?',
    'loginAs': 'Login As',
    'studentId': 'Student ID',
    'mobileNumber': 'Mobile Number',
    'selectRole': 'Select role',
    'forgotPassword': 'Forgot password?',
    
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
    'announcements': 'Notices',
    'eventsSchedule': 'Events and schedules',
    'systemPreferences': 'System preferences',
    'announcementsAndEvents': 'Announcements and events',
    'profileAndSettings': 'Profile and settings',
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

    // Student management
    'searchStudents': 'Search Students',
    'searchStudentsPlaceholder': 'Search by name, ID, or email...',
    'gradeLevel': 'Grade Level',
    'allGrades': 'All Grades',
    'status': 'Status',
    'allStatus': 'All Status',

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
    'pageNotFoundMessage': 'Oops! Page not found',
    'returnHome': 'Return to Home',
    'filters': 'Filters',
    'targetRoles': 'Target Roles',

    // Notices page specific
    'noticesAndAnnouncements': 'Notices & Announcements',
    'stayUpdatedWithSchoolAnnouncements': 'Stay updated with school announcements',
    'createNewNotice': 'Create New Notice',
    'postANewAnnouncementForTheSchoolCommunity': 'Post a new announcement for the school community',
    'enterNoticeTitle': 'Enter notice title',
    'enterNoticeContent': 'Enter notice content',
    'selectCategory': 'Select category',
    'enterTagsComma': 'Enter tags separated by commas',
    'searchNotices': 'Search Notices',
    'searchNoticesPlaceholder': 'Search by title, content, or tags...',
    'noNoticesFound': 'No notices found',
    'tryAdjustingYourSearchOrFilters': 'Try adjusting your search or filters',
    'noNoticesHaveBeenPostedYet': 'No notices have been posted yet',
    'editNotice': 'Edit Notice',
    'updateNoticeInfo': 'Update notice information',
    'updateNotice': 'Update Notice',
    'fillInRequiredFields': 'Please fill in all required fields',
    'noticeCreatedSuccessfully': 'Notice created successfully',
    'noticeUpdatedSuccessfully': 'Notice updated successfully',
    'noticeDeletedSuccessfully': 'Notice deleted successfully',
    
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
    'loadMore': 'Load More',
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
    
    // Common field labels used across pages
    'title': 'Title',
    'description': 'Description',
    'content': 'Content',
    'category': 'Category',
    'priority': 'Priority',
    'success': 'Success',
    'clearFilters': 'Clear filters',
    'allCategories': 'All Categories',
    'allPriorities': 'All Priorities',

    // Gallery specific
    'searchImages': 'Search Images',
    'items': 'items',
    'mediaLibrary': 'Media Library',
    'mediaUploadedSuccessfully': 'Media uploaded successfully',
    'mediaDeletedSuccessfully': 'Media deleted successfully',
    'failedToUploadMedia': 'Failed to upload media',
    'failedToDeleteMedia': 'Failed to delete media',
    'permissionDenied': 'Permission denied',
    'noAccessToDelete': 'You do not have access to delete.',
    'areYouSureDeleteMedia': 'Are you sure you want to delete this media?',
    'uploadMedia': 'Upload Media',
    'uploadNewMedia': 'Upload New Media',
    'addMediaToGallery': 'Add a new media item to the gallery',
    'mediaFile': 'Media File',
    'tagsCommaSeparated': 'Tags (comma-separated)',
    'globalContent': 'Global content',
    'campus': 'Campus',
    'activities': 'Activities',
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
    'updates': 'புதுப்பிப்புகள்',
    'institutions': 'நிறுவனங்கள்',
    'events': 'நிகழ்வுகள்',
    'settings': 'அமைப்புகள்',
    'profile': 'சுயவிவரம்',
    'account': 'கணக்கு',
    'child': 'குழந்தை',
    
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
    'areYouSure': 'உறுதியா?',
    'loginAs': 'உள்நுழைக',
    'studentId': 'மாணவர் ஐடி',
    'mobileNumber': 'கைபேசி எண்',
    'selectRole': 'பங்கைத் தேர்ந்தெடு',
    'forgotPassword': 'கடவுச்சொல்லை மறந்துவிட்டீர்களா?',
    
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
    'announcements': 'அறிவிப்புகள்',
    'eventsSchedule': 'நிகழ்வுகள் மற்றும் அட்டவணைகள்',
    'systemPreferences': 'அமைப்பு விருப்பங்கள்',
    'announcementsAndEvents': 'அறிவிப்புகள் மற்றும் நிகழ்வுகள்',
    'profileAndSettings': 'சுயவிவரமும் அமைப்புகளும்',
    
    // Actions
    'addStudent': 'மாணவரை சேர்',
    'markAttendance': 'வருகையை குறி',
    'createNotice': 'அறிவிப்பை உருவாக்கு',
    'viewReports': 'அறிக்கைகளை காண்க',
    'registerNewStudent': 'புதிய மாணவரை பதிவு செய்',
    'recordDailyAttendance': 'தினசரி வருகையை பதிவு செய்',
    'postAnnouncements': 'அறிவிப்புகளை வெளியிடு',
    'analyticsAndInsights': 'பகுப்பாய்வு மற்றும் நுண்ணறிவுகள்',

    // Student management
    'searchStudents': 'மாணவர்களைத் தேடுங்கள்',
    'searchStudentsPlaceholder': 'பெயர், அடையாள எண் அல்லது மின்னஞ்சல் மூலம் தேடு...',
    'gradeLevel': 'தர நிலை',
    'allGrades': 'அனைத்து தரங்களும்',
    'status': 'நிலை',
    'allStatus': 'அனைத்து நிலைகள்',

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
    'pageNotFoundMessage': 'அச்ச்! பக்கம் கிடைக்கவில்லை',
    'returnHome': 'முகப்புக்குச் செல்லவும்',
    'filters': 'வடிப்பான்கள்',
    'targetRoles': 'இலக்கு பங்குகள்',

    // Notices page specific (fallbacks in Tamil for now)
    'noticesAndAnnouncements': 'அறிவிப்புகள்',
    'stayUpdatedWithSchoolAnnouncements': 'பள்ளி அறிவிப்புகளைத் தொடர்ந்து பின்பற்றவும்',
    'createNewNotice': 'புதிய அறிவிப்பை உருவாக்கு',
    'postANewAnnouncementForTheSchoolCommunity': 'பள்ளி சமூகத்திற்கான புதிய அறிவிப்பை இடுகையிடுங்கள்',
    'enterNoticeTitle': 'அறிவிப்பு தலைப்பை உள்ளிடு',
    'enterNoticeContent': 'அறிவிப்பு உள்ளடக்கத்தை உள்ளிடு',
    'selectCategory': 'வகையைத் தேர்ந்தெடு',
    'enterTagsComma': 'கமாவால் பிரித்து குறிச்சொற்களை உள்ளிடு',
    'searchNotices': 'அறிவிப்புகளைத் தேடுங்கள்',
    'searchNoticesPlaceholder': 'தலைப்பு, உள்ளடக்கம் அல்லது குறிச்சொற்கள் மூலம் தேடு...',
    'noNoticesFound': 'அறிவிப்புகள் எதுவும் கிடைக்கவில்லை',
    'tryAdjustingYourSearchOrFilters': 'தேடல்/வடிப்பான்களை மாற்றிப் பாருங்கள்',
    'noNoticesHaveBeenPostedYet': 'இன்னும் அறிவிப்புகள் இடப்படவில்லை',
    'editNotice': 'அறிவிப்பை திருத்து',
    'updateNoticeInfo': 'அறிவிப்பு தகவலை புதுப்பிக்கவும்',
    'updateNotice': 'அறிவிப்பை புதுப்பிக்கவும்',
    'fillInRequiredFields': 'தேவையான புலங்களை நிரப்பவும்',
    'noticeCreatedSuccessfully': 'அறிவிப்பு வெற்றிகரமாக உருவாக்கப்பட்டது',
    'noticeUpdatedSuccessfully': 'அறிவிப்பு வெற்றிகரமாக புதுப்பிக்கப்பட்டது',
    'noticeDeletedSuccessfully': 'அறிவிப்பு வெற்றிகரமாக நீக்கப்பட்டது',
    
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
    'loadMore': 'மேலும் ஏற்றவும்',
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
    // Common field labels used across pages
    'title': 'தலைப்பு',
    'description': 'விளக்கம்',
    'content': 'உள்ளடக்கம்',
    'category': 'வகை',
    'priority': 'முன்னுரிமை',
    'success': 'வெற்றி',
    'clearFilters': 'வடிப்பான்களை அழிக்கவும்',
    'allCategories': 'அனைத்து வகைகள்',
    'allPriorities': 'அனைத்து முன்னுரிமைகள்',
    
    // Validation messages
    'required': 'இந்த புலம் தேவை',
    'invalidEmail': 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்',
    'invalidCredentials': 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்',
    'passwordMismatch': 'கடவுச்சொற்கள் பொருந்தவில்லை',
    'minLength': 'குறைந்தது {min} எழுத்துக்கள் இருக்க வேண்டும்',
    'maxLength': '{max} எழுத்துக்களுக்கு மேல் இருக்கக்கூடாது',
    
    // Gallery specific
    'searchImages': 'படங்களைத் தேடுங்கள்',
    'items': 'உருப்படிகள்',
    'mediaLibrary': 'ஊடக காட்சி',
    'mediaUploadedSuccessfully': 'ஊடகம் வெற்றிகரமாக பதிவேற்றப்பட்டது',
    'mediaDeletedSuccessfully': 'ஊடகம் வெற்றிகரமாக நீக்கப்பட்டது',
    'failedToUploadMedia': 'ஊடகத்தை பதிவேற்ற முடியவில்லை',
    'failedToDeleteMedia': 'ஊடகத்தை நீக்க முடியவில்லை',
    'permissionDenied': 'அனுமதி மறுக்கப்பட்டது',
    'noAccessToDelete': 'நீக்க உங்களுக்கு அனுமதி இல்லை.',
    'areYouSureDeleteMedia': 'இந்த ஊடகத்தை நீக்க விரும்புகிறீர்களா?',
    'uploadMedia': 'ஊடகத்தை பதிவேற்றவும்',
    'uploadNewMedia': 'புதிய ஊடகத்தை பதிவேற்றவும்',
    'addMediaToGallery': 'காட்சிக்கு புதிய ஊடகத்தை சேர்க்கவும்',
    'mediaFile': 'ஊடக கோப்பு',
    'tagsCommaSeparated': 'குறிச்சொற்கள் (கமா- பிரித்து)',
    'globalContent': 'உலகளாவிய உள்ளடக்கம்',
    'campus': 'வளாகம்',
    'activities': 'செயல்பாடுகள்',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Load available TTS voices (browsers load asynchronously)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length) setVoices(list);
      } catch {}
    };
    loadVoices();
    // Some browsers require listening to voiceschanged
    const handler = () => loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', handler as any);
    // Fallback: poll once shortly after
    const tid = setTimeout(loadVoices, 300);
    return () => {
      clearTimeout(tid);
      window.speechSynthesis.removeEventListener?.('voiceschanged', handler as any);
    };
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
    if (!isTTSEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const isTa = language !== 'en';
    utterance.lang = isTa ? 'ta-IN' : 'en-US';

    // Prefer a suitable voice for the active language
    const pickVoice = () => {
      if (!voices || !voices.length) return undefined;
      const preferredLangPrefix = isTa ? 'ta' : 'en';
      const matchesLang = voices.filter(v => (v.lang || '').toLowerCase().startsWith(preferredLangPrefix));
      // Rank voices by helpful hints in name/locale
      const ranked = matchesLang
        .map(v => ({
          v,
          score: (
            (isTa ? /tamil|india/i.test(v.name + ' ' + v.lang) : /us|english|en-us/i.test(v.name + ' ' + v.lang))
              ? 2 : 0
          ) + (v.default ? 1 : 0)
        }))
        .sort((a, b) => b.score - a.score)
        .map(x => x.v);
      return (ranked[0] || matchesLang[0]);
    };
    const voice = pickVoice();
    if (voice) utterance.voice = voice;

    // Tune voice for clarity (Tamil slightly slower)
    utterance.rate = isTa ? 0.9 : 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    try { synth.cancel(); } catch {}
    synth.speak(utterance);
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
