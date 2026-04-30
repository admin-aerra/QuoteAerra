export interface SOWTemplate {
  id: string
  name: string
  description: string
  categories: Array<{
    title: string
    items: Array<{
      task: string
      description: string
    }>
  }>
  exclusions: string[]
  assumptions: string[]
}

export const IT_SOW_TEMPLATES: SOWTemplate[] = [
  {
    id: 'cloud-migration',
    name: 'Cloud Infrastructure Migration',
    description: 'Full migration of on-premise servers to AWS/Azure/GCP.',
    categories: [
      {
        title: 'Discovery & Planning',
        items: [
          {
            task: 'Infrastructure Audit',
            description:
              'Review existing on-premise hardware and software licenses.',
          },
          {
            task: 'Cloud Strategy',
            description:
              'Define landing zone architecture and cost estimation.',
          },
        ],
      },
      {
        title: 'Migration Execution',
        items: [
          {
            task: 'Data Transfer',
            description:
              'Secure transfer of database and file storage to the cloud.',
          },
          {
            task: 'Application Deployment',
            description:
              'Setup and configuration of compute instances/containers.',
          },
        ],
      },
    ],
    exclusions: [
      'Post-migration support beyond 30 days',
      'Cost of third-party cloud service fees',
    ],
    assumptions: [
      'Client provides administrative access to existing servers',
      'Stable internet connection for data transfer',
    ],
  },
  {
    id: 'security-audit',
    name: 'Comprehensive Security Audit',
    description: 'Vulnerability assessment and penetration testing.',
    categories: [
      {
        title: 'Reconnaissance',
        items: [
          {
            task: 'External Scan',
            description: 'Mapping of public-facing assets and open ports.',
          },
          {
            task: 'Information Gathering',
            description: 'Review of public data and leaked credentials.',
          },
        ],
      },
      {
        title: 'Vulnerability Analysis',
        items: [
          {
            task: 'Automated Testing',
            description: 'Running industry-standard vulnerability scanners.',
          },
          {
            task: 'Manual Verification',
            description:
              'Expert review of automated findings to eliminate false positives.',
          },
        ],
      },
    ],
    exclusions: [
      'Remediation of found vulnerabilities',
      'Social engineering or physical security testing',
    ],
    assumptions: [
      'Testing performed during off-peak hours',
      'Whitelist of testing IP addresses provided',
    ],
  },
  {
    id: 'software-dev',
    name: 'Software Development (SaaS)',
    description: 'End-to-end development of a modern SaaS application.',
    categories: [
      {
        title: 'UI/UX Design',
        items: [
          {
            task: 'Wireframing',
            description: 'Creation of low-fidelity architectural wireframes.',
          },
          {
            task: 'Prototyping',
            description: 'Interactive high-fidelity Figma prototypes.',
          },
        ],
      },
      {
        title: 'Development Phase',
        items: [
          {
            task: 'Backend API',
            description: 'Scalable REST/GraphQL API development.',
          },
          {
            task: 'Frontend Integration',
            description: 'Responsive React/Next.js frontend implementation.',
          },
        ],
      },
    ],
    exclusions: [
      'Ongoing maintenance after handover',
      'Marketing or SEO services',
    ],
    assumptions: [
      'Client provides brand assets and logos',
      'Third-party API credentials provided by client',
    ],
  },
]

export const DEFAULT_EXCLUSIONS = [
  'Any work not explicitly listed in the "In-Scope" section.',
  'Travel and hardware expenses unless otherwise specified.',
  'Third-party licensing or subscription fees.',
  'Training of client staff unless specified in deliverables.',
]
