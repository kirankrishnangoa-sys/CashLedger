import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Bell, 
  Palette, 
  Download, 
  Upload, 
  Trash2, 
  Lock,
  Globe,
  Database,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [currency, setCurrency] = useState('INR');
  const [sessionTimeout, setSessionTimeout] = useState('15');
  const { toast } = useToast();

  console.log('Settings component rendered');

  const handleSaveSettings = () => {
    console.log('Saving settings...');
    toast({
      title: 'Settings Saved',
      description: 'Your preferences have been updated successfully.'
    });
  };

  const handleExportData = () => {
    console.log('Exporting data...');
    toast({
      title: 'Export Started',
      description: 'Your data is being prepared for download.'
    });
  };

  const handleImportData = () => {
    console.log('Importing data...');
    toast({
      title: 'Import Started',
      description: 'Please select a file to import your data.'
    });
  };

  const handleDeleteAllData = () => {
    console.log('Delete all data requested');
    toast({
      title: 'Confirmation Required',
      description: 'This action cannot be undone. Please confirm to delete all data.',
      variant: 'destructive'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your app preferences and security</p>
      </div>

      {/* Security Settings */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Security & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-medium">Biometric Authentication</Label>
              <p className="text-sm text-gray-600">Use fingerprint or face recognition to unlock the app</p>
            </div>
            <Switch
              checked={biometric}
              onCheckedChange={setBiometric}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-base font-medium">Session Timeout</Label>
            <p className="text-sm text-gray-600">Automatically lock the app after inactivity</p>
            <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 minute</SelectItem>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-base font-medium">Change PIN</Label>
            <p className="text-sm text-gray-600">Update your security PIN</p>
            <Button variant="outline" className="gap-2">
              <Lock className="h-4 w-4" />
              Change PIN
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* App Preferences */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-purple-600" />
            App Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-medium">Theme</Label>
              <p className="text-sm text-gray-600">Choose your preferred app theme</p>
            </div>
            <ThemeToggle />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-base font-medium">Currency</Label>
            <p className="text-sm text-gray-600">Select your default currency</p>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INR">₹ Indian Rupee (INR)</SelectItem>
                <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
                <SelectItem value="EUR">€ Euro (EUR)</SelectItem>
                <SelectItem value="GBP">£ British Pound (GBP)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-medium">Push Notifications</Label>
              <p className="text-sm text-gray-600">Receive reminders and updates</p>
            </div>
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-green-600" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-medium">Automatic Backup</Label>
              <p className="text-sm text-gray-600">Automatically backup your data to the cloud</p>
            </div>
            <Switch
              checked={autoBackup}
              onCheckedChange={setAutoBackup}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">Export Data</Label>
              <p className="text-sm text-gray-600 mb-3">Download your data as CSV or PDF</p>
              <Button variant="outline" onClick={handleExportData} className="gap-2">
                <Download className="h-4 w-4" />
                Export All Data
              </Button>
            </div>

            <div>
              <Label className="text-base font-medium">Import Data</Label>
              <p className="text-sm text-gray-600 mb-3">Import data from a backup file</p>
              <Button variant="outline" onClick={handleImportData} className="gap-2">
                <Upload className="h-4 w-4" />
                Import Data
              </Button>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Danger Zone
            </Label>
            <p className="text-sm text-gray-600">Permanently delete all your data</p>
            <Button 
              variant="destructive" 
              onClick={handleDeleteAllData}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete All Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* App Information */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-600" />
            App Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-medium">Version</span>
            <Badge variant="secondary">1.0.0</Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="font-medium">Last Backup</span>
            <span className="text-sm text-gray-600">2 hours ago</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="font-medium">Storage Used</span>
            <span className="text-sm text-gray-600">2.4 MB</span>
          </div>

          <Separator />

          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start">
              Privacy Policy
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Terms of Service
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Contact Support
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="gap-2 bg-blue-600 hover:bg-blue-700">
          Save Settings
        </Button>
      </div>
    </div>
  );
}