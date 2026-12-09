# kva-transformer-quotes.com

Static 5-page site: Home, About, Contact, Privacy Policy, Terms & Conditions.

## Deploy to SiteGround
Every push to `main` deploys automatically (`.github/workflows/deploy.yml`) by rsync over SSH.
It can also be run by hand from the repo's Actions tab.

Repository secrets (Settings > Secrets and variables > Actions):

| Secret | Value |
|---|---|
| `SG_HOST` | SSH hostname from Site Tools > Devs > SSH Keys Manager > Credentials |
| `SG_USER` | SSH username from the same screen |
| `SG_SSH_KEY` | The private key (whole text, including BEGIN/END lines) |
| `SG_SSH_PASSPHRASE` | The key's passphrase, if it has one |
| `SG_PORT` | Optional, defaults to `18765` |
| `SG_PATH` | Optional, defaults to `www/kva-transformer-quotes.com/public_html/` |

The deploy never deletes files on the server, so `.htaccess` and other SiteGround files are kept.

## Before going live
- Create the mailbox `info@kva-transformer-quotes.com` in Site Tools > Email > Accounts.
  The contact form (`contact.php`) sends to that address. Change `$to` in `contact.php` to send elsewhere.
- Have the Privacy Policy and Terms reviewed for your business (business name, state of governing law).
