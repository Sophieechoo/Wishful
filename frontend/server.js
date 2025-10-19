const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001;

// Serve static files
app.use(express.static(__dirname));

// Route for the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Wishful frontend running at http://localhost:${PORT}`);
    console.log('📱 For mobile access, use your computer\'s IP address:');
    console.log(`   http://[YOUR_IP]:${PORT}`);
    console.log('💡 Find your IP with: ifconfig | grep "inet " | grep -v 127.0.0.1');
});