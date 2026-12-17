/* Updated public navigation to include the new product page */
(function(){
  const nav = document.getElementById('publicNav');
  if (!nav) return;

  const links = [
    { href: '#/home', label: 'Home' },
    { href: '#/about', label: 'About' },
    { href: '#/products', label: 'Products' },
    { href: '#/product', label: 'Maria B Set' } // new link
  ];

  nav.innerHTML = links.map(l => `<a href="${l.href}" class="nav-link">${l.label}</a>`).join('');
})();