// Isa Ali portfolio - static JavaScript. No backend or sensitive data.
const menuButton = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');
const rgbButton = document.getElementById('rgb-toggle');
const progress = document.getElementById('scroll-progress');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('nav-open');
  menuButton.classList.toggle('active', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

const navLinks = [...document.querySelectorAll('.desktop-nav a')];
navLinks.forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('nav-open');
  menuButton.classList.remove('active');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}));

function setRGB(enabled) {
  document.body.classList.toggle('rgb-off', !enabled);
  rgbButton.setAttribute('aria-pressed', String(enabled));
  rgbButton.setAttribute('aria-label', enabled ? 'Turn RGB accent colors off' : 'Turn RGB accent colors on');
  try { localStorage.setItem('isa-rgb-enabled', String(enabled)); } catch (_) { /* Optional. */ }
}
let initialRGB = true;
try { initialRGB = localStorage.getItem('isa-rgb-enabled') !== 'false'; } catch (_) { /* Optional. */ }
setRGB(initialRGB);
rgbButton.addEventListener('click', () => setRGB(rgbButton.getAttribute('aria-pressed') !== 'true'));

function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = max > 0 ? `${Math.min(100, window.scrollY / max * 100)}%` : '0%';
}
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', updateScroll);
updateScroll();

// Terminal tabs (mouse + keyboard).
const tabs = [...document.querySelectorAll('[data-terminal-tab]')];
function activateTab(target) {
  tabs.forEach((tab) => {
    const selected = tab === target;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle('is-selected', selected);
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) panel.hidden = !selected;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = i;
    if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    tabs[next].focus();
    activateTab(tabs[next]);
  });
});

// Reveal on scroll. Reduced-motion users see everything immediately.
// Render the public workflow example before binding reveal and dialog events.
const projectGrid = document.querySelector('.projects-grid');
if (projectGrid && !document.getElementById('shipment-emails')) {
  projectGrid.insertAdjacentHTML('beforeend', `
        <article class="project-card shortage-project reveal" id="shipment-emails">
          <div class="project-topline"><span class="project-index">/projects/08</span><span class="project-state state-complete"><i></i> PRIVATE WEB APP</span></div>
          <div class="shortage-inner">
            <div class="shortage-info">
              <span class="project-category">SHIPPING // EMAIL AUTOMATION</span>
              <h3>Shipment <span>Email Dashboard</span></h3>
              <p>I built a dashboard where teams can flag shipment issues, email carriers, and notify customers. Each request keeps its status and email history together, so anyone handling a follow-up can see what’s already been sent.</p>
              <div class="chip-list"><span>Google Sheets</span><span>Email Templates</span><span>Request Tracking</span></div>
              <button class="project-more" type="button" data-project="shipmentEmails">VIEW CASE STUDY <span aria-hidden="true">&nearr;</span></button>
              <p class="project-access-note">PUBLIC OVERVIEW ONLY / NO COMPANY DATA OR INTERNAL LINKS</p>
            </div>
            <div class="shortage-visual" aria-label="Example shipment email workflow">
              <div class="shortage-visual-top"><span><b>&gt;_</b> shipment_email.flow</span><span>CONCEPT UI</span></div>
              <div class="shortage-steps">
                <div class="shortage-step"><span>01 / LOG</span><strong>Shipment issue</strong><small>Open a request</small></div>
                <div class="shortage-step"><span>02 / EMAIL</span><strong>Notify</strong><small>Use a template</small></div>
                <div class="shortage-step shortage-step-done"><span>03 / TRACK</span><strong>Follow up</strong><small>Check status</small></div>
              </div>
              <div class="shortage-visual-bottom"><span><i></i> EMAIL WORKFLOW</span><span>NO LIVE RECORDS SHOWN</span></div>
            </div>
          </div>
        </article>`);
}

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .065, rootMargin: '0px 0px -24px 0px' });
  reveals.forEach((element) => revealObserver.observe(element));
} else {
  reveals.forEach((element) => element.classList.add('visible'));
}

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('is-active', link.hash === '#' + entry.target.id));
    });
  }, { rootMargin: '-17% 0px -66% 0px' });
  document.querySelectorAll('main section[id]').forEach((section) => navObserver.observe(section));
}

