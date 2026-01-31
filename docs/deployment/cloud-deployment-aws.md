# Cloud Deployment Architecture (AWS)

## Overview

Production-ready AWS deployment architecture for DishDash platform.

## Architecture Diagram

```
                    ┌─────────────┐
                    │   Route 53  │
                    │   (DNS)     │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │ CloudFront  │
                    │    (CDN)    │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                   │                  │
┌───────▼────────┐  ┌──────▼──────┐  ┌───────▼────────┐
│   S3 Bucket    │  │  ALB        │  │  API Gateway   │
│  (Frontend)    │  │ (Load Bal)  │  │                │
└────────────────┘  └──────┬──────┘  └───────┬────────┘
                            │                 │
                    ┌───────┼─────────────────┼───────┐
                    │       │                 │       │
            ┌───────▼───┐ ┌─▼──────┐  ┌──────▼──────┐
            │   ECS     │ │  ECS   │  │   Lambda    │
            │ Container │ │Container│  │  Functions  │
            └───────┬───┘ └─┬──────┘  └─────────────┘
                    │       │
        ┌───────────┼───────┼───────────┐
        │           │       │           │
┌───────▼───┐ ┌─────▼───────▼─────┐ ┌──▼────────┐
│  MongoDB  │ │   ElastiCache      │ │   S3      │
│   Atlas   │ │    (Redis)         │ │ (Images)  │
└───────────┘ └───────────────────┘ └───────────┘
```

## AWS Services

### Compute

#### 1. Amazon ECS (Elastic Container Service)
- **Purpose**: Container orchestration for backend
- **Configuration**:
  - Fargate launch type (serverless)
  - Auto-scaling based on CPU/Memory
  - Multiple availability zones
  - Health checks

#### 2. AWS Lambda
- **Purpose**: Serverless functions
- **Use Cases**:
  - Image processing
  - Scheduled tasks
  - Webhook handlers
  - Background jobs

### Networking

#### 1. Application Load Balancer (ALB)
- **Purpose**: Distribute traffic to backend services
- **Features**:
  - SSL/TLS termination
  - Health checks
  - Path-based routing
  - Sticky sessions

#### 2. CloudFront CDN
- **Purpose**: Content delivery for frontend
- **Configuration**:
  - S3 origin for static assets
  - Custom error pages
  - Compression enabled
  - HTTPS only

#### 3. Route 53
- **Purpose**: DNS management
- **Features**:
  - Domain registration
  - Health checks
  - Failover routing
  - Geo-routing

### Database

#### 1. MongoDB Atlas
- **Purpose**: Primary database
- **Configuration**:
  - Multi-region cluster
  - Automated backups
  - Read replicas
  - Encryption at rest

#### 2. Amazon ElastiCache (Redis)
- **Purpose**: Caching and session storage
- **Configuration**:
  - Redis cluster mode
  - Multi-AZ deployment
  - Automatic failover
  - Backup enabled

### Storage

#### 1. Amazon S3
- **Purpose**: Static assets and file storage
- **Buckets**:
  - `dishdash-frontend`: Frontend build
  - `dishdash-images`: User/restaurant images
  - `dishdash-backups`: Database backups

#### 2. CloudFront Distribution
- **Purpose**: CDN for S3 buckets
- **Configuration**:
  - Custom domain
  - SSL certificate
  - Caching policies

### Security

#### 1. AWS WAF (Web Application Firewall)
- **Purpose**: Protect against common attacks
- **Rules**:
  - SQL injection protection
  - XSS protection
  - Rate limiting
  - IP whitelisting/blacklisting

#### 2. AWS Secrets Manager
- **Purpose**: Store sensitive configuration
- **Secrets**:
  - Database credentials
  - API keys
  - JWT secrets
  - Payment gateway keys

#### 3. AWS Certificate Manager
- **Purpose**: SSL/TLS certificates
- **Configuration**:
  - Free SSL certificates
  - Auto-renewal
  - Multiple domains

### Monitoring

#### 1. CloudWatch
- **Purpose**: Monitoring and logging
- **Features**:
  - Application logs
  - Metrics collection
  - Alarms
  - Dashboards

#### 2. AWS X-Ray
- **Purpose**: Distributed tracing
- **Features**:
  - Request tracing
  - Performance analysis
  - Service map

## Deployment Configuration

### ECS Task Definition
```json
{
  "family": "dishdash-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "dishdash/backend:latest",
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "MONGODB_URI",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:mongodb-uri"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/dishdash-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:5000/health || exit 1"],
        "interval": 30,
        "timeout": 5,
        "retries": 3
      }
    }
  ]
}
```

