/**
 * Firebase Connection Test Script
 * 
 * This script tests the Firebase/Firestore connection before proceeding with
 * collection initialization or data population.
 * 
 * Run with: node scripts/testConnection.js
 */

const { db, testFirebaseConnection } = require('../config/firebase.config');

/**
 * Main function to test Firebase connection
 */
async function main() {
    console.log('\n🔥 Firebase Connection Test\n');
    console.log('=' .repeat(50));
    
    try {
        // Test basic connection
        const isConnected = await testFirebaseConnection();
        
        if (!isConnected) {
            console.error('\n❌ Connection test failed!');
            console.error('\n📋 Troubleshooting steps:');
            console.error('1. Check your .env file has correct Firebase credentials');
            console.error('2. Ensure FIREBASE_PRIVATE_KEY is properly set');
            console.error('3. Verify your service account has necessary permissions');
            console.error('4. Check your internet connection');
            process.exit(1);
        }
        
        // Additional connection tests
        console.log('\n🔄 Running additional connectivity tests...\n');
        
        // Test 1: Try to access a non-existent document (should not throw error)
        try {
            const testDoc = await db.collection('_test_connection').doc('test').get();
            console.log('✅ Test 1: Document read access - OK');
        } catch (error) {
            console.error('❌ Test 1: Document read access - FAILED');
            throw error;
        }
        
        // Test 2: Try to write a test document
        try {
            await db.collection('_test_connection').doc('test').set({
                testField: 'Connection test',
                timestamp: new Date().toISOString()
            });
            console.log('✅ Test 2: Document write access - OK');
        } catch (error) {
            console.error('❌ Test 2: Document write access - FAILED');
            throw error;
        }
        
        // Test 3: Try to delete the test document
        try {
            await db.collection('_test_connection').doc('test').delete();
            console.log('✅ Test 3: Document delete access - OK');
        } catch (error) {
            console.error('❌ Test 3: Document delete access - FAILED');
            throw error;
        }
        
        // Test 4: List all existing collections
        try {
            const collections = await db.listCollections();
            console.log('✅ Test 4: List collections - OK');
            console.log(`   Found ${collections.length} existing collection(s):`);
            
            if (collections.length > 0) {
                collections.forEach(col => {
                    console.log(`   - ${col.id}`);
                });
            } else {
                console.log('   (No collections yet - this is normal for a new project)');
            }
        } catch (error) {
            console.error('❌ Test 4: List collections - FAILED');
            throw error;
        }
        
        console.log('\n' + '=' .repeat(50));
        console.log('✅ All connection tests passed successfully!\n');
        console.log('🚀 You can now proceed with collection initialization.\n');
        
        process.exit(0);
        
    } catch (error) {
        console.error('\n' + '=' .repeat(50));
        console.error('❌ Connection test failed with error:\n');
        console.error(error);
        console.error('\n' + '=' .repeat(50));
        process.exit(1);
    }
}

// Run the test
main();
