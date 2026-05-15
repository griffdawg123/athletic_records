#!/bin/bash
set -e

# Athletic Records — EC2 bootstrap
# Update with your actual deployment method (Docker, systemd, etc.)

export ENV="${env}"
export DB_HOST="${db_host}"
export DB_NAME="${db_name}"
export DB_USER="${db_user}"
export DB_PASSWORD="${db_password}"
export VITE_API_URL="${frontend_api_url}"

cat <<EOF > /etc/profile.d/athletic-records.sh
export ENV=$ENV
export DB_HOST=$DB_HOST
export DB_NAME=$DB_NAME
export DB_USER=$DB_USER
export DB_PASSWORD=$DB_PASSWORD
export VITE_API_URL=$VITE_API_URL
EOF

echo "Bootstrap complete for environment: $ENV"
