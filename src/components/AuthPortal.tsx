import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GraduationCap, User, Lock, Mail, Globe, Phone, Loader2, Building } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { toast } from '@/hooks/use-toast'
import { useNavigate } from 'react-router-dom'
import { routes } from '@/routes'
import { LoadingScreen } from '@/components/LoadingScreen'
import aboutData from '@/data/about'

type Mode = 'signin' | 'signup'
type SignupRole = 'institute' | 'abs-admin'

const AuthPortal: React.FC = () => {
  const [mode, setMode] = useState<Mode>('signin')
  const [loginRole, setLoginRole] = useState<'parent' | 'institute' | 'admin'>('institute')
  const ALLOW_ADMIN_AUTH = (import.meta as any).env?.VITE_ALLOW_ADMIN_AUTH === 'true'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [institutionName, setInstitutionName] = useState('')
  const [role, setRole] = useState<SignupRole>('institute')

  const [studentId, setStudentId] = useState('')
  const [parentPhone, setParentPhone] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showBlockingLoading, setShowBlockingLoading] = useState(false)

  const { login, signup, parentLogin, user, logout, resetPassword } = useAuth()
  const { language, setLanguage, t, speakText } = useLanguage()
  const navigate = useNavigate()

  const emailError = useMemo(() => {
    if (!email) return ''
    return /.+@.+\..+/.test(email) ? '' : (t('invalidEmail') || 'Enter a valid email')
  }, [email, t])
  const passwordError = useMemo(() => {
    if (!password) return ''
    return password.length >= 6 ? '' : (t('weakPassword') || 'At least 6 characters')
  }, [password, t])
  const parentPhoneError = useMemo(() => {
    if (!parentPhone) return ''
    return /^[0-9]{6,15}$/.test(parentPhone) ? '' : (t('invalidPhone') || 'Enter a valid phone')
  }, [parentPhone, t])

  const resetForm = () => {
    setEmail(''); setPassword(''); setShowPassword(false)
    setName(''); setInstitutionName(''); setRole('institute')
    setLoginRole('institute'); setStudentId(''); setParentPhone('')
  }

  const submitDisabled = useMemo(() => {
    if (mode === 'signin') {
      if (loginRole === 'parent') return !studentId || !parentPhone || !!parentPhoneError
      return !email || !password || !!emailError || !!passwordError
    }
    const baseInvalid = !name || !email || !password || !!emailError || !!passwordError
    // For institute signup, also require institution name
    if (role === 'institute') {
      return baseInvalid || !institutionName.trim()
    }
    return baseInvalid
  }, [mode, loginRole, studentId, parentPhone, parentPhoneError, email, password, emailError, passwordError, name, role, institutionName])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'signin') {
      if (loginRole === 'parent') {
        if (!studentId || !parentPhone || parentPhoneError) {
          toast({ title: t('error'), description: t('required'), variant: 'destructive' }); return
        }
        setIsSubmitting(true)
        setShowBlockingLoading(true)
        try {
          const r = await parentLogin(studentId, parentPhone)
          if (r.success) {
            speakText(t('welcomeBack'))
            toast({ title: t('success'), description: t('welcomeBack') })
          } else {
            toast({ title: t('error'), description: r.error || t('invalidCredentials'), variant: 'destructive' })
          }
        } finally {
          setIsSubmitting(false)
          setShowBlockingLoading(false)
        }
      } else {
        if (!email || !password || emailError || passwordError) {
          toast({ title: t('error'), description: t('required'), variant: 'destructive' }); return
        }
        setIsSubmitting(true)
        setShowBlockingLoading(true)
        try {
          const r = await login(email, password)
          if (!r.success) {
            toast({ title: t('error'), description: r.error || t('invalidCredentials'), variant: 'destructive' })
            return
          }
          const resolvedRole = r.role || user?.role
          const allowedBySelection: Record<'institute' | 'parent' | 'admin', Array<'abs-admin' | 'institute' | 'parent'>> = {
            institute: ['institute'],
            parent: ['parent'],
            admin: ['abs-admin'],
          }
          if (resolvedRole && !allowedBySelection[loginRole].includes(resolvedRole)) {
            const roleLabel = resolvedRole.replace('-', ' ')
            toast({ title: t('error'), description: `This account is ${roleLabel}. Choose the correct sign-in tab.`, variant: 'destructive' })
            await logout()
            resetForm()
            return
          }
          speakText(t('welcomeBack'))
          toast({ title: t('success'), description: t('welcomeBack') })
        } finally {
          setIsSubmitting(false)
          setShowBlockingLoading(false)
        }
      }
    } else {
      // Validate required fields
      if (!name || !email || !password || emailError || passwordError) {
        toast({ title: t('error'), description: t('required'), variant: 'destructive' }); return
      }
      
      // For institute signup, require institution name
      if (role === 'institute' && !institutionName.trim()) {
        toast({ title: t('error'), description: 'Institution name is required', variant: 'destructive' }); return
      }
      
      setIsSubmitting(true)
      try {
        const r = await signup({ 
          email, 
          password, 
          name, 
          role, 
          institutionId: undefined, 
          institutionName: role === 'institute' ? institutionName.trim() : undefined 
        })
        if (r.success) {
          if (role === 'institute') {
            navigate('/pending-approval')
            toast({ title: t('signupSuccess'), description: 'Your institution request is pending approval.' })
          } else {
            navigate(routes[role].dashboard)
            speakText(t('welcomeBack'))
            toast({ title: t('success'), description: t('welcomeBack') })
          }
        } else {
          toast({ title: t('error'), description: r.error || t('error'), variant: 'destructive' })
        }
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  const handleLanguageChange = (lng: string) => {
    setLanguage(lng)
    speakText(lng === 'en' ? t('languageChangedToEnglish') : t('languageChangedToTamil'))
  }

  if (showBlockingLoading) {
    const signingText = language === 'en' ? 'Signing you in…' : 'உங்களை உள்நுழைக்கிறது…'
    return <LoadingScreen label={signingText} />
  }

  return (
    <div className="safe-area-top min-h-[100svh] bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-end">
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-2">
            <Globe className="h-4 w-4 text-foreground" />
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-20 h-8 bg-transparent border-border text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">EN</SelectItem>
                <SelectItem value="ta">தமிழ்</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="text-center text-foreground">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <img
                src="/logo.png"
                alt="App Logo"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/logo.jpg';
                }}
                className="h-16 md:h-20 w-auto object-contain"
              />
              <span className="absolute -inset-2 rounded-xl bg-primary/10 blur-lg" aria-hidden />
            </div>
          </div>
          {/* App name removed; keep centralized byline */}
          <p className="text-sm text-muted-foreground mb-2">{(language === 'ta' ? aboutData.bylineTa : aboutData.byline) || aboutData.byline}</p>
          <p className="text-foreground/80">{language === 'en' ? 'Educational Resource Planning system for specially abled children' : 'சிறப்பு திறன் கொண்ட குழந்தைகளுக்கான கல்வி வள மேலாண்மை அமைப்பு'}</p>
        </div>
        <Card className="border-0 shadow-xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-semibold">{language === 'en' ? 'Welcome' : 'வணக்கம்'}</CardTitle>
            <CardDescription>{language === 'en' ? 'Sign in or create your account' : 'உள்நுழையவோ புதிய கணக்கை உருவாக்கவோ செய்யவும்'}</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={(v) => { setMode(v as Mode); resetForm() }}>
              <TabsList>
                <TabsTrigger value="signin">{language === 'en' ? 'Sign In' : 'உள்நுழைக'}</TabsTrigger>
                <TabsTrigger value="signup">{language === 'en' ? 'Sign Up' : 'பதிவு'}</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button type="button" variant={loginRole === 'institute' ? 'default' : 'outline'} onClick={() => setLoginRole('institute')} className="flex-1" disabled={isSubmitting}>{language === 'en' ? 'Institution' : 'நிறுவனம்'}</Button>
                    <Button type="button" variant={loginRole === 'parent' ? 'default' : 'outline'} onClick={() => setLoginRole('parent')} className="flex-1" disabled={isSubmitting}>{t('parent')}</Button>
                    {ALLOW_ADMIN_AUTH && (
                      <Button type="button" variant={loginRole === 'admin' ? 'default' : 'outline'} onClick={() => setLoginRole('admin')} className="flex-1" disabled={isSubmitting}>Admin</Button>
                    )}
                  </div>
                  {loginRole === 'parent' ? (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="studentId">{t('studentId') || 'Student ID'}</Label>
                        <div className="relative">
                          <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="studentId" type="text" placeholder={t('studentId') || 'Enter student ID'} value={studentId} onChange={(e) => setStudentId(e.target.value)} className="pl-10" required disabled={isSubmitting} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="parentPhone">{t('parentPhone') || 'Parent Phone'}</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="parentPhone" type="tel" placeholder={t('parentPhone') || 'Enter parent phone'} value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} className="pl-10" required disabled={isSubmitting} />
                        </div>
                        {parentPhoneError && <p className="text-xs text-destructive">{parentPhoneError}</p>}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="email">{t('email')}</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="email" type="email" placeholder={loginRole === 'institute' ? (language === 'en' ? 'Institution email' : 'நிறுவன மின்னஞ்சல்') : (language === 'en' ? 'Enter your email' : 'உங்கள் மின்னஞ்சலை உள்ளிடவும்')} value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" autoComplete="email" required aria-invalid={!!emailError} disabled={isSubmitting} />
                        </div>
                        {emailError && <p className="text-xs text-destructive">{emailError}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">{t('password')}</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="password" type={showPassword ? 'text' : 'password'} placeholder={language === 'en' ? 'Enter your password' : 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்'} value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-16" autoComplete="current-password" required aria-invalid={!!passwordError} disabled={isSubmitting} />
                          <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
                        </div>
                        {passwordError && <p className="text-xs text-destructive">{passwordError}</p>}
                        <Button
                          type="button"
                          variant="link"
                          className="px-0 h-auto text-xs"
                          onClick={async () => {
                            if (!email) {
                              toast({ title: t('error'), description: t('enterYourEmail') || 'Please enter your email first', variant: 'destructive' });
                              return;
                            }
                            if (/.+@.+\..+/.test(email) === false) {
                              toast({ title: t('error'), description: t('invalidEmail') || 'Enter a valid email', variant: 'destructive' });
                              return;
                            }
                            try {
                              const r = await resetPassword(email);
                              if (r.success) {
                                toast({ title: t('success'), description: t('passwordResetEmailSent') || 'Password reset email sent. Please check your inbox.' });
                              } else {
                                toast({ title: t('error'), description: t('passwordResetEmailFailed') || r.error || 'Failed to send password reset email', variant: 'destructive' });
                              }
                            } catch (e) {
                              toast({ title: t('error'), description: t('passwordResetEmailFailed') || 'Failed to send password reset email', variant: 'destructive' });
                            }
                          }}
                          disabled={isSubmitting}
                        >
                          {t('forgotPassword') || 'Forgot password?'}
                        </Button>
                      </div>
                    </>
                  )}
                  <Button type="submit" className="w-full" disabled={submitDisabled || isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {language === 'en' ? 'Continue' : 'தொடரவும்'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('name')}</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="name" type="text" placeholder={language === 'en' ? 'Enter your full name' : 'உங்கள் முழு பெயரை உள்ளிடவும்'} value={name} onChange={(e) => setName(e.target.value)} className="pl-10" autoComplete="name" required disabled={isSubmitting} />
                    </div>
                  </div>
                  {role === 'institute' && (
                    <div className="space-y-2">
                      <Label htmlFor="institution-name">{language === 'en' ? 'Institution Name' : 'நிறுவனத்தின் பெயர்'}</Label>
                      <div className="relative">
                        <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="institution-name" 
                          type="text" 
                          placeholder={language === 'en' ? 'Enter your institution name' : 'உங்கள் நிறுவனத்தின் பெயரை உள்ளிடவும்'} 
                          value={institutionName} 
                          onChange={(e) => setInstitutionName(e.target.value)} 
                          className="pl-10" 
                          required 
                          disabled={isSubmitting} 
                        />
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">{t('email')}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="signup-email" type="email" placeholder={language === 'en' ? 'Enter your email' : 'உங்கள் மின்னஞ்சலை உள்ளிடவும்'} value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" autoComplete="email" required aria-invalid={!!emailError} disabled={isSubmitting} />
                    </div>
                    {emailError && <p className="text-xs text-destructive">{emailError}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">{t('password')}</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="signup-password" type={showPassword ? 'text' : 'password'} placeholder={language === 'en' ? 'Create a strong password' : 'வலுவான கடவுச்சொல்லை உருவாக்கவும்'} value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-16" autoComplete="new-password" required aria-invalid={!!passwordError} disabled={isSubmitting} />
                      <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
                    </div>
                    {passwordError && <p className="text-xs text-destructive">{passwordError}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">{t('role')}</Label>
                    <Select value={role} onValueChange={(v: SignupRole) => setRole(v)} disabled={isSubmitting}>
                      <SelectTrigger>
                        <SelectValue placeholder={language === 'en' ? 'Select your role' : 'உங்கள் பங்கைத் தேர்ந்தெடுக்கவும்'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="institute">Institute</SelectItem>
                        {(import.meta as any).env?.VITE_ALLOW_ADMIN_AUTH === 'true' && (
                          <SelectItem value="abs-admin">Admin</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full" disabled={submitDisabled || isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {language === 'en' ? 'Create Account' : 'கணக்கை உருவாக்கு'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AuthPortal
