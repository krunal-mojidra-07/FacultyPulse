const dotenv = require("dotenv");
const connectDB = require("./config/db");

const Department = require("./models/Department");
const Faculty = require("./models/Faculty");
const Subject = require("./models/Subject");
const TeachingAssignment = require("./models/TeachingAssignment");

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log("Clearing old development data...");

    await TeachingAssignment.deleteMany({});
    await Faculty.deleteMany({});
    await Subject.deleteMany({});
    await Department.deleteMany({});

    // =========================
    // DEPARTMENTS
    // =========================

    const departments = await Department.insertMany([
      {
        name: "Computer Science and Engineering",
        code: "CSE",
      },
      {
        name: "Information Technology",
        code: "IT",
      },
      {
        name: "Electronics and Communication Engineering",
        code: "ECE",
      },
    ]);

    const cse = departments.find((d) => d.code === "CSE");
    const it = departments.find((d) => d.code === "IT");
    const ece = departments.find((d) => d.code === "ECE");

    // =========================
    // FACULTY
    // =========================

    const faculty = await Faculty.insertMany([
      {
        employeeId: "CSE001",
        name: "Dr. Rahul Sharma",
        email: "rahul.sharma@college.edu",
        department: cse._id,
        designation: "Professor",
      },
      {
        employeeId: "CSE002",
        name: "Prof. Priya Patel",
        email: "priya.patel@college.edu",
        department: cse._id,
        designation: "Associate Professor",
      },
      {
        employeeId: "CSE003",
        name: "Dr. Amit Shah",
        email: "amit.shah@college.edu",
        department: cse._id,
        designation: "Assistant Professor",
      },
      {
        employeeId: "IT001",
        name: "Prof. Neha Mehta",
        email: "neha.mehta@college.edu",
        department: it._id,
        designation: "Professor",
      },
      {
        employeeId: "IT002",
        name: "Dr. Karan Desai",
        email: "karan.desai@college.edu",
        department: it._id,
        designation: "Associate Professor",
      },
      {
        employeeId: "ECE001",
        name: "Dr. Sneha Joshi",
        email: "sneha.joshi@college.edu",
        department: ece._id,
        designation: "Professor",
      },
    ]);

    const rahul = faculty.find((f) => f.employeeId === "CSE001");
    const priya = faculty.find((f) => f.employeeId === "CSE002");
    const amit = faculty.find((f) => f.employeeId === "CSE003");
    const neha = faculty.find((f) => f.employeeId === "IT001");
    const karan = faculty.find((f) => f.employeeId === "IT002");
    const sneha = faculty.find((f) => f.employeeId === "ECE001");

    // =========================
    // SUBJECTS
    // =========================

    const subjects = await Subject.insertMany([
      {
        code: "WD",
        name: "Web Development",
        department: cse._id,
        credits: 4,
      },
      {
        code: "DBMS",
        name: "Database Management Systems",
        department: cse._id,
        credits: 4,
      },
      {
        code: "DSA",
        name: "Data Structures and Algorithms",
        department: cse._id,
        credits: 4,
      },
      {
        code: "SE",
        name: "Software Engineering",
        department: cse._id,
        credits: 3,
      },
      {
        code: "OS",
        name: "Operating Systems",
        department: it._id,
        credits: 4,
      },
      {
        code: "CN",
        name: "Computer Networks",
        department: it._id,
        credits: 4,
      },
      {
        code: "AI",
        name: "Artificial Intelligence",
        department: it._id,
        credits: 4,
      },
      {
        code: "DE",
        name: "Digital Electronics",
        department: ece._id,
        credits: 4,
      },
    ]);

    const wd = subjects.find((s) => s.code === "WD");
    const dbms = subjects.find((s) => s.code === "DBMS");
    const dsa = subjects.find((s) => s.code === "DSA");
    const se = subjects.find((s) => s.code === "SE");
    const os = subjects.find((s) => s.code === "OS");
    const cn = subjects.find((s) => s.code === "CN");
    const ai = subjects.find((s) => s.code === "AI");
    const de = subjects.find((s) => s.code === "DE");

    // =========================
    // TEACHING ASSIGNMENTS
    // =========================

    await TeachingAssignment.insertMany([
      // Rahul teaches multiple semesters
      {
        faculty: rahul._id,
        subject: wd._id,
        department: cse._id,
        semester: 6,
        section: "A",
        academicYear: "2026-27",
      },
      {
        faculty: rahul._id,
        subject: dsa._id,
        department: cse._id,
        semester: 4,
        section: "A",
        academicYear: "2026-27",
      },

      // Priya
      {
        faculty: priya._id,
        subject: dbms._id,
        department: cse._id,
        semester: 4,
        section: "B",
        academicYear: "2026-27",
      },
      {
        faculty: priya._id,
        subject: se._id,
        department: cse._id,
        semester: 6,
        section: "B",
        academicYear: "2026-27",
      },

      // Amit
      {
        faculty: amit._id,
        subject: se._id,
        department: cse._id,
        semester: 6,
        section: "A",
        academicYear: "2026-27",
      },

      // Neha
      {
        faculty: neha._id,
        subject: os._id,
        department: it._id,
        semester: 5,
        section: "A",
        academicYear: "2026-27",
      },
      {
        faculty: neha._id,
        subject: cn._id,
        department: it._id,
        semester: 6,
        section: "A",
        academicYear: "2026-27",
      },

      // Karan
      {
        faculty: karan._id,
        subject: ai._id,
        department: it._id,
        semester: 7,
        section: "A",
        academicYear: "2026-27",
      },

      // Sneha
      {
        faculty: sneha._id,
        subject: de._id,
        department: ece._id,
        semester: 4,
        section: "A",
        academicYear: "2026-27",
      },
    ]);

    console.log("=================================");
    console.log("Database seeded successfully!");
    console.log("=================================");
    console.log(`Departments: ${departments.length}`);
    console.log(`Faculty: ${faculty.length}`);
    console.log(`Subjects: ${subjects.length}`);
    console.log("Teaching assignments: 9");
    console.log("=================================");

    process.exit(0);
  } catch (error) {
    console.error("Database seeding failed:");
    console.error(error.message);

    process.exit(1);
  }
};

seedDatabase();