const projectDetails = {
  cardAgent: {
    title: 'Perfume Card Agent — Completed Internal Project',
    description: 'A completed internal workflow application that helps prepare categorized design cards for retail branches, reducing repetitive manual searching while keeping company assets and operational data private.',
    focus: [
      'Built and deployed a responsive dark-themed interface for branch-specific card requests.',
      'Integrated Canva account authorization and design-page indexing for approved users.',
      'Implemented category-aware matching, including distinct Super card selections, and manual review for ambiguous product names.',
      'Added reusable name corrections, missing-item handling, and batch generation of organized print-ready design collections.',
      'Implemented cloud-based branch saving, recovery from interrupted operations, and automatic deployment through GitHub and Cloudflare.',
      'Kept source designs unchanged and excluded private company records, links, and credentials from this public case study.'
    ]
  },
  shipmentEmails: {
    title: 'Shipment Email Dashboard',
    description: 'When a shipment runs late, the team needs to ask the carrier for an update and keep the customer informed. I brought both conversations into one dashboard so staff can follow the issue from the first email to resolution.',
    focus: [
      'Staff can open a request for a shipment issue and track its status.',
      'Automated email templates save time when contacting carriers or sending customer updates.',
      'Each request keeps a record of past emails so staff can check the last update before following up.',
      'Google Sheets integration reduces manual data entry when tracking requests.'
    ]
  },
  inventoryVerification: {
    title: 'Inventory Verification Tool — Web App & Browser Extension',
    description: 'A browser-based reconciliation workflow that compares submitted item lists with data a user can already access in an authorized reporting interface. This is a conceptual public case study; no company records, live system links, or private source code are shared.',
    focus: [
      'Built a responsive verification interface using HTML, CSS, and JavaScript.',
      'Created a browser extension to collect report rows already visible in an authorized user session without requesting passwords.',
      'Implemented client-side item matching, quantity difference alerts, and guided review when names or identifiers are unclear.',
      'Added report export and print-friendly summaries, along with checks for incomplete captured data.',
      'Used GitHub and Cloudflare Pages for versioned deployment while keeping all internal URLs, datasets, and operational information private.'
    ]
  },
  shortage: {
    title: 'Shortage Request App',
    description: 'An internal perfume shortage request tool built to replace manual request sheets with a searchable, structured workflow for store teams.',
    focus: [
      'Staff search the perfume catalog, select an available product size, enter the required quantity, and submit a shortage request.',
      'Requests are captured in an organized shared list to make missing items easier to review and follow up.',
      'Teams can manage active requests, remove resolved entries, and prepare consolidated PDF reports for fulfillment.',
      'The responsive interface uses JavaScript, Google Apps Script, and Google Sheets, with product and variant checks to help reduce mistakes.'
    ]
  },
  bho: {
    title: 'BHO - Delivery Management Portal',
    description: 'A completed internal delivery management portal built to centralize order intake, assignment, delivery tracking, settlement review, and audit history across multiple operational roles.',
    focus: [
      'Built role-based dashboards for administration, shipping staff, delivery agents, and accounts with controlled access to operational actions.',
      'Connected Shopify order intake to Supabase through a secure workflow and added support for manual orders when needed.',
      'Implemented delivery assignment, scheduled delivery dates, status tracking, notes, order history, bulk actions, and printable order templates.',
      'Added settlement review, account approval flows, delivery-company auditing, notifications, and a responsive interface deployed on Cloudflare Pages.'
    ]
  },
  shopify: {
    title: 'Shopify Regional Operations',
    description: 'Improving the day-to-day management of product data, localization, pricing workflows, and e-commerce operations.',
    focus: [
      'Coordinating consistent product naming and product catalog updates.',
      'Supporting market-based settings, pricing workflows, and localization.',
      'Improving store and order processes while reducing avoidable manual steps.',
      'Working with product data and store configuration for clearer operations.'
    ]
  },
  notify: {
    title: 'Back-in-Stock Notifications',
    description: 'An out-of-stock request experience designed to notify customers via WhatsApp or email once a product becomes available.',
    focus: [
      'Integrating a customer notification request into Shopify storefront UI.',
      'Supporting Arabic and English message templates and user experience.',
      'Connecting WhatsApp notifications through Interakt and email flows.',
      'Testing the stock availability trigger and notification experience.'
    ]
  },
  reporting: {
    title: 'Reporting & Inventory Tools',
    description: 'Spreadsheet-based tools and reporting flows supporting shipment monitoring, receiving checks, and material tracking.',
    focus: [
      'Organizing shipment follow-up data and report views.',
      'Tracking inventory receiving and recording verification results.',
      'Structuring material-consumption data and production reports.',
      'Using formulas and clear reporting layouts to support daily decisions.'
    ]
  }
};

const dialog = document.getElementById('project-dialog');
const closeDialog = dialog.querySelector('.dialog-close');
let openingButton = null;
document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const details = projectDetails[button.dataset.project];
    if (!details) return;
    openingButton = button;
    document.getElementById('dialog-title').textContent = details.title;
    document.getElementById('dialog-description').textContent = details.description;
    const list = document.getElementById('dialog-points');
    list.replaceChildren(...details.focus.map((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
    dialog.showModal();
  });
});
closeDialog.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => openingButton?.focus());
