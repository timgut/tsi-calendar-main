# Troubleshooting "Cannot GET /" Error

## The Issue
You're seeing "Cannot GET /" but the server logs show `GET / 200 in 2475ms`, meaning the route exists and is working.

## Possible Causes & Solutions

### 1. Browser Cache (Most Likely)
**Solution:** Hard refresh your browser
- **Mac**: `Cmd + Shift + R`
- **Windows/Linux**: `Ctrl + Shift + F5` or `Ctrl + Shift + R`
- Or open an **Incognito/Private window** and try `http://localhost:4000`

### 2. Service Worker or Proxy
If you have a service worker or proxy running:
- Clear browser cache completely
- Disable any browser extensions that might intercept requests
- Check if you're using a VPN or proxy

### 3. Wrong Port or URL
Verify you're accessing:
- ✅ Correct URL: `http://localhost:4000`
- ❌ NOT: `https://localhost:4000` (no HTTPS)
- ❌ NOT: `http://127.0.0.1:3000` (old default port)

### 4. Another Server Running
Check if something else is on port 4000:
```bash
lsof -ti:4000
```

### 5. Browser Console Errors
Open browser Developer Tools (F12) and check:
- Console tab for JavaScript errors
- Network tab to see the actual HTTP request/response

## Verification Steps

1. **Test from terminal:**
   ```bash
   curl http://localhost:4000
   ```
   Should return HTML content, not "Cannot GET /"

2. **Check server is running:**
   ```bash
   ps aux | grep "next dev"
   ```

3. **Try a different browser:**
   - Firefox, Chrome, Safari, or Edge

4. **Check the terminal where npm run dev is running:**
   - Should show: `GET / 200 in XXXXms`
   - If you see errors, share them

## Quick Test Script

Run this to verify everything is working:
```bash
curl -I http://localhost:4000
```

Expected output should include:
```
HTTP/1.1 200 OK
X-Powered-By: Next.js
Content-Type: text/html; charset=utf-8
```

If you see this, the server is working correctly and the issue is browser-side.

