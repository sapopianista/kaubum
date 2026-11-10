#!/bin/bash
set -e

echo "[+] Configurando MySQL com usuário root e senha aluno..."
sudo mysql < /home/tiago/Documentos/kaubum/setup-db.sql
sudo mysql kaubum < /home/tiago/Documentos/kaubum/schema.sql

echo "[+] Testando conexão com mysql -u root -paluno..."
mysql -u root -paluno -e "SHOW TABLES FROM kaubum;"

echo "[+] Banco MySQL configurado e inicializado com sucesso!"
