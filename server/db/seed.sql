-- ============================================================
-- Test Data for Online Medical Consultation System
-- ============================================================

USE med_consult;

-- ============================================================
-- 1. users (13 records)
-- ============================================================
INSERT INTO users (id, name, email, phone, password_hash, role, lang, is_active) VALUES
(1,  '张三',     'zhangsan@test.com',    '13800138001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'zh', 1),
(2,  '李四',     'lisi@test.com',        '13800138002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'zh', 1),
(3,  '王五',     'wangwu@test.com',      '13800138003', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'zh', 1),
(4,  '赵六',     'zhaoliu@test.com',     '13800138004', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'zh', 1),
(5,  '孙七',     'sunqi@test.com',       '13800138005', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'en', 1),
(6,  '周八',     'zhouba@test.com',      '13800138006', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'patient', 'zh', 1),
(7,  '王建国',   'drwang@test.com',      '13900139001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'zh', 1),
(8,  '李文华',   'drli@test.com',        '13900139002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'zh', 1),
(9,  '陈光明',   'drchen@test.com',      '13900139003', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'zh', 1),
(10, '刘美玲',   'drliu@test.com',       '13900139004', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'zh', 1),
(11, '张伟',     'drzhang@test.com',     '13900139005', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'en', 1),
(12, '赵敏',     'adminzhao@test.com',   '13700137001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', 'zh', 1),
(13, '钱峰',     'adminqian@test.com',   '13700137002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', 'zh', 1);

-- ============================================================
-- 2. patients (6 records)
-- ============================================================
INSERT INTO patients (id, user_id, date_of_birth, gender, blood_type, allergies, medical_history, emergency_contact, emergency_phone) VALUES
(1, 1, '1990-05-15', 'male',   'A',   '青霉素过敏',          '高血压病史2年',              '张建国', '13911110001'),
(2, 2, '1985-08-22', 'female', 'B',   NULL,                   '糖尿病史5年',                '李母',   '13911110002'),
(3, 3, '2000-12-01', 'male',   'O',   '花粉过敏',             NULL,                         '王父',   '13911110003'),
(4, 4, '1978-03-10', 'female', 'AB',  NULL,                   '甲状腺功能减退',             '赵先生', '13911110004'),
(5, 5, '1995-07-20', 'male',   'A',   '海鲜过敏',             '哮喘病史',                   '孙小姐', '13911110005'),
(6, 6, '1965-11-30', 'female', 'O',   '磺胺类药物过敏',       '冠心病史10年, 高血压',       '周先生', '13911110006');

-- ============================================================
-- 3. doctors (5 records)
-- ============================================================
INSERT INTO doctors (id, user_id, license_number, qualification, biography, consultation_fee, years_of_experience, is_available) VALUES
(1, 7,  'MDSH20201001', '医学博士, 主任医师',       '毕业于上海交通大学医学院，从事心血管内科临床工作20余年，擅长高血压、冠心病等常见心血管疾病的诊治。', 200.00, 22, 1),
(2, 8,  'MDSH20201002', '医学硕士, 副主任医师',     '复旦大学医学院硕士，儿科领域工作15年，对儿童呼吸道疾病、过敏性疾病有丰富经验。',                        150.00, 15, 1),
(3, 9,  'MDSH20201003', '医学博士, 主任医师',       '北京协和医学院博士，皮肤科专家，擅长湿疹、银屑病、痤疮等皮肤病的诊断与治疗。',                    180.00, 18, 1),
(4, 10, 'MDSH20201004', '医学硕士, 主治医师',       '中山医科大学硕士，妇产科工作12年，擅长妇科炎症、月经不调、孕期保健等。',                            120.00, 12, 1),
(5, 11, 'MDSH20201005', '医学博士, 副主任医师',     'PhD from Johns Hopkins University, specializing in neurology. 10+ years experience in stroke and headache disorders.', 250.00, 10, 1);

-- ============================================================
-- 4. admins (2 records)
-- ============================================================
INSERT INTO admins (id, user_id, role, permissions) VALUES
(1, 12, 'super_admin', '{"system": true, "user_management": true, "appointment": true, "content": true}'),
(2, 13, 'admin',       '{"system": false, "user_management": true, "appointment": true, "content": false}');

-- ============================================================
-- 5. departments (10 records)
-- ============================================================
INSERT INTO departments (id, name, name_en, description, description_en, is_active) VALUES
(1,  '心血管内科', 'Cardiology',            '诊治心脏和血管系统疾病',                 'Diagnosis and treatment of heart and vascular diseases', 1),
(2,  '儿科',       'Pediatrics',            '儿童疾病预防与诊治',                     'Prevention and treatment of childhood diseases', 1),
(3,  '皮肤科',     'Dermatology',           '诊治皮肤及附属器疾病',                   'Diagnosis and treatment of skin diseases', 1),
(4,  '妇产科',     'Obstetrics & Gynecology', '女性生殖系统疾病及孕期保健',           'Women health and pregnancy care', 1),
(5,  '神经内科',   'Neurology',             '诊治神经系统疾病',                       'Diagnosis and treatment of nervous system diseases', 1),
(6,  '消化内科',   'Gastroenterology',      '诊治消化系统疾病',                       'Diagnosis and treatment of digestive system diseases', 1),
(7,  '呼吸内科',   'Pulmonology',           '诊治呼吸系统疾病',                       'Diagnosis and treatment of respiratory diseases', 1),
(8,  '骨科',       'Orthopedics',           '诊治骨骼关节肌肉疾病',                   'Diagnosis and treatment of bone and joint diseases', 1),
(9,  '眼科',       'Ophthalmology',         '诊治眼部疾病',                           'Diagnosis and treatment of eye diseases', 1),
(10, '中医科',     'Traditional Chinese Medicine', '中医药诊疗与调理',               'Traditional Chinese medicine diagnosis and treatment', 1);

-- ============================================================
-- 6. doctor_departments (12 records)
-- ============================================================
INSERT INTO doctor_departments (doctor_id, department_id) VALUES
(1, 1),  -- 王建国 -> 心血管内科
(1, 6),  -- 王建国 -> 消化内科
(2, 2),  -- 李文华 -> 儿科
(2, 7),  -- 李文华 -> 呼吸内科
(3, 3),  -- 陈光明 -> 皮肤科
(3, 10), -- 陈光明 -> 中医科
(4, 4),  -- 刘美玲 -> 妇产科
(4, 2),  -- 刘美玲 -> 儿科
(5, 5),  -- 张伟   -> 神经内科
(5, 1),  -- 张伟   -> 心血管内科
(3, 1),  -- 陈光明 -> 心血管内科 (some overlap)
(2, 10); -- 李文华 -> 中医科

-- ============================================================
-- 7. schedules (10 records)
-- ============================================================
INSERT INTO schedules (id, doctor_id, date, is_available) VALUES
(1,  1, '2026-05-04', 1),
(2,  1, '2026-05-05', 1),
(3,  2, '2026-05-04', 1),
(4,  2, '2026-05-06', 1),
(5,  3, '2026-05-04', 1),
(6,  3, '2026-05-05', 0),
(7,  4, '2026-05-05', 1),
(8,  4, '2026-05-06', 1),
(9,  5, '2026-05-04', 1),
(10, 5, '2026-05-06', 1);

-- ============================================================
-- 8. appointments (12 records)
-- ============================================================
INSERT INTO appointments (id, patient_id, doctor_id, department_id, appointment_date, start_time, status, chief_complaint, notes) VALUES
(1,  1, 1, 1, '2026-05-04', '09:00', 'confirmed',    '头晕、胸闷一周，血压偏高',                                '患者自述近期工作压力大'),
(2,  1, 2, 2, '2026-05-04', '10:00', 'confirmed',    '孩子咳嗽发热3天，体温38.5度',                            '患儿为6岁男童'),
(3,  2, 1, 1, '2026-05-04', '11:00', 'pending',      '心悸、气短，活动后加重',                                ''),
(4,  2, 3, 3, '2026-05-04', '14:00', 'confirmed',    '面部多发痤疮，反复发作半年',                            '曾外用药物效果不佳'),
(5,  3, 2, 2, '2026-05-04', '15:00', 'completed',    '小儿腹泻2天，每日5-6次',                                '已开药治疗'),
(6,  3, 1, 1, '2026-05-05', '09:00', 'confirmed',    '体检发现血脂异常，咨询用药',                            ''),
(7,  4, 4, 4, '2026-05-05', '10:00', 'confirmed',    '月经不调，周期紊乱3个月',                               ''),
(8,  4, 5, 5, '2026-05-05', '11:00', 'cancelled',    '头痛反复发作1月，伴恶心',                               '患者临时取消'),
(9,  5, 5, 5, '2026-05-04', '09:30', 'completed',    'Recurrent headache for 2 weeks',                        'MRI scheduled'),
(10, 5, 3, 3, '2026-05-04', '16:00', 'confirmed',    '手臂湿疹反复发作，瘙痒难忍',                            ''),
(11, 6, 4, 4, '2026-05-06', '09:00', 'pending',      '绝经后阴道出血3天',                                    '需进一步检查'),
(12, 6, 1, 1, '2026-05-06', '10:00', 'pending',      '高血压复诊，近期血压控制不佳',                          '调整用药方案');

-- ============================================================
-- 9. time_slots (14 records)
-- ============================================================
INSERT INTO time_slots (id, schedule_id, start_time, end_time, is_booked, appointment_id) VALUES
(1,  1,  '09:00', '09:30', 1, 1),
(2,  1,  '09:30', '10:00', 0, NULL),
(3,  1,  '10:00', '10:30', 0, NULL),
(4,  2,  '09:00', '09:30', 1, 6),
(5,  2,  '09:30', '10:00', 0, NULL),
(6,  3,  '10:00', '10:30', 1, 2),
(7,  3,  '10:30', '11:00', 0, NULL),
(8,  4,  '14:00', '14:30', 0, NULL),
(9,  5,  '14:00', '14:30', 1, 4),
(10, 5,  '15:00', '15:30', 1, 10),
(11, 6,  '09:00', '09:30', 1, 7),
(12, 7,  '09:00', '09:30', 1, 9),
(13, 8,  '09:00', '09:30', 0, NULL),
(14, 9,  '10:00', '10:30', 1, 11);

-- ============================================================
-- 10. consultations (12 records)
-- ============================================================
INSERT INTO consultations (id, appointment_id, patient_id, doctor_id, type, status, room_id, started_at, ended_at) VALUES
(1,  1,  1, 1, 'video', 'in_progress', 'room_v001', '2026-05-04 09:02:00', NULL),
(2,  2,  1, 2, 'chat',  'in_progress', 'room_c002', '2026-05-04 10:05:00', NULL),
(3,  4,  2, 3, 'video', 'waiting',     'room_v003', NULL, NULL),
(4,  5,  3, 2, 'chat',  'completed',   'room_c004', '2026-05-04 15:02:00', '2026-05-04 15:25:00'),
(5,  6,  3, 1, 'video', 'waiting',     'room_v005', NULL, NULL),
(6,  7,  4, 4, 'audio', 'waiting',     'room_a006', NULL, NULL),
(7,  9,  5, 5, 'video', 'completed',   'room_v007', '2026-05-04 09:31:00', '2026-05-04 09:55:00'),
(8,  10, 5, 3, 'chat',  'waiting',     'room_c008', NULL, NULL),
(9,  3,  2, 1, 'chat',  'waiting',     NULL,        NULL, NULL),
(10, 11, 6, 4, 'video', 'waiting',     'room_v010', NULL, NULL),
(11, 12, 6, 1, 'audio', 'waiting',     'room_a011', NULL, NULL),
(12, 8,  4, 5, 'video', 'completed',   'room_v012', '2026-05-05 10:02:00', '2026-05-05 10:18:00');

-- ============================================================
-- 11. chat_messages (14 records)
-- ============================================================
INSERT INTO chat_messages (id, consultation_id, sender_id, type, content, file_url, sent_at, is_read) VALUES
(1,  1,  1, 'text',  '医生您好，我最近总是头晕，测量血压偏高。',                                    NULL,       '2026-05-04 09:02:30', 1),
(2,  1,  7, 'text',  '您好，请问您头晕多长时间了？最高血压是多少？',                              NULL,       '2026-05-04 09:03:00', 1),
(3,  1,  1, 'text',  '大概一周了，最高到150/95。',                                                NULL,       '2026-05-04 09:03:30', 1),
(4,  1,  7, 'text',  '好的，我先帮您开一些检查，请先做一下血常规和心电图。',                      NULL,       '2026-05-04 09:04:30', 1),
(5,  1,  1, 'text',  '好的，谢谢医生。',                                                          NULL,       '2026-05-04 09:05:00', 0),
(6,  4,  3, 'text',  '医生，孩子拉肚子两天了，一天拉五六次。',                                    NULL,       '2026-05-04 15:02:30', 1),
(7,  4,  8, 'text',  '大便是什么性状？有没有发烧？',                                              NULL,       '2026-05-04 15:03:00', 1),
(8,  4,  3, 'text',  '水样便，有点发烧38度。',                                                    NULL,       '2026-05-04 15:03:30', 1),
(9,  4,  8, 'text',  '我开一些蒙脱石散和口服补液盐，注意观察孩子精神状态。',                     NULL,       '2026-05-04 15:05:00', 1),
(10, 4,  3, 'text',  '好的，记住了，谢谢医生。',                                                  NULL,       '2026-05-04 15:05:30', 0),
(11, 7,  5, 'text',  'Hello doctor, I have a severe headache for the past 2 weeks.',              NULL,       '2026-05-04 09:32:00', 1),
(12, 7,  11, 'text', 'I see. Any other symptoms like nausea or vision problems?',                 NULL,       '2026-05-04 09:33:00', 1),
(13, 7,  5, 'text',  'Sometimes nausea, especially in the morning.',                              NULL,       '2026-05-04 09:34:00', 1),
(14, 7,  11, 'text', 'I recommend an MRI to rule out any serious conditions.',                     NULL,       '2026-05-04 09:36:00', 1);

-- ============================================================
-- 12. medical_records (10 records)
-- ============================================================
INSERT INTO medical_records (id, patient_id, doctor_id, appointment_id, diagnosis, symptoms, treatment_plan, doctor_notes) VALUES
(1,  1, 1, 1,  '高血压病1级',                    '头晕、胸闷、血压150/95mmHg',                   '建议服用氨氯地平5mg每日一次，低盐饮食，定期监测血压',               '需排除继发性高血压，建议做肾功能检查'),
(2,  3, 2, 5,  '急性肠炎',                        '腹泻水样便每日5-6次，发热38°C',                '口服蒙脱石散+补液盐，清淡饮食3天',                                 '注意观察脱水症状'),
(3,  2, 3, 4,  '中度痤疮',                        '面部多发炎性丘疹、脓疱',                        '外用阿达帕林凝胶+克林霉素，口服多西环素疗程4周',                  '避免辛辣刺激食物'),
(4,  4, 4, 7,  '月经不调（排卵障碍）',            '月经周期35-60天，经量少',                      '完善性激素六项检查，考虑口服短效避孕药调经3个周期',               '建议同时做甲状腺功能检查'),
(5,  5, 5, 9,  'Tension-type headache',           'Bilateral headache, nausea in morning',         'Prescribed ibuprofen 400mg PRN, recommend stress management',         'MRI ordered to rule out organic causes'),
(6,  5, 3, 10, '慢性湿疹',                        '双上肢红斑、丘疹、瘙痒',                       '外用糠酸莫米松乳膏，口服氯雷他定，避免接触刺激物',                '建议做过敏原检测'),
(7,  1, 1, 6,  '高脂血症',                        '体检发现LDL-C 4.2mmol/L',                      '建议阿托伐他汀10mg每晚一次，低脂饮食运动',                         '3个月后复查血脂'),
(8,  4, 5, 8,  NULL,                              NULL,                                            NULL,                                                             '预约已取消'),
(9,  6, 4, 11, NULL,                              '绝经后阴道出血',                                '建议宫腔镜检查+子宫内膜活检',                                     '需排除子宫内膜病变'),
(10, 6, 1, 12, NULL,                              '血压控制不佳 145/90mmHg',                      '调整氨氯地平至10mg每日一次',                                     '2周后复查血压');

-- ============================================================
-- 13. prescriptions (10 records)
-- ============================================================
INSERT INTO prescriptions (id, medical_record_id, patient_id, doctor_id, diagnosis_summary, notes, is_active) VALUES
(1,  1, 1, 1,  '高血压病1级',                                   '每日监测血压，2周后复诊',         1),
(2,  2, 3, 2,  '急性肠炎',                                      '注意补充水分，如有加重及时就医', 1),
(3,  3, 2, 3,  '中度痤疮',                                      '用药期间注意防晒',               1),
(4,  4, 4, 4,  '月经不调（排卵障碍）',                          '3个月后复诊评估疗效',            1),
(5,  5, 5, 5,  'Tension-type headache',                         'Follow up in 2 weeks',            1),
(6,  6, 5, 3,  '慢性湿疹',                                      '避免热水烫洗',                   1),
(7,  7, 1, 1,  '高脂血症',                                      '低脂饮食配合运动',               1),
(8,  9, 6, 4,  '绝经后阴道出血（待查）',                        '尽快安排宫腔镜检查',             1),
(9,  10, 6, 1, '高血压（药物调整）',                            '2周后复诊',                      1),
(10, 1, 1, 1,  '高血压病1级（复诊调整）',                      '如出现低血压症状及时联系',       0);

-- ============================================================
-- 14. prescription_items (12 records)
-- ============================================================
INSERT INTO prescription_items (id, prescription_id, medicine_name, medicine_name_en, dosage, frequency, duration, quantity, notes) VALUES
(1,  1,  '氨氯地平片',    'Amlodipine Tablets',       '5mg',         '每日一次',            '长期服用', 30,  '早餐后服用'),
(2,  2,  '蒙脱石散',      'Montmorillonite Powder',   '3g/袋',       '每日三次',            '3天',      9,   '餐前服用'),
(3,  2,  '口服补液盐III', 'Oral Rehydration Salts',   '5.125g/袋',   '按需服用',            '3天',      6,   '每袋冲250ml温水'),
(4,  3,  '阿达帕林凝胶',   'Adapalene Gel',            '0.1%',        '每晚一次外用',        '4周',      1,   '避光保存'),
(5,  3,  '多西环素片',     'Doxycycline Tablets',      '100mg',       '每日一次',            '4周',      28,  '餐后服用，多饮水'),
(6,  5,  'Ibuprofen',     '布洛芬片',                 '400mg',       'As needed for pain',   '2 weeks', 20,  'Do not exceed 3 tablets daily'),
(7,  6,  '糠酸莫米松乳膏', 'Mometasone Furoate Cream', '0.1%',        '每日一次外用',        '2周',      1,   '薄涂患处'),
(8,  6,  '氯雷他定片',     'Loratadine Tablets',       '10mg',        '每日一次',            '2周',      14,  '晚餐后服用'),
(9,  7,  '阿托伐他汀钙片', 'Atorvastatin Tablets',     '10mg',        '每晚一次',            '长期服用', 30,  '睡前服用'),
(10, 8,  '头孢克肟分散片', 'Cefixime Dispersible Tablets', '100mg',  '每日两次',            '7天',      14,  '预防感染'),
(11, 9,  '氨氯地平片',     'Amlodipine Tablets',       '10mg',        '每日一次',            '长期服用', 30,  '剂量调整为10mg'),
(12, 4,  '屈螺酮炔雌醇片', 'Drospirenone Tablets',     '3mg+0.03mg', '每日一次，连服21天',  '3周期',   63,  '停药7天后开始下一盒');

-- ============================================================
-- 15. reviews (10 records)
-- ============================================================
INSERT INTO reviews (id, appointment_id, patient_id, doctor_id, rating, comment) VALUES
(1,  5,  3, 2,  5, '李医生非常耐心，孩子看完就好了，非常感谢！'),
(2,  9,  5, 5,  4, 'Doctor Zhang is very professional and helpful.'),
(3,  1,  1, 1,  5, '王医生经验丰富，解释得很清楚，血压控制得很好。'),
(4,  4,  2, 3,  4, '陈医生很专业，用药后痤疮明显好转。'),
(5,  7,  4, 4,  5, '刘医生很温和，问诊很仔细，给了我很多建议。'),
(6,  10, 5, 3,  4, 'Good diagnosis, but waiting time was a bit long.'),
(7,  6,  3, 1,  5, '王医生非常专业，给出了详细的治疗建议。'),
(8,  2,  1, 2,  4, '李医生对孩子的病情判断准确，用药合理。'),
(9,  3,  2, 1,  3, '问诊时间有点短，不过诊断意见很专业。'),
(10, 8,  4, 5,  2, '预约被取消了，不太满意这次体验。');

-- ============================================================
-- 16. notifications (12 records)
-- ============================================================
INSERT INTO notifications (id, user_id, title, title_en, content, content_en, type, is_read) VALUES
(1,  1, '预约成功提醒',    'Appointment Confirmed',    '您已成功预约王建国医生2026-05-04 09:00的问诊。',                     'Your appointment with Dr. Wang Jianguo on 2026-05-04 09:00 has been confirmed.', 'appointment', 1),
(2,  7, '新预约通知',      'New Appointment',          '患者张三预约了您2026-05-04 09:00的问诊。',                            'Patient Zhang San has booked an appointment with you on 2026-05-04 09:00.', 'appointment', 1),
(3,  1, '问诊即将开始',    'Consultation Starting Soon', '您的问诊将于5分钟后开始，请做好准备。',                                'Your consultation will start in 5 minutes, please get ready.', 'consultation', 0),
(4,  3, '处方已开具',      'Prescription Issued',      '李医生已为您开具处方，请查看详情。',                                    'Dr. Li has issued a prescription for you. Please check the details.', 'consultation', 1),
(5,  5, 'Consultation Reminder', '问诊提醒',           'Your consultation with Dr. Zhang is scheduled at 09:30.',              '您与张医生的问诊预约在09:30。', 'appointment', 1),
(6,  6, '预约成功提醒',    'Appointment Confirmed',    '您已成功预约刘美玲医生2026-05-06 09:00的问诊。',                       'Your appointment with Dr. Liu Meiling on 2026-05-06 09:00 has been confirmed.', 'appointment', 1),
(7,  2, '问诊已完成',      'Consultation Completed',   '您与陈医生的问诊已完成，请对本次服务进行评价。',                         'Your consultation with Dr. Chen has been completed. Please leave a review.', 'consultation', 0),
(8,  13,'系统维护通知',    'System Maintenance',       '系统将于2026年5月6日02:00-04:00进行维护升级。',                         'System maintenance scheduled on May 6, 2026 02:00-04:00.', 'system', 1),
(9,  12,'新医生注册审核',  'New Doctor Registration',  '有一名新医生注册待审核，请及时处理。',                                  'A new doctor registration is pending review.', 'system', 1),
(10, 4, '预约取消通知',    'Appointment Cancelled',    '您预约的张医生2026-05-05 11:00的问诊已取消。',                         'Your appointment with Dr. Zhang on 2026-05-05 11:00 has been cancelled.', 'appointment', 1),
(11, 3, '用药提醒',        'Medication Reminder',      '请按时服用蒙脱石散，每日三次，餐前服用。',                               'Please take Montmorillonite Powder on time, three times daily before meals.', 'consultation', 0),
(12, 7, '问诊评价通知',    'New Review',               '患者王五对您的问诊服务进行了评价。',                                    'Patient Wang Wu has reviewed your consultation service.', 'system', 0);
