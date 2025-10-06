const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const results = [];
const csvFilePath = path.resolve('data/timetable-raw.csv');

console.log('📖 Reading CSV file:', csvFilePath);
console.log('📁 File exists:', fs.existsSync(csvFilePath));

fs.createReadStream(csvFilePath)
    .pipe(csv())
    .on('headers', (headers) => {
        console.log('\n📋 Headers:', headers);
    })
    .on('data', (data) => {
        results.push(data);
        if (results.length <= 5) {
            console.log(`\n📝 Row ${results.length}:`, JSON.stringify(data, null, 2));
        }
    })
    .on('end', () => {
        console.log(`\n✅ Total rows read: ${results.length}`);
        
        // Show data with Semester field
        const withSemester = results.filter(r => r.Semester && r.Semester.trim() !== '');
        console.log(`✅ Rows with Semester: ${withSemester.length}`);
        
        if (withSemester.length > 0) {
            console.log('\n📊 First timetable row:', JSON.stringify(withSemester[0], null, 2));
        }
    })
    .on('error', (error) => {
        console.error('❌ Error:', error);
    });
