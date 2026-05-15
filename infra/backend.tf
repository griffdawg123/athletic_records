# State stored in S3 with DynamoDB locking.
# Bucket and table must exist before first apply.
# Configure per-environment in each environment's backend override.

terraform {
  backend "s3" {
    key = "athletic-records/terraform.tfstate"
  }
}
