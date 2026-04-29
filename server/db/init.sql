-- ============================================================
-- Online Medical Consultation System - Database Schema
-- Database: MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS med_consult
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE med_consult;

-- ============================================================
-- 1. users - User base table
-- ============================================================
CREATE TABLE users (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(255) UNIQUE NOT NULL,
  phone           VARCHAR(20) UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('patient','doctor','admin') NOT NULL,
  avatar_url      VARCHAR(500),
  lang            VARCHAR(5) DEFAULT 'zh' COMMENT 'zh | en',
  is_active       TINYINT(1) DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. patients - Patient info
-- ============================================================
CREATE TABLE patients (
  id                  BIGINT PRIMARY KEY,
  user_id             BIGINT UNIQUE NOT NULL,
  date_of_birth       DATE,
  gender              ENUM('male','female'),
  blood_type          VARCHAR(5),
  allergies           TEXT COMMENT '过敏史 / Allergies',
  medical_history     TEXT COMMENT '既往病史 / Medical history',
  emergency_contact   VARCHAR(100) COMMENT '紧急联系人 / Emergency contact',
  emergency_phone     VARCHAR(20),
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 3. doctors - Doctor info
-- ============================================================
CREATE TABLE doctors (
  id                  BIGINT PRIMARY KEY,
  user_id             BIGINT UNIQUE NOT NULL,
  license_number      VARCHAR(50) UNIQUE NOT NULL COMMENT '执业证号 / License number',
  qualification       VARCHAR(200) COMMENT '学历资质 / Qualification',
  biography           TEXT,
  consultation_fee    DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '问诊费 / Consultation fee',
  years_of_experience TINYINT UNSIGNED,
  is_available        TINYINT(1) DEFAULT 1 COMMENT '是否在线接诊',
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 4. admins - Admin info
-- ============================================================
CREATE TABLE admins (
  id              BIGINT PRIMARY KEY,
  user_id         BIGINT UNIQUE NOT NULL,
  role            ENUM('super_admin','admin','operator') NOT NULL DEFAULT 'operator',
  permissions     JSON COMMENT '权限配置 / Permissions',
  last_login_at   TIMESTAMP,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 5. departments - Medical departments (multi-language)
-- ============================================================
CREATE TABLE departments (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL COMMENT '中文名称',
  name_en         VARCHAR(100) NOT NULL COMMENT 'English name',
  description     TEXT COMMENT '中文描述',
  description_en  TEXT COMMENT 'English description',
  icon_url        VARCHAR(500),
  is_active       TINYINT(1) DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 6. doctor_departments - Doctor-department mapping
-- ============================================================
CREATE TABLE doctor_departments (
  doctor_id       BIGINT NOT NULL,
  department_id   BIGINT NOT NULL,
  PRIMARY KEY (doctor_id, department_id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 7. schedules - Doctor schedule
-- ============================================================
CREATE TABLE schedules (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  doctor_id       BIGINT NOT NULL,
  date            DATE NOT NULL,
  is_available    TINYINT(1) DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_doctor_date (doctor_id, date),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 8. appointments - Appointment records
-- ============================================================
CREATE TABLE appointments (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id          BIGINT NOT NULL,
  doctor_id           BIGINT NOT NULL,
  department_id       BIGINT NOT NULL,
  appointment_date    DATE NOT NULL,
  start_time          TIME NOT NULL,
  status              ENUM('pending','confirmed','in_progress','completed','cancelled') DEFAULT 'pending',
  chief_complaint     TEXT COMMENT '主诉 / Chief complaint',
  notes               TEXT,
  cancellation_reason VARCHAR(500),
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB;

-- ============================================================
-- 9. time_slots - Available time slots
-- ============================================================
CREATE TABLE time_slots (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  schedule_id     BIGINT NOT NULL,
  start_time      TIME NOT NULL,
  end_time        TIME NOT NULL,
  is_booked       TINYINT(1) DEFAULT 0,
  appointment_id  BIGINT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- 10. consultations - Consultation sessions
-- ============================================================
CREATE TABLE consultations (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_id  BIGINT NOT NULL UNIQUE,
  patient_id      BIGINT NOT NULL,
  doctor_id       BIGINT NOT NULL,
  type            ENUM('video','audio','chat') NOT NULL DEFAULT 'chat',
  status          ENUM('waiting','in_progress','completed') DEFAULT 'waiting',
  room_id         VARCHAR(100) COMMENT 'RTC room ID',
  started_at      TIMESTAMP,
  ended_at        TIMESTAMP,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB;

-- ============================================================
-- 11. chat_messages - Chat messages during consultation
-- ============================================================
CREATE TABLE chat_messages (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  consultation_id   BIGINT NOT NULL,
  sender_id         BIGINT NOT NULL,
  type              ENUM('text','image','file') NOT NULL DEFAULT 'text',
  content           TEXT,
  file_url          VARCHAR(500),
  sent_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read           TINYINT(1) DEFAULT 0,
  FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ============================================================
-- 12. medical_records - Medical records
-- ============================================================
CREATE TABLE medical_records (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id      BIGINT NOT NULL,
  doctor_id       BIGINT NOT NULL,
  appointment_id  BIGINT,
  diagnosis       TEXT COMMENT '诊断结果 / Diagnosis',
  symptoms        TEXT COMMENT '症状描述 / Symptoms',
  treatment_plan  TEXT COMMENT '治疗方案 / Treatment plan',
  doctor_notes    TEXT COMMENT '医生备注 / Doctor notes',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- 13. prescriptions - Prescriptions
-- ============================================================
CREATE TABLE prescriptions (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  medical_record_id   BIGINT NOT NULL,
  patient_id          BIGINT NOT NULL,
  doctor_id           BIGINT NOT NULL,
  diagnosis_summary   TEXT,
  notes               TEXT,
  issued_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active           TINYINT(1) DEFAULT 1,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (medical_record_id) REFERENCES medical_records(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB;

-- ============================================================
-- 14. prescription_items - Prescription details
-- ============================================================
CREATE TABLE prescription_items (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  prescription_id   BIGINT NOT NULL,
  medicine_name     VARCHAR(200) NOT NULL COMMENT '中文药名',
  medicine_name_en  VARCHAR(200) COMMENT 'English name',
  dosage            VARCHAR(50) COMMENT '用量 / Dosage (e.g. 500mg)',
  frequency         VARCHAR(100) COMMENT '频率 / Frequency (e.g. twice daily)',
  duration          VARCHAR(50) COMMENT '疗程 / Duration (e.g. 7 days)',
  quantity          INT UNSIGNED,
  notes             TEXT,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 15. reviews - Doctor reviews
-- ============================================================
CREATE TABLE reviews (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_id  BIGINT NOT NULL UNIQUE,
  patient_id      BIGINT NOT NULL,
  doctor_id       BIGINT NOT NULL,
  rating          TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment         TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB;

-- ============================================================
-- 16. notifications - Notifications (multi-language)
-- ============================================================
CREATE TABLE notifications (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id         BIGINT NOT NULL,
  title           VARCHAR(200) NOT NULL COMMENT '中文标题',
  title_en        VARCHAR(200) NOT NULL COMMENT 'English title',
  content         TEXT COMMENT '中文内容',
  content_en      TEXT COMMENT 'English content',
  type            ENUM('appointment','consultation','system') NOT NULL,
  is_read         TINYINT(1) DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Indexes
-- ============================================================

-- appointments
CREATE INDEX idx_appointments_patient_status ON appointments(patient_id, status);
CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);
CREATE INDEX idx_appointments_status_date ON appointments(status, appointment_date);

-- time_slots
CREATE INDEX idx_slots_available ON time_slots(schedule_id, is_booked);

-- consultations
CREATE INDEX idx_consultations_patient ON consultations(patient_id, status);

-- medical_records
CREATE INDEX idx_medical_records_patient ON medical_records(patient_id);

-- chat_messages
CREATE INDEX idx_messages_consultation ON chat_messages(consultation_id, sent_at);

-- notifications
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at);

-- reviews
CREATE INDEX idx_reviews_doctor ON reviews(doctor_id, rating);
