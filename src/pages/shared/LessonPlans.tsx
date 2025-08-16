import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, IconButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen,
  Plus,
  Search,
  Edit,
  FileText,
  Calendar,
  Loader2,
  Trash2,
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getLessonPlans, upsertLessonPlan, deleteLessonPlan, getStudentCategories } from '@/lib/firestoreService';
import type { StudentCategory } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  category: string;
  objectives: string[];
  materials: string[];
  activities: string[];
  accommodations: string[];
  assessment: string;
  date: string;
  teacherId: string;
  teacherName: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export const LessonPlans: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<LessonPlan[]>([]);
  const [categories, setCategories] = useState<StudentCategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<LessonPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [form, setForm] = useState({
    title: '',
    subject: '',
    category: '',
    objectives: [''],
    materials: [''],
    activities: [''],
    accommodations: [''],
    assessment: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadPlans();
    loadCategories();
  }, [user]);

  useEffect(() => {
    filterPlans();
  }, [plans, searchTerm, selectedCategory, selectedStatus]);

  const loadPlans = async () => {
    if (!user?.institutionId) return;
    setIsLoading(true);
    try {
      const data = await getLessonPlans(user.institutionId);
      setPlans(data);
    } catch (error) {
      console.error('Error loading lesson plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      if (user?.institutionId) {
        const data = await getStudentCategories(user.institutionId);
        setCategories(data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const filterPlans = () => {
    let filtered = plans;

    if (searchTerm) {
      filtered = filtered.filter(plan =>
        plan.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(plan => plan.category === selectedCategory);
    }


    if (selectedStatus !== 'all') {
      filtered = filtered.filter(plan => plan.status === selectedStatus);
    }

    setFilteredPlans(filtered);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (field: 'objectives' | 'materials' | 'activities' | 'accommodations', index: number, value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'objectives' | 'materials' | 'activities' | 'accommodations') => {
    setForm(prev => ({
      ...prev,
      [field]: [...(prev[field] as string[]), '']
    }));
  };

  const removeArrayItem = (field: 'objectives' | 'materials' | 'activities' | 'accommodations', index: number) => {
    setForm(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setForm({
      title: '',
      subject: '',
      category: '',
      objectives: [''],
      materials: [''],
      activities: [''],
      accommodations: [''],
      assessment: '',
      date: new Date().toISOString().split('T')[0],
    });
    setSelectedPlan(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const lessonPlanData = {
        ...form,
        createdBy: user.uid || '',
        teacherName: user?.name || '',
        status: 'draft' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (selectedPlan) {
        // Update existing plan
        const updatedPlans = plans.map(plan => 
          plan.id === selectedPlan.id 
            ? { ...plan, ...lessonPlanData, updatedAt: new Date().toISOString() }
            : plan
        );
        setPlans(updatedPlans);
        toast({
          title: language === 'en' ? "Success" : "வெற்றி",
          description: language === 'en' ? "Lesson plan updated successfully" : "பாட திட்டம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது",
        });
        setIsEditDialogOpen(false);
      } else {
        // Add new plan
        const newPlan: LessonPlan = {
          id: Date.now().toString(),
          ...lessonPlanData,
          institutionId: user?.institutionId || '',
          teacherId: user?.uid || '',
        };
        setPlans(prev => [...prev, newPlan]);
        toast({
          title: language === 'en' ? "Success" : "வெற்றி",
          description: language === 'en' ? "Lesson plan created successfully" : "பாட திட்டம் வெற்றிகரமாக உருவாக்கப்பட்டது",
        });
        setIsAddDialogOpen(false);
      }

      resetForm();
    } catch (error) {
      toast({
        title: language === 'en' ? "Error" : "பிழை",
        description: language === 'en' ? "Failed to save lesson plan" : "பாட திட்டத்தை சேமிக்க முடியவில்லை",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (plan: LessonPlan) => {
    setSelectedPlan(plan);
    setForm({
      title: plan.title,
      subject: plan.subject,
      category: plan.category,
      objectives: plan.objectives,
      materials: plan.materials,
      activities: plan.activities,
      accommodations: plan.accommodations,
      assessment: plan.assessment,
      date: plan.date,
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (plan: LessonPlan) => {
    if (window.confirm(language === 'en' ? "Are you sure you want to delete this lesson plan?" : "இந்த பாட திட்டத்தை நீக்க விரும்புகிறீர்களா?")) {
      setPlans(prev => prev.filter(p => p.id !== plan.id));
      toast({
        title: language === 'en' ? "Success" : "வெற்றி",
        description: language === 'en' ? "Lesson plan deleted successfully" : "பாட திட்டம் வெற்றிகரமாக நீக்கப்பட்டது",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-success text-success-foreground';
      case 'draft': return 'bg-warning text-warning-foreground';
      case 'archived': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'published': return language === 'en' ? 'Published' : 'வெளியிடப்பட்டது';
      case 'draft': return language === 'en' ? 'Draft' : 'வரைவு';
      case 'archived': return language === 'en' ? 'Archived' : 'காப்பகப்படுத்தப்பட்டது';
      default: return status;
    }
  };

  const LessonPlanForm = () => (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">{language === 'en' ? 'Title' : 'தலைப்பு'} *</Label>
          <Input
            id="title"
            name="title"
            value={form.title}
            onChange={handleInputChange}
            required
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subject">{language === 'en' ? 'Subject' : 'பாடம்'} *</Label>
          <Select value={form.subject} onValueChange={(value) => setForm(prev => ({ ...prev, subject: value }))} disabled={isLoading}>
            <SelectTrigger>
              <SelectValue placeholder={language === 'en' ? 'Select subject' : 'பாடத்தைத் தேர்ந்தெடுக்கவும்'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Mathematics">{language === 'en' ? 'Mathematics' : 'கணிதம்'}</SelectItem>
              <SelectItem value="English">{language === 'en' ? 'English' : 'ஆங்கிலம்'}</SelectItem>
              <SelectItem value="Science">{language === 'en' ? 'Science' : 'அறிவியல்'}</SelectItem>
              <SelectItem value="History">{language === 'en' ? 'History' : 'வரலாறு'}</SelectItem>
              <SelectItem value="Geography">{language === 'en' ? 'Geography' : 'புவியியல்'}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">{language === 'en' ? 'Category' : 'வகை'} *</Label>
          <Select value={form.category} onValueChange={(value) => setForm(prev => ({ ...prev, category: value }))} disabled={isLoading}>
            <SelectTrigger>
              <SelectValue placeholder={language === 'en' ? 'Select category' : 'வகையைத் தேர்ந்தெடுக்கவும்'} />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.name}>{cat.displayName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">{language === 'en' ? 'Date' : 'தேதி'} *</Label>
          <Input
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleInputChange}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>{language === 'en' ? 'Learning Objectives' : 'கற்றல் நோக்கங்கள்'}</Label>
        {form.objectives.map((objective, index) => (
          <div key={index} className="flex gap-2">
            <Input
              value={objective}
              onChange={(e) => handleArrayChange('objectives', index, e.target.value)}
              placeholder={language === 'en' ? 'Enter learning objective' : 'கற்றல் நோக்கத்தை உள்ளிடவும்'}
              disabled={isLoading}
            />
              <IconButton
                type="button"
                variant="outline"
                onClick={() => removeArrayItem('objectives', index)}
                disabled={isLoading}
              >
                <Trash2 />
              </IconButton>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => addArrayItem('objectives')}
          disabled={isLoading}
        >
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Objective' : 'நோக்கத்தைச் சேர்க்கவும்'}
        </Button>
      </div>

      <div className="space-y-2">
        <Label>{language === 'en' ? 'Materials Required' : 'தேவையான பொருட்கள்'}</Label>
        {form.materials.map((material, index) => (
          <div key={index} className="flex gap-2">
            <Input
              value={material}
              onChange={(e) => handleArrayChange('materials', index, e.target.value)}
              placeholder={language === 'en' ? 'Enter material' : 'பொருளை உள்ளிடவும்'}
              disabled={isLoading}
            />
              <IconButton
                type="button"
                variant="outline"
                onClick={() => removeArrayItem('materials', index)}
                disabled={isLoading}
              >
                <Trash2 />
              </IconButton>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => addArrayItem('materials')}
          disabled={isLoading}
        >
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Material' : 'பொருளைச் சேர்க்கவும்'}
        </Button>
      </div>

      <div className="space-y-2">
        <Label>{language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}</Label>
        {form.activities.map((activity, index) => (
          <div key={index} className="flex gap-2">
            <Input
              value={activity}
              onChange={(e) => handleArrayChange('activities', index, e.target.value)}
              placeholder={language === 'en' ? 'Enter activity' : 'செயல்பாட்டை உள்ளிடவும்'}
              disabled={isLoading}
            />
              <IconButton
                type="button"
                variant="outline"
                onClick={() => removeArrayItem('activities', index)}
                disabled={isLoading}
              >
                <Trash2 />
              </IconButton>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => addArrayItem('activities')}
          disabled={isLoading}
        >
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Activity' : 'செயல்பாட்டைச் சேர்க்கவும்'}
        </Button>
      </div>

      <div className="space-y-2">
        <Label>{language === 'en' ? 'Accommodations' : 'செருகல்கள்'}</Label>
        {form.accommodations.map((item, index) => (
          <div key={index} className="flex gap-2">
            <Input
              value={item}
              onChange={(e) => handleArrayChange('accommodations', index, e.target.value)}
              placeholder={language === 'en' ? 'Enter accommodation' : 'செருகலை உள்ளிடவும்'}
              disabled={isLoading}
            />
              <IconButton
                type="button"
                variant="outline"
                onClick={() => removeArrayItem('accommodations', index)}
                disabled={isLoading}
              >
                <Trash2 className="h-5 w-5" />
              </IconButton>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => addArrayItem('accommodations')}
          disabled={isLoading}
        >
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Accommodation' : 'செருகலைச் சேர்க்கவும்'}
        </Button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="assessment">{language === 'en' ? 'Assessment' : 'மதிப்பீடு'}</Label>
        <Textarea
          id="assessment"
          name="assessment"
          value={form.assessment}
          onChange={handleInputChange}
          placeholder={language === 'en' ? 'Describe assessment methods...' : 'மதிப்பீட்டு முறைகளை விவரிக்கவும்...'}
          disabled={isLoading}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl font-bold">{language === 'en' ? 'Lesson Plans' : 'பாட திட்டங்கள்'}</h1>
          <p className="text-muted-foreground">
            {language === 'en' ? 'Create and manage lesson plans' : 'பாட திட்டங்களை உருவாக்கி நிர்வகிக்கவும்'}
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={isLoading} className="w-full sm:w-auto">
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {language === 'en' ? 'Create Lesson Plan' : 'பாட திட்டத்தை உருவாக்கவும்'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-full w-full sm:max-w-4xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>{language === 'en' ? 'Create New Lesson Plan' : 'புதிய பாட திட்டத்தை உருவாக்கவும்'}</DialogTitle>
              <DialogDescription>
                {language === 'en' ? 'Fill in the details to create a new lesson plan' : 'புதிய பாட திட்டத்தை உருவாக்க விவரங்களை நிரப்பவும்'}
              </DialogDescription>
            </DialogHeader>
            <LessonPlanForm />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isLoading}>
                {language === 'en' ? 'Cancel' : 'ரத்து'}
              </Button>
              <Button onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {language === 'en' ? 'Create Plan' : 'திட்டத்தை உருவாக்கவும்'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Search' : 'தேடல்'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">{language === 'en' ? 'Search Plans' : 'திட்டங்களைத் தேடுங்கள்'}</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder={language === 'en' ? 'Search by title or subject...' : 'தலைப்பு அல்லது பாடத்தால் தேடுங்கள்...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-filter">{language === 'en' ? 'Category' : 'வகை'}</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isLoading}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={language === 'en' ? 'All Categories' : 'அனைத்து வகைகளும்'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'en' ? 'All Categories' : 'அனைத்து வகைகளும்'}</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.displayName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status-filter">{language === 'en' ? 'Status' : 'நிலை'}</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'en' ? 'All Status' : 'அனைத்து நிலைகளும்'}</SelectItem>
                  <SelectItem value="draft">{language === 'en' ? 'Draft' : 'வரைவு'}</SelectItem>
                  <SelectItem value="published">{language === 'en' ? 'Published' : 'வெளியிடப்பட்டது'}</SelectItem>
                  <SelectItem value="archived">{language === 'en' ? 'Archived' : 'காப்பகப்படுத்தப்பட்டது'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Total Plans' : 'மொத்த திட்டங்கள்'}</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plans.length}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Lesson plans created' : 'உருவாக்கப்பட்ட பாட திட்டங்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Published' : 'வெளியிடப்பட்டது'}</CardTitle>
            <FileText className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {plans.filter(p => p.status === 'published').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active plans' : 'செயலில் உள்ள திட்டங்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Drafts' : 'வரைவுகள்'}</CardTitle>
            <Edit className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {plans.filter(p => p.status === 'draft').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'In progress' : 'முன்னேற்றத்தில்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'This Month' : 'இந்த மாதம்'}</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {plans.filter(p => {
                const planDate = new Date(p.createdAt);
                const thisMonth = new Date();
                return planDate.getMonth() === thisMonth.getMonth() && 
                       planDate.getFullYear() === thisMonth.getFullYear();
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'New plans' : 'புதிய திட்டங்கள்'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lesson Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Lesson Plans' : 'பாட திட்டங்கள்'}</CardTitle>
          <CardDescription>
            {filteredPlans.length} {language === 'en' ? 'plans found' : 'திட்டங்கள் கண்டுபிடிக்கப்பட்டன'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'en' ? 'Title' : 'தலைப்பு'}</TableHead>
                    <TableHead>{language === 'en' ? 'Subject' : 'பாடம்'}</TableHead>
                    <TableHead>{language === 'en' ? 'Category' : 'வகை'}</TableHead>
                    <TableHead>{language === 'en' ? 'Date' : 'தேதி'}</TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'நிலை'}</TableHead>
                    <TableHead className="text-right">{language === 'en' ? 'Actions' : 'செயல்கள்'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlans.map((plan) => (
                    <TableRow key={plan.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{plan.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {language === 'en' ? 'By' : 'மூலம்'} {plan.teacherName}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{plan.subject}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {categories.find(cat => cat.name === plan.category)?.displayName || plan.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {new Date(plan.date).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(plan.status)}>
                          {getStatusLabel(plan.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(plan)}
                            disabled={isLoading}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(plan)}
                            className="text-destructive hover:text-destructive"
                            disabled={isLoading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {!isLoading && filteredPlans.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  {language === 'en' ? 'No lesson plans found' : 'பாட திட்டங்கள் எதுவும் கிடைக்கவில்லை'}
                </h3>
                <p className="text-sm">
                  {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all'
                    ? (language === 'en' ? 'Try adjusting your search or filters' : 'உங்கள் தேடல் அல்லது வடிப்பான்களை சரிசெய்ய முயற்சிக்கவும்')
                    : (language === 'en' ? 'No lesson plans have been created yet' : 'இன்னும் பாட திட்டங்கள் எதுவும் உருவாக்கப்படவில்லை')
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>{language === 'en' ? 'Edit Lesson Plan' : 'பாட திட்டத்தைத் திருத்தவும்'}</DialogTitle>
            <DialogDescription>
              {language === 'en' ? 'Update the lesson plan details below' : 'பாட திட்ட விவரங்களை கீழே புதுப்பிக்கவும்'}
            </DialogDescription>
          </DialogHeader>
          <LessonPlanForm />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isLoading}>
              {language === 'en' ? 'Cancel' : 'ரத்து'}
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {language === 'en' ? 'Update Plan' : 'திட்டத்தைப் புதுப்பிக்கவும்'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}; 
