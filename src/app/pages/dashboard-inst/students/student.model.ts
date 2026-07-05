export interface Student {
  id: number;
  name: string;
  rollNo: string;
  class: string;
  section: string;
  grade: string;
  attendance: number;
  parentName: string;
  parentPhone: string;
  email: string;
  bloodGroup: string;
  gender: string;
  schoolId: number;
  firstName?: string;
  lastName?: string;
  dob?: string;
  admissionNo?: string;
  // Dynamic UI additions
  attendancePercentage?: number;
}

export interface StudentEnrollment {
  studentId: number;
  schoolId: number;
  academicYear: string;
  classId: number;
  sectionId: number;
  rollNo: string;
}

export interface CreateStudentPayload {
  schoolId: number;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  admissionNo: string;
}

export interface EnrollStudentPayload {
  studentId: number;
  schoolId: number;
  academicYear: string;
  classId: number;
  sectionId: number;
  rollNo: string;
}

export interface StudentListResponse {
  success: boolean;
  students: any[]; // Returning any[] to allow mapping
}

export interface CreateStudentResponse {
  success: boolean;
  studentId: number;
}

export interface EnrollStudentResponse {
  success: boolean;
  enrollmentId: number;
}
