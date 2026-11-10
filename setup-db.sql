-- Configuração do usuário root e banco de dados Kaubum
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'aluno';
CREATE DATABASE IF NOT EXISTS kaubum CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON kaubum.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
