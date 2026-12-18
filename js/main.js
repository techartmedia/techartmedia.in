/**
 * TechArtMedia Studio — Official Interactive Engine
 * Handles: Multi-page active navigation, scroll progress, scroll reveal animations,
 * contact funnel WhatsApp dispatch, floating actions, mobile drawer, and opt-in analytics.
 */

// Optional Analytics & Pixel Configuration (paste your live IDs to activate)
const TECHART_TRACKING = {
  ga4Id: '',        // e.g. 'G-XXXXXXXXXX'
  metaPixelId: ''   // e.g. '123456789012345'
};

function initTracking() {
  if (TECHART_TRACKING.ga4Id) {
    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(TECHART_TRACKING.ga4Id)}`;
    document.head.appendChild(gaScript);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', TECHART_TRACKING.ga4Id);
  }

  if (TECHART_TRACKING.metaPixelId) {
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', TECHART_TRACKING.metaPixelId);
    window.fbq('track', 'PageView');
  }
}

function trackAgencyEvent(gaEvent, fbEvent, details = {}) {
  if (typeof window.gtag === 'function' && TECHART_TRACKING.ga4Id) {
    window.gtag('event', gaEvent, details);
  }
  if (typeof window.fbq === 'function' && TECHART_TRACKING.metaPixelId) {
    window.fbq('track', fbEvent, details);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTracking();

  // Track outbound WhatsApp clicks across the site
  document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
    link.addEventListener('click', () => {
      trackAgencyEvent('whatsapp_click', 'Contact', {
        source_page: window.location.pathname || '/',
        label: link.textContent.trim().slice(0, 60)
      });
    });
  });

  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 2. Highlight Active Page in Navbar
  const currentPath = window.location.pathname.toLowerCase();
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    
    const hrefClean = href.split('#')[0].toLowerCase();
    const isCurrent = 
      (currentPath.endsWith(hrefClean) && hrefClean !== '') ||
      (currentPath.endsWith('/') && (hrefClean === 'index.html' || hrefClean === './' || hrefClean === 'index.html#hero')) ||
      (currentPath.includes('about') && hrefClean.includes('about')) ||
      (currentPath.includes('services') && hrefClean.includes('services')) ||
      (currentPath.includes('packages') && hrefClean.includes('packages')) ||
      (currentPath.includes('contact') && hrefClean.includes('contact'));

    if (isCurrent && !href.startsWith('#')) {
      link.classList.add('active');
    }
  });

  // 3. Scroll Progress Bar & Floating Back to Top
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${progress}%`;
    }

    // Toggle Back-to-Top Button
    if (backToTopBtn) {
      if (window.scrollY > 320) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 4. IntersectionObserver for Fluid Scroll Reveal Animations
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -30px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // 5. Mobile Menu Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenuCloseBtn = document.getElementById('mobileMenuCloseBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileMenu() {
    if (mobileDrawer) mobileDrawer.classList.remove('translate-x-full');
    if (mobileOverlay) mobileOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (mobileDrawer) mobileDrawer.classList.add('translate-x-full');
    if (mobileOverlay) mobileOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileMenu);
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', closeMobileMenu);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

  // 6. Interactive FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const answer = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    if (trigger && answer) {
      trigger.addEventListener('click', () => {
        const isOpen = !answer.classList.contains('hidden');

        // Close other FAQs
        faqItems.forEach(other => {
          const otherAnswer = other.querySelector('.faq-content');
          const otherIcon = other.querySelector('.faq-icon');
          if (otherAnswer && otherAnswer !== answer) {
            otherAnswer.classList.add('hidden');
            if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
          }
        });

        // Toggle clicked FAQ
        if (isOpen) {
          answer.classList.add('hidden');
          if (icon) icon.style.transform = 'rotate(0deg)';
        } else {
          answer.classList.remove('hidden');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    }
  });

  // 7. Interactive WhatsApp Consultation Form Handler
  const contactForm = document.getElementById('contactForm');
  const formSuccessModal = document.getElementById('formSuccessModal');
  const closeSuccessModalBtn = document.getElementById('closeSuccessModalBtn');
  const modalWhatsappLink = document.getElementById('modalWhatsappLink');

  function closeSuccessModal() {
    if (!formSuccessModal) return;
    formSuccessModal.classList.add('hidden');
    formSuccessModal.classList.remove('flex');
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('contactName')?.value.trim() || '';
      const phone = document.getElementById('contactPhone')?.value.trim() || '';
      const email = document.getElementById('contactEmail')?.value.trim() || '';
      const service = document.getElementById('contactService')?.value || 'Growth & Enquiries SMM Package';
      const budget = document.getElementById('contactBudget')?.value || 'Ready to Start Immediately';
      const message = document.getElementById('contactMessage')?.value.trim() || '';

      if (!name || !phone) {
        alert('Please provide your name and WhatsApp/contact number.');
        return;
      }

      // Format WhatsApp Message directly to Founder Durvesh Bhavsar
      const waText = encodeURIComponent(
        `*New Inquiry via techartmedia.in Website*\n\n` +
        `👤 *Client Name:* ${name}\n` +
        `📞 *WhatsApp / Phone:* ${phone}\n` +
        `✉️ *Email:* ${email || 'Not provided'}\n` +
        `🎯 *Selected Package / Service:* ${service}\n` +
        `⏱️ *Target Timeline:* ${budget}\n\n` +
        `📝 *Project Overview / Notes:*\n${message || 'Ready to discuss requirements.'}\n\n` +
        `_Directed to Durvesh Bhavsar, Founder & CEO, TechArtMedia_`
      );

      const waUrl = `https://wa.me/918087084597?text=${waText}`;

      if (modalWhatsappLink) {
        modalWhatsappLink.setAttribute('href', waUrl);
      }

      // Show Confirmation Modal if present
      if (formSuccessModal) {
        formSuccessModal.classList.remove('hidden');
        formSuccessModal.classList.add('flex');
      }

      // Store lead backup
      try {
        const stored = JSON.parse(localStorage.getItem('tam_leads') || '[]');
        stored.unshift({ name, phone, email, service, budget, message, date: new Date().toISOString() });
        localStorage.setItem('tam_leads', JSON.stringify(stored));
      } catch (err) {}

      trackAgencyEvent('generate_lead', 'Lead', { service });

      // Trigger WhatsApp window
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 400);

      contactForm.reset();
    });
  }

  if (closeSuccessModalBtn && formSuccessModal) {
    closeSuccessModalBtn.addEventListener('click', closeSuccessModal);
    formSuccessModal.addEventListener('click', (e) => {
      if (e.target === formSuccessModal) closeSuccessModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !formSuccessModal.classList.contains('hidden')) {
        closeSuccessModal();
      }
    });
  }

  // 8. 3 Main Pillars Filter Tabs (Design, Digital, Development)
  const pillarTabs = document.querySelectorAll('.pillar-tab');
  const serviceCards = document.querySelectorAll('.service-card');

  function filterServicesByPillar(pillar) {
    if (!pillarTabs.length || !serviceCards.length) return;

    // Update active tab styles
    pillarTabs.forEach(tab => {
      const filter = tab.getAttribute('data-filter');
      if (filter === pillar) {
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
      } else {
        tab.classList.remove('active');
        tab.setAttribute('aria-selected', 'false');
      }
    });

    // Animate & filter cards
    serviceCards.forEach(card => {
      const cardPillar = card.getAttribute('data-pillar');
      const matches = (pillar === 'all' || cardPillar === pillar);

      if (matches) {
        card.classList.remove('is-hidden');
        card.classList.add('is-visible');
        requestAnimationFrame(() => {
          card.classList.remove('is-animating-out');
          card.classList.add('is-animating-in');
        });
      } else {
        card.classList.add('is-animating-out');
        card.classList.remove('is-animating-in');
        setTimeout(() => {
          if (card.classList.contains('is-animating-out')) {
            card.classList.add('is-hidden');
          }
        }, 220);
      }
    });

    // Re-render Lucide icons
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  pillarTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter') || 'all';
      filterServicesByPillar(filter);

      if (history.replaceState) {
        const hash = filter === 'all' ? '#services' : `#${filter}`;
        history.replaceState(null, '', hash);
      }
    });
  });

  // Handle URL hash or query parameters on load and hashchange (e.g., services.html#design)
  function applyPillarFromUrl() {
    if (!pillarTabs.length) return;
    const urlParams = new URLSearchParams(window.location.search);
    const paramPillar = urlParams.get('pillar') || urlParams.get('filter');
    const hashPillar = window.location.hash ? window.location.hash.replace('#', '').toLowerCase() : '';
    const validPillars = ['design', 'digital', 'development'];
    const targetFilter = paramPillar || (validPillars.includes(hashPillar) ? hashPillar : 'all');

    if (targetFilter && targetFilter !== 'all') {
      filterServicesByPillar(targetFilter);
      const servicesSection = document.getElementById('services');
      if (servicesSection && validPillars.includes(hashPillar)) {
        servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  if (pillarTabs.length) {
    applyPillarFromUrl();
    window.addEventListener('hashchange', applyPillarFromUrl);
  }
});
