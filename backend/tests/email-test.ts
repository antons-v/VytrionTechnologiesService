import dotenv from 'dotenv'
dotenv.config()

const nodemailer = require('nodemailer')

async function testEmail() {
    console.log('📧 Testing Amazon SES Email Configuration...\n')
    console.log(`SMTP Host:     ${process.env.SMTP_HOST}`)
    console.log(`SMTP Port:     ${process.env.SMTP_PORT}`)
    console.log(`SMTP User:     ${process.env.SMTP_USER}`)
    console.log(`Email From:    ${process.env.EMAIL_FROM}`)
    console.log('')

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false, // STARTTLS
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
    })

    try {
        // First verify connection
        console.log('🔗 Verifying SMTP connection...')
        await transporter.verify()
        console.log('✅ SMTP Connection Successful!\n')

        // Send a test email
        console.log('📤 Sending test email...')
        const info = await transporter.sendMail({
            from: `"Vytrion Security Test" <${process.env.EMAIL_FROM}>`,
            to: process.env.EMAIL_FROM, // Send to self as test
            subject: '✅ Amazon SES Test - Vytrion Backend',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 20px; border-radius: 10px; text-align: center;">
                        <h1 style="color: white; margin: 0;">🛡️ Email Test Successful!</h1>
                    </div>
                    <div style="background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px;">
                        <p>Your <strong>Amazon SES</strong> email configuration is working correctly.</p>
                        <p>All transactional emails (2FA codes, password resets, security alerts) will now be delivered to users.</p>
                        <p style="color: #888; font-size: 12px;">Sent at: ${new Date().toISOString()}</p>
                    </div>
                </div>
            `,
        })

        console.log(`✅ Test email sent successfully!`)
        console.log(`   Message ID: ${info.messageId}`)
        console.log(`   Sent to: ${process.env.EMAIL_FROM}`)
        console.log('\n🎉 Amazon SES is fully configured and working!')
    } catch (error: any) {
        console.error('❌ Email test failed:', error.message)
        console.error('\nTroubleshooting tips:')
        console.error('1. Make sure the sender email is verified in Amazon SES')
        console.error('2. Check that your account is out of SES Sandbox mode (or verify the recipient too)')
        console.error('3. Verify SMTP credentials are correct')
    }

    process.exit(0)
}

testEmail()
