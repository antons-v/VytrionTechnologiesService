import nodemailer from 'nodemailer'

// Create reusable transporter
const createTransporter = () => {
  const isGmail = process.env.EMAIL_SERVICE === 'gmail' || process.env.SMTP_HOST?.includes('gmail')
  const isCustomSMTP = (process.env.SMTP_HOST && process.env.SMTP_PORT) || process.env.EMAIL_USER

  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || process.env.SMTP_USER,
        pass: process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD || process.env.SMTP_PASSWORD,
      },
    })
  } else if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465' || process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_USER,
        pass: process.env.SMTP_PASSWORD || process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false // Helps with some shared hosting SMTP issues
      }
    })
  } else {
    console.warn('⚠️ No email configuration found. Emails will be logged to console.')
    return nodemailer.createTransport({
      jsonTransport: true,
    })
  }
}

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

/**
 * Send email using configured transporter
 */
export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  const startTime = Date.now()
  const requestId = Math.random().toString(36).substring(7)

  console.log(`[Email] [${requestId}] 📨 Attempting to send email to: ${to} | Subject: ${subject}`)

  try {
    const transporter = createTransporter()
    const emailFrom = process.env.EMAIL_FROM || 'noreply@vytrion.com'

    const mailOptions = {
      from: `"Vytrion Technologies" <${emailFrom}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''),
    }

    const info = await transporter.sendMail(mailOptions)
    const duration = Date.now() - startTime

    console.log(`[Email] [${requestId}] ✅ Success! MessageId: ${info.messageId} | Duration: ${duration}ms`)

    return { success: true, messageId: info.messageId }
  } catch (error: any) {
    const duration = Date.now() - startTime

    console.error(`[Email] [${requestId}] ❌ Failed after ${duration}ms:`)
    console.error(`   Error Code: ${error.code}`)
    console.error(`   SMTP Response: ${error.response}`)
    console.error(`   Message: ${error.message}`)

    // In production, we don't want to throw and crash the route, 
    // but we want to return the error for the caller to handle
    return {
      success: false,
      error: error.message,
      code: error.code
    }
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
  firstName: string,
  lang: string = 'en'
) {
  const es = lang === 'es'
  const subject = es ? 'Restablece tu contraseña' : 'Reset Your Password'
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 ${es ? 'Solicitud de cambio de contraseña' : 'Password Reset Request'}</h1>
          </div>
          <div class="content">
            <p>${es ? `Hola ${firstName},` : `Hi ${firstName},`}</p>
            <p>${es ? 'Hemos recibido una solicitud para restablecer la contraseña de tu cuenta de Vytrion.' : 'We received a request to reset your password for your Vytrion account.'}</p>
            <p>${es ? 'Pulsa el botón de abajo para restablecer tu contraseña:' : 'Click the button below to reset your password:'}</p>
            <a href="${resetUrl}" class="button">${es ? 'Restablecer contraseña' : 'Reset Password'}</a>
            <p><strong>${es ? 'Este enlace caduca en 1 hora.' : 'This link will expire in 1 hour.'}</strong></p>
            <p>${es ? 'Si no solicitaste el cambio, puedes ignorar este correo. Tu contraseña no cambiará.' : "If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged."}</p>
            <p>${es ? 'Por seguridad, nunca enviamos contraseñas por correo.' : 'For security reasons, we never send passwords via email.'}</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. ${es ? 'Todos los derechos reservados.' : 'All rights reserved.'}</p>
            <p>${es ? 'Si el botón no funciona, copia y pega este enlace en tu navegador:' : "If the button above doesn't work, copy and paste this link into your browser:"}</p>
            <p>${resetUrl}</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send email verification email (proves the address belongs to the new user)
 */
export async function sendVerificationEmail(
  to: string,
  verifyUrl: string,
  firstName: string,
  lang: string = 'en'
) {
  const es = lang === 'es'
  const subject = es ? 'Verifica tu correo electrónico' : 'Verify Your Email Address'
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ ${es ? 'Verifica tu correo' : 'Verify Your Email'}</h1>
          </div>
          <div class="content">
            <p>${es ? `Hola ${firstName},` : `Hi ${firstName},`}</p>
            <p>${es ? '¡Bienvenido a Vytrion! Confirma tu dirección de correo para activar tu cuenta.' : 'Welcome to Vytrion! Please confirm your email address to activate your account.'}</p>
            <p>${es ? 'Pulsa el botón de abajo para verificar tu correo:' : 'Click the button below to verify your email:'}</p>
            <a href="${verifyUrl}" class="button">${es ? 'Verificar correo' : 'Verify Email'}</a>
            <p><strong>${es ? 'Este enlace caduca en 24 horas.' : 'This link will expire in 24 hours.'}</strong></p>
            <p>${es ? 'Si no creaste ninguna cuenta, puedes ignorar este correo.' : "If you didn't create an account, you can safely ignore this email."}</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. ${es ? 'Todos los derechos reservados.' : 'All rights reserved.'}</p>
            <p>${es ? 'Si el botón no funciona, copia y pega este enlace en tu navegador:' : "If the button above doesn't work, copy and paste this link into your browser:"}</p>
            <p>${verifyUrl}</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send email change confirmation email
 */
export async function sendEmailChangeConfirmation(
  to: string,
  confirmUrl: string,
  firstName: string
) {
  const subject = 'Confirm Your Email Change'
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📧 Confirm Email Change</h1>
          </div>
          <div class="content">
            <p>Hi ${firstName},</p>
            <p>You requested to change your email address to: <strong>${to}</strong></p>
            <p>Please confirm this change by clicking the button below:</p>
            <a href="${confirmUrl}" class="button">Confirm Email Change</a>
            <p><strong>This link will expire in 1 hour.</strong></p>
            <p>If you didn't request this change, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. All rights reserved.</p>
            <p>If the button above doesn't work, copy and paste this link into your browser:</p>
            <p>${confirmUrl}</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send email change alert to old email
 */
export async function sendEmailChangeAlert(
  to: string,
  newEmail: string,
  firstName: string
) {
  const subject = 'Email Change Request - Security Alert'
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Security Alert</h1>
          </div>
          <div class="content">
            <p>Hi ${firstName},</p>
            <p>A request has been made to change your account email to:</p>
            <div class="alert">
              <strong>New Email:</strong> ${newEmail}
            </div>
            <p>If you made this request, no action is needed. The new email address will only be activated after verification.</p>
            <p><strong>If you didn't request this change, please contact our support team immediately.</strong></p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send security alert email
 */
export async function sendSecurityAlertEmail(
  to: string,
  alertTitle: string,
  alertMessage: string,
  firstName: string
) {
  const subject = `Security Alert: ${alertTitle}`
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 ${alertTitle}</h1>
          </div>
          <div class="content">
            <p>Hi ${firstName},</p>
            <div class="alert">
              ${alertMessage}
            </div>
            <p>If this wasn't you, please secure your account immediately by changing your password.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send 2FA OTP email
 */
export async function send2FAEmail(
  to: string,
  otpCode: string,
  firstName: string,
  lang: string = 'en'
) {
  const es = lang === 'es'
  const subject = es ? 'Tu código de verificación en dos pasos' : 'Your Two-Factor Authentication Code'
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-code { background: #667eea; color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 ${es ? 'Verificación en dos pasos' : 'Two-Factor Authentication'}</h1>
          </div>
          <div class="content">
            <p>${es ? `Hola ${firstName},` : `Hi ${firstName},`}</p>
            <p>${es ? 'Tu código de verificación es:' : 'Your verification code is:'}</p>
            <div class="otp-code">${otpCode}</div>
            <p><strong>${es ? 'Este código caduca en 10 minutos.' : 'This code will expire in 10 minutes.'}</strong></p>
            <p>${es ? 'Introduce este código para completar tu inicio de sesión.' : 'Enter this code to complete your login.'}</p>
            <p>${es ? 'Si no intentaste iniciar sesión, ignora este correo y protege tu cuenta.' : "If you didn't attempt to log in, please ignore this email and secure your account."}</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. ${es ? 'Todos los derechos reservados.' : 'All rights reserved.'}</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send admin reply to a contact message
 */
export async function sendContactReplyEmail(
  to: string,
  contactName: string,
  originalSubject: string | null,
  originalMessage: string,
  replyMessage: string
) {
  const subject = `Re: ${originalSubject || 'Your message to Vytrion'}`
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { margin: 0; font-size: 22px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .reply-box { background: white; border-left: 4px solid #667eea; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0; white-space: pre-wrap; }
          .original-box { background: #f0f0f0; border-left: 4px solid #ccc; padding: 15px; border-radius: 0 8px 8px 0; margin: 20px 0; font-size: 14px; color: #666; white-space: pre-wrap; }
          .footer { text-align: center; margin-top: 20px; color: #999; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Message from Vytrion Support</h1>
          </div>
          <div class="content">
            <p>Hi ${contactName},</p>
            <p>Thank you for contacting us. Here is our response:</p>
            <div class="reply-box">${replyMessage}</div>
            <p style="color:#999; font-size:13px; margin-top:30px;">— Your original message —</p>
            <div class="original-box">${originalMessage}</div>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. All rights reserved.</p>
            <p>This email was sent in response to your contact form submission.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Send order confirmation email
 */
export async function sendOrderConfirmationEmail(
  to: string,
  orderNumber: string,
  orderTotal: string,
  firstName: string,
  orderDetails: {
    items: Array<{ name: string; quantity: number; price: string }>
    shippingAddress: any
  },
  lang: string = 'en'
) {
  const es = lang === 'es'
  const subject = es ? `Confirmación de pedido - ${orderNumber}` : `Order Confirmation - ${orderNumber}`

  const itemsHtml = orderDetails.items
    .map(
      item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">${item.price}</td>
      </tr>
    `
    )
    .join('')

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .order-summary { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
          table { width: 100%; border-collapse: collapse; }
          .total { font-size: 20px; font-weight: bold; color: #11998e; text-align: right; padding-top: 15px; border-top: 2px solid #11998e; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ ${es ? '¡Pedido confirmado!' : 'Order Confirmed!'}</h1>
          </div>
          <div class="content">
            <p>${es ? `Hola ${firstName},` : `Hi ${firstName},`}</p>
            <p>${es ? '¡Gracias por tu pedido! Lo estamos preparando para el envío.' : "Thank you for your order! We're getting it ready for shipment."}</p>
            <div class="order-summary">
              <h3>${es ? 'Pedido' : 'Order'} #${orderNumber}</h3>
              <table>
                <thead>
                  <tr>
                    <th style="text-align: left; padding: 10px; border-bottom: 2px solid #ddd;">${es ? 'Artículo' : 'Item'}</th>
                    <th style="text-align: center; padding: 10px; border-bottom: 2px solid #ddd;">${es ? 'Cant.' : 'Qty'}</th>
                    <th style="text-align: right; padding: 10px; border-bottom: 2px solid #ddd;">${es ? 'Precio' : 'Price'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
              <div class="total">Total: ${orderTotal}</div>
            </div>
            <p>${es ? 'Te enviaremos otro correo cuando tu pedido se envíe.' : "We'll send you another email when your order ships."}</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. ${es ? 'Todos los derechos reservados.' : 'All rights reserved.'}</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}

/**
 * Abandoned-cart recovery email: reminds a shopper about items left in their
 * cart and links back to restore them. Optionally includes a discount code.
 */
export async function sendAbandonedCartEmail(
  to: string,
  firstName: string,
  items: Array<{ name: string; quantity: number; price: string }>,
  recoveryUrl: string,
  coupon?: { code: string; description?: string } | null,
) {
  const subject = 'You left something in your cart 🛒'

  const itemsHtml = items
    .map(
      item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">${item.price}</td>
      </tr>
    `,
    )
    .join('')

  const couponHtml = coupon
    ? `<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;margin:20px 0;text-align:center;">
         <p style="margin:0 0 6px;color:#065f46;">Come back and save with code</p>
         <p style="margin:0;font-size:22px;font-weight:bold;letter-spacing:2px;color:#047857;">${coupon.code}</p>
         ${coupon.description ? `<p style="margin:6px 0 0;color:#059669;font-size:13px;">${coupon.description}</p>` : ''}
       </div>`
    : ''

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb 0%, #06b6d4 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .cart { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
          table { width: 100%; border-collapse: collapse; }
          .cta { display: inline-block; background: #2563eb; color: #fff !important; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: bold; margin: 10px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🛒 Still thinking it over?</h1>
          </div>
          <div class="content">
            <p>Hi ${firstName},</p>
            <p>You left these items in your cart. We saved them for you — pick up right where you left off:</p>
            <div class="cart">
              <table>
                <thead>
                  <tr>
                    <th style="text-align: left; padding: 10px; border-bottom: 2px solid #ddd;">Item</th>
                    <th style="text-align: center; padding: 10px; border-bottom: 2px solid #ddd;">Qty</th>
                    <th style="text-align: right; padding: 10px; border-bottom: 2px solid #ddd;">Price</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
              </table>
            </div>
            ${couponHtml}
            <div style="text-align:center;">
              <a href="${recoveryUrl}" class="cta">Return to my cart</a>
            </div>
            <p style="color:#888;font-size:13px;">If the button doesn't work, copy this link:<br>${recoveryUrl}</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Vytrion Technologies. All rights reserved.</p>
            <p>If you've already completed your purchase, please ignore this email.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({ to, subject, html })
}
