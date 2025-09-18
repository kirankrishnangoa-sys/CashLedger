import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Camera, CreditCard, Banknote, Smartphone, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Expense } from '@/types/expense';

const expenseSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  category: z.string().min(1, 'Category is required'),
  paymentMethod: z.enum(['cash', 'card', 'upi', 'bank-transfer']),
  date: z.date(),
  description: z.string().min(1, 'Description is required'),
  counterparty: z.string().optional(),
  type: z.enum(['income', 'expense'])
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  onSubmit: (data: ExpenseFormData) => void;
  initialData?: Partial<Expense>;
  categories: Array<{ _id: string; name: string; type: 'income' | 'expense' }>;
  isLoading?: boolean;
}

const paymentMethods = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'card', label: 'Card', icon: CreditCard },
  { value: 'upi', label: 'UPI', icon: Smartphone },
  { value: 'bank-transfer', label: 'Bank Transfer', icon: Building2 }
];

export function ExpenseForm({ onSubmit, initialData, categories, isLoading }: ExpenseFormProps) {
  const [selectedType, setSelectedType] = useState<'income' | 'expense'>(initialData?.type || 'expense');
  const [date, setDate] = useState<Date>(initialData?.date ? new Date(initialData.date) : new Date());

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      category: initialData?.category || '',
      paymentMethod: initialData?.paymentMethod || 'cash',
      date: initialData?.date ? new Date(initialData.date) : new Date(),
      description: initialData?.description || '',
      counterparty: initialData?.counterparty || '',
      type: initialData?.type || 'expense'
    }
  });

  const watchedPaymentMethod = watch('paymentMethod');
  const filteredCategories = categories.filter(cat => cat.type === selectedType);

  const handleTypeChange = (type: 'income' | 'expense') => {
    console.log('Changing expense type to:', type);
    setSelectedType(type);
    setValue('type', type);
    setValue('category', ''); // Reset category when type changes
  };

  const handleFormSubmit = (data: ExpenseFormData) => {
    console.log('Submitting expense form:', data);
    onSubmit({ ...data, date });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold text-center">
          {initialData ? 'Edit Entry' : 'Add New Entry'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Type Selection */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant={selectedType === 'income' ? 'default' : 'outline'}
            className={cn(
              'flex-1 h-12 text-lg font-medium transition-all',
              selectedType === 'income' 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'hover:bg-green-50 hover:text-green-600 hover:border-green-300'
            )}
            onClick={() => handleTypeChange('income')}
          >
            + Income
          </Button>
          <Button
            type="button"
            variant={selectedType === 'expense' ? 'default' : 'outline'}
            className={cn(
              'flex-1 h-12 text-lg font-medium transition-all',
              selectedType === 'expense' 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'hover:bg-red-50 hover:text-red-600 hover:border-red-300'
            )}
            onClick={() => handleTypeChange('expense')}
          >
            - Expense
          </Button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-lg font-medium">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-2xl font-bold text-gray-500">₹</span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                className="pl-8 h-14 text-2xl font-bold text-center border-2 focus:border-blue-500"
                {...register('amount', { valueAsNumber: true })}
              />
            </div>
            {errors.amount && (
              <p className="text-red-500 text-sm">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-lg font-medium">Category</Label>
            <Select onValueChange={(value) => setValue('category', value)}>
              <SelectTrigger className="h-12 text-lg">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category) => (
                  <SelectItem key={category._id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-red-500 text-sm">{errors.category.message}</p>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label className="text-lg font-medium">Payment Method</Label>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <Button
                    key={method.value}
                    type="button"
                    variant={watchedPaymentMethod === method.value ? 'default' : 'outline'}
                    className="h-12 justify-start gap-2"
                    onClick={() => setValue('paymentMethod', method.value as any)}
                  >
                    <Icon className="h-5 w-5" />
                    {method.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label className="text-lg font-medium">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full h-12 justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-white" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(newDate) => {
                    if (newDate) {
                      setDate(newDate);
                      setValue('date', newDate);
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-lg font-medium">Description</Label>
            <Textarea
              id="description"
              placeholder="What was this for?"
              className="min-h-[80px] resize-none"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-red-500 text-sm">{errors.description.message}</p>
            )}
          </div>

          {/* Counterparty */}
          <div className="space-y-2">
            <Label htmlFor="counterparty" className="text-lg font-medium">Counterparty (Optional)</Label>
            <Input
              id="counterparty"
              placeholder="e.g., Starbucks, ABC Company"
              className="h-12"
              {...register('counterparty')}
            />
          </div>

          {/* Receipt Photo */}
          <div className="space-y-2">
            <Label className="text-lg font-medium">Receipt Photo (Optional)</Label>
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 justify-center gap-2 border-dashed"
            >
              <Camera className="h-5 w-5" />
              Add Receipt Photo
            </Button>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className={cn(
              'w-full h-14 text-lg font-semibold transition-all',
              selectedType === 'income' 
                ? 'bg-green-500 hover:bg-green-600' 
                : 'bg-red-500 hover:bg-red-600'
            )}
          >
            {isLoading ? 'Saving...' : initialData ? 'Update Entry' : 'Add Entry'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}