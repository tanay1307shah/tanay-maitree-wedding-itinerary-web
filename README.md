# Tanay & Maitree: wedding itinerary

The wedding itinerary website for 27–28 January 2027, Vadodara, with an RSVP form linked to a Google Sheet.

- `index.html` and `assets/`: the website
- `apps-script/Code.gs`: the script that connects the RSVP form to the guest list sheet

## 1. Connect the RSVP form to the guest list (about 5 minutes)

1. Open the guest list sheet, **Tanay & Maitree – Guest list & RSVPs**.
2. Go to **Extensions → Apps Script**.
3. Delete everything in the editor, paste in all of `apps-script/Code.gs`, then click **Save**.
4. Click **Deploy → New deployment**. Click the gear icon next to "Select type" and choose **Web app**.
   - Description: `RSVP`
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**. Google asks you to authorise access:
   - Choose your account.
   - If you see "Google hasn't verified this app", click **Advanced**, then **Go to … (unsafe)**. This is your own script, so this is expected.
   - Then click **Allow**.
6. Copy the **Web app URL**. It ends in `/exec`.
7. In `index.html`, find the line `const RSVP_URL = "";` and paste the URL between the quotes.

**Changed the script later?** Use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. This keeps the same URL. Creating a new deployment would give you a new URL, which you would then have to update in `index.html`.

## 2. Put the website on GitHub Pages

1. Create a free account at github.com if you don't have one.
2. Click **+ → New repository**:
   - Name it, for example, `tanay-maitree`.
   - Set it to **Public**. GitHub Pages is free only for public repositories.
   - Click **Create repository**.
3. On the new repository page, click **uploading an existing file**. Drag in `index.html`, `README.md`, the `assets` folder and the `apps-script` folder, then click **Commit changes**.
4. Go to **Settings → Pages**:
   - Under "Build and deployment", set Source to **Deploy from a branch**.
   - Set Branch to **main**, with folder **/ (root)**.
   - Click **Save**.
5. Wait a minute or two, then refresh. The site's address appears at the top of the Pages settings, for example `https://yourname.github.io/tanay-maitree/`.

**To update the site later**, open the repository, click **Add file → Upload files**, drag in the changed files and commit. The site updates within a minute or two.

## 3. Test before sharing

1. Open the site on your phone and go to the RSVP section.
2. Type part of a sample name, such as "Mehta". Pick it from the list, choose a number, enter a phone number and press **Send RSVP**.
3. Check that the sheet's Guests tab now shows the reply, phone number and time.
4. Delete the three sample rows. Then add your real guests: fill in Display name, Invite type and Seats invited, and leave the other columns blank.

## Notes

- **Guest list changes:** edit the sheet at any time and the website picks up the changes. No redeploy is needed.
- **Who can see what:** anyone with the website link can search the display names. Phone numbers, seat counts and replies are never shown as a list; a guest only sees their own household's details after picking their name.
- **Wedding only:** this covers the Baarat and Hastmelap on 28 January. To change the wording, edit `INVITE_TEXT` in `index.html`.
