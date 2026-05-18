#!/bin/bash
set -e

export ENV="${env}"
export DB_HOST="localhost"
export DB_NAME="athletic_records_db"
export DB_USER="${db_user}"
export DB_PASSWORD="${db_password}"
export VITE_API_URL="${frontend_api_url}"

cat <<ENVEOF > /etc/profile.d/athletic-records.sh
export ENV=$ENV
export DB_HOST=$DB_HOST
export DB_NAME=$DB_NAME
export DB_USER=$DB_USER
export DB_PASSWORD=$DB_PASSWORD
export VITE_API_URL=$VITE_API_URL
ENVEOF

# Install PostgreSQL 16
dnf install -y postgresql16 postgresql16-server

# Initialize the cluster
/usr/bin/postgresql-setup --initdb

# Allow password auth for local TCP connections
sed -i '/^host/s/ident/md5/' /var/lib/pgsql/data/pg_hba.conf

systemctl enable postgresql
systemctl start postgresql

# Create app user and database
sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';"
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"

echo "Bootstrap complete for environment: $ENV"
