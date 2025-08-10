import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, User, Lock, Building, Mail, Users, Globe, Phone } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/routes';

type FormMode = 'login' | 'signup';

export const LoginForm = () => {
  const [mode, setMode] = useState<FormMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'abs-admin' | 'institute' | 'teacher' | 'parent'>('parent');
  const [institution, setInstitution] = useState('');
  const [loginRole, setLoginRole] = useState<'staff' | 'parent'>('staff');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const { login, signup, parentLogin } = useAuth();
  const { language, setLanguage, t, speakText } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'login') {
      if (loginRole === 'parent') {
        if (!studentId || !phone) {
          toast({ title: t('error'), description: t('required'), variant: 'destructive' });
          return;
        }
        const result = await parentLogin(studentId, phone);
        if (result.success) {
          speakText(t('welcomeBack'));
          toast({ title: 'Edubloom', description: t('welcomeBack') });
        } else {
          toast({ title: t('error'), description: result.error || t('invalidCredentials'), variant: 'destructive' });
        }
      } else {
        if (!email || !password) {
          toast({ title: t('error'), description: t('required'), variant: 'destructive' });
          return;
        }
        const result = await login(email, password);
        if (result.success) {
          speakText(t('welcomeBack'));
          toast({ title: 'Edubloom', description: t('welcomeBack') });
        } else {
          toast({ title: t('error'), description: result.error || t('invalidCredentials'), variant: 'destructive' });
        }
      }
    } else {
      if (!name) {
        toast({ title: t('error'), description: t('required'), variant: 'destructive' });
        return;
      }

      if (role === 'parent' && !institution) {
        toast({ title: t('error'), description: t('required'), variant: 'destructive' });
        return;
      }

      const result = await signup({
        email,
        password,
        name,
        role,
        institutionId: role === 'parent' ? institution : undefined,
        institutionName: undefined,
      });
      if (result.success) {
        if (role === 'teacher') {
          navigate(routes.teacher.joinInstitution);
        } else if (role === 'institute') {
          navigate('/pending-approval');
          toast({
            title: t('signupSuccess'),
            description: 'Your institution request is pending approval.',
          });
        } else {
          navigate(routes[role].dashboard);
          speakText(t('welcomeBack'));
          toast({ title: 'Edubloom', description: t('welcomeBack') });
        }
      } else {
        toast({ title: t('error'), description: result.error || t('error'), variant: 'destructive' });
      }
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    speakText(newLanguage === 'en' ? t('languageChangedToEnglish') : t('languageChangedToTamil'));
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Language Selector */}
        <div className="flex justify-end">
          <div className="flex items-center gap-2 bg-white/10 rounded-lg p-2">
            <Globe className="h-4 w-4 text-white" />
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-20 h-8 bg-transparent border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">EN</SelectItem>
                <SelectItem value="ta">தமிழ்</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Logo and Header */}
        <div className="text-center text-white">
          <div className="flex justify-center mb-4">
            <div className="bg-white/20 p-4 rounded-full">
              <GraduationCap size={48} />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Edubloom</h1>
          <p className="text-white/90">
            {language === 'en' 
              ? 'Educational Resource Planning System'
              : 'கல்வி வள மேலாண்மை அமைப்பு'
            }
          </p>
        </div>

        {/* Login/Signup Card */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-semibold">
              {mode === 'login' 
                ? (language === 'en' ? 'Sign In' : 'உள்நுழைக')
                : (language === 'en' ? 'Create Account' : 'கணக்கை உருவாக்கு')
              }
            </CardTitle>
            <CardDescription>
              {mode === 'login' 
                ? (language === 'en' 
                    ? 'Enter your credentials to access the system'
                    : 'அமைப்பை அணுக உங்கள் விவரங்களை உள்ளிடவும்'
                  )
                : (language === 'en' 
                    ? 'Register for a new account'
                    : 'புதிய கணக்கிற்கு பதிவு செய்யவும்'
                  )
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-2">
                  <Label htmlFor="name">{t('name')}</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      placeholder={language === 'en' ? "Enter your full name" : "உங்கள் முழு பெயரை உள்ளிடவும்"}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>
              )}

                {mode === 'login' && (
                  <div className="space-y-2">
                    <Label htmlFor="loginRole">{t('loginAs') || 'Login As'}</Label>
                    <Select value={loginRole} onValueChange={(value: 'staff' | 'parent') => setLoginRole(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('selectRole') || 'Select role'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="parent">{t('parent')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {mode === 'login' && loginRole === 'parent' ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="studentId">{t('studentId') || 'Student ID'}</Label>
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="studentId"
                          type="text"
                          placeholder={t('studentId') || 'Enter student ID'}
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          className="pl-10"
                          autoComplete="off"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t('mobileNumber') || 'Mobile Number'}</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder={t('mobileNumber') || 'Enter mobile number'}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="pl-10"
                          autoComplete="tel"
                          required
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="email">{t('email')}</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder={language === 'en' ? "Enter your email" : "உங்கள் மின்னஞ்சலை உள்ளிடவும்"}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10"
                          autoComplete="email"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">{t('password')}</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder={language === 'en' ? "Enter your password" : "உங்கள் கடவுச்சொல்லை உள்ளிடவும்"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10"
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                          required
                        />
                        <button
                          type="button"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {mode === 'login' && (
                        <Button
                          type="button"
                          variant="link"
                          className="px-0 h-auto text-xs"
                          onClick={() => toast({ title: 'Edubloom', description: 'Password reset coming soon.' })}
                        >
                          {t('forgotPassword') || 'Forgot password?'}
                        </Button>
                      )}
                    </div>
                  </>
                )}

              {mode === 'signup' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="role">{t('role')}</Label>
                    <Select value={role} onValueChange={(value: 'abs-admin' | 'teacher' | 'parent' | 'institute') => setRole(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder={language === 'en' ? "Select your role" : "உங்கள் பங்கைத் தேர்ந்தெடுக்கவும்"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="teacher">{t('teacher')}</SelectItem>
                        <SelectItem value="parent">{t('parent')}</SelectItem>
                        <SelectItem value="institute">Institute</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {role === 'parent' && (
                    <div className="space-y-2">
                      <Label htmlFor="institution">{t('institution')}</Label>
                      <div className="relative">
                        <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="institution"
                          type="text"
                          placeholder={language === 'en' ? 'Enter your institution' : 'உங்கள் நிறுவனத்தை உள்ளிடவும்'}
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          className="pl-10"
                          autoComplete="organization"
                          required
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={
                  mode === 'login'
                    ? (loginRole === 'parent' ? !studentId || !phone : !email || !password)
                    : !name || !password || (role === 'parent' && !institution)
                }
              >
                {mode === 'login' 
                  ? (language === 'en' ? 'Sign In' : 'உள்நுழைக')
                  : (language === 'en' ? 'Create Account' : 'கணக்கை உருவாக்கு')
                }
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setEmail('');
                  setPassword('');
                  setName('');
                }}
                className="text-sm"
              >
                {mode === 'login' 
                  ? (language === 'en' 
                      ? "Don't have an account? Sign up"
                      : "கணக்கு இல்லையா? பதிவு செய்யவும்"
                    )
                  : (language === 'en' 
                      ? "Already have an account? Sign in"
                      : "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்"
                    )
                }
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
