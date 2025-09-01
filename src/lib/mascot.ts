import type { TourStep } from '@/contexts/TutorialContext'
import type { Role } from '@/routes'

export function startBloomieTour(stepsOrRole?: TourStep[] | Role) {
  const payload = Array.isArray(stepsOrRole)
    ? (stepsOrRole as TourStep[])
    : getStepsForRole((stepsOrRole as Role) || 'parent')
  const ev = new CustomEvent<TourStep[]>('edubloom:startTour', { detail: payload })
  window.dispatchEvent(ev)
}

export function defaultSteps(): TourStep[] {
  // Provide robust selectors that work on desktop (sidebar) and mobile (bottom bar)
  const steps: TourStep[] = [
    {
      id: 'assistant',
      selector: '[data-tour-id="assistant-trigger"], [data-tour-id="assistant-trigger-mobile"]',
      title: 'Meet Bloomie',
      description:
        'I\'m your assistant. Tap me to chat.\nUse the Voice Mode button (top-right in chat) for continuous talk.',
    },
    {
      id: 'notices',
      selector: '[data-tour-id="nav-notices"]',
      title: 'Announcements & Notices',
      description:
        'See school announcements, events, and important updates here. I can jump you to specific notices when you ask.',
    },
    {
      id: 'gallery',
      selector: '[data-tour-id="nav-gallery"]',
      title: 'Photo & Video Gallery',
      description:
        'Browse activity highlights. Ask me for “recent gallery” and I will show a quick preview too.'
    },
    {
      id: 'students',
      selector: '[data-tour-id="nav-students"], [data-tour-id="nav-childActivities"]',
      title: 'Students / Child',
      description:
        'Manage students (institutes) or view your child\'s activities (parents). I can navigate you here on request.'
    },
    {
      id: 'settings',
      selector: '[data-tour-id="nav-settings"]',
      title: 'Profile & Settings',
      description:
        'Update your profile, theme, and preferences here. Ask me “open settings” anytime.'
    },
    {
      id: 'tour-cta',
      selector: '[data-tour-id="cta-tour"], [data-tour-id="cta-tour-mobile"]',
      title: 'Tour Icon',
      description: 'Tap this icon anytime to replay the tour later.'
    },
  ]
  return steps
}

export function getStepsForRole(role: Role): TourStep[] {
  const common: TourStep[] = [
    {
      id: 'assistant',
      selector: '[data-tour-id="assistant-trigger"], [data-tour-id="assistant-trigger-mobile"]',
      title: 'Meet Bloomie',
      description: 'I\'m your assistant. Tap to chat, and ask for help anywhere. Use the Voice Mode button (top-right in chat) for hands‑free conversation.',
      titleKey: 'tour.meetBloomie.title',
      descriptionKey: 'tour.meetBloomie.desc',
    },
    {
      id: 'notices',
      selector: '[data-tour-id="nav-notices"]',
      title: 'Announcements & Notices',
      description: 'See school announcements, events, and important updates here. I can jump to specific notices when you ask.',
      titleKey: 'tour.notices.title',
      descriptionKey: 'tour.notices.desc',
    },
    {
      id: 'gallery',
      selector: '[data-tour-id="nav-gallery"]',
      title: 'Photo & Video Gallery',
      description: 'Browse activity highlights. Ask me for “recent gallery” to see a quick preview too.',
      titleKey: 'tour.gallery.title',
      descriptionKey: 'tour.gallery.desc',
    },
    {
      id: 'settings',
      selector: '[data-tour-id="nav-settings"]',
      title: 'Profile & Settings',
      description: 'Update your profile, theme, and preferences here. Ask me “open settings” anytime.',
      titleKey: 'tour.settings.title',
      descriptionKey: 'tour.settings.desc',
    },
  ]

  if (role === 'parent') {
    return [
      ...common.slice(0, 1),
      {
        id: 'childActivities',
        selector: '[data-tour-id="nav-childActivities"]',
        title: 'Your Child\'s Activities',
        description: 'Track your child\'s daily activities and progress here. You can ask me to “open my child\'s activities”.',
        titleKey: 'tour.childActivities.title',
        descriptionKey: 'tour.childActivities.desc',
      },
      ...common.slice(1),
      {
        id: 'feedback',
        selector: '[data-tour-id="nav-parentFeedback"]',
        title: 'Give Feedback',
        description: 'Share your feedback here. I can help you draft messages or jump you to this page.',
        titleKey: 'tour.feedback.title',
        descriptionKey: 'tour.feedback.desc',
        openHamburger: true,
      },
      {
        id: 'tour-cta',
        selector: '[data-tour-id="cta-tour"], [data-tour-id="cta-tour-mobile"]',
        title: 'Tour Icon',
        description: 'Use this to start the tour anytime in the future.',
      },
    ]
  }

  if (role === 'institute') {
    return [
      ...common.slice(0, 1),
      {
        id: 'students',
        selector: '[data-tour-id="nav-students"]',
        title: 'Students',
        description: 'Manage students and view records. Ask me to navigate or summarize a section for you.',
        titleKey: 'tour.students.title',
        descriptionKey: 'tour.students.desc',
      },
      {
        id: 'activitiesPlanner',
        selector: '[data-tour-id="nav-activitiesPlanner"]',
        title: 'Activities Planner',
        description: 'Plan upcoming activities here. I can help you create a plan outline if you ask.',
        titleKey: 'tour.activitiesPlanner.title',
        descriptionKey: 'tour.activitiesPlanner.desc',
        openHamburger: true,
      },
      ...common.slice(1),
      {
        id: 'tour-cta',
        selector: '[data-tour-id="cta-tour"], [data-tour-id="cta-tour-mobile"]',
        title: 'Tour Icon',
        description: 'Use this to start the tour anytime in the future.',
      },
    ]
  }

  // abs-admin
  return [
    ...common.slice(0, 1),
    {
      id: 'institutions',
      selector: '[data-tour-id="nav-institutions"]',
      title: 'Institutions',
      description: 'Create and manage institutions here. Ask me to open specific institution pages.',
      titleKey: 'tour.institutions.title',
      descriptionKey: 'tour.institutions.desc',
    },
    ...common.slice(1),
    {
      id: 'feedbacks',
      selector: '[data-tour-id="nav-feedbackManagement"]',
      title: 'Feedback Management',
      description: 'Review and respond to incoming feedback here. I can summarize new items on request.',
      titleKey: 'tour.feedbacks.title',
      descriptionKey: 'tour.feedbacks.desc',
    },
    {
      id: 'tour-cta',
      selector: '[data-tour-id="cta-tour"], [data-tour-id="cta-tour-mobile"]',
      title: 'Tour Icon',
      description: 'Use this to start the tour anytime in the future.',
    },
  ]
}
