provider "aws" {
  region = var.aws_region
}

module "networking" {
  source = "../../modules/networking"

  env                = "prod"
  vpc_cidr           = "10.2.0.0/16"
  public_subnet_cidrs = ["10.2.1.0/24", "10.2.2.0/24"]
  azs                = ["us-east-1a", "us-east-1b"]
  admin_cidrs        = var.admin_cidrs
}

module "database" {
  source = "../../modules/database"

  env              = "prod"
  instance_class   = "db.t3.medium"
  allocated_storage = 50
  max_allocated_storage = 200

  master_username = var.db_master_username
  master_password = var.db_master_password

  subnet_ids        = module.networking.public_subnet_ids
  security_group_id = module.networking.rds_security_group_id

  multi_az                = true
  backup_retention_days  = 30
  deletion_protection    = true
  skip_final_snapshot    = false
}

module "compute" {
  source = "../../modules/compute"

  env              = "prod"
  ami_id           = "ami-0c02fb55956c7d316"
  instance_type    = "t3.medium"
  root_volume_size = 50

  subnet_ids        = module.networking.public_subnet_ids
  security_group_id = module.networking.ec2_security_group_id

  db_endpoint = module.database.db_endpoint
  db_name     = module.database.db_name
  db_user     = var.db_master_username
  db_password = var.db_master_password
}
