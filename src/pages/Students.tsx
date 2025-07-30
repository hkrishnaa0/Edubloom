import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { sampleStudents } from '@/data/sampleData';
import { useAuth } from '@/contexts/AuthContext';

export const Students = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(sampleStudents[0]);

  const filteredStudents = sampleStudents.filter(student =>
    student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAttendanceColor = (rate: number) => {
    if (rate >= 95) return 'bg-success text-success-foreground';
    if (rate >= 85) return 'bg-warning text-warning-foreground';
    return 'bg-destructive text-destructive-foreground';
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Students</h1>
          <p className="text-muted-foreground">
            Manage student profiles and information
          </p>
        </div>
        {user?.role === 'admin' && (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Student
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Students List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>All Students</CardTitle>
              <CardDescription>{filteredStudents.length} students enrolled</CardDescription>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className={`p-4 border-b cursor-pointer transition-colors hover:bg-muted/50 ${
                      selectedStudent.id === student.id ? 'bg-muted' : ''
                    }`}
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Grade {student.grade}
                        </p>
                      </div>
                      <Badge 
                        className={`text-xs ${getAttendanceColor(student.attendanceRate)}`}
                      >
                        {student.attendanceRate}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Student Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {selectedStudent.firstName} {selectedStudent.lastName}
                  </CardTitle>
                  <CardDescription>
                    Student ID: {selectedStudent.id} • Grade {selectedStudent.grade}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View Full Profile
                  </Button>
                  {user?.role === 'admin' && (
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{selectedStudent.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Age: {calculateAge(selectedStudent.dateOfBirth)} years
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{selectedStudent.address}</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Attendance Rate</p>
                    <Badge className={getAttendanceColor(selectedStudent.attendanceRate)}>
                      {selectedStudent.attendanceRate}%
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Enrollment Date</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(selectedStudent.enrollmentDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Status</p>
                    <Badge variant={selectedStudent.isActive ? "default" : "secondary"}>
                      {selectedStudent.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contacts */}
          <Card>
            <CardHeader>
              <CardTitle>Emergency Contacts</CardTitle>
              <CardDescription>People to contact in case of emergency</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedStudent.emergencyContacts.map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${contact.isPrimary ? 'bg-primary/10' : 'bg-muted'}`}>
                        <Phone className={`h-4 w-4 ${contact.isPrimary ? 'text-primary' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="font-medium">
                          {contact.name}
                          {contact.isPrimary && (
                            <Badge className="ml-2" variant="secondary">Primary</Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {contact.relationship} • {contact.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Medical Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Medical Information
              </CardTitle>
              <CardDescription>Confidential medical information and alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Allergies */}
              {selectedStudent.medicalInfo.allergies.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Allergies</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.medicalInfo.allergies.map((allergy, index) => (
                      <Badge key={index} variant="destructive">
                        {allergy}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions */}
              {selectedStudent.medicalInfo.conditions.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Medical Conditions</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.medicalInfo.conditions.map((condition, index) => (
                      <Badge key={index} variant="outline">
                        {condition}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Medications */}
              {selectedStudent.medicalInfo.medications.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Medications</p>
                  <div className="space-y-2">
                    {selectedStudent.medicalInfo.medications.map((medication, index) => (
                      <div key={index} className="p-3 bg-muted rounded-lg">
                        <p className="font-medium text-sm">{medication.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {medication.dosage} • {medication.time}
                        </p>
                        <p className="text-xs mt-1">{medication.instructions}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Immunizations */}
              <div>
                <p className="font-medium text-sm mb-2">Recent Immunizations</p>
                <div className="space-y-2">
                  {selectedStudent.medicalInfo.immunizations.map((immunization, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{immunization.name}</span>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(immunization.date).toLocaleDateString()}
                        </p>
                        {immunization.nextDue && (
                          <p className="text-xs text-warning">
                            Next: {new Date(immunization.nextDue).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs text-muted-foreground pt-2 border-t">
                Last updated: {new Date(selectedStudent.medicalInfo.lastUpdated).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};