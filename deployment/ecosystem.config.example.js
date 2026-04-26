module.exports = {
  apps: [
    {
      name: "audiora-api",
      script: "src/server.js",
      cwd: "/var/www/audiora/backend-api",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
      },
    },
    {
      name: "audiora-worker",
      script: "src/jobs/worker.js",
      cwd: "/var/www/audiora/backend-api",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "700M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
