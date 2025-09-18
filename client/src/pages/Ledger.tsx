import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight, Search, Building, CreditCard, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';
import { Account } from '@/types/expense';
import { getAccountHierarchy } from '@/api/accounts';

interface AccountItemProps {
  account: Account;
  level: number;
  searchTerm: string;
}

function AccountItem({ account, level, searchTerm }: AccountItemProps) {
  const [isOpen, setIsOpen] = useState(level < 2);
  const hasChildren = account.children && account.children.length > 0;

  const matchesSearch = searchTerm === '' ||
    account.name.toLowerCase().includes(searchTerm.toLowerCase());

  const hasMatchingChildren = account.children?.some(child =>
    child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.children?.some(grandChild =>
      grandChild.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (!matchesSearch && !hasMatchingChildren) {
    return null;
  }

  const getAccountIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'ASSET':
        return Building;
      case 'LIABILITY':
        return CreditCard;
      case 'INCOME':
        return TrendingUp;
      case 'EXPENSE':
        return TrendingDown;
      default:
        return Building;
    }
  };

  const getAccountColor = (type: string) => {
    switch (type.toUpperCase()) {
      case 'ASSET':
        return 'text-blue-600 bg-blue-100';
      case 'LIABILITY':
        return 'text-red-600 bg-red-100';
      case 'INCOME':
        return 'text-green-600 bg-green-100';
      case 'EXPENSE':
        return 'text-orange-600 bg-orange-100';
      case 'EQUITY':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const Icon = getAccountIcon(account.type);
  const colorClass = getAccountColor(account.type);

  return (
    <div className={cn('border-l-2 border-gray-200', level > 0 && 'ml-4')}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div className={cn(
            'flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer transition-colors',
            'border-b border-gray-100'
          )}>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {hasChildren && (
                  isOpen ?
                    <ChevronDown className="h-4 w-4 text-gray-400" /> :
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                )}
                <div className={cn('p-2 rounded-full', colorClass)}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div>
                <h3 className={cn(
                  'font-medium',
                  level === 0 ? 'text-lg' : level === 1 ? 'text-base' : 'text-sm'
                )}>
                  {account.name}
                </h3>
                <Badge variant="secondary" className="text-xs mt-1">
                  {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                </Badge>
              </div>
            </div>

            <div className="text-right">
              <div className={cn(
                'font-bold',
                account.type === 'ASSET' || account.type === 'INCOME' ? 'text-green-600' : 'text-red-600',
                level === 0 ? 'text-lg' : 'text-base'
              )}>
                ₹{account.balance.toLocaleString()}
              </div>
            </div>
          </div>
        </CollapsibleTrigger>

        {hasChildren && (
          <CollapsibleContent>
            <div className="pl-4">
              {account.children?.map((child) => (
                <AccountItem
                  key={child._id}
                  account={child}
                  level={level + 1}
                  searchTerm={searchTerm}
                />
              ))}
            </div>
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
}

export function Ledger() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  console.log('Ledger component rendered');

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      console.log('Loading accounts data...');
      setIsLoading(true);

      const accountsData = await getAccountHierarchy();
      setAccounts(accountsData.hierarchy);

      console.log('Accounts data loaded successfully');
    } catch (error: any) {
      console.error('Error loading accounts:', error.message);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load accounts. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-64"></div>
          </div>
        </div>

        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                    <div className="space-y-1">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ledger</h1>
          <p className="text-gray-600">Account-based view of your finances</p>
        </div>

        <Button
          variant="outline"
          onClick={loadAccounts}
          disabled={isLoading}
          className="gap-2"
        >
          <Search className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search accounts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Account Tree */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Chart of Accounts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-0">
            {accounts.map((account) => (
              <AccountItem
                key={account._id}
                account={account}
                level={0}
                searchTerm={searchTerm}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((account) => {
          const getAccountIcon = (type: string) => {
            switch (type.toUpperCase()) {
              case 'ASSET':
                return Building;
              case 'LIABILITY':
                return CreditCard;
              case 'INCOME':
                return TrendingUp;
              case 'EXPENSE':
                return TrendingDown;
              default:
                return Building;
            }
          };

          const getAccountColor = (type: string) => {
            switch (type.toUpperCase()) {
              case 'ASSET':
                return 'text-blue-600 bg-blue-100';
              case 'LIABILITY':
                return 'text-red-600 bg-red-100';
              case 'INCOME':
                return 'text-green-600 bg-green-100';
              case 'EXPENSE':
                return 'text-orange-600 bg-orange-100';
              case 'EQUITY':
                return 'text-purple-600 bg-purple-100';
              default:
                return 'text-gray-600 bg-gray-100';
            }
          };

          const Icon = getAccountIcon(account.type);
          const colorClass = getAccountColor(account.type);

          return (
            <Card key={account._id} className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {account.name}
                </CardTitle>
                <div className={cn('p-2 rounded-full', colorClass)}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className={cn(
                  'text-2xl font-bold',
                  account.type === 'ASSET' || account.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                )}>
                  ₹{account.balance.toLocaleString()}
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {account.children?.length || 0} sub-accounts
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}