#!/usr/bin/env bash
# Deployment Protection covers preview deployments. Production stays open.
# CI and UAT use the Protection Bypass for Automation secret.
# The name is VERCEL_AUTOMATION_BYPASS_SECRET. This script does not print the value.
set -euo pipefail

SCOPE="${VERCEL_SCOPE:-nfc-engs-projects}"
PROJECT="${VERCEL_PROJECT:-flashdeck}"

echo "vercel.json has no key for which environments Deployment Protection covers."
echo "Inspect the project with:"
echo "  vercel project protection ${PROJECT} --scope ${SCOPE}"
echo
echo "Protection Bypass for Automation is the env name VERCEL_AUTOMATION_BYPASS_SECRET."
echo "CI sends it as the x-vercel-protection-bypass header."
echo "From a laptop:"
echo "  vercel curl /api/health --protection-bypass \"\$VERCEL_AUTOMATION_BYPASS_SECRET\""
