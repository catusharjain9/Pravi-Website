import { firebaseConfig } from './firebase-config.js';

const grid = document.querySelector('[data-cms-articles]');
const slugify = value => String(value || '')
  .normalize('NFKD')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

function appendCard({ category, title, summary, href }) {
  const card = document.createElement('article');
  card.className = 'insight-card';
  const tag = document.createElement('span');
  tag.className = 'resource-tag';
  tag.textContent = category || 'PRAVI Insights';
  const heading = document.createElement('h2');
  heading.textContent = title || 'Article';
  const description = document.createElement('p');
  description.textContent = summary || '';
  const link = document.createElement('a');
  link.className = 'text-link';
  link.href = href;
  link.textContent = 'Read article →';
  card.append(tag, heading, description, link);
  grid.append(card);
}

if (grid) {
  let staticArticles = [];
  try {
    const response = await fetch(new URL('assets/published-articles-index.json', document.baseURI), { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) staticArticles = data;
    }
  } catch {
    // The dynamic CMS fallback below remains available.
  }

  const staticSlugs = new Set();
  staticArticles.forEach(article => {
    const slug = slugify(article.slug);
    if (!slug || !article.filename) return;
    staticSlugs.add(slug);
    appendCard({
      category: article.category,
      title: article.title,
      summary: article.summary,
      href: article.filename
    });
  });

  if (firebaseConfig?.apiKey && !firebaseConfig.apiKey.startsWith('REPLACE_')) {
    try {
      const [{ initializeApp }, { getFirestore, collection, getDocs, query, where, orderBy }] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
      ]);
      const app = initializeApp(firebaseConfig);
      const db = getFirestore(app);
      const snap = await getDocs(query(collection(db, 'articles'), where('status', '==', 'published'), orderBy('publishedAt', 'desc')));
      snap.forEach(docSnap => {
        const article = docSnap.data();
        const slug = slugify(article.slug || docSnap.id);
        if (staticSlugs.has(slug)) return;
        appendCard({
          category: article.category,
          title: article.title,
          summary: article.summary,
          href: 'article.html?slug=' + encodeURIComponent(docSnap.id)
        });
      });
    } catch (error) {
      console.warn('Published CMS articles are unavailable; static articles remain visible.', error);
    }
  }
}
