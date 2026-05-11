document.addEventListener('DOMContentLoaded', () => {
    // Custom UI Toast Notification
    const showCustomAlert = (message, isError = false) => {
        const existingAlert = document.getElementById('custom-toast');
        if (existingAlert) existingAlert.remove();

        const bgColor = 'rgba(10, 10, 10, 0.95)';
        const borderColor = isError ? '#ff3333' : 'var(--primary-color)';
        const icon = isError ? '!' : '✓';

        const alertHTML = `
            <div id="custom-toast" style="
                position: fixed; top: 30px; right: 30px; z-index: 10000;
                background: ${bgColor}; backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.1); border-left: 4px solid ${borderColor};
                padding: 15px 25px; border-radius: 8px; color: var(--text-light);
                box-shadow: 0 10px 30px rgba(0,0,0,0.8); font-family: var(--font-body);
                display: flex; align-items: center; gap: 15px;
                transform: translateX(120%); transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            ">
                <div style="
                    width: 25px; height: 25px; border-radius: 50%; background: rgba(255, 255, 255, 0.1);
                    display: flex; align-items: center; justify-content: center; color: ${borderColor};
                    font-weight: bold; font-size: 1rem;
                ">${icon}</div>
                <div style="font-size: 1rem; line-height: 1.4; max-width: 300px;">${message}</div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', alertHTML);
        const alertEl = document.getElementById('custom-toast');
        
        requestAnimationFrame(() => {
            setTimeout(() => { alertEl.style.transform = 'translateX(0)'; }, 10);
        });

        setTimeout(() => {
            alertEl.style.transform = 'translateX(120%)';
            setTimeout(() => alertEl.remove(), 400);
        }, 4000);
    };

    // Premium Smooth Scroll for Cross-Page Links
    const urlParams = new URLSearchParams(window.location.search);
    const scrollToId = urlParams.get('scrollTo');
    
    if (scrollToId) {
        const target = document.getElementById(scrollToId);
        if (target) {
            setTimeout(() => {
                target.scrollIntoView({ behavior: 'smooth' });
            }, 100);
            
            // Clean up the URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    const mobileMenuBtn = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Toggle menu
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Update aria-expanded for accessibility
        const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true' || false;
        mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    });

    // Magic Line Navbar Effect
    const indicator = document.createElement('div');
    indicator.classList.add('nav-indicator');
    navMenu.appendChild(indicator);

    function updateIndicator(el) {
        if (!el) return;
        indicator.style.width = `${el.offsetWidth}px`;
        indicator.style.left = `${el.offsetLeft}px`;
    }

    const activeLink = document.querySelector('.nav-menu a.active');
    
    // Initial setup on load
    if (activeLink) {
        setTimeout(() => updateIndicator(activeLink), 100);
    }

    navLinks.forEach(link => {
        link.addEventListener('mouseenter', (e) => {
            updateIndicator(e.target);
        });
    });

    navMenu.addEventListener('mouseleave', () => {
        if (activeLink) {
            updateIndicator(activeLink);
        } else {
            indicator.style.width = '0px';
        }
    });

    // Smart Navbar: Hide on scroll down, show on scroll up
    const navbar = document.querySelector('.navbar');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        if (window.scrollY > lastScrollY && window.scrollY > 100) {
            // Scrolling down -> hide navbar
            navbar.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up -> show navbar
            navbar.style.transform = 'translateY(0)';
            
            if (window.scrollY > 50) {
                navbar.style.padding = '10px 5%';
                navbar.style.background = 'rgba(0, 0, 0, 0.15)'; // Very less opacity
            } else {
                navbar.style.padding = '15px 5%';
                navbar.style.background = 'rgba(0, 0, 0, 0.85)'; // Normal opacity at top
            }
        }
        lastScrollY = window.scrollY;
    });

    // Form Submission Handler for Backend
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            try {
                const response = await fetch('http://localhost:5000/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });

                const data = await response.json();

                if (response.ok) {
                    showCustomAlert('Message sent successfully! Our team will get back to you soon.');
                    contactForm.reset();
                } else {
                    showCustomAlert('Error: ' + (data.error || 'Unknown error occurred.'), true);
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                showCustomAlert('There was a problem sending your message. Please make sure the backend server (Node.js) is running on port 5000.', true);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // ==========================================
    // GLOBAL JOIN POP-UP MODAL LOGIC
    // ==========================================
    const createJoinModal = () => {
        const modalHTML = `
            <div class="modal-overlay" id="join-modal">
                <div class="modal-content">
                    <span class="modal-close" id="close-modal">&times;</span>
                    <h2>JOIN <span>THE ELITE</span></h2>
                    <p>Take the first step towards your transformation. Our team will contact you to set up your membership.</p>
                    <form id="modal-join-form">
                        <input type="text" id="modal-name" placeholder="Full Name" pattern="^[a-zA-Z ]+$" title="Only letters and spaces are allowed" required>
                        <input type="tel" id="modal-phone" placeholder="Phone Number" pattern="^[0-9]{10,15}$" title="Please enter a valid phone number (10 to 15 digits only)" required>
                        <input type="email" id="modal-email" placeholder="Email Address" pattern="^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$" title="Please include an '@' symbol and a valid domain (e.g. user@gmail.com)" required>
                        <textarea id="modal-goal" rows="3" placeholder="What are your primary fitness goals?" required></textarea>
                        <button type="submit" class="btn-primary" style="margin-top: 10px; width: 100%;">Submit Application</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        const modal = document.getElementById('join-modal');
        const closeBtn = document.getElementById('close-modal');
        const joinBtns = document.querySelectorAll('.btn-nav-join, .hero-buttons .btn-primary, .plan-card button, .cta .btn-primary');
        const form = document.getElementById('modal-join-form');

        // Open modal
        joinBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                modal.classList.add('active');
            });
        });

        // Close modal
        const closeModal = () => modal.classList.remove('active');
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            // Close if clicking the blurred background overlay
            if (e.target === modal) closeModal(); 
        });

        // Handle Submit
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;

            const name = document.getElementById('modal-name').value;
            const phone = document.getElementById('modal-phone').value;
            const email = document.getElementById('modal-email').value;
            const goal = document.getElementById('modal-goal').value;
            
            // Format phone and goal into the message field for our simple backend
            const message = `Phone: ${phone} | Goal: ${goal}`;

            try {
                const response = await fetch('http://localhost:5000/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });

                if (response.ok) {
                    showCustomAlert('Application received! Welcome to Fitness King. Our team will contact you shortly.');
                    form.reset();
                    closeModal();
                } else {
                    const data = await response.json();
                    showCustomAlert('Error: ' + (data.error || 'Failed to submit.'), true);
                }
            } catch (error) {
                console.error('Modal form error:', error);
                showCustomAlert('Server error. Please ensure the backend is running on port 5000.', true);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    };

    // Initialize the modal immediately
    createJoinModal();
});
