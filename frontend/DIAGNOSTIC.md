# IndexedDB Diagnostic Steps

## Issue: Keys Not Stored in IndexedDB

If you're seeing "Private key not found" and IndexedDB shows `Array(0)`, follow these steps:

### Step 1: Check IndexedDB Status

Open Browser Console (F12) and run:

```javascript
// Check if IndexedDB is available
console.log('IndexedDB available:', !!window.indexedDB);

// Check database
const checkDB = async () => {
  try {
    const request = indexedDB.open('E2EEMessenger', 1);
    request.onsuccess = () => {
      const db = request.result;
      console.log('✅ Database opened:', db.name);
      console.log('Object stores:', Array.from(db.objectStoreNames));
      
      // Check keys store
      const tx = db.transaction('keys', 'readonly');
      const store = tx.objectStore('keys');
      const getAll = store.getAll();
      getAll.onsuccess = () => {
        console.log('Keys in store:', getAll.result);
        console.log('Count:', getAll.result.length);
      };
    };
    request.onerror = (e) => {
      console.error('❌ Failed to open DB:', e.target.error);
    };
  } catch (err) {
    console.error('❌ Error:', err);
  }
};

checkDB();
```

### Step 2: Check Browser Permissions

1. **Chrome/Edge**: 
   - Go to `chrome://settings/content/all`
   - Find your site (`localhost:5173`)
   - Ensure "Storage" is allowed (not blocked)

2. **Firefox**:
   - Go to `about:preferences#privacy`
   - Check "Cookies and Site Data"
   - Ensure IndexedDB is not blocked

### Step 3: Check Storage Quota

Run in console:
```javascript
navigator.storage.estimate().then(estimate => {
  console.log('Storage quota:', estimate.quota);
  console.log('Storage used:', estimate.usage);
  console.log('Available:', estimate.quota - estimate.usage);
});
```

### Step 4: Clear and Retry

1. **Clear IndexedDB**:
   ```javascript
   // In browser console
   indexedDB.deleteDatabase('E2EEMessenger');
   console.log('Database deleted. Refresh page.');
   ```

2. **Refresh the page**

3. **Register again** and watch the console for:
   - `💾 Storing private key for userId: ...`
   - `✅ Private key securely stored in IndexedDB`
   - `✅ Storage verified - key exists in IndexedDB`

### Step 5: Check for Errors During Registration

When registering, watch the console for:
- Any red error messages
- `❌` symbols indicating failures
- Check if `storePrivateKey` completes successfully

---

## What I Need From You

Please provide:

1. **Browser and version** (e.g., Chrome 120, Firefox 121)

2. **Console output during registration** - Copy all console logs from:
   - When you click "Create Account"
   - Through the key generation process
   - Until you reach the chat interface

3. **IndexedDB status** - Run the diagnostic script above and share the output

4. **Any error messages** - Screenshot or copy any error messages

5. **MongoDB status** - Is MongoDB running? Can you connect to it?

---

## Quick Fix to Try

1. **Clear everything**:
   - Clear IndexedDB (use script above)
   - Clear browser cache
   - Clear localStorage: `localStorage.clear()`

2. **Restart both servers**:
   - Backend: Stop and restart `npm run dev`
   - Frontend: Stop and restart `npm run dev`

3. **Register fresh user**:
   - Use a new username
   - Watch console for storage messages
   - Check if keys are stored


