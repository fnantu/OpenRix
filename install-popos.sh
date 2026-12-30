#!/usr/bin/env bash
set -e

echo "======================================================"
echo "🚀 OpenRix — Pop!_OS / Ubuntu / Debian Kurulum Aracı"
echo "======================================================"

if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  echo "✅ Docker ve Docker Compose bulundu. Konteyner başlatılıyor..."
  docker compose up -d --build
  IP_ADDR=$(hostname -I | awk '{print $1}')
  echo ""
  echo "🎉 OpenRix başarıyla başlatıldı!"
  echo "🌐 Yönetim Paneli : http://${IP_ADDR}:3000"
  echo "💬 OBS Chat URL   : http://${IP_ADDR}:3000/overlay/chat"
  echo "🔔 OBS Alert URL  : http://${IP_ADDR}:3000/overlay/alerts"
  echo "🎯 OBS Goals URL  : http://${IP_ADDR}:3000/overlay/goals"
  echo "📊 OBS Poll URL   : http://${IP_ADDR}:3000/overlay/poll"
  echo "🔢 OBS Counter URL: http://${IP_ADDR}:3000/overlay/counters"
  exit 0
fi

echo "📦 Docker bulunamadı, doğrudan Node.js 20 üzerinden kuruluyor..."
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

npm install
npm run build

echo "✅ Derleme tamamlandı. OpenRix başlatılıyor..."
npm start
