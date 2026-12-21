#!/bin/bash
set -eu
cd "$(dirname "$0")"
if [ -n "${NOETIK_SITE_URL:-}" ]; then echo "Use a local copy for the demo."; exit 1; fi
export NOETIK_LOCAL_DEMO=yes
export NOETIK_TEST_PASSWORD='Studio-42-Local!'
echo "Isolated demo only · http://localhost:3000/studio"
echo "Email: test@noetik.test"
echo "Password: $NOETIK_TEST_PASSWORD"
exec bash start.sh
