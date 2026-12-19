"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  ChevronDown,
  ClipboardList,
  Cloud,
  CreditCard,
  DollarSign,
  Home,
  Leaf,
  LogOut,
  Menu,
  Newspaper,
  Package,
  PawPrint,
  Plug,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Thermometer,
  Truck,
  UserRound,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { CommandPalette } from "@/components/command-palette";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: readonly string[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const operationalNavigation: NavGroup[] = [
  {
    label: "Today",
    items: [{ href: "/dashboard", label: "Today", icon: Home }],
  },
  {
    label: "Work",
    items: [
      { href: "/dashboard/farms", label: "Farms", icon: Building2 },
      { href: "/dashboard/crops", label: "Crops", icon: Sprout },
      { href: "/dashboard/livestock", label: "Animals", icon: PawPrint },
      { href: "/dashboard/modules/maintenance", label: "Tasks", icon: ClipboardList },
      { href: "/dashboard/telemetry", label: "Sensors", icon: Thermometer },
    ],
  },
  {
    label: "Sell",
    items: [
      { href: "/dashboard/marketplace", label: "Products", icon: ShoppingBag },
      { href: "/dashboard/marketplace?view=orders", label: "Orders", icon: Package },
      { href: "/dashboard/coop", label: "Co-op", icon: Users },
      { href: "/dashboard/cold-chain", label: "Storage", icon: Warehouse },
      { href: "/dashboard/modules/logistics", label: "Logistics", icon: Truck },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/dashboard/weather", label: "Weather", icon: Cloud },
      { href: "/dashboard/market", label: "Prices", icon: DollarSign },
      { href: "/dashboard/news", label: "News", icon: Newspaper },
      { href: "/dashboard/intelligence", label: "Advisor", icon: Bot },
    ],
  },
  {
    label: "Manage",
    items: [
      { href: "/dashboard/admin?view=team", label: "Team", icon: Users, roles: ["OWNER", "MANAGER", "PLATFORM_ADMIN"] },
      { href: "/dashboard/finance?view=billing", label: "Billing", icon: CreditCard, roles: ["OWNER", "ACCOUNTANT", "PLATFORM_ADMIN"] },
      { href: "/dashboard/settings?section=integrations", label: "Integrations", icon: Plug, roles: ["OWNER", "MANAGER", "PLATFORM_ADMIN"] },
      { href: "/dashboard/admin", label: "Administration", icon: ShieldCheck, roles: ["PLATFORM_ADMIN", "SUPPORT_AGENT", "OWNER"] },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

const customerNavigation: NavGroup[] = [
  {
    label: "My AgroOS",
    items: [
      { href: "/dashboard", label: "Home", icon: Home },
      { href: "/dashboard/marketplace", label: "Shop", icon: ShoppingBag },
      { href: "/dashboard/marketplace?view=orders", label: "Orders", icon: Package },
      { href: "/dashboard/cold-chain", label: "Services", icon: Warehouse },
      { href: "/dashboard/news", label: "Notifications", icon: Bell },
      { href: "/dashboard/settings", label: "Account", icon: UserRound },
    ],
  },
];

export function getNavigationForRole(role: string): NavGroup[] {
  const navigation = role === "CUSTOMER" ? customerNavigation : operationalNavigation;
  return navigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
}

function roleLabel(role: string) {
  if (role === "MANAGER") return "Farm manager";
  return role.replaceAll("_", " ").toLowerCase().replace(/^./, (value) => value.toUpperCase());
}

function initialsFor(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    role: string;
    organisationName?: string;
    farmName?: string;
  };
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const navigation = getNavigationForRole(user.role);
  const isCustomer = user.role === "CUSTOMER";
  const userInitials = initialsFor(user.name);
  const organisationName = user.organisationName ?? (isCustomer ? "AgroOS customer" : "Farm workspace");
  const farmName = user.farmName ?? (isCustomer ? "Services near you" : "All farms");

  const isActive = (href: string) => {
    const [targetPath, targetQuery] = href.split("?");
    const targetSearch = new URLSearchParams(targetQuery ?? "");
    if (targetQuery) {
      return pathname === targetPath && [...targetSearch].every(([key, value]) => searchParams.get(key) === value);
    }
    if (targetPath === "/dashboard") return pathname === targetPath;
    const contextualPaths = ["/dashboard/marketplace", "/dashboard/admin", "/dashboard/finance", "/dashboard/settings"];
    if (contextualPaths.includes(targetPath)) {
      return pathname === targetPath && !searchParams.get("view") && !searchParams.get("section");
    }
    return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  };

  useEffect(() => {
    if (!mobileNavigationOpen) return;
    const previousOverflow = document.body.style.overflow;
    const focusFrame = window.requestAnimationFrame(() => drawerCloseRef.current?.focus());
    const keepFocusInDrawer = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavigationOpen(false);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", keepFocusInDrawer);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", keepFocusInDrawer);
    };
  }, [mobileNavigationOpen]);

  const mobileItems: NavItem[] = isCustomer
    ? [
        customerNavigation[0].items[0],
        customerNavigation[0].items[1],
        customerNavigation[0].items[2],
        customerNavigation[0].items[3],
      ]
    : [
        operationalNavigation[0].items[0],
        operationalNavigation[1].items[0],
        operationalNavigation[2].items[0],
        operationalNavigation[3].items[0],
      ];

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <aside className="sidebar" aria-label="Workspace navigation">
        <Link className="brand" href="/dashboard" aria-label="AgroOS home">
          <span className="brand-mark" aria-hidden="true"><Leaf size={19} /></span>
          <span>
            AgroOS
            <small>Farm operations</small>
          </span>
        </Link>

        <Link className="workspace-switcher" href="/dashboard/farms" aria-label={`Change workspace. ${organisationName}, ${farmName}`}>
          <span className="workspace-icon" aria-hidden="true">{initialsFor(farmName)}</span>
          <span>
            <small>{organisationName}</small>
            <strong>{farmName}</strong>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </Link>

        <nav aria-label={isCustomer ? "Customer navigation" : "Primary navigation"}>
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={active ? "active" : undefined}
                    key={item.href}
                    href={item.href}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="account">
          <span className="avatar" aria-hidden="true">{userInitials}</span>
          <div>
            <strong>{user.name}</strong>
            <small>{roleLabel(user.role)}</small>
          </div>
          <form action="/api/auth/logout" method="post">
            <button type="submit" aria-label="Sign out" title="Sign out">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <button
            type="button"
            className="command-search"
            aria-label="Search AgroOS and open commands"
            aria-keyshortcuts="Meta+K Control+K"
            onClick={() => window.dispatchEvent(new Event("agroos:command"))}
          >
            <Search size={18} aria-hidden="true" />
            <span>Search farms, crops, orders…</span>
            <kbd aria-hidden="true">⌘ K</kbd>
          </button>

          <div className="top-actions">
            <span className="environment-badge"><i aria-hidden="true" />Workspace online</span>
            <Link className="icon-button" aria-label="Open notifications" href="/dashboard/news">
              <Bell size={19} aria-hidden="true" />
              <i aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="content" id="main-content" tabIndex={-1}>{children}</main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={active ? "active" : undefined}>
              <Icon size={21} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={mobileNavigationOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setMobileNavigationOpen(true)}
        >
          <Menu size={21} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {mobileNavigationOpen ? (
        <div className="mobile-drawer-layer">
          <button className="mobile-drawer-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileNavigationOpen(false)} />
          <section ref={drawerRef} className="mobile-nav-drawer" id="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-label="All navigation">
            <header>
              <div>
                <strong>{organisationName}</strong>
                <span>{farmName}</span>
              </div>
              <button ref={drawerCloseRef} type="button" aria-label="Close navigation" onClick={() => setMobileNavigationOpen(false)}><X size={22} aria-hidden="true" /></button>
            </header>
            <nav aria-label="All destinations">
              {navigation.map((group) => (
                <div className="mobile-nav-group" key={group.label}>
                  <p>{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setMobileNavigationOpen(false)}>
                        <Icon size={20} aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
            <footer>
              <span className="avatar" aria-hidden="true">{userInitials}</span>
              <span><strong>{user.name}</strong><small>{roleLabel(user.role)}</small></span>
              <form action="/api/auth/logout" method="post"><button type="submit"><LogOut size={18} aria-hidden="true" /> Sign out</button></form>
            </footer>
          </section>
        </div>
      ) : null}

      <CommandPalette />
    </div>
  );
}
