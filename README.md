# VOGUEA

A front-end demo fashion store in HTML, CSS and vanilla JavaScript. No build step.

## Run it
Unzip, open the `VOGUEA` folder and double-click `index.html`.
An internet connection is needed for the product photos.

## Put it on GitHub Pages
1. On github.com, create a new public repository, for example `voguea`.
2. Choose "uploading an existing file" (or Add file > Upload files).
3. Drag in the *contents* of the VOGUEA folder, so `index.html` sits at the top level. Commit.
4. Open Settings > Pages. Under "Build and deployment", choose "Deploy from a branch",
   then branch `main`, folder `/ (root)`, and Save.
5. After a minute or two the site is at `https://YOUR-USERNAME.github.io/voguea/`.

## Change things (all in script.js)
- Photos: the `PHOTOS` list (Unsplash photo IDs). To use your own file, edit the `photo()` function.
- Products and prices: the `PRODUCTS` list.
- Currency: the `money()` function. Shipping rule: `FREE_FROM` and `SHIPPING`
  (also update the ₹10,000 sentence in `index.html`).

## Demo limits
No payments, accounts or emails are real. Cart, wishlist, sign-in name and the last order
are stored in your own browser (localStorage).

## Credits
Photos: Unsplash (Unsplash License), loaded from images.unsplash.com.
Fonts: Playfair Display and Inter (SIL Open Font License), included in assets/fonts.
