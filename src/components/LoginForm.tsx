import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, User, Lock, Building } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { sampleUsers } from '@/lib/auth';

export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password.",
        variant: "destructive"
      });
      return;
    }

    const success = login(email, password);
    if (success) {
      toast({
        title: "Welcome to SCIB ERP",
        description: "Login successful!",
        variant: "default"
      });
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid email or password. Try demo123 as password.",
        variant: "destructive"
      });
    }
  };

  const handleQuickLogin = (userEmail: string) => {
    setEmail(userEmail);
    setPassword('demo123');
    setTimeout(() => {
      const success = login(userEmail, 'demo123');
      if (success) {
        toast({
          title: "Welcome to SCIB ERP",
          description: "Quick login successful!",
          variant: "default"
        });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and Header */}
        <div className="text-center text-white">
          <div className="flex justify-center mb-4">
            <div className="bg-white/20 p-4 rounded-full">
              <GraduationCap size={48} />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">SCIB ERP</h1>
          <p className="text-white/90">Educational Resource Planning System</p>
        </div>

        {/* Login Card */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-semibold">Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>

            {/* Quick Login Demo */}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Demo Accounts
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4">
                {sampleUsers.map((user) => (
                  <Button
                    key={user.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickLogin(user.email)}
                    className="text-xs"
                  >
                    {user.role}
                  </Button>
                ))}
              </div>
              
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Password: demo123
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Institution Info */}
        <Card className="border-0 bg-white/10 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5" />
              <div>
                <p className="font-medium">SCIB Academy</p>
                <p className="text-sm text-white/80">Springfield Campus</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};