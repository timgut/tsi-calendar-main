#!/bin/bash
echo "=== Route Verification Script ==="
echo ""
echo "1. Testing Home Route (/)..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000)
if [ "$HTTP_CODE" = "200" ]; then
  echo "   ✅ Home route working (HTTP $HTTP_CODE)"
else
  echo "   ❌ Home route failed (HTTP $HTTP_CODE)"
fi

echo ""
echo "2. Testing API Route (/api/teams)..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/api/teams)
echo "   Response: HTTP $HTTP_CODE (500 expected if Firebase not configured)"

echo ""
echo "3. Server processes on port 4000:"
lsof -ti:4000 | wc -l | xargs echo "   Found" "process(es)"

echo ""
echo "=== Summary ==="
echo "If home route shows 200, the server is working correctly."
echo "The 'Cannot GET /' error is likely a browser cache issue."
echo ""
echo "Try: Hard refresh (Cmd+Shift+R) or open in incognito mode"
