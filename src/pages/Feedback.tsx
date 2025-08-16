import React, { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Star } from 'lucide-react'
import { Feedback } from '@/lib/types'
import { addFeedback } from '@/lib/firestoreService'

export default function FeedbackPage() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [rating, setRating] = useState<number>(0)
  const [formData, setFormData] = useState({
    category: '',
    subject: '',
    message: '',
    isAnonymous: false,
    studentName: ''
  })

  const categories = [
    { value: 'general' },
    { value: 'academic' },
    { value: 'facilities' },
    { value: 'staff' },
    { value: 'suggestion' }
  ] as const

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !formData.category || !formData.subject || !formData.message) return

    setIsSubmitting(true)
    try {
      const feedback: Omit<Feedback, 'id'> = {
        parentId: user.uid,
        parentName: formData.isAnonymous ? 'Anonymous' : user.name,
        studentName: formData.studentName || undefined,
        category: formData.category as Feedback['category'],
        subject: formData.subject,
        message: formData.message,
        rating: rating ? (rating as Feedback['rating']) : undefined,
        isAnonymous: formData.isAnonymous,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        institutionId: user.institutionId || ''
      }

      await addFeedback(feedback)
      
      setSubmitted(true)
      setFormData({
        category: '',
        subject: '',
        message: '',
        isAnonymous: false,
        studentName: ''
      })
      setRating(0)
    } catch (error) {
      console.error('Error submitting feedback:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRatingClick = (value: number) => {
    setRating(value)
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">{t('feedbackSubmitted')}</CardTitle>
            <CardDescription>
              {t('feedbackSubmittedThanks')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setSubmitted(false)} variant="outline">
              {t('submitAnotherFeedback')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{t('parentFeedback')}</h1>
        <p className="text-muted-foreground">
          {t('shareYourThoughts')}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('submitFeedback')}</CardTitle>
          <CardDescription>
            {t('feedbackHelpsImprove')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Category Selection */}
            <div className="space-y-2">
              <Label htmlFor="category">{t('category')} *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('selectFeedbackCategory')} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {t(cat.value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Student Name (Optional) */}
            <div className="space-y-2">
              <Label htmlFor="studentName">{t('studentNameOptional')}</Label>
              <Input
                id="studentName"
                value={formData.studentName}
                onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                placeholder={t('enterStudentNameIfSpecific')}
              />
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="subject">{t('subject')} *</Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                placeholder={t('briefSubjectPlaceholder')}
                required
              />
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="message">{t('message')} *</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder={t('detailedFeedbackPlaceholder')}
                rows={5}
                required
              />
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label>{t('overallRatingOptional')}</Label>
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingClick(star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    {rating} {t('outOfFiveStars')}
                  </span>
                )}
              </div>
            </div>

            {/* Anonymous Option */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="anonymous"
                checked={formData.isAnonymous}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, isAnonymous: checked as boolean }))
                }
              />
              <Label htmlFor="anonymous" className="text-sm">
                {t('submitAnonymously')}
              </Label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting || !formData.category || !formData.subject || !formData.message}
              className="w-full"
            >
              {isSubmitting ? t('submitting') : t('submitFeedback')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
