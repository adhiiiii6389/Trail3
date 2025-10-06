/**
 * List all courses and rooms from Firebase
 */

const { db } = require('../config/firebase.config');

async function listCoursesAndRooms() {
    console.log('\n📚 COURSES IN FIREBASE:\n');
    const coursesSnapshot = await db.collection('courses').orderBy('courseCode').get();
    
    const theory = [];
    const labs = [];
    const activities = [];
    
    coursesSnapshot.forEach(doc => {
        const data = doc.data();
        const entry = {
            code: data.courseCode,
            name: data.courseName,
            type: data.courseType,
            credits: data.credits,
            hours: data.hoursPerWeek
        };
        
        if (data.courseType === 'Theory') theory.push(entry);
        else if (data.courseType === 'Lab') labs.push(entry);
        else activities.push(entry);
    });
    
    console.log('📖 THEORY COURSES:');
    theory.forEach((c, i) => {
        console.log(`${(i+1).toString().padStart(2)}. ${c.code.padEnd(12)} | ${c.name.padEnd(40)} | ${c.credits} credits | ${c.hours}h/week`);
    });
    
    console.log('\n🔬 LAB COURSES:');
    labs.forEach((c, i) => {
        console.log(`${(i+1).toString().padStart(2)}. ${c.code.padEnd(12)} | ${c.name.padEnd(40)} | ${c.credits} credits | ${c.hours}h/week`);
    });
    
    console.log('\n🎯 ACTIVITIES:');
    activities.forEach((c, i) => {
        console.log(`${(i+1).toString().padStart(2)}. ${c.code.padEnd(12)} | ${c.name.padEnd(40)} | ${c.credits} credits | ${c.hours}h/week`);
    });
    
    console.log(`\n✅ TOTAL: ${coursesSnapshot.size} courses (${theory.length} theory + ${labs.length} labs + ${activities.length} activities)\n`);
    
    console.log('\n🏫 ROOMS IN FIREBASE:\n');
    const roomsSnapshot = await db.collection('rooms').orderBy('roomName').get();
    
    const classrooms = [];
    const labRooms = [];
    const other = [];
    
    roomsSnapshot.forEach(doc => {
        const data = doc.data();
        const entry = {
            code: data.roomCode,
            name: data.roomName,
            type: data.roomType,
            capacity: data.capacity,
            floor: data.floor
        };
        
        if (data.roomType === 'Classroom') classrooms.push(entry);
        else if (data.roomType === 'Lab') labRooms.push(entry);
        else other.push(entry);
    });
    
    console.log('🏫 CLASSROOMS:');
    classrooms.forEach((r, i) => {
        console.log(`${(i+1).toString().padStart(2)}. ${r.code.padEnd(10)} | ${r.name.padEnd(40)} | Capacity: ${r.capacity} | Floor: ${r.floor}`);
    });
    
    console.log('\n🔬 LAB ROOMS:');
    labRooms.forEach((r, i) => {
        console.log(`${(i+1).toString().padStart(2)}. ${r.code.padEnd(10)} | ${r.name.padEnd(40)} | Capacity: ${r.capacity} | Floor: ${r.floor}`);
    });
    
    if (other.length > 0) {
        console.log('\n📦 OTHER:');
        other.forEach((r, i) => {
            console.log(`${(i+1).toString().padStart(2)}. ${r.code.padEnd(10)} | ${r.name.padEnd(40)} | Capacity: ${r.capacity} | Floor: ${r.floor}`);
        });
    }
    
    console.log(`\n✅ TOTAL: ${roomsSnapshot.size} rooms (${classrooms.length} classrooms + ${labRooms.length} labs)\n`);
    
    process.exit(0);
}

listCoursesAndRooms().catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
});
