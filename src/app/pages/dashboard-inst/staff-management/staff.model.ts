export interface Staff {
  id: number;
  school_user_id: number;
  school_id: number;
  employee_code: string;
  designation: string;
  department: string | null;
  employment_type: string;
  joining_date: string;
  relieving_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  // Joined from school_partners
  name: string;
  email: string;
  role: string;
  status?: string;
}

export interface CreateStaffPayload {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  schoolId: number;
  employeeCode: string;
  designation: string;
  department?: string;
  employmentType?: string;
  joiningDate: string;
}

export interface UpdateStaffPayload {
  designation?: string;
  department?: string;
  employmentType?: string;
  relievingDate?: string;
  isActive?: boolean;
}
