import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  BookOpen, 
  BarChart3, 
  Settings, 
  Home,
  Calculator
} from 'lucide-react';

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'Overview and quick actions'
  },
  {
    name: 'Cash Book',
    href: '/cashbook',
    icon: BookOpen,
    description: 'Daily expense tracking'
  },
  {
    name: 'Ledger',
    href: '/ledger',
    icon: Calculator,
    description: 'Account-based view'
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: BarChart3,
    description: 'Analytics and insights'
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'App preferences'
  }
];

export function Navigation() {
  console.log('Navigation component rendered');

  return (
    <nav className="space-y-2">
      {navigation.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                'hover:bg-white/10 hover:text-white',
                isActive
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-white/70'
              )
            }
          >
            <Icon className="h-5 w-5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium">{item.name}</div>
              <div className="text-xs text-white/60 truncate">
                {item.description}
              </div>
            </div>
          </NavLink>
        );
      })}
    </nav>
  );
}