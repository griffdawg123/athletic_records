provider "aws" {
  region = var.aws_region
}

module "networking" {
  source = "../../modules/networking"

  env                = "dev"
  vpc_cidr           = "10.0.0.0/16"
  public_subnet_cidrs = ["10.0.1.0/24", "10.0.2.0/24"]
  azs                = ["us-east-1a", "us-east-1b"]
  admin_cidrs        = var.admin_cidrs
}

module "compute" {
  source = "../../modules/compute"

  env              = "dev"
  ami_id           = "ami-0c02fb55956c7d316" # Amazon Linux 2023 us-east-1
  instance_type    = "t3.micro"
  root_volume_size = 20

  subnet_ids        = module.networking.public_subnet_ids
  security_group_id = module.networking.ec2_security_group_id

  db_user     = var.db_master_username
  db_password = var.db_master_password
}
