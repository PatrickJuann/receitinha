#!/bin/bash
# cria um banco local limpo: bash testes/preparar.sh NOME
set -e
cd "$(dirname "$0")/.."
P="postgres://teste:teste@127.0.0.1:5432"
psql -q "$P/postgres" -c "drop database if exists $1" -c "create database $1"
psql -q -v ON_ERROR_STOP=1 "$P/$1" -f testes/base.sql
for m in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 "$P/$1" -f "$m"; done