### ECS Service Configuration
```json
{
  "serviceName": "dishdash-backend",
  "cluster": "dishdash-cluster",
  "taskDefinition": "dishdash-backend",
  "desiredCount": 2,
  "launchType": "FARGATE",
  "networkConfiguration": {
    "awsvpcConfiguration": {
      "subnets": ["subnet-xxx", "subnet-yyy"],
      "securityGroups": ["sg-xxx"],
      "assignPublicIp": "ENABLED"
    }
  },
  "loadBalancers": [
    {
      "targetGroupArn": "arn:aws:elasticloadbalancing:...",
      "containerName": "backend",
      "containerPort": 5000
    }
  ],
  "autoScaling": {
    "minCapacity": 2,
    "maxCapacity": 10,
    "targetTrackingScalingPolicies": [
      {
        "targetValue": 70.0,
        "predefinedMetricSpecification": {
          "predefinedMetricType": "ECSServiceAverageCPUUtilization"
        }
      }
    ]
  }
}
```

## Infrastructure as Code

### Terraform Configuration
```hcl
# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "dishdash-cluster"
}

# Application Load Balancer
resource "aws_lb" "main" {
  name               = "dishdash-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id
}

# ElastiCache Redis
resource "aws_elasticache_replication_group" "redis" {
  replication_group_id       = "dishdash-redis"
  description                = "Redis cluster for DishDash"
  node_type                  = "cache.t3.micro"
  port                       = 6379
  parameter_group_name       = "default.redis7"
  num_cache_clusters         = 2
  automatic_failover_enabled = true
  multi_az_enabled           = true
}

# S3 Bucket for Frontend
resource "aws_s3_bucket" "frontend" {
  bucket = "dishdash-frontend"
}

resource "aws_s3_bucket_website_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }
}

# CloudFront Distribution
resource "aws_cloudfront_distribution" "frontend" {
  origin {
    domain_name = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id   = "S3-dishdash-frontend"
  }

  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"

  default_cache_behavior {
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-dishdash-frontend"

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
  }
}
```

## Deployment Steps

### 1. Infrastructure Setup
```bash
# Initialize Terraform
terraform init

# Plan changes
terraform plan

# Apply infrastructure
terraform apply
```

### 2. Backend Deployment
```bash
# Build Docker image
docker build -t dishdash-backend:latest ./backend

# Tag for ECR
docker tag dishdash-backend:latest \
  <account>.dkr.ecr.<region>.amazonaws.com/dishdash-backend:latest

# Push to ECR
docker push <account>.dkr.ecr.<region>.amazonaws.com/dishdash-backend:latest

# Update ECS service
aws ecs update-service \
  --cluster dishdash-cluster \
  --service dishdash-backend \
  --force-new-deployment
```

### 3. Frontend Deployment
```bash
# Build frontend
cd frontend
npm run build

# Sync to S3
aws s3 sync build/ s3://dishdash-frontend --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id <distribution-id> \
  --paths "/*"
```

## Cost Optimization

### Strategies
1. **Reserved Instances**: For predictable workloads
2. **Spot Instances**: For non-critical workloads
3. **Auto-Scaling**: Scale down during low traffic
4. **S3 Lifecycle Policies**: Archive old data
5. **CloudFront Caching**: Reduce origin requests
6. **ElastiCache**: Reduce database load

### Estimated Monthly Costs
- ECS Fargate: $50-200 (depending on traffic)
- ALB: $20-50
- ElastiCache: $15-30
- S3: $10-50 (depending on storage)
- CloudFront: $10-100 (depending on traffic)
- Route 53: $0.50 per hosted zone
- **Total**: ~$105-430/month (varies with usage)

## Security Best Practices

1. **VPC**: Isolate resources in private subnets
2. **Security Groups**: Restrict access
3. **IAM Roles**: Least privilege access
4. **Secrets Manager**: Encrypt sensitive data
5. **WAF**: Protect against attacks
6. **CloudTrail**: Audit all API calls
7. **Encryption**: Encrypt data at rest and in transit

## Monitoring & Alerts

### CloudWatch Alarms
- High CPU utilization (>80%)
- High memory usage (>90%)
- High error rate (>5%)
- Low request count (service down)

### SNS Notifications
- Email alerts for critical issues
- SMS for urgent problems
- Slack integration for team notifications

## Disaster Recovery

### Backup Strategy
- MongoDB Atlas automated backups
- S3 versioning enabled
- Cross-region replication
- Regular backup testing

### Recovery Procedures
1. Database restore from backup
2. ECS service rollback
3. CloudFront cache invalidation
4. DNS failover to backup region
