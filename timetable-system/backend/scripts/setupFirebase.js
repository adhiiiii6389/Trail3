/**
 * Firebase Setup Helper Script
 * 
 * This script provides instructions and helps set up Firebase credentials
 * Run with: node scripts/setupFirebase.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('\n🔥 Firebase Setup Helper for Timetable Management System\n');
console.log('=' .repeat(70));
console.log('\nThis script will help you set up Firebase Admin SDK credentials.\n');
console.log('Project: timgen3-363a9\n');
console.log('=' .repeat(70));

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    console.log('\n📋 Setup Options:\n');
    console.log('1. Use Service Account JSON file (Recommended)');
    console.log('2. Use Environment Variables');
    console.log('3. View setup instructions');
    console.log('4. Check current configuration');
    console.log('5. Exit\n');
    
    const choice = await question('Select an option (1-5): ');
    
    switch(choice.trim()) {
        case '1':
            await setupServiceAccount();
            break;
        case '2':
            await setupEnvVariables();
            break;
        case '3':
            showInstructions();
            break;
        case '4':
            checkConfiguration();
            break;
        case '5':
            console.log('\n👋 Goodbye!\n');
            rl.close();
            return;
        default:
            console.log('\n❌ Invalid option. Please try again.\n');
            rl.close();
            return;
    }
    
    rl.close();
}

async function setupServiceAccount() {
    console.log('\n📁 Service Account JSON File Setup\n');
    console.log('=' .repeat(70));
    console.log('\n🔗 Follow these steps:\n');
    console.log('1. Open: https://console.firebase.google.com/project/timgen3-363a9/settings/serviceaccounts/adminsdk');
    console.log('2. Click "Generate New Private Key"');
    console.log('3. Download the JSON file');
    console.log('4. Save it as: backend/config/serviceAccountKey.json\n');
    
    const hasFile = await question('Have you downloaded and saved the file? (yes/no): ');
    
    if (hasFile.toLowerCase() === 'yes' || hasFile.toLowerCase() === 'y') {
        const serviceAccountPath = path.join(__dirname, '..', 'config', 'serviceAccountKey.json');
        
        if (fs.existsSync(serviceAccountPath)) {
            console.log('\n✅ Service account file found!');
            console.log('📍 Location:', serviceAccountPath);
            
            // Verify it's valid JSON
            try {
                const keyData = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
                if (keyData.project_id && keyData.private_key && keyData.client_email) {
                    console.log('✅ File appears to be valid');
                    console.log('   Project ID:', keyData.project_id);
                    console.log('   Client Email:', keyData.client_email);
                    console.log('\n🚀 You can now run: npm run test:connection\n');
                } else {
                    console.log('⚠️  File may be incomplete or invalid');
                }
            } catch (error) {
                console.log('❌ Error reading file:', error.message);
            }
        } else {
            console.log('\n❌ File not found at:', serviceAccountPath);
            console.log('Please make sure you saved it in the correct location.\n');
        }
    } else {
        console.log('\n📖 Please download the file first, then run this script again.\n');
    }
}

async function setupEnvVariables() {
    console.log('\n🔧 Environment Variables Setup\n');
    console.log('=' .repeat(70));
    console.log('\nYou need to add these values to backend/.env:\n');
    console.log('FIREBASE_PROJECT_ID=timgen3-363a9');
    console.log('FIREBASE_CLIENT_EMAIL=your-service-account@timgen3-363a9.iam.gserviceaccount.com');
    console.log('FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\nYourKeyHere\\n-----END PRIVATE KEY-----\\n"');
    console.log('FIREBASE_DATABASE_URL=https://timgen3-363a9.firebaseio.com');
    console.log('FIREBASE_STORAGE_BUCKET=timgen3-363a9.firebasestorage.app\n');
    
    console.log('⚠️  Important Notes:');
    console.log('   - Private key must be wrapped in double quotes');
    console.log('   - Use \\n for line breaks (not actual newlines)');
    console.log('   - Get values from your service account JSON file\n');
    
    const openFile = await question('Would you like to open the .env file now? (yes/no): ');
    
    if (openFile.toLowerCase() === 'yes' || openFile.toLowerCase() === 'y') {
        const envPath = path.join(__dirname, '..', '.env');
        console.log('\n📍 File location:', envPath);
        console.log('Open this file in your text editor and add the credentials.\n');
    }
}

function showInstructions() {
    console.log('\n📖 Setup Instructions\n');
    console.log('=' .repeat(70));
    console.log('\n🔗 Detailed guide available at: docs/FIREBASE_SETUP.md\n');
    console.log('Quick steps:\n');
    console.log('1. Go to Firebase Console');
    console.log('   → https://console.firebase.google.com/project/timgen3-363a9\n');
    console.log('2. Settings → Service Accounts\n');
    console.log('3. Generate New Private Key\n');
    console.log('4. Save as: backend/config/serviceAccountKey.json\n');
    console.log('5. Run: npm run test:connection\n');
}

function checkConfiguration() {
    console.log('\n🔍 Checking Current Configuration\n');
    console.log('=' .repeat(70));
    
    const serviceAccountPath = path.join(__dirname, '..', 'config', 'serviceAccountKey.json');
    const envPath = path.join(__dirname, '..', '.env');
    
    // Check service account file
    console.log('\n1. Service Account JSON:');
    if (fs.existsSync(serviceAccountPath)) {
        console.log('   ✅ Found at:', serviceAccountPath);
        try {
            const keyData = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
            console.log('   📋 Project:', keyData.project_id);
            console.log('   📋 Email:', keyData.client_email);
        } catch (error) {
            console.log('   ⚠️  File exists but may be invalid');
        }
    } else {
        console.log('   ❌ Not found');
    }
    
    // Check .env file
    console.log('\n2. Environment Variables (.env):');
    if (fs.existsSync(envPath)) {
        console.log('   ✅ Found at:', envPath);
        const envContent = fs.readFileSync(envPath, 'utf8');
        const hasProjectId = envContent.includes('FIREBASE_PROJECT_ID=timgen3-363a9');
        const hasPrivateKey = envContent.includes('FIREBASE_PRIVATE_KEY=') && 
                             !envContent.includes('YOUR_PRIVATE_KEY_HERE');
        const hasClientEmail = envContent.includes('FIREBASE_CLIENT_EMAIL=');
        
        console.log('   ', hasProjectId ? '✅' : '❌', 'FIREBASE_PROJECT_ID');
        console.log('   ', hasClientEmail ? '✅' : '❌', 'FIREBASE_CLIENT_EMAIL');
        console.log('   ', hasPrivateKey ? '✅' : '❌', 'FIREBASE_PRIVATE_KEY');
    } else {
        console.log('   ❌ Not found');
    }
    
    console.log('\n3. Recommendation:');
    if (fs.existsSync(serviceAccountPath)) {
        console.log('   ✅ You are configured to use Service Account JSON');
        console.log('   🚀 Run: npm run test:connection\n');
    } else if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        const hasPrivateKey = envContent.includes('FIREBASE_PRIVATE_KEY=') && 
                             !envContent.includes('YOUR_PRIVATE_KEY_HERE');
        if (hasPrivateKey) {
            console.log('   ✅ You are configured to use Environment Variables');
            console.log('   🚀 Run: npm run test:connection\n');
        } else {
            console.log('   ⚠️  Configuration incomplete');
            console.log('   📋 Run this script again and choose option 1 or 2\n');
        }
    } else {
        console.log('   ❌ No configuration found');
        console.log('   📋 Run this script again and choose option 1 or 2\n');
    }
    
    console.log('=' .repeat(70) + '\n');
}

// Run the script
main().catch(error => {
    console.error('\n❌ Error:', error.message);
    rl.close();
});
