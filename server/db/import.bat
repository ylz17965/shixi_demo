@chcp 65001 > nul
"E:\mysql\bin\mysql.exe" -u root -p123456 --default-character-set=utf8mb4 med_consult < "E:\test_demo\server\db\seed.sql"
