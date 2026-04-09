import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  Repeat,
  ScrollText,
  Settings,
  HelpCircle,
  FileBadge,
  Archive,
  Command,
  Palette,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Admin',
    email: 'admin@qmaker.app',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'QMaker',
      logo: Command,
      plan: 'Quotation & Invoice',
    },
  ],
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'Clients',
          url: '/clients',
          icon: Users,
        },
        {
          title: 'Quotations',
          url: '/quotations',
          icon: FileText,
        },
        {
          title: 'Invoices',
          url: '/invoices',
          icon: Receipt,
        },
        {
          title: 'Recurring Invoices',
          url: '/recurring-invoices',
          icon: Repeat,
        },
        {
          title: 'Credit Notes',
          url: '/credit-notes',
          icon: ScrollText,
        },
        {
          title: 'Templates',
          url: '/templates',
          icon: Palette,
        },
      ],
    },
    {
      title: 'Pages',
      items: [
        {
          title: 'Auth',
          icon: FileBadge,
          items: [
            {
              title: 'Sign In',
              url: '/sign-in',
            },
            {
              title: 'Sign In (2 Col)',
              url: '/sign-in-2',
            },
            {
              title: 'Sign Up',
              url: '/sign-up',
            },
            {
              title: 'Forgot Password',
              url: '/forgot-password',
            },
            {
              title: 'OTP',
              url: '/otp',
            },
          ],
        },
        {
          title: 'Help Center',
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },
    {
      title: 'Other',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          items: [
            {
              title: 'Profile',
              url: '/settings',
            },
            {
              title: 'Account',
              url: '/settings/account',
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
            },
            {
              title: 'Notifications',
              url: '/settings/notifications',
            },
          ],
        },
        {
          title: 'Audit Logs',
          url: '/audit-logs',
          icon: Archive,
        },
      ],
    },
  ],
}
