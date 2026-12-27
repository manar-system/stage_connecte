-- À exécuter une seule fois, en tant que super-utilisateur PostgreSQL :
--   psql -U postgres -f setup_postgres.sql
CREATE USER stage_connect WITH PASSWORD 'stage_connect' CREATEDB;
CREATE DATABASE stage_connect OWNER stage_connect ENCODING 'UTF8';
