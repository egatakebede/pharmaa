# Production Deployment Guide

## Prerequisites
- Node.js 18+
- PostgreSQL database
- Domain name and SSL certificate

## Environment Setup

1. **Copy environment template:**
   ```bash
   cp .env.production .env
   ```

2. **Update environment variables:**
   - `DATABASE_URL`: Your production PostgreSQL connection string
   - `JWT_SECRET`: Generate a secure 32+ character secret
   - `ADMIN_EMAIL`: Your admin email address
   - `ADMIN_PASSWORD`: Secure admin password

## Database Setup

1. **Create production database:**
   ```sql
   CREATE DATABASE evangelism_prod;
   ```

2. **Run database setup:**
   ```bash
   npm run setup-db
   ```

3. **Create admin user:**
   ```bash
   npm run create-admin
   ```

## Application Deployment

1. **Install dependencies:**
   ```bash
   npm install --production
   ```

2. **Build frontend:**
   ```bash
   npm run build
   ```

3. **Start production server:**
   ```bash
   npm start
   ```

## Security Checklist

- [ ] Change default admin password
- [ ] Use HTTPS in production
- [ ] Set secure JWT secret (32+ characters)
- [ ] Configure database with restricted user permissions
- [ ] Set up proper firewall rules
- [ ] Enable rate limiting
- [ ] Configure CORS for your domain only
- [ ] Set up monitoring and logging

## Telegram Bot Setup

1. Create bot with @BotFather
2. Set webhook URL to your domain
3. Update TELEGRAM_BOT_TOKEN in .env

## Monitoring

- Check logs: `pm2 logs` (if using PM2)
- Monitor database connections
- Set up health checks on `/health` endpoint

## Backup

- Regular database backups
- Environment variables backup
- Application code versioning