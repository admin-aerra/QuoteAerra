export const IT_TIMELINE_TEMPLATES = [
  {
    id: 'web-dev-standard',
    name: 'Standard Web Development',
    description: 'Typical 8-week timeline for a mid-sized web application.',
    phases: [
      {
        title: 'Discovery & UX Design',
        duration: '2 Weeks',
        description: 'Requirements gathering, sitemap, wireframes, and UI design.',
        milestones: [
          {
            title: 'Design Approval',
            dateOffset: 'End of Week 2',
            description: 'Client signs off on high-fidelity mockups.',
            deliverables: ['Sitemap', 'Wireframes', 'Hi-Fi Mockups'],
          },
        ],
      },
      {
        title: 'Frontend & Backend Development',
        duration: '4 Weeks',
        description: 'Development of the core application features and database.',
        milestones: [
          {
            title: 'Alpha Version',
            dateOffset: 'End of Week 6',
            description: 'Core functionality ready for internal testing.',
            deliverables: ['Staging Environment Access', 'API Documentation'],
          },
        ],
      },
      {
        title: 'UAT & Bug Fixing',
        duration: '1 Week',
        description: 'Client testing and final refinements.',
        milestones: [
          {
            title: 'UAT Sign-off',
            dateOffset: 'End of Week 7',
            description: 'Client confirms all requirements are met.',
            deliverables: ['Test Reports', 'Final Bug Fixes'],
          },
        ],
      },
      {
        title: 'Deployment & Handover',
        duration: '1 Week',
        description: 'Go-live and staff training.',
        milestones: [
          {
            title: 'Project Completion',
            dateOffset: 'End of Week 8',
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
    description: 'Timeline for migrating on-premise infrastructure to AWS/Azure.',
    phases: [
      {
        title: 'Assessment & Strategy',
        duration: '1 Week',
        description: 'Audit of current infrastructure and migration planning.',
        milestones: [
          {
            title: 'Migration Roadmap',
            dateOffset: 'End of Week 1',
            description: 'Detailed plan for migration waves.',
            deliverables: ['Inventory Report', 'Risk Assessment'],
          },
        ],
      },
      {
        title: 'Foundation Setup',
        duration: '1 Week',
        description: 'Landing zone setup, networking, and security configuration.',
        milestones: [
          {
            title: 'Cloud Landing Zone Ready',
            dateOffset: 'End of Week 2',
            description: 'Environment is secure and ready for data.',
            deliverables: ['Network Diagram', 'Security Policy Docs'],
          },
        ],
      },
      {
        title: 'Migration Waves',
        duration: '2-3 Weeks',
        description: 'Data and application migration.',
        milestones: [
          {
            title: 'Cutover Completion',
            dateOffset: 'End of Week 5',
            description: 'All services migrated to the cloud.',
            deliverables: ['Migration Logs', 'System Validation Report'],
          },
        ],
      },
    ],
  },
]
