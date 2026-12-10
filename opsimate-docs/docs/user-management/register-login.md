---
sidebar_position: 1
---

# Register and Login

OpsiMate uses local accounts: a username or email address with a password. When directory login is configured, people can also sign in with their LDAP or Active Directory credentials. This page covers creating the first admin, signing in, and resetting a password.

## First-run registration

Registration exists only to create the first account on a new installation. While OpsiMate has no users, every visitor is sent to the **Create First Admin User** page:

1. Enter a **Username** — the name you sign in with: 2–64 lowercase letters, digits, dots, underscores or hyphens.
2. Enter an **Email (optional)** — the only address a password-reset link can be sent to. It also receives the welcome email. If you leave it empty and later forget the password, no email reset is possible; a second admin has to set a new one for you in **Settings → Users**.
3. Enter your **Full Name**.
4. Choose a **Password** — at least 6 characters, with no spaces.

Then select **Create Admin User**. The account is created with the **Admin** role and you are signed in immediately. Nothing is sent for verification; there is no email-verification step.

<div style={{textAlign: 'center', margin: '30px 0'}}>
  <img src="/img/register.png" alt="The Create First Admin User form" style={{width: '350px', maxWidth: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)'}} />
  <p style={{fontSize: '14px', color: '#666', marginTop: '10px', fontStyle: 'italic'}}>The first-run form that creates the admin account</p>
</div>

Registration then closes. Once an account exists, the register page redirects to the login page, and the server refuses further registrations with `Registration is disabled after first admin`.

Everyone else gets an account in one of two ways:

- An admin creates it in **Settings → Users → Add User**. See [Settings: Users & Roles](./admin-panel.md#adding-a-user).
- A directory user signs in for the first time, when [directory login](./ldap.md) is enabled. Their account is created from the directory entry.

## Login

1. Open OpsiMate. With at least one account and no active session, you land on the login page.
2. Enter your **username or email** and your password.
3. Select **Login**.

A wrong username, email or password shows **Invalid username or password. Please check your credentials and try again.**

<div style={{ display: 'flex', justifyContent: 'center', gap: '30px', margin: '30px 0', flexWrap: 'wrap' }}>
  <div style={{ textAlign: 'center' }}>
    <img src="/img/login.png" alt="The OpsiMate login page" style={{ width: '350px', maxWidth: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} />
    <p style={{ fontSize: '14px', color: '#666', marginTop: '10px', fontStyle: 'italic' }}>The OpsiMate login page</p>
  </div>
</div>

A name without `@` is looked up as a username. Installations that still set [`login.default_email_domain`](../getting-started/configuration.md#key-reference) also accept a bare name as `<name>@<domain>` from older clients that send an email field; the login page itself always treats the name as a username.

Local accounts, including the first admin, always sign in with their OpsiMate password — even when directory login is enabled and even when the directory is unreachable.

Directory (LDAP) accounts sign in here with their directory email and password. Their first sign-in creates the OpsiMate account, and their role follows their directory groups. See [Directory Login (LDAP)](./ldap.md).

## Forgot password

A forgotten password is reset by email. This requires a working mailer on the server: `mailer.enabled: true` and `mailer.mailLinkBaseUrl` set to the public URL of your OpsiMate frontend. The **Forgot password?** link on the login page only appears when email is enabled. For the settings, see [Email (SMTP) Configuration](../getting-started/configuration.md#email-smtp-configuration).

To reset your password:

1. On the login page, select **Forgot password?**.
2. Enter the email address on your account and select **Send Reset Link**.
3. The page confirms **Password reset requested**. The same confirmation appears whether or not an account uses that address, so the page cannot be used to find out who is registered. Nothing is sent for an unknown address or for a directory account.
4. Open the link in the email. It is valid for 15 minutes and opens the **Reset your password** page.
5. Enter a **New Password** and **Confirm Password**. The new password must be at least 8 characters, contain no spaces, and differ from your current password.
6. Select **Reset Password**. **Password reset successful!** confirms the change; sign in with the new password.

An expired or already used link shows **Invalid or Expired Token** with a **Request new reset link** button. Requesting a new link replaces the previous one.

If email is unavailable — the mailer is not configured, or your account has no address — ask an admin to set a new password from **Settings → Users**; see [Resetting a password](./admin-panel.md#resetting-a-password). Directory accounts cannot use this flow — their password is managed by the directory.

## Change your password

To change a password you still know, open **Profile** in the sidebar, select **Edit Profile**, and use **Change Password (Optional)**. Enter the new password and its confirmation, then select **Save Changes**. A local password needs at least 6 characters and no spaces.

Directory accounts see a note that their password is managed by the organization's directory instead.
