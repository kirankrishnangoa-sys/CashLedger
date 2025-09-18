import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import { ExpenseForm } from '@/components/expense/ExpenseForm';
import { ExpenseList } from '@/components/expense/ExpenseList';
import { QuickStats } from '@/components/expense/QuickStats';
import { ExpenseChart } from '@/components/charts/ExpenseChart';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '@/api/expenses';
import { getCategories } from '@/api/categories';
import { getReports } from '@/api/reports';
import { useToast } from '@/hooks/useToast';
import { Expense, Category, Report } from '@/types/expense';

export function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const { toast } = useToast();

  console.log('Dashboard component rendered');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      console.log('Loading dashboard data...');
      setIsLoading(true);
      
      const [expensesData, categoriesData, reportData] = await Promise.all([
        getExpenses(),
        getCategories(),
        getReports()
      ]);

      setExpenses(expensesData.expenses);
      setCategories(categoriesData.categories);
      setReport(reportData.report);
      
      console.log('Dashboard data loaded successfully');
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateExpense = async (data: any) => {
    try {
      console.log('Creating new expense:', data);
      const response = await createExpense(data);
      setExpenses(prev => [response.expense, ...prev]);
      setIsFormOpen(false);
      toast({
        title: 'Success',
        description: response.message
      });
      // Reload reports to get updated stats
      const reportData = await getReports();
      setReport(reportData.report);
    } catch (error: any) {
      console.error('Error creating expense:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleUpdateExpense = async (data: any) => {
    if (!editingExpense) return;
    
    try {
      console.log('Updating expense:', editingExpense._id, data);
      const response = await updateExpense(editingExpense._id, data);
      setExpenses(prev => 
        prev.map(exp => exp._id === editingExpense._id ? response.expense : exp)
      );
      setEditingExpense(null);
      setIsFormOpen(false);
      toast({
        title: 'Success',
        description: response.message
      });
      // Reload reports to get updated stats
      const reportData = await getReports();
      setReport(reportData.report);
    } catch (error: any) {
      console.error('Error updating expense:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      console.log('Deleting expense:', id);
      await deleteExpense(id);
      setExpenses(prev => prev.filter(exp => exp._id !== id));
      toast({
        title: 'Success',
        description: 'Entry deleted successfully'
      });
      // Reload reports to get updated stats
      const reportData = await getReports();
      setReport(reportData.report);
    } catch (error: any) {
      console.error('Error deleting expense:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleEditExpense = (expense: Expense) => {
    console.log('Editing expense:', expense._id);
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (expense.counterparty?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    
    const matchesCategory = filterCategory === 'all' || expense.category === filterCategory;
    const matchesType = filterType === 'all' || expense.type === filterType;
    
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cash Book</h1>
          <p className="text-gray-600">Track your daily expenses and income</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          <Dialog open={isFormOpen} onOpenChange={(open) => {
            setIsFormOpen(open);
            if (!open) {
              setEditingExpense(null);
            }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4" />
                Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
              <DialogHeader>
                <DialogTitle>
                  {editingExpense ? 'Edit Entry' : 'Add New Entry'}
                </DialogTitle>
              </DialogHeader>
              <ExpenseForm
                onSubmit={editingExpense ? handleUpdateExpense : handleCreateExpense}
                initialData={editingExpense || undefined}
                categories={categories}
                isLoading={isLoading}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <QuickStats
        totalIncome={report?.totalIncome || 0}
        totalExpenses={report?.totalExpenses || 0}
        netCashFlow={report?.netCashFlow || 0}
        isLoading={isLoading}
      />

      {/* Charts */}
      {report && (
        <ExpenseChart
          categoryData={report.categoryBreakdown}
          trendData={report.monthlyTrends}
          isLoading={isLoading}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 bg-white/90 backdrop-blur-sm rounded-lg border-0 shadow-lg">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search entries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category._id} value={category.name}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Expense List */}
      <ExpenseList
        expenses={filteredExpenses}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
        isLoading={isLoading}
      />
    </div>
  );
}