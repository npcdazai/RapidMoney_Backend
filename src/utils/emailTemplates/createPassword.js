module.exports = (name, link) => `
  <div style="max-width:600px;margin:0 auto;font-family:sans-serif;background:#f9f9f9;padding:32px 24px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="color:#2d3748;margin:0;font-size:28px;">Rapid Money</h1>
    </div>
    <h2 style="color:#2d3748;">Welcome, ${name}!</h2>
    <p style="color:#4a5568;font-size:16px;">Your account has been created. Please set your password by clicking the button below:</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${link}" style="background:#B7FB52;color:#000000;padding:12px 32px;border-radius:4px;text-decoration:none;font-weight:bold;font-size:16px;display:inline-block;">Set Password</a>
    </div>
    <p style="color:#718096;font-size:14px;">If you did not request this, please ignore this email.</p>
    <p style="color:#718096;font-size:14px;">This link will expire in 1 hour.</p>
    <hr style="margin:32px 0;border:none;border-top:1px solid #e2e8f0;"/>
    <div style="text-align:center;color:#a0aec0;font-size:13px;">
      &copy; ${new Date().getFullYear()} Rapid Money. All rights reserved.<br/>
      <a href="https://www.rapidmoney.in" target="_blank" style="color:#3182ce;text-decoration:none;">www.rapidmoney.in</a>
    </div>
  </div>
`; 