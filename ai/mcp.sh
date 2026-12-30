#!/bin/bash
# Usage: ai/mcp.sh <tool> '<json args>'
curl -s -X POST http://127.0.0.1:7801/call -H 'content-type: application/json' --data-binary "{\"tool\":\"$1\",\"args\":${2:-{\}}}"
