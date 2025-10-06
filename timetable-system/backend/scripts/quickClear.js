/**
 * Quick database clear script (no prompts)
 * Use with caution!
 */

const { db } = require('../config/firebase.config');

async function quickClear() {
    const collections = ['users', 'teachers', 'students', 'courses', 'rooms', 'timetable', 'constraints', 'audit_logs', 'notifications'];
    
    console.log('\n🗑️  Clearing all collections...\n');
    
    for (const collName of collections) {
        const snapshot = await db.collection(collName).get();
        if (snapshot.size > 0) {
            console.log(`   Deleting ${snapshot.size} documents from ${collName}...`);
            const batch = db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
            console.log(`   ✅ Cleared ${collName}`);
        }
    }
    
    console.log('\n✅ Database cleared!\n');
    process.exit(0);
}

quickClear().catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
});
