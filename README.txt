LUXURY REAL ESTATE WEBSITE
==========================

Pages: index.html, buy.html, rent.html, sell.html, destinations.html, agents.html, magazine.html, login.html
Styles: styles.css, login.css     Script: app.js     Media: assets/images, assets/video

RUN IT LOCALLY
  The login script is an ES module, so open the site through a small web server, not by double-clicking:
    python3 -m http.server 8000
  then visit http://localhost:8000

PUT IT ONLINE
  Upload the whole folder to any static host (Wix, Netlify, Vercel, GitHub Pages, cPanel...).
  index.html must be at the top level.

LOGIN AND REGISTRATION (Supabase)
  app.js connects to the Supabase project at the top of the file (SUPABASE_URL and SUPABASE_ANON_KEY).
  Tables already created in that project: profiles (member names) and enquiries (valuation form).
  In the Supabase dashboard:
   - Authentication > URL Configuration: add your site address and <your site>/login.html as Redirect URLs.
   - Authentication > Providers > Email: turn "Confirm email" off while testing, or set up your own SMTP
     (the built-in email service sends very few emails and only to your team's addresses).

PLACEHOLDERS TO REPLACE
  [YOUR BRAND], [PRICE], [PROPERTY NAME], [PARTNER 1-8], [MEMBER BENEFIT 1-3], [COPYRIGHT AND ADDRESS] and similar.
  Search for "[" in the .html files.
