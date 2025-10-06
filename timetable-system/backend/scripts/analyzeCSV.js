/**
 * CSV Data Analysis Script
 * Analyzes timetable-raw.csv to identify all unique courses and rooms
 */

const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

async function analyzeCSV() {
    const results = [];
    const csvFilePath = path.resolve('data/timetable-raw.csv');
    
    // Read entire file and split by lines
    const fileContent = fs.readFileSync(csvFilePath, 'utf-8');
    const lines = fileContent.split('\n');
    
    // Find normalized data section
    let normalizedStartIndex = -1;
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('Semester,Section,Day')) {
            normalizedStartIndex = i;
            break;
        }
    }
    
    const normalizedContent = lines.slice(normalizedStartIndex).join('\n');
    const { Readable } = require('stream');
    const readable = Readable.from([normalizedContent]);
    
    return new Promise((resolve) => {
        readable
            .pipe(csv())
            .on('data', (data) => {
                if (data.Semester && data.Semester.trim() !== '') {
                    results.push(data);
                }
            })
            .on('end', () => {
                // Extract unique courses
                const coursesMap = new Map();
                const roomsSet = new Set();
                
                results.forEach(row => {
                    // Courses
                    const courseCode = row.CourseCode;
                    const courseName = row.CourseName;
                    
                    if (courseCode && courseCode !== 'NA' && courseName) {
                        const key = courseCode;
                        if (!coursesMap.has(key)) {
                            coursesMap.set(key, {
                                code: courseCode,
                                name: courseName,
                                type: row.ClassType,
                                occurrences: 1
                            });
                        } else {
                            coursesMap.get(key).occurrences++;
                        }
                    }
                    
                    // Rooms
                    const location = row.Location;
                    if (location && location !== 'NA' && location.trim() !== '') {
                        roomsSet.add(location);
                    }
                });
                
                console.log('\n' + '='.repeat(80));
                console.log('📊 CSV DATA ANALYSIS');
                console.log('='.repeat(80));
                
                console.log('\n📚 UNIQUE COURSES FOUND:');
                console.log('━'.repeat(80));
                const courses = Array.from(coursesMap.values()).sort((a, b) => a.code.localeCompare(b.code));
                courses.forEach((course, i) => {
                    console.log(`${(i + 1).toString().padStart(2)}. ${course.code.padEnd(10)} | ${course.name.padEnd(35)} | ${course.type.padEnd(10)} | ${course.occurrences} occurrences`);
                });
                console.log(`\n✅ Total Unique Courses: ${courses.length}`);
                
                console.log('\n\n🏫 UNIQUE ROOMS/LOCATIONS FOUND:');
                console.log('━'.repeat(80));
                const rooms = Array.from(roomsSet).sort();
                rooms.forEach((room, i) => {
                    const type = room.toLowerCase().includes('lab') ? 'Lab' : 'Classroom';
                    console.log(`${(i + 1).toString().padStart(2)}. ${room.padEnd(40)} | ${type}`);
                });
                console.log(`\n✅ Total Unique Rooms: ${rooms.length}`);
                
                console.log('\n\n🔍 DETAILED BREAKDOWN:');
                console.log('━'.repeat(80));
                
                // Categorize courses
                const theory = courses.filter(c => c.type === 'Theory');
                const labs = courses.filter(c => c.type === 'Lab');
                const activities = courses.filter(c => c.type === 'Activity');
                
                console.log('\n📖 THEORY COURSES:');
                theory.forEach(c => console.log(`   - ${c.code}: ${c.name}`));
                
                console.log('\n🔬 LAB COURSES:');
                labs.forEach(c => console.log(`   - ${c.code}: ${c.name}`));
                
                console.log('\n🎯 ACTIVITIES:');
                activities.forEach(c => console.log(`   - ${c.code}: ${c.name}`));
                
                // Categorize rooms
                console.log('\n\n🏫 CLASSROOMS:');
                rooms.filter(r => r.toLowerCase().includes('classroom')).forEach(r => console.log(`   - ${r}`));
                
                console.log('\n🔬 LABS:');
                const labRooms = rooms.filter(r => r.toLowerCase().includes('lab'));
                labRooms.forEach(r => console.log(`   - ${r}`));
                
                // Check for potential duplicates
                console.log('\n\n⚠️  POTENTIAL ROOM DUPLICATES:');
                console.log('━'.repeat(80));
                const potentialDuplicates = [];
                
                // Check Alan Turing Labs
                const alanTuringLabs = labRooms.filter(r => r.includes('Alan Turing'));
                if (alanTuringLabs.length > 1) {
                    console.log('\n🔍 Alan Turing Labs:');
                    alanTuringLabs.forEach(lab => console.log(`   - "${lab}"`));
                    console.log('   ⚠️  Check if "Alan Turing Lab - 1 & 3" is different from individual labs');
                }
                
                // Check Bellmen Ford Labs
                const bellmenLabs = labRooms.filter(r => r.includes('Bellmen'));
                const uniqueBellmen = [...new Set(bellmenLabs.map(r => r.toLowerCase()))];
                if (bellmenLabs.length !== uniqueBellmen.length) {
                    console.log('\n🔍 Bellmen Ford Labs:');
                    bellmenLabs.forEach(lab => console.log(`   - "${lab}"`));
                    console.log('   ⚠️  Inconsistent capitalization: "ford" vs "Ford"');
                }
                
                // Check Sutherland Labs
                const sutherlandLabs = labRooms.filter(r => r.includes('Sutherland'));
                if (sutherlandLabs.length > 1) {
                    console.log('\n🔍 Sutherland and Lee Labs:');
                    sutherlandLabs.forEach(lab => console.log(`   - "${lab}"`));
                    console.log('   ⚠️  Check numbering: "- 01", "- 02", "- 2"');
                }
                
                console.log('\n');
                resolve({ courses, rooms, coursesMap, roomsSet });
            });
    });
}

// Run analysis
analyzeCSV().then(() => {
    console.log('✅ Analysis complete!\n');
    process.exit(0);
}).catch(error => {
    console.error('❌ Error:', error);
    process.exit(1);
});
