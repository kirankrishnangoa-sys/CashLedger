import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight, Search, Building, CreditCard, TrendingUp, TrendingDown, User, Calendar, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';
import { Account } from '@/types/expense';
import { getAccountHierarchy, getAccountHierarchyWithTransactions } from '@/api/accounts';

interface AccountItemProps {
  account: Account;
  level: number;
  searchTerm: string;
  showTransactions?: boolean;
}

function AccountItem({ account, level, searchTerm, showTransactions = false }: AccountItemProps) {
  const [isOpen, setIsOpen] = useState(level < 2);
  const hasChildren = account.children && account.children.length > 0;
  const hasTransactions = showTransactions && account.transactions && account.transactions.length > 0;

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
                {(hasChildren || hasTransactions) && (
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
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                  </Badge>
                  {hasTransactions && (
                    <Badge variant="outline" className="text-xs">
                      {account.transactions?.length} transactions
                    </Badge>
                  )}
                </div>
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

        {(hasChildren || hasTransactions) && (
          <CollapsibleContent>
            <div className="pl-4">
              {/* Display transactions if available */}
              {hasTransactions && (
                <div className="space-y-2 mb-4">
                  <div className="text-sm font-medium text-gray-600 px-3 py-2 bg-gray-50">
                    Recent Transactions
                  </div>
                  {account.transactions?.slice(0, 5).map((transaction) => (
                    <div key={transaction._id} className="border border-gray-200 rounded-lg p-3 bg-white">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                            <span className="text-sm font-medium">{transaction.description}</span>
                            <Badge
                              variant={transaction.type === 'income' ? 'default' : 'destructive'}
                              className="text-xs"
                            >
                              {transaction.type}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            {transaction.counterparty && (
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                <span className="font-medium">{transaction.counterparty}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(transaction.date).toLocaleDateString()}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {transaction.paymentMethod}
                            </Badge>
                          </div>
                        </div>

                        <div className={cn(
                          'text-right',
                          transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                        )}>
                          <div className="font-bold">
                            {transaction.type === 'expense' ? '-' : '+'}₹{transaction.amount.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {account.transactions && account.transactions.length > 5 && (
                    <div className="text-xs text-gray-500 text-center py-2">
                      ... and {account.transactions.length - 5} more transactions
                    </div>
                  )}
                </div>
              )}

              {/* Display child accounts */}
              {hasChildren && (
                <div className="space-y-0">
                  {account.children?.map((child) => (
                    <AccountItem
                      key={child._id}
                      account={child}
                      level={level + 1}
                      searchTerm={searchTerm}
                      showTransactions={showTransactions}
                    />
                  ))}
                </div>
              )}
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
  const [showTransactions, setShowTransactions] = useState(true);
  const { toast } = useToast();

  console.log('Ledger component rendered, showTransactions:', showTransactions);

  const loadAccounts = async (withTransactions?: boolean) => {
    const shouldIncludeTransactions = withTransactions !== undefined ? withTransactions : showTransactions;
    try {
      console.log('🔄 Loading accounts data...', shouldIncludeTransactions ? 'with transactions' : 'without transactions');
      console.log('🔄 Function parameter withTransactions:', withTransactions);
      console.log('🔄 Current state showTransactions:', showTransactions);
      console.log('🔄 Final decision shouldIncludeTransactions:', shouldIncludeTransactions);

      setIsLoading(true);

      const accountsData = shouldIncludeTransactions
        ? await getAccountHierarchyWithTransactions()
        : await getAccountHierarchy();
      setAccounts(accountsData.hierarchy);

      console.log('✅ Accounts data loaded successfully');
    } catch (error: any) {
      console.error('❌ Error loading accounts:', error.message);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load accounts. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log('🎯 Initial useEffect triggered');
    loadAccounts(true); // Initial load with transactions
  }, []);

  useEffect(() => {
    console.log('🎯 showTransactions useEffect triggered, showTransactions:', showTransactions);
    loadAccounts(showTransactions);
  }, [showTransactions]);

  const handleToggleTransactions = () => {
    console.log('🎯 Toggle button clicked, current showTransactions:', showTransactions);
    setShowTransactions(!showTransactions);
    console.log('🎯 Toggle button clicked, new showTransactions:', !showTransactions);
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
          <p className="text-gray-600">Detailed view of accounts with transaction history and counterparty details</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={showTransactions ? "default" : "outline"}
            onClick={handleToggleTransactions}
            disabled={isLoading}
            className="gap-2"
          >
            <User className="h-4 w-4" />
            {showTransactions ? 'Hide Transactions' : 'Show Transactions'}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              console.log('🔄 Refresh button clicked, showTransactions:', showTransactions);
              loadAccounts(showTransactions);
            }}
            disabled={isLoading}
            className="gap-2"
          >
            <Search className="h-4 w-4" />
            Refresh
          </Button>
        </div>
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
          <CardTitle>
            {showTransactions ? 'Accounts with Transaction Details' : 'Chart of Accounts'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-0">
            {accounts.map((account) => (
              <AccountItem
                key={account._id}
                account={account}
                level={0}
                searchTerm={searchTerm}
                showTransactions={showTransactions}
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