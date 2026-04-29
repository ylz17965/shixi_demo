import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

  // Users (timestamps have DB defaults now)
  await prisma.$executeRaw`INSERT INTO users (id, name, email, phone, password_hash, role, lang, is_active) VALUES
    (1, '张三', 'zhangsan@test.com', '13800138001', ${hash}, 'patient', 'zh', 1),
    (2, '李四', 'lisi@test.com', '13800138002', ${hash}, 'patient', 'zh', 1),
    (3, '王五', 'wangwu@test.com', '13800138003', ${hash}, 'patient', 'zh', 1),
    (4, '赵六', 'zhaoliu@test.com', '13800138004', ${hash}, 'patient', 'zh', 1),
    (5, '孙七', 'sunqi@test.com', '13800138005', ${hash}, 'patient', 'en', 1),
    (6, '周八', 'zhouba@test.com', '13800138006', ${hash}, 'patient', 'zh', 1),
    (7, '王建国', 'drwang@test.com', '13900139001', ${hash}, 'doctor', 'zh', 1),
    (8, '李文华', 'drli@test.com', '13900139002', ${hash}, 'doctor', 'zh', 1),
    (9, '陈光明', 'drchen@test.com', '13900139003', ${hash}, 'doctor', 'zh', 1),
    (10, '刘美玲', 'drliu@test.com', '13900139004', ${hash}, 'doctor', 'zh', 1),
    (11, '张伟', 'drzhang@test.com', '13900139005', ${hash}, 'doctor', 'en', 1),
    (12, '赵敏', 'adminzhao@test.com', '13700137001', ${hash}, 'admin', 'zh', 1),
    (13, '钱峰', 'adminqian@test.com', '13700137002', ${hash}, 'admin', 'zh', 1) ON DUPLICATE KEY UPDATE name=name`;

  // Patients
  await prisma.$executeRaw`INSERT INTO patients (id, user_id, date_of_birth, gender, blood_type) VALUES
    (1, 1, '1990-05-15', 'male', 'A'), (2, 2, '1985-08-22', 'female', 'B'),
    (3, 3, '2000-12-01', 'male', 'O'), (4, 4, '1978-03-10', 'female', 'AB'),
    (5, 5, '1995-07-20', 'male', 'A'), (6, 6, '1965-11-30', 'female', 'O') ON DUPLICATE KEY UPDATE user_id=user_id`;

  // Doctors
  await prisma.$executeRaw`INSERT INTO doctors (id, user_id, license_number, qualification, biography, consultation_fee, years_of_experience, is_available) VALUES
    (1, 7, 'MDSH20201001', '医学博士, 主任医师', '毕业于上海交通大学医学院，从事心血管内科临床工作20余年', 200.00, 22, 1),
    (2, 8, 'MDSH20201002', '医学硕士, 副主任医师', '复旦大学医学院硕士，儿科领域工作15年', 150.00, 15, 1),
    (3, 9, 'MDSH20201003', '医学博士, 主任医师', '北京协和医学院博士，皮肤科专家', 180.00, 18, 1),
    (4, 10, 'MDSH20201004', '医学硕士, 主治医师', '中山医科大学硕士，妇产科工作12年', 120.00, 12, 1),
    (5, 11, 'MDSH20201005', '医学博士, 副主任医师', 'Johns Hopkins University PhD, neurology specialist', 250.00, 10, 1) ON DUPLICATE KEY UPDATE user_id=user_id`;

  // Admins
  await prisma.$executeRaw`INSERT INTO admins (id, user_id, role) VALUES
    (1, 12, 'super_admin'), (2, 13, 'admin') ON DUPLICATE KEY UPDATE user_id=user_id`;

  // Departments
  await prisma.$executeRaw`INSERT INTO departments (id, name, name_en, is_active) VALUES
    (1, '心血管内科', 'Cardiology', 1), (2, '儿科', 'Pediatrics', 1),
    (3, '皮肤科', 'Dermatology', 1), (4, '妇产科', 'Obstetrics & Gynecology', 1),
    (5, '神经内科', 'Neurology', 1), (6, '消化内科', 'Gastroenterology', 1),
    (7, '呼吸内科', 'Pulmonology', 1), (8, '骨科', 'Orthopedics', 1),
    (9, '眼科', 'Ophthalmology', 1), (10, '中医科', 'Traditional Chinese Medicine', 1) ON DUPLICATE KEY UPDATE name=name`;

  // Doctor-Department mapping
  await prisma.$executeRaw`INSERT INTO doctor_departments (doctor_id, department_id) VALUES
    (1, 1), (1, 6), (2, 2), (2, 7), (2, 10), (3, 3), (3, 10), (3, 1),
    (4, 4), (4, 2), (5, 5), (5, 1) ON DUPLICATE KEY UPDATE doctor_id=doctor_id`;

  // Schedules
  await prisma.$executeRaw`INSERT INTO schedules (id, doctor_id, date, is_available) VALUES
    (1, 1, '2026-05-04', 1), (2, 1, '2026-05-05', 1), (3, 2, '2026-05-04', 1),
    (4, 2, '2026-05-06', 1), (5, 3, '2026-05-04', 1), (6, 3, '2026-05-05', 0),
    (7, 4, '2026-05-05', 1), (8, 4, '2026-05-06', 1), (9, 5, '2026-05-04', 1),
    (10, 5, '2026-05-06', 1) ON DUPLICATE KEY UPDATE doctor_id=doctor_id`;

  // Time slots
  await prisma.$executeRaw`INSERT INTO time_slots (id, schedule_id, start_time, end_time, is_booked) VALUES
    (1, 1, '09:00', '09:30', 0), (2, 1, '09:30', '10:00', 0), (3, 1, '10:00', '10:30', 0),
    (4, 2, '09:00', '09:30', 0), (5, 2, '09:30', '10:00', 0),
    (6, 3, '10:00', '10:30', 0), (7, 3, '10:30', '11:00', 0), (8, 4, '14:00', '14:30', 0),
    (9, 5, '14:00', '14:30', 0), (10, 5, '15:00', '15:30', 0),
    (11, 6, '09:00', '09:30', 0), (12, 7, '09:00', '09:30', 0),
    (13, 8, '09:00', '09:30', 0), (14, 9, '10:00', '10:30', 0) ON DUPLICATE KEY UPDATE schedule_id=schedule_id`;

  console.log('Seed data inserted successfully');
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect());
