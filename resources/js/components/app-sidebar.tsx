import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Briefcase, Building2, ClipboardList, FolderGit2, Inbox, LayoutGrid, UserCog, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index as availableIndex } from '@/routes/available';
import { index as requestsIndex } from '@/routes/requests';
import { edit as providerProfileEdit } from '@/routes/provider/profile';
import { index as propertiesIndex } from '@/routes/properties';
import { index as providersIndex } from '@/routes/providers';
import { index as jobsIndex } from '@/routes/jobs';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { auth } = usePage<{ auth: { user: { role?: string } } }>().props;
    const { t } = useTranslation();

    const mainNavItems: NavItem[] = [
        {
            title: t('Dashboard'),
            href: dashboard(),
            icon: LayoutGrid,
        },
        ...(auth.user.role === 'host'
        ? [
            {
              title: t('Properties'),
              href: propertiesIndex(),
              icon: Building2,
            },
            {
              title: t('Providers'),
              href: providersIndex(),
              icon: Users,
            },
            {
              title: t('Service requests'),
              href: requestsIndex(),
              icon: ClipboardList,
            },
          ]
        : []),
        ...(auth.user.role === 'provider'
            ? [
                  {
                      title: t('Provider profile'),
                      href: providerProfileEdit(),
                      icon: UserCog,
                  },
                  {
                      title: t('Available requests'),
                      href: availableIndex(),
                      icon: Inbox,
                  },
                  {
                      title: t('My jobs'),
                      href: jobsIndex(),
                      icon: Briefcase,
                  },
              ]
            : []),
    ];

    const footerNavItems: NavItem[] = [
        {
            title: t('Repository'),
            href: 'https://github.com/laravel/react-starter-kit',
            icon: FolderGit2,
        },
        {
            title: t('Documentation'),
            href: 'https://laravel.com/docs/starter-kits#react',
            icon: BookOpen,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}