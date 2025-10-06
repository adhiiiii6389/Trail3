/**
 * ============================================================================
 * FIRESTORE DATABASE CLEANUP SCRIPT
 * Timetable Management System - Clear All Collections
 * ============================================================================
 * 
 * This script deletes all documents from all collections.
 * ⚠️ WARNING: This is DESTRUCTIVE and CANNOT be undone!
 * 
 * Use this to:
 * - Reset database before fresh population
 * - Clean up test data
 * - Start from scratch
 * 
 * Run with: npm run clear:data
 * 
 * Author: Timetable System Team
 * Date: October 6, 2025
 * Version: 1.0.0
 * ============================================================================
 */

const { db, admin } = require('../config/firebase.config');
const readline = require('readline');

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Ask for user confirmation
 * @param {string} question - Question to ask
 * @returns {Promise<boolean>} True if user confirms
 */
function askConfirmation(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            rl.close();
            resolve(answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y');
        });
    });
}

/**
 * Delete all documents from a collection in batches
 * @param {string} collectionName - Name of collection to clear
 * @returns {Promise<number>} Number of documents deleted
 */
async function clearCollection(collectionName) {
    const batchSize = 500;
    let deletedCount = 0;
    
    let snapshot = await db.collection(collectionName).limit(batchSize).get();
    
    while (snapshot.size > 0) {
        const batch = db.batch();
        
        snapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        
        await batch.commit();
        deletedCount += snapshot.size;
        
        console.log(`   ✅ Deleted ${deletedCount} documents from ${collectionName}...`);
        
        // Get next batch
        snapshot = await db.collection(collectionName).limit(batchSize).get();
    }
    
    return deletedCount;
}

/**
 * Get count of documents in a collection
 * @param {string} collectionName - Name of collection
 * @returns {Promise<number>} Document count
 */
async function getCollectionCount(collectionName) {
    const snapshot = await db.collection(collectionName).get();
    return snapshot.size;
}

// ============================================================================
// MAIN EXECUTION FUNCTION
// ============================================================================

async function main() {
    console.log('\n' + '='.repeat(80));
    console.log('🗑️  FIRESTORE DATABASE CLEANUP');
    console.log('   Timetable Management System - Delete All Collections');
    console.log('='.repeat(80));
    
    try {
        // Step 1: Show current state
        console.log('\n📊 Current Database State:');
        console.log('━'.repeat(80));
        
        const collections = [
            'users',
            'teachers',
            'students',
            'courses',
            'rooms',
            'timetable',
            'constraints',
            'audit_logs',
            'notifications'
        ];
        
        const counts = {};
        let totalDocs = 0;
        
        for (const collectionName of collections) {
            const count = await getCollectionCount(collectionName);
            counts[collectionName] = count;
            totalDocs += count;
            console.log(`   ${collectionName.padEnd(20)}: ${count} documents`);
        }
        
        console.log('━'.repeat(80));
        console.log(`   TOTAL: ${totalDocs} documents across ${collections.length} collections\n`);
        
        if (totalDocs === 0) {
            console.log('✅ Database is already empty. Nothing to delete.\n');
            process.exit(0);
        }
        
        // Step 2: Warning and confirmation
        console.log('⚠️  WARNING: This will DELETE ALL DATA from Firestore!');
        console.log('⚠️  This action CANNOT be undone!');
        console.log('\n📋 Collections to be cleared:');
        for (const collectionName of collections) {
            if (counts[collectionName] > 0) {
                console.log(`   - ${collectionName} (${counts[collectionName]} documents)`);
            }
        }
        console.log();
        
        // Step 3: First confirmation
        const confirmed1 = await askConfirmation('Are you ABSOLUTELY SURE you want to delete all data? (yes/no): ');
        
        if (!confirmed1) {
            console.log('\n✅ Cleanup cancelled. No data was deleted.\n');
            process.exit(0);
        }
        
        // Step 4: Second confirmation (extra safety)
        const confirmed2 = await askConfirmation('⚠️  FINAL WARNING: Type "DELETE" to confirm (case-sensitive): ');
        
        if (!confirmed2 || !(await new Promise(resolve => {
            const rl = readline.createInterface({
                input: process.stdin,
                output: process.stdout
            });
            rl.question('', (answer) => {
                rl.close();
                resolve(answer === 'DELETE');
            });
        }))) {
            console.log('\n✅ Cleanup cancelled. No data was deleted.\n');
            process.exit(0);
        }
        
        // Step 5: Delete all documents
        console.log('\n🗑️  Starting deletion...\n');
        
        const deletionResults = {};
        
        for (const collectionName of collections) {
            if (counts[collectionName] > 0) {
                console.log(`🗑️  Clearing ${collectionName}...`);
                const deleted = await clearCollection(collectionName);
                deletionResults[collectionName] = deleted;
                console.log(`   ✅ Deleted ${deleted} documents from ${collectionName}\n`);
            }
        }
        
        // Step 6: Verify deletion
        console.log('🔍 Verifying deletion...\n');
        
        let remainingDocs = 0;
        for (const collectionName of collections) {
            const count = await getCollectionCount(collectionName);
            if (count > 0) {
                console.log(`   ⚠️  ${collectionName}: ${count} documents remaining`);
                remainingDocs += count;
            } else {
                console.log(`   ✅ ${collectionName}: empty`);
            }
        }
        
        // Step 7: Summary
        console.log('\n' + '='.repeat(80));
        console.log('📋 CLEANUP SUMMARY');
        console.log('='.repeat(80));
        
        if (remainingDocs === 0) {
            console.log('\n✅ Database cleanup COMPLETE!');
            console.log(`   🗑️  Deleted ${totalDocs} documents`);
            console.log(`   ✅ All ${collections.length} collections are now empty\n`);
            
            console.log('📝 Next Steps:');
            console.log('   1. Run: npm run populate:data (to import fresh data)');
            console.log('   2. Run: npm run verify:data (to verify new data)');
            console.log('   3. Create Firestore indexes if needed\n');
        } else {
            console.log('\n⚠️  Cleanup INCOMPLETE');
            console.log(`   🗑️  Deleted ${totalDocs - remainingDocs} documents`);
            console.log(`   ⚠️  ${remainingDocs} documents could not be deleted`);
            console.log('\n💡 Some documents may be protected or have special permissions.');
            console.log('   Try running the script again or delete manually in Firebase Console.\n');
        }
        
        process.exit(remainingDocs === 0 ? 0 : 1);
        
    } catch (error) {
        console.error('\n' + '='.repeat(80));
        console.error('❌ ERROR DURING CLEANUP');
        console.error('='.repeat(80));
        console.error(`\n${error.message}`);
        console.error('\nStack trace:');
        console.error(error.stack);
        console.error('\n');
        process.exit(1);
    }
}

// ============================================================================
// EXPORTS (for use in other scripts)
// ============================================================================

module.exports = {
    clearCollection,
    getCollectionCount
};

// Run main function if executed directly
if (require.main === module) {
    main();
}
