-- ===============================
-- STUDENTS TABLE
-- ===============================
DROP TABLE IF EXISTS teacher_courses CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS teachers CASCADE;
DROP TABLE IF EXISTS students CASCADE;

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    age INT CHECK (age > 0 AND age <= 100),
    gender VARCHAR(20),
    phone_number VARCHAR(20),
    address TEXT,
    parent_name VARCHAR(100),
    parent_phone VARCHAR(20),
    profile_image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students
(name, email, age, gender, phone_number, address, parent_name, parent_phone, profile_image)
VALUES
('Arjun Kumar','arjun.kumar@gmail.com',15,'Male','9876500001','Chennai','Ramesh Kumar','9001000001','/uploads/students/arjun.jpg'),
('Priya Sharma','priya.sharma@gmail.com',16,'Female','9876500002','Bangalore','Anil Sharma','9001000002','/uploads/students/priya.jpg'),
('Rahul Verma','rahul.verma@gmail.com',17,'Male','9876500003','Delhi','Sanjay Verma','9001000003','/uploads/students/rahul.jpg'),
('Sneha Reddy','sneha.reddy@gmail.com',15,'Female','9876500004','Hyderabad','Mahesh Reddy','9001000004','/uploads/students/sneha.jpg'),
('Amit Patel','amit.patel@gmail.com',16,'Male','9876500005','Ahmedabad','Kiran Patel','9001000005','/uploads/students/amit.jpg'),
('Neha Singh','neha.singh@gmail.com',17,'Female','9876500006','Lucknow','Vikram Singh','9001000006','/uploads/students/neha.jpg'),
('Rohit Mehta','rohit.mehta@gmail.com',16,'Male','9876500007','Jaipur','Ashok Mehta','9001000007','/uploads/students/rohit.jpg'),
('Pooja Nair','pooja.nair@gmail.com',15,'Female','9876500008','Kochi','Suresh Nair','9001000008','/uploads/students/pooja.jpg'),
('Karthik Iyer','karthik.iyer@gmail.com',17,'Male','9876500009','Coimbatore','Ravi Iyer','9001000009','/uploads/students/karthik.jpg'),
('Ananya Das','ananya.das@gmail.com',16,'Female','9876500010','Kolkata','Subhash Das','9001000010','/uploads/students/ananya.jpg');

-- ===============================
-- TEACHERS TABLE
-- ===============================
CREATE TABLE teachers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    address TEXT,
    gender VARCHAR(20),
    age INT CHECK (age >= 18 AND age <= 100),
    qualification VARCHAR(100),
    experience_years INT CHECK (experience_years >= 0),
    department VARCHAR(100),
    profile_image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO teachers
(name,email,phone_number,address,gender,age,qualification,experience_years,department,profile_image)
VALUES
('Anil Kumar','anil.kumar@gmail.com','9876543201','Pune','Male',35,'M.Sc Mathematics',8,'Mathematics','/uploads/teachers/anil.jpg'),
('Sunita Rao','sunita.rao@gmail.com','9876543202','Bangalore','Female',42,'M.A English',10,'English','/uploads/teachers/sunita.jpg'),
('Ravi Shankar','ravi.shankar@gmail.com','9876543203','Chennai','Male',38,'M.Sc Physics',6,'Physics','/uploads/teachers/ravi.jpg'),
('Meena Patel','meena.patel@gmail.com','9876543204','Ahmedabad','Female',45,'M.Sc Chemistry',9,'Chemistry','/uploads/teachers/meena.jpg'),
('Vikram Singh','vikram.singh@gmail.com','9876543205','Jaipur','Male',40,'B.Ed History',7,'History','/uploads/teachers/vikram.jpg');

-- ===============================
-- COURSES TABLE
-- ===============================
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    duration_weeks INT CHECK (duration_weeks > 0),
    credits INT CHECK (credits > 0),
    difficulty_level VARCHAR(20) DEFAULT 'Beginner',
    prerequisites TEXT,
    instructor VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO courses
(title,code,description,duration_weeks,credits,difficulty_level,prerequisites,instructor)
VALUES
('Mathematics','MATH101','Algebra & Geometry',12,4,'Beginner','Basic arithmetic','Prof. Kumar'),
('Physics','PHY101','Mechanics & Energy',14,4,'Intermediate','Mathematics basics','Dr. Shankar'),
('Chemistry','CHEM101','Organic & Inorganic',12,4,'Beginner','None','Dr. Patel'),
('English','ENG101','English Literature',10,3,'Beginner','None','Prof. Rao'),
('Computer Science','CS101','Programming Basics',16,5,'Beginner','None','Prof. Singh'),
('History','HIST101','World History',10,3,'Beginner','None','Prof. Singh'),
('Biology','BIO101','Living Organisms',12,4,'Intermediate','Chemistry basics','Dr. Kumar'),
('Environmental Science','ENV101','Sustainability',8,2,'Beginner','None','Prof. Patel');

-- ===============================
-- ENROLLMENTS TABLE
-- ===============================
CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    status VARCHAR(20) DEFAULT 'Active',
    grade VARCHAR(10),
    notes TEXT,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT unique_enrollment UNIQUE (student_id, course_id)
);

INSERT INTO enrollments (student_id, course_id, status, grade, notes)
VALUES
(1,1,'Active','A','Excellent performance'),
(1,2,'Active','B+','Good understanding'),
(2,1,'Active','A-','Very good'),
(2,4,'Completed','A','Outstanding work'),
(3,2,'Active','B','Satisfactory'),
(3,5,'Active','A','Excellent coding skills'),
(4,3,'Active','B+','Good lab work'),
(4,6,'Active','A-','Great essays'),
(5,1,'Active','B','Needs improvement'),
(5,5,'Active','A','Natural programmer'),
(6,4,'Completed','A+','Perfect attendance'),
(6,7,'Active','B+','Good practical work'),
(7,2,'Active','B-','Average performance'),
(7,8,'Active','A','Environmental awareness'),
(8,3,'Active','A-','Excellent lab reports'),
(8,5,'Active','B+','Good progress'),
(9,6,'Active','A','Historical analysis skills'),
(9,7,'Active','A-','Biology concepts clear'),
(10,1,'Active','B','Math fundamentals'),
(10,8,'Active','A','Sustainability projects');

-- ===============================
-- TEACHER–COURSES TABLE
-- ===============================
CREATE TABLE teacher_courses (
    id SERIAL PRIMARY KEY,
    teacher_id INT NOT NULL,
    course_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    CONSTRAINT fk_course_teacher FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT unique_teacher_course UNIQUE (teacher_id, course_id)
);

INSERT INTO teacher_courses (teacher_id, course_id)
VALUES
(1,1),(1,2),(2,4),(2,5),(3,2),(3,3),(4,3),(4,6),(5,6),(5,1);

-- ===============================
-- CREATE INDEXES
-- ===============================
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_teachers_email ON teachers(email);
CREATE INDEX idx_courses_code ON courses(code);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_teacher_courses_teacher ON teacher_courses(teacher_id);
CREATE INDEX idx_teacher_courses_course ON teacher_courses(course_id);
