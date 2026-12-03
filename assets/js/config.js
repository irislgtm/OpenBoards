/* OpenBoards - site settings. Edit this file, not the app code.
   releases : where the "Download ZIP" files live (a GitHub Release in your repo).
   pdfBase  : where each subject's PDFs are served from.
              ""  = this same site (the papers/<subject>/ folders in this repo).
              If the site ever gets too big for GitHub Pages (1 GB), move some subjects to a second
              repo with its own Pages site and put its address here, for example:
              science: "https://meoponly.github.io/OpenBoards-papers/"  */
window.OB = {
  firebase: {
    apiKey: "AIzaSyD1WCOzRfz13BBTGnwMLOcNrdJcTxa5Wrs",
    authDomain: "meoponly-dev.firebaseapp.com",
    databaseURL: "https://meoponly-dev-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "meoponly-dev",
    appId: "1:842770018994:web:eb2bdf96a9f135a9220fab"
  },
  repo: "https://github.com/meoponly/OpenBoards",
  releases: "https://github.com/meoponly/OpenBoards/releases/download/v1.0.0/",
  pdfBase: { math: "", science: "", social: "", english: "", hindi_a: "", hindi_b: "", ait: "" }
};
