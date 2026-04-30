export const IT_TIMELINE_TEMPLATES = [
  {
    id: 'web-dev-standard',
    name: 'Standard Web Development',
    description: 'Typical 8-week timeline for a mid-sized web application.',
    phases: [
      {
        title: 'Discovery & UX Design',
        startDate: '',
        endDate: '',
        description:
          'Requirements gathering, sitemap, wireframes, and UI design.',
        milestones: [
          {
            title: 'Design Approval',
            date: '',
            description: 'Client signs off on high-fidelity mockups.',
            deliverables: ['Sitemap', 'Wireframes', 'Hi-Fi Mockups'],
          },
        ],
      },
      {
        title: 'Frontend & Backend Development',
        startDate: '',
        endDate: '',
        description:
          'Development of the core application features and database.',
        milestones: [
          {
            title: 'Alpha Version',
            date: '',
            description: 'Core functionality ready for internal testing.',
            deliverables: ['Staging Environment Access', 'API Documentation'],
          },
        ],
      },
      {
        title: 'UAT & Bug Fixing',
        startDate: '',
        endDate: '',
        description: 'Client testing and final refinements.',
        milestones: [
          {
            title: 'UAT Sign-off',
            date: '',
            description: 'Client confirms all requirements are met.',
            deliverables: ['Test Reports', 'Final Bug Fixes'],
          },
        ],
      },
      {
        title: 'Deployment & Handover',
        startDate: '',
        endDate: '',
        description: 'Go-live and staff training.',
        milestones: [
          {
            title: 'Project Completion',
            date: '',
            description: 'Application is live and handed over to client.',
            deliverables: ['Production Site', 'User Manual', 'Handover Docs'],
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-migration',
    name: 'Cloud Migration',
    description:
      'Timeline for migrating on-premise infrastructure to AWS/Azure.',
    phases: [
      {
        title: 'Assessment & Strategy',
        startDate: '',
        endDate: '',
        description: 'Audit of current infrastructure and migration planning.',
        milestones: [
          {
            title: 'Migration Roadmap',
            date: '',
            description: 'Detailed plan for migration waves.',
            deliverables: ['Inventory Report', 'Risk Assessment'],
          },
        ],
      },
      {
        title: 'Foundation Setup',
        startDate: '',
        endDate: '',
        description:
          'Landing zone setup, networking, and security configuration.',
        milestones: [
          {
            title: 'Cloud Landing Zone Ready',
            date: '',
            description: 'Environment is secure and ready for data.',
            deliverables: ['Network Diagram', 'Security Policy Docs'],
          },
        ],
      },
      {
        title: 'Migration Waves',
        startDate: '',
        endDate: '',
        description: 'Data and application migration.',
        milestones: [
          {
            title: 'Cutover Completion',
            date: '',
            description: 'All services migrated to the cloud.',
            deliverables: ['Migration Logs', 'System Validation Report'],
          },
        ],
      },
    ],
  },
]
