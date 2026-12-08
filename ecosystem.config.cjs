module.exports = {
  apps: [
    {
      name: 'fitnessinfuweb',
      script: './node_modules/next/dist/bin/next',
      args: 'start -p 7000',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 7000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 7000,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
  ],
};
