/* =====================================================================
   COMPANY DETAILS — edit ONLY here. Every [placeholder] on the footer and
   on the legal pages (personvern.html, vilkar.html, cookies.html) is filled
   from this file automatically.
   Leave a value starting with "[" to keep showing the placeholder.
   ===================================================================== */
window.COMPANY = {
  name:    "[Firmanavn]",   // legal company name, e.g. the ENK registered in Brønnøysund
  orgnr:   "[Org.nr.]",     // organisation number
  address: "[Adresse]",     // street address, postcode and city
  phone:   "[Telefon]",
  email:   "[E-post]",
  brand:   "Sidevev"        // service / brand name
};

(function () {
  var c = window.COMPANY || {};
  document.querySelectorAll("[data-company]").forEach(function (el) {
    var v = c[el.getAttribute("data-company")];
    if (v) el.textContent = v;
  });
  // email / phone links only become clickable once a real value is filled in
  document.querySelectorAll("[data-company-link]").forEach(function (el) {
    var k = el.getAttribute("data-company-link"), v = c[k] || "";
    if (v && v.charAt(0) !== "[") el.setAttribute("href", (k === "email" ? "mailto:" : "tel:") + v.replace(/\s+/g, ""));
  });
})();

/* schema.org JSON-LD (ProfessionalService) built from the values above; placeholders "[...]" are left out */
(function () {
  var c = window.COMPANY || {}, ok = function (v) { return v && String(v).charAt(0) !== '['; };
  var ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: ok(c.name) ? c.name : (c.brand || 'Sidevev'), alternateName: c.brand || 'Sidevev',
    description: 'Norsk webstudio som designer, bygger og følger opp nettsider for norske bedrifter.', url: location.origin + location.pathname.replace(/[^/]*$/, ''),
    areaServed: { '@type': 'Country', name: 'Norge' }, knowsLanguage: ['nb', 'en'], priceRange: '20000-90000+ NOK' };
  if (ok(c.phone)) ld.telephone = c.phone;
  if (ok(c.email)) ld.email = c.email;
  if (ok(c.address)) ld.address = { '@type': 'PostalAddress', streetAddress: c.address, addressCountry: 'NO' };
  if (ok(c.orgnr)) ld.identifier = { '@type': 'PropertyValue', propertyID: 'Organisasjonsnummer', value: c.orgnr };
  var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
})();
