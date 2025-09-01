import React, { createContext, useContext, useState, useEffect } from 'react';
import { speak as adaptiveSpeak } from '../lib/tts';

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
    'activitiesPlanner': 'Activities Planner',
    'reports': 'Reports',
    'gallery': 'Gallery',
    'notices': 'Notices',
    'updates': 'Updates',
    'assistant': 'Bloomie',
    'institutions': 'Institutions',
    'events': 'Events',
    'settings': 'Settings',
    'profile': 'Profile',
    'account': 'Account',
    'child': 'Child',
    'childActivities': 'Child Activities',
    'viewYourChildActivities': "View your child's daily activities",
    
    // Common actions
    'add': 'Add',
    'edit': 'Edit',
    'delete': 'Delete',
    'save': 'Save',
    'cancel': 'Cancel',
    'close': 'Close',
    'search': 'Search',
    'filter': 'Filter',
    'filterActivities': 'Filter activities',
    'all': 'All',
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
    'studentLabel': 'Student',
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
    'planActivities': 'Plan and track daily activities',
    'seedSamples': 'Seed Samples',
    'quickAddToday': 'Quick add Today',
    'filterByDate': 'Filter by date',
    'todayActivities': "Today's Activities",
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
    'allFeedbackStatuses': 'All Status',

    // Messages
    'loggedOut': 'Logged Out',
    'logoutSuccess': 'You have been successfully logged out.',
    'languageChanged': 'Change Language',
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
    'searchPlans': 'Search plans...',
    'noAttendanceRecordsFound': 'No attendance records found.',
    'noRecordsAvailable': 'No records available.',
    'noChildrenFound': 'No children linked to your account.',
    'noActivitiesLogged': 'No activities logged for this date.',
    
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
    // Parent fields
    'momName': 'Mom Name',
    'momPhone': 'Mom Phone',
    'momEmail': 'Mom Email',
    'dadName': 'Dad Name',
    'dadPhone': 'Dad Phone',
    'dadEmail': 'Dad Email',
    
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
    'date': 'Date',
    'activity': 'Activity',
    'skills': 'Skills',
    'notes': 'Notes',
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
    'mediaLibrary': 'Gallery',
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
    
    // About / Credits page
    'about': 'About',
    'socialInitiative': 'Social initiative',
    'byStudentsOfGrdScib': 'by the students of GRD SCIB',
    'aboutSubtitle': 'An education support app built with care for schools designed for specially abled students.',
    'ourMission': 'Our mission',
    'aboutBody': 'Edubloom is a student-led social initiative from GRD SCIB to make school communication, attendance, and updates more accessible for parents and staff.',
    
    // Credits page
    'teamCredits': 'Team Credits',
    'teamCreditsSubtitle': 'We appreciate everyone who contributed to this app.',
    'boardMembers': 'Board members',
    'theTeam': 'Team',
    'appDeveloper': 'App developer',
    'thankYouForSupport': 'Thank you for your support.',

    // Tour / Tutorial
    'takeATour': 'Take a Tour',
    'back': 'Back',
    'next': 'Next',
    'finish': 'Finish',
    'skip': 'Skip',
    'tour.meetBloomie.title': 'Meet Bloomie',
    'tour.meetBloomie.desc': "I'm your assistant. Tap to chat anywhere. Long-press mic for voice; short tap for a quick reply.",
    'tour.notices.title': 'Announcements & Notices',
    'tour.notices.desc': 'See school announcements, events, and essential updates here.',
    'tour.gallery.title': 'Photo & Video Gallery',
    'tour.gallery.desc': 'Browse activity highlights. Ask for “recent gallery” for a quick preview.',
    'tour.settings.title': 'Profile & Settings',
    'tour.settings.desc': 'Update your profile, theme, and preferences here.',
    'tour.students.title': 'Students',
    'tour.students.desc': 'Manage students and view records.',
    'tour.activitiesPlanner.title': 'Activities Planner',
    'tour.activitiesPlanner.desc': 'Plan upcoming activities and track progress.',
    'tour.institutions.title': 'Institutions',
    'tour.institutions.desc': 'Create and manage institutions.',
    'tour.feedbacks.title': 'Feedback Management',
    'tour.feedbacks.desc': 'Review and respond to incoming feedback.',
    'tour.childActivities.title': "Your Child's Activities",
    'tour.childActivities.desc': "Track your child's daily activities and progress.",
    'tour.feedback.title': 'Give Feedback',
    'tour.feedback.desc': 'Share your thoughts with the school administration.',

    // Feedback (Parent)
    'parentFeedback': 'Parent Feedback',
    'shareYourThoughts': 'Share your thoughts, suggestions, or concerns with the school administration.',
    'submitFeedback': 'Submit Feedback',
    'feedbackHelpsImprove': 'Your feedback helps us improve our services and create a better learning environment.',
    'selectFeedbackCategory': 'Select feedback category',
    'studentNameOptional': 'Student Name (Optional)',
    'enterStudentNameIfSpecific': 'Enter student name if feedback is specific to a student',
    'subject': 'Subject',
    'briefSubjectPlaceholder': 'Brief subject of your feedback',
    'message': 'Message',
    'detailedFeedbackPlaceholder': 'Please provide detailed feedback...',
    'overallRatingOptional': 'Overall Rating (Optional)',
    'outOfFiveStars': 'out of 5 stars',
    'submitAnonymously': 'Submit anonymously (your name will not be shown to administrators)',
    'submitting': 'Submitting...',
    'feedbackSubmitted': 'Feedback Submitted Successfully!',
    'feedbackSubmittedThanks': 'Thank you for your feedback. We will review it and get back to you if needed.',
    'submitAnotherFeedback': 'Submit Another Feedback',

    // Feedback (Admin)
    'feedbackManagement': 'Feedback Management',
    'loadingFeedbacks': 'Loading feedbacks...',
    'reviewAndRespond': 'Review and respond to parent feedback submissions.',
    'filterByStatus': 'Filter by Status',
    'filterByCategory': 'Filter by Category',
    'allStatusDeprecated': 'All Status',
    'pending': 'Pending',
    'reviewed': 'Reviewed',
    'responded': 'Responded',
    'general': 'General',
    'academic': 'Academic',
    'facilities': 'Facilities',
    'staff': 'Staff',
    'suggestion': 'Suggestions',
    'noFeedbackFound': 'No feedback found matching the current filters.',
    'viewDetails': 'View Details',
    'from': 'From',
    'studentInFeedback': 'Student',
    'adminResponse': 'Admin Response',
    'addResponse': 'Add Response',
    'typeYourResponse': 'Type your response to the parent...',
    'markAsReviewed': 'Mark as Reviewed',
    'sendResponse': 'Send Response',
    'accessDenied': 'Access Denied',
    'noPermissionForPage': "You don't have permission to view this page. This page is only accessible to administrators.",
    'noInstitutionAssigned': 'No institution assigned',
    'pleaseAssignInstitution': "Your account doesn't have an institution yet. Please contact an administrator to assign one.",
    'viewingAllInstitutions': 'Showing feedback across all institutions'
  },
  ta: {
    // Navigation
    'takeATour': 'சுற்றுப்பார்வை எடுக்க',
    'back': 'பின் செல்ல',
    'next': 'அடுத்து',
    'finish': 'முடிக்க',
    'skip': 'தவிர்க்க',

    // Tour strings
    'tour.meetBloomie.title': 'ப்ளூமியை சந்திக்கவும்',
    'tour.meetBloomie.desc': 'நான் உங்கள் உதவியாளர். எங்கும் உரையாடத் தட்டவும். நீண்ட அழுத்தம்—குரல்; குறுகிய தட்டு—விரைவு பதில்.',
    'tour.notices.title': 'அறிவிப்புகள்',
    'tour.notices.desc': 'பள்ளி அறிவிப்புகள், நிகழ்வுகள் மற்றும் முக்கிய புதுப்பிப்புகள் இங்கு.',
    'tour.gallery.title': 'புகைப்படம் & வீடியோ காட்சியகம்',
    'tour.gallery.desc': 'செயற்பாட்டு சிறப்புகளைப் பார்வையிடுங்கள். “சமீபத்திய கேலரி” எனக் கேளுங்கள்.',
    'tour.settings.title': 'சுயவிவரம் & அமைப்புகள்',
    'tour.settings.desc': 'உங்கள் சுயவிவரம், தீம் மற்றும் விருப்பங்களை இங்கு புதுப்பிக்கவும்.',
    'tour.students.title': 'மாணவர்கள்',
    'tour.students.desc': 'மாணவர்களை நிர்வகித்து பதிவுகளைப் பார்வையிடுங்கள்.',
    'tour.activitiesPlanner.title': 'செயற்பாட்டு திட்டம்',
    'tour.activitiesPlanner.desc': 'வரவிருக்கும் செயற்பாடுகளைத் திட்டமிட்டு கண்காணிக்கவும்.',
    'tour.institutions.title': 'நிறுவனங்கள்',
    'tour.institutions.desc': 'நிறுவனங்களை உருவாக்கி நிர்வகிக்கவும்.',
    'tour.feedbacks.title': 'கருத்து மேலாண்மை',
    'tour.feedbacks.desc': 'வரும் கருத்துக்களைப் பார்வையிட்டு பதிலளிக்கவும்.',
    'tour.childActivities.title': 'உங்கள் குழந்தையின் செயற்பாடுகள்',
    'tour.childActivities.desc': 'நாள் தோறும் செயற்பாடுகள் மற்றும் முன்னேற்றத்தைப் பார்வையிடுங்கள்.',
    'tour.feedback.title': 'கருத்து பகிர்வு',
    'tour.feedback.desc': 'பள்ளி நிர்வாகத்துடன் உங்கள் எண்ணங்களைப் பகிரவும்.',
    // Navigation
    'dashboard': 'டாஷ்போர்டு',
    'students': 'மாணவர்கள்',
    'teachers': 'ஆசிரியர்கள்',
    'attendance': 'வருகை',
    'lessonPlans': 'பாட திட்டங்கள்',
    'activitiesPlanner': 'செயல்பாட்டு திட்டம்',
    'reports': 'அறிக்கைகள்',
    'gallery': 'படக்காட்சி',
    'notices': 'அறிவிப்புகள்',
    'updates': 'புதுப்பிப்புகள்',
    'assistant': 'Bloomie',
    'institutions': 'நிறுவனங்கள்',
    'events': 'நிகழ்வுகள்',
    'settings': 'அமைப்புகள்',
    'profile': 'சுயவிவரம்',
    'account': 'கணக்கு',
    'child': 'குழந்தை',
    'childActivities': 'குழந்தையின் செயல்பாடுகள்',
    'viewYourChildActivities': 'உங்கள் குழந்தையின் தினசரி செயல்பாடுகளைப் பார்க்கவும்',
    
    // Common actions
    'add': 'சேர்',
    'edit': 'திருத்து',
    'delete': 'அழி',
    'save': 'சேமி',
    'cancel': 'ரத்து',
    'close': 'மூடு',
    'search': 'தேடு',
    'filter': 'வடிப்பான்',
    'filterActivities': 'செயல்பாடுகளை வடிகட்டு',
    'all': 'அனைத்து',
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
    'studentLabel': 'மாணவர்',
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
    'planActivities': 'தினசரி செயல்பாடுகளை திட்டமிட்டு கண்காணிக்கவும்',
    'seedSamples': 'மாதிரி தரவுகளை உருவாக்கு',
    'quickAddToday': 'இன்று விரைவில் சேர்',
    'filterByDate': 'தேதியால் வடிகட்டு',
    'todayActivities': 'இன்றைய செயல்பாடுகள்',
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
    'allFeedbackStatuses': 'அனைத்து நிலைகள்',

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
    'searchPlans': 'திட்டங்களைத் தேடவும்...',
    'noAttendanceRecordsFound': 'வருகை பதிவுகள் எதுவும் கிடைக்கவில்லை.',
    'noRecordsAvailable': 'பதிவுகள் எதுவும் இல்லை.',
    'noChildrenFound': 'உங்கள் கணக்குடன் இணைக்கப்பட்ட குழந்தைகள் இல்லை.',
    'noActivitiesLogged': 'இந்த தேதிக்கு செயல்பாடுகள் பதிவு செய்யப்படவில்லை.',
    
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
    // Parent fields
    'momName': 'அம்மா பெயர்',
    'momPhone': 'அம்மா தொலைபேசி',
    'momEmail': 'அம்மா மின்னஞ்சல்',
    'dadName': 'அப்பா பெயர்',
    'dadPhone': 'அப்பா தொலைபேசி',
    'dadEmail': 'அப்பா மின்னஞ்சல்',
    // Common field labels used across pages
    'title': 'தலைப்பு',
    'description': 'விளக்கம்',
    'date': 'தேதி',
    'activity': 'செயல்பாடு',
    'skills': 'திறன்கள்',
    'notes': 'குறிப்புகள்',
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

    // About / Credits page
    'about': 'பற்றி',
    'socialInitiative': 'சமூக முயற்சி',
    'byStudentsOfGrdScib': 'GRD SCIB மாணவர்களால்',
    'aboutSubtitle': 'எங்கள் சமூகத்திற்காக அன்புடன் உருவாக்கப்பட்ட கல்வி ஆதரவு பயன்பாடு.',
    'ourMission': 'எங்கள் நோக்கம்',
    'aboutBody': 'Edubloom என்பது GRD SCIB மாணவர்கள் முன்னெடுக்கும் சமூக முயற்சி. பள்ளி தகவல் தொடர்பு, வருகை, புதுப்பிப்புகளை குடும்பங்களுக்கும் பணியாளர்களுக்கும் எளிதாகக் கொண்டுசெல்ல உருவாக்கப்பட்டது.',

    // Credits page
    'teamCredits': 'அணி நன்றிகள்',
    'teamCreditsSubtitle': 'இந்த பயன்பாட்டிற்குப் பங்காற்றிய அனைவருக்கும் நன்றி.',
    'boardMembers': 'மன்ற உறுப்பினர்கள்',
    'theTeam': 'அணி',
    'appDeveloper': 'பயன்பாட்டு வடிவமைப்பாளர்',
    'thankYouForSupport': 'உங்கள் ஆதரவுக்கு நன்றி.',

    // Feedback (Parent)
    'parentFeedback': 'பெற்றோர் கருத்து',
    'shareYourThoughts': 'உங்கள் கருத்துகள், பரிந்துரைகள் அல்லது கவலைகளை நிர்வாகத்துடன் பகிரவும்.',
    'submitFeedback': 'கருத்தை சமர்ப்பிக்கவும்',
    'feedbackHelpsImprove': 'உங்கள் கருத்துகள் எங்கள் சேவைகளை மேம்படுத்த உதவுகின்றன.',
    'selectFeedbackCategory': 'கருத்து வகையைத் தேர்ந்தெடுக்கவும்',
    'studentNameOptional': 'மாணவர் பெயர் (விருப்பம்)',
    'enterStudentNameIfSpecific': 'மாணவர் குறித்து குறிப்பிட்ட கருத்து என்றால் பெயரை உள்ளிடவும்',
    'subject': 'தலைப்பு',
    'briefSubjectPlaceholder': 'உங்கள் கருத்தின் சுருக்கத்தை எழுதவும்',
    'message': 'செய்தி',
    'detailedFeedbackPlaceholder': 'தயவுசெய்து விரிவான கருத்தை வழங்கவும்...',
    'overallRatingOptional': 'மொத்த மதிப்பீடு (விருப்பம்)',
    'outOfFiveStars': '5 நட்சத்திரங்களில்',
    'submitAnonymously': 'அடையாளம் காட்டாமல் சமர்ப்பிக்கவும் (உங்கள் பெயர் நிர்வாகத்திற்கு காண்பிக்கப்படாது)',
    'submitting': 'சமர்ப்பிக்கிறது...',
    'feedbackSubmitted': 'கருத்து வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!',
    'feedbackSubmittedThanks': 'உங்கள் கருத்துக்கு நன்றி. தேவையானால் உங்களுக்கு பதில் தரப்படும்.',
    'submitAnotherFeedback': 'மற்றொரு கருத்தை சமர்ப்பிக்கவும்',

    // Feedback (Admin)
    'feedbackManagement': 'கருத்து மேலாண்மை',
    'loadingFeedbacks': 'கருத்துகளை ஏற்றுகிறது...',
    'reviewAndRespond': 'பெற்றோர் கருத்துகளை மதிப்பாய்வு செய்து பதிலளிக்கவும்.',
    'filterByStatus': 'நிலையால் வடிகட்டு',
    'filterByCategory': 'வகையால் வடிகட்டு',
    'allStatusDeprecated': 'அனைத்து நிலைகள்',
    'pending': 'நிலுவையில்',
    'reviewed': 'மதிப்பாய்வு செய்யப்பட்டது',
    'responded': 'பதில் அளிக்கப்பட்டது',
    'general': 'பொது',
    'academic': 'கல்வி',
    'facilities': 'வசதிகள்',
    'staff': 'பணியாளர்கள்',
    'suggestion': 'பரிந்துரைகள்',
    'noFeedbackFound': 'தற்போதைய வடிகட்டல்களுக்கு பொருந்தும் கருத்துகள் இல்லை.',
    'viewDetails': 'விவரங்களை காண்க',
    'from': 'அனுப்பியவர்',
    'studentInFeedback': 'மாணவர்',
    'adminResponse': 'நிர்வாகி பதில்',
    'addResponse': 'பதிலைச் சேர்',
    'typeYourResponse': 'பெற்றோருக்கான உங்கள் பதிலை எழுதவும்...',
    'markAsReviewed': 'மதிப்பாய்வாக குறி',
    'sendResponse': 'பதிலை அனுப்பு',
    'accessDenied': 'அணுகல் மறுக்கப்பட்டது',
    'noPermissionForPage': 'இந்தப் பக்கத்தைப் பார்க்க உங்களுக்கு அனுமதி இல்லை. இது நிர்வாகிகளுக்கே.',
    'noInstitutionAssigned': 'நிறுவனம் ஒதுக்கப்படவில்லை',
    'pleaseAssignInstitution': 'உங்கள் கணக்குக்கு இன்னும் நிறுவனம் ஒதுக்கப்படவில்லை. நிர்வாகியுடன் தொடர்புகொண்டு ஒதுக்குமாறு கேட்டுக்கொள்ளவும்.',
    'viewingAllInstitutions': 'அனைத்து நிறுவனங்களின் கருத்துகள் காட்டப்படுகின்றன'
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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // No need to preload voices here; the adaptive TTS utility handles selection/fallbacks.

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
    if (!isTTSEnabled) return;
    const hint = language === 'en' ? 'en' : 'ta';
    // Fire and forget; adaptiveSpeak handles native/web branching and voice selection
    adaptiveSpeak(text, hint);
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
