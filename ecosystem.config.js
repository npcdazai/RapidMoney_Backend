module.exports = {
  apps: [
    {
      name: 'rapidmoney-backend [4000]',
      script: './server.js',
      cwd: '/home/ubuntu/RapidMoney_Projects/RapidMoney_Backend',

      // Fork mode, single instance. Bump to cluster mode with:
      //   instances: 'max', exec_mode: 'cluster'
      instances: 1,
      exec_mode: 'fork',

      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },

      // Restart policy
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000,

      // Logs
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

      kill_timeout: 5000,
    },
  ],
};
