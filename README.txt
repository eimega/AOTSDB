DM search - Ashes of the Sundered
=================================
A search page for your DM screen. Type in the box and links from
data/index.json show up as you go. Plain HTML, CSS and JavaScript: nothing
to build or install. Same look as the DM screen (night blue, gold, raven
crest, moonlit fortress banner).

Folder
  index.html          the page
  css/style.css       the look
  js/search.js        the search itself
  data/index.json     THE LIST: every searchable link lives here
  fonts/              Darker Grotesque (free licence, fine to host)
  images/             raven crest and the fortress banner
  CNAME               the page's address (ledger-r7k2.eimega.com, see below)
  robots.txt          asks search engines not to list the page
  .nojekyll           tells GitHub to serve the files as they are

Title font: the page shows "Ashes of the Sundered" in Darkcastle on any
computer that has Darkcastle installed (yours), and in Cormorant Garamond
everywhere else. Darkcastle's licence is personal use, so the font file
isn't uploaded with the page.

Opening index.html straight from your computer (double-click) will NOT show
results, because browsers block it from reading index.json that way. It works
once it's on GitHub Pages. To try it on your PC first, open a terminal in this
folder and run:  python -m http.server   then visit http://localhost:8000


How private it is
-----------------
GitHub Pages can't take a password, so anyone who has the address can open
the page and read index.json. What keeps players out:
  - The address isn't guessable. It's set to ledger-r7k2.eimega.com, not
    search.eimega.com. Pick your own odd name if you like: put it in the
    CNAME file and use the same word in the DNS record below.
  - The only link to it is on your password-protected /dm site.
  - The page tells search engines not to list it (noindex + robots.txt).
One catch: free GitHub Pages needs a PUBLIC repo, so the repo and its files
(including index.json) can be seen by anyone who looks at your GitHub
profile. Give it a plain name like "notes" or "site-files" so it doesn't
catch a player's eye. The page also answers at
YOUR-USERNAME.github.io/REPO-NAME.


Put it online (GitHub Pages)
----------------------------
1. On github.com, press New repository. Give it a plain name, set it to
   Public, and create it.
2. In the new repo, press "uploading an existing file" (or Add file >
   Upload files). Drag in EVERYTHING inside this folder, keeping the folders
   (css, js, data, fonts, images) and the CNAME, robots.txt and .nojekyll
   files. If .nojekyll is hidden on your PC, it's fine to skip it.
   Press Commit changes.
3. Settings > Pages. Under "Build and deployment", Source: Deploy from a
   branch. Branch: main, folder: / (root). Save.
4. Same Pages screen, Custom domain: ledger-r7k2.eimega.com (or your own
   name). Save. It may already be filled in from the CNAME file.
5. In Canva, your domain's DNS settings > Add new record:
      Type:  CNAME
      Name:  ledger-r7k2        (just the first part, no .eimega.com)
      Value: YOUR-GITHUB-USERNAME.github.io
   Leave the two A records for eimega.com alone.
6. Wait. GitHub checks the record, then makes the HTTPS certificate. This can
   take from a few minutes to a day. When "Enforce HTTPS" can be ticked on the
   Pages screen, tick it.
7. In your /dm Canva site, add a "Search" button pointing to
   https://ledger-r7k2.eimega.com

Handy links for buttons on the DM screen:
  https://ledger-r7k2.eimega.com/?type=rules       only rules showing
  https://ledger-r7k2.eimega.com/?q=festivals      opens already searching


Add something to the search
---------------------------
Edit data/index.json (on GitHub: open the file, press the pencil, edit,
Commit changes; the page updates in a minute or two).

Copy an entry, paste it after the last one, and change the words. Example
(made-up link, swap in the real one):

  {
    "title": "Delayed Fuse",
    "type": "homebrew",
    "tags": ["spell", "cantrip", "ray of frost"],
    "description": "Turn a damage cantrip into a delayed, bigger blast.",
    "url": "https://docs.google.com/document/d/YOUR-DOC-ID/edit"
  }

Rules for the file:
  - Every entry sits inside { }, and entries are separated by a comma.
    The LAST entry has no comma after its }.
  - Text goes in "double quotes". Tags go in [ ] separated by commas.
  - url must start with https://
  - type can be anything (campaign, dm notes, tool, rules, sourcebook,
    homebrew, npc, player sheet...). A filter button appears for each type
    by itself.
  - Optional: "search" is an address with {q} where your search words go,
    so the link opens that site already searching. Example:
      "search": "https://www.dndbeyond.com/spells?filter-search={q}"
  - Optional: "suggest": true shows that entry when your list has no match.
    D&D Beyond search, and the spell, monster and magic item lists, have
    both now. When nothing in your list matches, pressing Enter opens
    D&D Beyond's search for your words.
If you break the file, the page says it couldn't load the list. The usual
cause is a missing or extra comma. Pasting the file into jsonlint.com shows
where.

Player sheets: each player opens their character on D&D Beyond and copies
the share link. One entry per character with "type": "player sheet".

Links to your Claude pages and Docs open only for you, and your Google Doc
only for people you've shared it with, so those stay yours even though
their titles are in the list.

Keep out of index.json: links to PDFs of the books. Link to D&D Beyond
pages instead.
