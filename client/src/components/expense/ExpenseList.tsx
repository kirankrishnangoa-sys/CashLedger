import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Receipt, CreditCard, Banknote, Smartphone, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Expense } from '@/types/expense';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

const paymentMethodIcons = {
  cash: Banknote,
  card: CreditCard,
  upi: Smartphone,
  'bank-transfer': Building2
};

export function ExpenseList({ expenses, onEdit, onDelete, isLoading }: ExpenseListProps) {
  console.log('Rendering expense list with', expenses.length, 'expenses');

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-20"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="p-8 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">No entries yet</h3>
          <p className="text-gray-600">Start tracking your finances by adding your first entry!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map((expense) => {
        const PaymentIcon = paymentMethodIcons[expense.paymentMethod];
        const isIncome = expense.type === 'income';
        
        return (
          <Card key={expense._id} className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200 group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <PaymentIcon className="h-4 w-4 text-gray-500" />
                      {expense.receiptImage && (
                        <Receipt className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                    <Badge 
                      variant="secondary" 
                      className={cn(
                        'text-xs font-medium',
                        isIncome ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      )}
                    >
                      {expense.category}
                    </Badge>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 truncate">
                    {expense.description}
                  </h3>
                  
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                    <span>{format(new Date(expense.date), 'MMM dd, yyyy')}</span>
                    {expense.counterparty && (
                      <>
                        <span>•</span>
                        <span className="truncate">{expense.counterparty}</span>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3 ml-4">
                  <div className="text-right">
                    <div className={cn(
                      'text-lg font-bold',
                      isIncome ? 'text-green-600' : 'text-red-600'
                    )}>
                      {isIncome ? '+' : '-'}₹{expense.amount.toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(expense)}
                      className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(expense._id)}
                      className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}