#!/usr/bin/env bash
set -e

# Creates one database per service on initial Postgres container boot.
# All databases share the same superuser ($POSTGRES_USER).
#
# Connect using POSTGRES_DB (set by the official image from POSTGRES_ROOT_DB in compose).
# Do NOT use $POSTGRES_USER as dbname — that database is not created by default.

CONNECT_DB="${POSTGRES_DB:-${POSTGRES_ROOT_DB:-postgres}}"

create_db() {
  local dbname="$1"
  echo "Creating database: $dbname (via connect db: $CONNECT_DB)"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$CONNECT_DB" <<-EOSQL
    CREATE DATABASE "$dbname";
EOSQL
}

create_db "${POSTGRES_DB_IDENTITY:-platform_identity}"
create_db "${POSTGRES_DB_BANKER:-platform_banker}"
create_db "${POSTGRES_DB_INSTITUTION:-platform_institution}"
create_db "${POSTGRES_DB_CATALOG:-platform_catalog}"
create_db "${POSTGRES_DB_CUSTOMER:-platform_customer}"
create_db "${POSTGRES_DB_SIMULATION:-platform_simulation}"
create_db "${POSTGRES_DB_RANKING:-platform_ranking}"
create_db "${POSTGRES_DB_PROPOSAL:-platform_proposal}"
create_db "${POSTGRES_DB_CONTRACT:-platform_contract}"
create_db "${POSTGRES_DB_COMMISSION:-platform_commission}"
create_db "${POSTGRES_DB_BILLING:-platform_billing}"
create_db "${POSTGRES_DB_CRM:-platform_crm}"
create_db "${POSTGRES_DB_OPENFINANCE:-platform_openfinance}"
