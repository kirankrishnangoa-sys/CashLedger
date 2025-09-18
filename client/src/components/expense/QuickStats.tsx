import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickStatsProps {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  isLoading?: boolean;
}

export function QuickStats({ totalIncome, totalExpenses, netCashFlow, isLoading }: QuickStatsProps) {
  console.log('Rendering quick stats:', { totalIncome, totalExpenses, netCashFlow });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-8 bg-gray-200 rounded w-24"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Income',
      value: totalIncome,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      prefix: '+₹'
    },
    {
      title: 'Total Expenses',
      value: totalExpenses,
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      prefix: '-₹'
    },
    {
      title: 'Net Cash Flow',
      value: netCashFlow,
      icon: netCashFlow >= 0 ? DollarSign : PiggyBank,
      color: netCashFlow >= 0 ? 'text-blue-600' : 'text-orange-600',
      bgColor: netCashFlow >= 0 ? 'bg-blue-100' : 'bg-orange-100',
      prefix: netCashFlow >= 0 ? '+₹' : '-₹'
    },
    {
      title: 'Savings Rate',
      value: totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 100) : 0,
      icon: PiggyBank,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      prefix: '',
      suffix: '%'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        const displayValue = stat.suffix ? stat.value : Math.abs(stat.value);
        
        return (
          <Card key={index} className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={cn('p-2 rounded-full', stat.bgColor)}>
                <Icon className={cn('h-4 w-4', stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={cn('text-2xl font-bold', stat.color)}>
                {stat.prefix}{displayValue.toLocaleString()}{stat.suffix}
              </div>
              {index === 2 && (
                <p className="text-xs text-gray-600 mt-1">
                  {netCashFlow >= 0 ? 'Positive cash flow' : 'Negative cash flow'}
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}