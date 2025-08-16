import React, { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Star, MessageSquare, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { Feedback } from '@/lib/types'
import { subscribeFeedbacks, updateFeedback } from '@/lib/firestoreService'

export default function FeedbackManagement() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null)
  const [response, setResponse] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [noInstitution, setNoInstitution] = useState(false)

  // Subscribe to Firestore feedbacks
  useEffect(() => {
    setNoInstitution(false)

    // abs-admin: view across all institutions (no institution filter)
    if (user?.role === 'abs-admin') {
      setLoading(true)
      const unsub = subscribeFeedbacks(
        undefined,
        {
          status: (filterStatus as Feedback['status'] | 'all'),
          category: (filterCategory as Feedback['category'] | 'all')
        },
        (items) => {
          setFeedbacks(items)
          setLoading(false)
        }
      )
      return () => unsub()
    }

    // institute: require institutionId; if missing, show message and stop loading
    if (user?.role === 'institute' && !user.institutionId) {
      setLoading(false)
      setNoInstitution(true)
      setFeedbacks([])
      return
    }

    if (!user?.institutionId) return;

    setLoading(true)
    const unsub = subscribeFeedbacks(
      user.institutionId,
      {
        status: (filterStatus as Feedback['status'] | 'all'),
        category: (filterCategory as Feedback['category'] | 'all')
      },
      (items) => {
        setFeedbacks(items)
        setLoading(false)
      }
    )
    return () => unsub()
  }, [user?.role, user?.institutionId, filterStatus, filterCategory])

  const getStatusIcon = (status: Feedback['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'reviewed':
        return <AlertCircle className="h-4 w-4" />
      case 'responded':
        return <CheckCircle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: Feedback['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'reviewed':
        return 'bg-blue-100 text-blue-800'
      case 'responded':
        return 'bg-green-100 text-green-800'
    }
  }

  const getCategoryColor = (category: Feedback['category']) => {
    switch (category) {
      case 'academic':
        return 'bg-purple-100 text-purple-800'
      case 'facilities':
        return 'bg-orange-100 text-orange-800'
      case 'staff':
        return 'bg-blue-100 text-blue-800'
      case 'general':
        return 'bg-gray-100 text-gray-800'
      case 'suggestion':
        return 'bg-green-100 text-green-800'
    }
  }

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const statusMatch = filterStatus === 'all' || feedback.status === filterStatus
    const categoryMatch = filterCategory === 'all' || feedback.category === filterCategory
    return statusMatch && categoryMatch
  })

  const handleUpdateStatus = async (feedbackId: string, newStatus: Feedback['status'], adminResp?: string) => {
    const now = new Date().toISOString()
    await updateFeedback(feedbackId, { status: newStatus, adminResponse: adminResp, updatedAt: now })
    setSelectedFeedback(null)
    setResponse('')
  }

  const renderStars = (rating?: number) => {
    if (!rating) return null
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm text-muted-foreground ml-1">({rating}/5)</span>
      </div>
    )
  }

  if (user?.role !== 'institute' && user?.role !== 'abs-admin') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">{t('accessDenied')}</CardTitle>
            <CardDescription>
              {t('noPermissionForPage')}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{t('feedbackManagement')}</h1>
          <p className="text-muted-foreground">{t('loadingFeedbacks')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{t('feedbackManagement')}</h1>
        <p className="text-muted-foreground">
          {t('reviewAndRespond')}
        </p>
        {user?.role === 'abs-admin' && (
          <p className="text-xs text-muted-foreground">{t('viewingAllInstitutions')}</p>
        )}
        {noInstitution && (
          <Card>
            <CardHeader>
              <CardTitle>{t('noInstitutionAssigned')}</CardTitle>
              <CardDescription>{t('pleaseAssignInstitution')}</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="space-y-2">
          <Label>{t('filterByStatus')}</Label>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allFeedbackStatuses')}</SelectItem>
              <SelectItem value="pending">{t('pending')}</SelectItem>
              <SelectItem value="reviewed">{t('reviewed')}</SelectItem>
              <SelectItem value="responded">{t('responded')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>{t('filterByCategory')}</Label>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allCategories')}</SelectItem>
              <SelectItem value="general">{t('general')}</SelectItem>
              <SelectItem value="academic">{t('academic')}</SelectItem>
              <SelectItem value="facilities">{t('facilities')}</SelectItem>
              <SelectItem value="staff">{t('staff')}</SelectItem>
              <SelectItem value="suggestion">{t('suggestion')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">{t('noFeedbackFound')}</p>
            </CardContent>
          </Card>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <Card key={feedback.id}>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center flex-wrap gap-2">
                      <CardTitle className="text-lg">{feedback.subject}</CardTitle>
                      <Badge className={getCategoryColor(feedback.category)}>
                        {t(feedback.category)}
                      </Badge>
                      <Badge className={getStatusColor(feedback.status)} variant="outline">
                        <div className="flex items-center gap-1">
                          {getStatusIcon(feedback.status)}
                          {t(feedback.status)}
                        </div>
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                      <span>{t('from')}: {feedback.parentName}</span>
                      {feedback.studentName && <span>{t('studentInFeedback')}: {feedback.studentName}</span>}
                      <span>{new Date(feedback.createdAt).toLocaleDateString()}</span>
                    </div>
                    {renderStars(feedback.rating)}
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setSelectedFeedback(feedback)}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        {t('viewDetails')}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[95vw] sm:max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{feedback.subject}</DialogTitle>
                        <DialogDescription>
                          {t('parentFeedback')} {t('from').toLowerCase()} {feedback.parentName} • {new Date(feedback.createdAt).toLocaleString()}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium">{t('message')}</Label>
                          <p className="mt-1 text-sm bg-muted p-3 rounded-md">{feedback.message}</p>
                        </div>
                        
                        {feedback.adminResponse && (
                          <div>
                            <Label className="text-sm font-medium">{t('adminResponse')}</Label>
                            <p className="mt-1 text-sm bg-blue-50 p-3 rounded-md border-l-4 border-blue-500">
                              {feedback.adminResponse}
                            </p>
                          </div>
                        )}

                        {feedback.status !== 'responded' && (
                          <div className="space-y-3">
                            <Label htmlFor="response">{t('addResponse')}</Label>
                            <Textarea
                              id="response"
                              value={response}
                              onChange={(e) => setResponse(e.target.value)}
                              placeholder={t('typeYourResponse')}
                              rows={3}
                            />
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button
                                onClick={() => handleUpdateStatus(feedback.id, 'reviewed')}
                                variant="outline"
                                size="sm"
                                className="w-full sm:w-auto"
                              >
                                {t('markAsReviewed')}
                              </Button>
                              <Button
                                onClick={() => handleUpdateStatus(feedback.id, 'responded', response)}
                                disabled={!response.trim()}
                                size="sm"
                                className="w-full sm:w-auto"
                              >
                                {t('sendResponse')}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">{feedback.message}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
