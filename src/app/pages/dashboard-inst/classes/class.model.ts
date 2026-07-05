export interface Section {
  id: number;
  class_id: number;
  school_id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  // Frontend additions
  students?: number;
  teacher?: string;
}

export interface ClassData {
  id: number;
  school_id: number;
  grade: string;
  academic_year: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  // Frontend additions
  color?: string;
  sections: Section[];
}
