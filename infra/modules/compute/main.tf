resource "aws_instance" "app" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  subnet_id              = var.subnet_ids[0]
  vpc_security_group_ids = [var.security_group_id]

  associate_public_ip_address = true

  root_block_device {
    volume_type = "gp3"
    volume_size = var.root_volume_size
  }

  user_data_base64 = base64encode(templatefile("${path.module}/user_data.sh", {
    env               = var.env
    db_host           = var.db_endpoint
    db_name           = var.db_name
    db_user           = var.db_user
    db_password       = var.db_password
    frontend_api_url  = "http://${var.frontend_dns != "" ? var.frontend_dns : "localhost:8000"}"
  }))

  tags = { Name = "${var.env}-app-server" }
}

resource "aws_eip" "app" {
  instance = aws_instance.app.id
  domain   = "vpc"

  tags = { Name = "${var.env}-app-eip" }
}
