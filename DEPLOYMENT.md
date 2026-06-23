# SimpleCart AWS EC2 Deployment Guide

## Prerequisites
1. AWS Account
2. AWS CLI installed and configured
3. Domain name (optional, for SES)
4. EC2 Key Pair

## Step 1: Launch EC2 Instance
1. Go to AWS Console > EC2
2. Launch Instance:
   - AMI: Amazon Linux 2 AMI
   - Instance Type: t2.medium or better
   - Key Pair: Select or create new
   - Security Group:
     - Allow SSH (port 22) from your IP
     - Allow HTTP (port 80)
     - Allow HTTPS (port 443)
   - Storage: 30GB or more
3. Launch and download key pair (PEM file)

## Step 2: Connect to EC2
```bash
ssh -i "your-key.pem" ec2-user@your-ec2-public-ip
```

## Step 3: Install Dependencies on EC2
```bash
# Update packages
sudo yum update -y

# Install Docker
sudo amazon-linux-extras install docker -y
sudo service docker start
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.24.5/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and log back in
exit
ssh -i "your-key.pem" ec2-user@your-ec2-public-ip
```

## Step 4: Deploy Application
```bash
# Clone your repo or copy files
# (Assuming your code is on GitHub: git clone your-repo; cd your-repo)

# Create .env file
cd workspace/React-project
cp backend/.env.example backend/.env
# Edit backend/.env with your production values

# Deploy
docker-compose up -d
```

## Step 5: Configure AWS SES
1. Go to AWS Console > SES
2. Verify Email Address
3. Obtain API keys from AWS IAM (with SES access)
4. Update your .env file with AWS credentials

## Maintenance
- View logs: `docker-compose logs -f`
- Restart services: `docker-compose restart`
- Update application: `docker-compose down && docker-compose up -d --build`
