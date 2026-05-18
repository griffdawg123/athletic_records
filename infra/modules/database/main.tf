resource "aws_db_subnet_group" "main" {
  name       = "${var.env}-db-subnet-group"
  subnet_ids = var.subnet_ids

  tags = { Name = "${var.env}-db-subnet-group" }
}

resource "aws_db_parameter_group" "main" {
  name   = "${var.env}-db-params"
  family = "postgres16"

  tags = { Name = "${var.env}-db-params" }
}

resource "aws_db_instance" "main" {
  identifier = "${var.env}-athletic-records"

  engine         = "postgres"
  engine_version = "16"
  instance_class = var.instance_class

  db_name  = "athletic_records_db"
  username = var.master_username
  password = var.master_password

  allocated_storage     = var.allocated_storage
  max_allocated_storage = var.max_allocated_storage

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [var.security_group_id]
  parameter_group_name   = aws_db_parameter_group.main.name

  multi_az                = var.multi_az
  backup_retention_period = var.backup_retention_days
  deletion_protection     = var.deletion_protection
  skip_final_snapshot     = var.skip_final_snapshot

  tags = { Name = "${var.env}-athletic-records" }
}
