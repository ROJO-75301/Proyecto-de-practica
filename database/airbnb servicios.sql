CREATE DATABASE airbnb_servicios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

SHOW DATABASES;

CREATE USER 'airbnb_user'@'localhost' IDENTIFIED BY 'Airbnb2026Dev';
GRANT ALL PRIVILEGES ON airbnb_servicios.* TO 'airbnb_user'@'localhost';
FLUSH PRIVILEGES;

ALTER USER 'root'@'localhost' IDENTIFIED BY 'P1k4chu';

UPDATE users SET role = 'admin' WHERE email = 'mnecuzegut@gmail.com';

USE airbnb_servicios;