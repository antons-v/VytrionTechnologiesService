
const nodemailer = require('nodemailer');

const regions = [
    'eu-north-1',
    'us-east-1',
    'us-west-2',
    'eu-west-1'
];

const SMTP_USER = 'AKIAXJ54PBC2EVTXNJHV';
const SMTP_PASS = 'BLUdDb4H51R/jmdkzrFahgIHwuw4PgsDIfxBi0zTgxPi';

async function testRegions() {
    for (const region of regions) {
        console.log(`\n🔍 Testing region: ${region}`);
        const transporter = nodemailer.createTransport({
            host: `email-smtp.${region}.amazonaws.com`,
            port: 587,
            secure: false,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS
            }
        });

        try {
            await transporter.verify();
            console.log(`✅ SUCCESS in region: ${region}`);
            return;
        } catch (error) {
            console.error(`❌ FAILED in region: ${region}:`, error.message);
        }
    }
}

testRegions();
