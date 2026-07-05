// Deployment configuration for PM2
module.exports = {
    apps: [
        {
            name: 'vytrion-backend',
            script: 'npm',
            args: 'start',
            cwd: '/home/ec2-user/victor-backend/backend',
            env: {
                NODE_ENV: 'production',
                PORT: 5000
            },
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: '1G'
        }
    ]
};
