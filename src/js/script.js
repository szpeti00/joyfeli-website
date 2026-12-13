document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  // Close the offcanvas when a nav link is clicked
  const offcanvasElement = document.getElementById('offcanvasNavbar');
  const offcanvas = new bootstrap.Offcanvas(offcanvasElement);
  
  // Attach to all nav links within the offcanvas
  document.querySelectorAll('#offcanvasNavbar .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      // Close the offcanvas
      offcanvas.hide();
    });
  });
  // End

  // Hamburger menu animation
  const toggler = document.querySelector('.navbar-toggler');

  // When offcanvas is about to be shown, add the "active" class to the toggler.
  offcanvasElement.addEventListener('show.bs.offcanvas', () => {
    toggler.classList.add('active');
  });

  // When offcanvas is hidden, remove the "active" class.
  offcanvasElement.addEventListener('hide.bs.offcanvas', () => {
    toggler.classList.remove('active');
  });
  // End
  

  // Scroll to top functionality
  const scrollToTopBtn = document.getElementById('scrollToTopBtn');
  if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', () => {
      scrollToTopBtn.style.display = window.scrollY > 150 ? 'block' : 'none';
    });
  }
  // End


  // Intersection Observer fot the animation in the welcom section
  const textOverlay = document.querySelector('.text-overlay');
  const bgImage = document.querySelector('.bg-image-container ');

  const callback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  };

  if (textOverlay && bgImage) {
    const observer = new IntersectionObserver(callback, {threshold: 0.2});

    observer.observe(textOverlay);
    observer.observe(bgImage);
  }
  // End Intersection Observer

  // Sliding underline for nav tabs and next/prev buttons
  const tabs = document.querySelectorAll('.nav-tabs button.nav-link');
  if (tabs.length > 0) {
    const slider = document.querySelector('.tab-line');

    // Arrow buttons
    const prevTabBtn = document.getElementById('prevTabBtn');
    const nextTabBtn = document.getElementById('nextTabBtn');
    
    // Tab IDs array
    const tabIds = Array.from(document.querySelectorAll('.tab-pane')).map((tab) => tab.id);

    // Function to update the slider position
    const updateSliderPosition = (activeTab) => {
      if (!activeTab) return;

      const isSmallScreen = window.innerWidth < 768;
      const fixedWidth = 50;
      const mobileHeight = 4;
      const mobileRadius = mobileHeight / 2;

      let targetTranslateX, targetWidth;

      if (isSmallScreen) {
          // Special behavior for small screens
          targetWidth = fixedWidth;
          slider.style.height = `${mobileHeight}px`;
          slider.style.borderRadius = `${mobileRadius}px`;
          
          // Math to center the fixed line under the tab:
          // Tab's Left + (Half Tab Width) - (Half Slider Width)
          targetTranslateX = activeTab.offsetLeft + (activeTab.offsetWidth / 2) - (fixedWidth / 2);
      } else {
          // Normal behavior on larger screens
          targetWidth = activeTab.offsetWidth;
          targetTranslateX = activeTab.offsetLeft;

          slider.style.height = ''; 
          slider.style.borderRadius = '';
      }

      // Apply styles
      slider.style.transform = `translateX(${targetTranslateX}px)`;
      slider.style.width = `${targetWidth}px`;
      
      // Auto-scroll logic to center the tab
      const container = document.querySelector('.custom-tabs');
      if(container) {
          const scrollLeft = activeTab.offsetLeft - (container.offsetWidth / 2) + (activeTab.offsetWidth / 2);
          container.scrollTo({
              left: scrollLeft,
              behavior: 'smooth'
          });
      }
    };

    // Function to activate the specified tab
    const activateTab = (tabId) => {
      const tabTrigger = document.querySelector(`[data-bs-target='#${tabId}']`);
      if (tabTrigger) {
        const tab = new bootstrap.Tab(tabTrigger);
        tab.show();
        updateSliderPosition(tabTrigger);

        // Update arrow buttons
        prevTabBtn.disabled = tabIds.indexOf(tabId) === 0; // true if we are on the first tab 
        nextTabBtn.disabled = tabIds.indexOf(tabId) === tabIds.length - 1; // true if we are on the last tab
      }
    };

    // Add click event listeners to tabs
    const handleTabClick = (e) => {
      const tabId = e.target.getAttribute('data-bs-target').substring(1); // Remove the leading '#' with substring
      activateTab(tabId);

      // Only do this on mobile (<768px) where tabs are sticky
      if (window.innerWidth < 768) {
        document.querySelector('.tab-section').scrollIntoView({ behavior: 'smooth' });
      }
    };

    tabs.forEach((tab) => tab.addEventListener('click', handleTabClick));

    // Arrow Buttons for Previous/Next Tab 
    const handleArrowButtonClick = (direction) => {
      const currentIndex = tabIds.indexOf(document.querySelector('.tab-pane.active').id);
      const newIndex = currentIndex + direction;
      if (newIndex >= 0 && newIndex < tabIds.length) {
        activateTab(tabIds[newIndex]);
        // Scroll to the top of the tab section
        document.querySelector('.tab-section').scrollIntoView({ behavior: 'smooth' });
      }
    };

    prevTabBtn?.addEventListener('click', () => handleArrowButtonClick(-1));
    nextTabBtn?.addEventListener('click', () => handleArrowButtonClick(1));

    // Update slider position on window resize with a debounce
    let resizeTimer;
    window.addEventListener('resize', () => {
      // Clear the previous timer if the user keeps resizing
      clearTimeout(resizeTimer);

      // Wait 100ms after the last resize event to run the update
      resizeTimer = setTimeout(() => {
          const activeTab = document.querySelector('.nav-tabs .active');
          updateSliderPosition(activeTab);
      }, 100);
    });

    // Set initial slider position
    updateSliderPosition(tabs[0]);

    // Syncing the heights of the cards
    const syncPricingCardHeights = () => {
      const cards = document.querySelectorAll('#pricing .card');
      if (!cards.length) return;

      cards.forEach((card) => { card.style.minHeight = ''; });
      if (window.innerWidth < 768) return;

      let maxHeight = 0;
      cards.forEach((card) => {
        if (!card.querySelector('.collapse.show, .collapse.collapsing')) {
          maxHeight = Math.max(maxHeight, card.offsetHeight);
        }
      });

      if (maxHeight > 0) {
        cards.forEach((card) => { card.style.minHeight = `${maxHeight}px`; });
      }
    };

    document.getElementById('tab-pricing')?.addEventListener('shown.bs.tab', syncPricingCardHeights);


    
    // Handle URL hash
    const hash = window.location.hash;
    if (hash) {
      // Remove the '#' to get the tab id ("pricing")
      const tabId = hash.substring(1);
      
      // Activate the specified tab
      if (tabIds.includes(tabId)) {
        activateTab(tabId);
        
        document.querySelector('.tab-section').scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  // Dynamically changing date in copyright section
  document.getElementById("year").textContent = new Date().getFullYear();

  const lang = document.documentElement.getAttribute('lang') || 'nl';
  const messages = {
    en: {
      success: "Thank you for your message! I will get back to you soon!",
      error: "There was an error submitting the form. Please try again, or contact me via email or WhatsApp."
    },
    nl: {
      success: "Dank je voor je bericht! Ik neem binnenkort contact met je op!",
      error: "Er is een fout opgetreden bij het indienen van het formulier. Probeer het opnieuw, of neem contact met mij op via e-mail of WhatsApp."
    }
  };

  // 1. Prefill modal when it comes from a price card
  const bookingModal = document.getElementById('bookingModal');
  if (bookingModal) {
    const packageSelect = bookingModal.querySelector('#modal-package');
    const duoWrapper = bookingModal.querySelector('#modal-duo-wrapper');
    const priceDisplay = bookingModal.querySelector('#modal-price');
    const soloRadio = bookingModal.querySelector('#type-solo');
    const duoRadio = bookingModal.querySelector('#type-duo');

    const syncModalState = () => {
      const option = packageSelect.options[packageSelect.selectedIndex];
      if (!option) return;

      const hasDuo = option.getAttribute('data-has-duo') === 'true';
      duoWrapper.classList.toggle('d-none', !hasDuo);
      duoWrapper.querySelectorAll('input').forEach((input) => {
        input.disabled = !hasDuo;
      });

      if (priceDisplay) {
        const useDuo = hasDuo && duoRadio?.checked;
        priceDisplay.textContent = useDuo
          ? option.getAttribute('data-price-duo')
          : option.getAttribute('data-price-solo');
      }
    };

    bookingModal.addEventListener('show.bs.modal', (event) => {
      const button = event.relatedTarget;
      if (!button) return;

      packageSelect.value = button.getAttribute('data-package');
      if (soloRadio) soloRadio.checked = true;
      syncModalState();
    });

    packageSelect.addEventListener('change', syncModalState);
    duoWrapper.querySelectorAll('input').forEach((radio) => {
      radio.addEventListener('change', syncModalState);
    });
  }

  // 2. Netlify AJAX handler for all .needs-validation forms
  document.querySelectorAll('.needs-validation').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add('was-validated');
        return;
      }

      form.classList.add('was-validated');
      const formData = new FormData(form);

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString()
      })
        .then((response) => {
          if (response.ok) {
            showMessage(form, messages[lang]?.success || messages.nl.success, "success");
            form.reset();
            form.classList.remove('was-validated');
          } else {
            showMessage(form, messages[lang]?.error || messages.nl.error, "error");
          }
        })
        .catch(() => {
          showMessage(form, messages[lang]?.error || messages.nl.error, "error");
        });
    });
  });

  function showMessage(form, message, type) {
    const messageDiv = form.querySelector('.form-message') || document.getElementById('form-message');
    if (!messageDiv) return;

    messageDiv.textContent = message;
    messageDiv.style.backgroundColor = type === "success" ? "#053742" : "#dc3545";
    messageDiv.style.color = "#fff";
    messageDiv.style.display = "block";

    setTimeout(() => {
      messageDiv.style.display = "none";
    }, 10000);
  }
});