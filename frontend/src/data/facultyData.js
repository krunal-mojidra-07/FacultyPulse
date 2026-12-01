// Realistic sample data for the demo.
// Each faculty member belongs to one department and teaches one or more
// subjects. Each subject is tied to a semester, so selecting a faculty
// member automatically narrows down the department, subjects and semester.

export const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Mathematics & Statistics',
]

export const FACULTY = [
  {
    id: 'F001',
    name: 'Dr. Anjali Mehta',
    department: 'Computer Science',
    designation: 'Associate Professor',
    subjects: [
      { id: 'S001', name: 'Data Structures', semester: 'Semester 3' },
      { id: 'S002', name: 'Design & Analysis of Algorithms', semester: 'Semester 5' },
    ],
  },
  {
    id: 'F002',
    name: 'Prof. Rakesh Iyer',
    department: 'Computer Science',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S003', name: 'Database Management Systems', semester: 'Semester 4' },
      { id: 'S004', name: 'Web Technologies', semester: 'Semester 4' },
    ],
  },
  {
    id: 'F003',
    name: 'Dr. Sunita Rao',
    department: 'Computer Science',
    designation: 'Professor & Head',
    subjects: [
      { id: 'S005', name: 'Operating Systems', semester: 'Semester 5' },
    ],
  },
  {
    id: 'F004',
    name: 'Dr. Vikram Nair',
    department: 'Electronics & Communication',
    designation: 'Associate Professor',
    subjects: [
      { id: 'S006', name: 'Digital Signal Processing', semester: 'Semester 5' },
      { id: 'S007', name: 'Analog Electronics', semester: 'Semester 3' },
    ],
  },
  {
    id: 'F005',
    name: 'Prof. Kavita Desai',
    department: 'Electronics & Communication',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S008', name: 'Communication Systems', semester: 'Semester 6' },
    ],
  },
  {
    id: 'F006',
    name: 'Dr. Manoj Pillai',
    department: 'Mechanical Engineering',
    designation: 'Professor',
    subjects: [
      { id: 'S009', name: 'Thermodynamics', semester: 'Semester 3' },
      { id: 'S010', name: 'Fluid Mechanics', semester: 'Semester 4' },
    ],
  },
  {
    id: 'F007',
    name: 'Prof. Neha Kulkarni',
    department: 'Mechanical Engineering',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S011', name: 'Manufacturing Processes', semester: 'Semester 4' },
    ],
  },
  {
    id: 'F008',
    name: 'Dr. Arvind Sharma',
    department: 'Mathematics & Statistics',
    designation: 'Associate Professor',
    subjects: [
      { id: 'S012', name: 'Discrete Mathematics', semester: 'Semester 2' },
      { id: 'S013', name: 'Probability & Statistics', semester: 'Semester 4' },
    ],
  },
  {
    id: 'F009',
    name: 'Dr. Priya Nambiar',
    department: 'Computer Science',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S014', name: 'Software Engineering', semester: 'Semester 6' },
      { id: 'S015', name: 'Computer Networks', semester: 'Semester 6' },
    ],
  },
  {
    id: 'F010',
    name: 'Prof. Aditya Verma',
    department: 'Electronics & Communication',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S016', name: 'Microprocessors & Microcontrollers', semester: 'Semester 4' },
    ],
  },
  {
    id: 'F011',
    name: 'Dr. Meera Joshi',
    department: 'Mechanical Engineering',
    designation: 'Associate Professor',
    subjects: [
      { id: 'S017', name: 'Machine Design', semester: 'Semester 6' },
    ],
  },
  {
    id: 'F012',
    name: 'Prof. Rohan Kapoor',
    department: 'Mathematics & Statistics',
    designation: 'Assistant Professor',
    subjects: [
      { id: 'S018', name: 'Linear Algebra', semester: 'Semester 3' },
    ],
  },
]

export function getFacultyById(facultyId) {
  return FACULTY.find((f) => f.id === facultyId) || null
}

export function getSubjectById(facultyId, subjectId) {
  const faculty = getFacultyById(facultyId)
  if (!faculty) return null
  return faculty.subjects.find((s) => s.id === subjectId) || null
}

export function getAllSemesters() {
  const set = new Set()
  FACULTY.forEach((f) => f.subjects.forEach((s) => set.add(s.semester)))
  return Array.from(set).sort()
}
