document.addEventListener("DOMContentLoaded", () => {
    // 1. INITIALIZE LIBS & DETECT TOUCH
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // 2. PRELOADER ANIMATION
    const preloader = document.getElementById("preloader");
    const preloaderBar = document.getElementById("preloader-bar");
    const preloaderNum = document.getElementById("preloader-num");
    
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 8) + 2;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            
            // Fade out preloader and animate hero items
            gsap.timeline()
                .to(preloader, {
                    opacity: 0,
                    duration: 0.8,
                    ease: "power2.out",
                    onComplete: () => {
                        preloader.style.display = "none";
                        initializeHeroAnimations();
                    }
                });
        }
        preloaderBar.style.width = `${progress}%`;
        preloaderNum.innerText = `${progress}%`;
    }, 40);

    // 3. HERO ANIMATION BUILDER
    function initializeHeroAnimations() {
        const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } });
        
        tl.fromTo(".main-header", { y: -50, opacity: 0 }, { y: 0, opacity: 1 })
          .fromTo(".hero-badge", { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1 }, "-=0.6")
          .fromTo(".hero-title", { y: 40, opacity: 0 }, { y: 0, opacity: 1 }, "-=0.7")
          .fromTo(".hero-description", { y: 30, opacity: 0 }, { y: 0, opacity: 1 }, "-=0.8")
          .fromTo(".hero-actions", { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, "-=0.8")
          .fromTo(".hero-visual", { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1 }, "-=0.9");
          
        // Animate floating visual cards
        gsap.to(".floating-glass-card.card-top", {
            y: 12,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
        
        gsap.to(".floating-glass-card.card-bottom", {
            y: -12,
            duration: 3.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    }

    // 4. CUSTOM INTERACTIVE CURSOR
    const cursor = document.getElementById("custom-cursor");
    const cursorDot = cursor.querySelector(".cursor-dot");
    const cursorRing = cursor.querySelector(".cursor-ring");
    const cursorText = cursor.querySelector(".cursor-text");
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    
    if (isTouch) {
        cursor.style.display = "none";
    } else {
        window.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Core dot follows instantly
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });
        
        // Linear Interpolation (Lerp) for smooth lag effect on outer ring
        gsap.ticker.add(() => {
            ringX += (mouseX - ringX) * 0.15;
            ringY += (mouseY - ringY) * 0.15;
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
            
            if (cursorText.style.opacity === "1") {
                cursorText.style.left = `${ringX}px`;
                cursorText.style.top = `${ringY}px`;
            }
        });
        
        // Hover state logic for interactive elements
        document.body.addEventListener("mouseenter", (e) => {
            const target = e.target.closest(".hover-interactive");
            if (!target) return;
            
            const state = target.getAttribute("data-cursor");
            
            if (state === "expand") {
                document.body.classList.add("cursor-expanded");
            } else if (state === "click") {
                document.body.classList.add("cursor-expanded");
            } else if (state === "btn") {
                document.body.classList.add("cursor-btn-hover");
            } else if (state === "view") {
                document.body.classList.add("cursor-text-active");
                cursorText.innerText = "VIEW";
                cursorText.style.opacity = "1";
            }
        }, true);
        
        document.body.addEventListener("mouseleave", (e) => {
            const target = e.target.closest(".hover-interactive");
            if (!target) return;
            
            document.body.classList.remove("cursor-expanded", "cursor-btn-hover", "cursor-text-active");
            cursorText.style.opacity = "0";
        }, true);
    }

    // 5. LENIS SMOOTH MOMENTUM SCROLLING
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Header sticky scroll effect
    const header = document.getElementById("main-header");
    lenis.on('scroll', (e) => {
        if (e.scroll > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });

    // 6. GSAP SCROLLTRIGGER REVEALS
    gsap.registerPlugin(ScrollTrigger);

    function initializeScrollReveals() {
        const revealElements = document.querySelectorAll(".reveal-scroll");
        
        revealElements.forEach((el) => {
            gsap.fromTo(el, 
                { y: 40, opacity: 0 }, 
                { 
                    y: 0, 
                    opacity: 1, 
                    duration: 1, 
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 85%",
                        toggleActions: "play none none none"
                    }
                }
            );
        });
    }
    initializeScrollReveals();

    // 7. SPA ROUTER & VIEW SWITCHER
    const navItems = document.querySelectorAll(".nav-item, .mobile-link");
    const pageViews = document.querySelectorAll(".page-view");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileToggle = document.getElementById("mobile-toggle");
    
    // Hash-based page switching function
    function switchPage(targetPageId) {
        const currentActiveView = document.querySelector(".page-view.active");
        const targetView = document.getElementById(`view-${targetPageId}`);
        
        if (!targetView || currentActiveView === targetView) return;
        
        // GSAP page transition overlay or direct crossfade
        gsap.timeline()
            .to(currentActiveView, {
                opacity: 0,
                y: -20,
                duration: 0.4,
                ease: "power2.inOut",
                onComplete: () => {
                    currentActiveView.classList.remove("active");
                    
                    // Setup new page
                    targetView.classList.add("active");
                    gsap.fromTo(targetView, 
                        { opacity: 0, y: 20 }, 
                        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
                    );
                    
                    // Reset scroll
                    lenis.scrollTo(0, { immediate: true });
                    ScrollTrigger.refresh();
                }
            });

        // Update nav links active states
        navItems.forEach(item => {
            const pageName = item.getAttribute("data-page");
            if (pageName === targetPageId) {
                item.classList.add("active");
            } else {
                item.classList.remove("active");
            }
        });
        
        // Refresh page-specific components if needed
        if (targetPageId === 'home') {
            // Trigger active count up animation on home view statistics
            resetAndRunCounters();
        }
    }

    // Capture clicks on navigation items
    document.body.addEventListener("click", (e) => {
        const navLink = e.target.closest("[data-page]");
        if (!navLink) return;
        
        e.preventDefault();
        const pageName = navLink.getAttribute("data-page");
        
        // Change browser hash which triggers hashchange handler
        window.location.hash = pageName;
    });

    // Hashchange listener for smooth transitions and direct routing
    window.addEventListener("hashchange", () => {
        const hash = window.location.hash.substring(1) || 'home';
        switchPage(hash);
        
        // Close mobile overlay if open
        if (mobileMenu.classList.contains("open")) {
            toggleMobileMenu();
        }
    });

    // On initial load, match hash
    const initialHash = window.location.hash.substring(1);
    if (initialHash && initialHash !== 'home') {
        const targetView = document.getElementById(`view-${initialHash}`);
        if (targetView) {
            document.querySelector(".page-view.active").classList.remove("active");
            targetView.classList.add("active");
            switchPage(initialHash);
        }
    }

    // 8. MOBILE MENU TOGGLE
    function toggleMobileMenu() {
        const isOpen = mobileMenu.classList.contains("open");
        if (isOpen) {
            mobileMenu.classList.remove("open");
            mobileToggle.classList.remove("active");
            lenis.start();
        } else {
            mobileMenu.classList.add("open");
            mobileToggle.classList.add("active");
            lenis.stop(); // Stop page scroll under open menu
        }
    }
    
    mobileToggle.addEventListener("click", toggleMobileMenu);

    // 9. THREE.JS INTERACTIVE HERO CANVAS (3D Geometry with Refractions)
    const canvas = document.getElementById("three-canvas");
    if (canvas) {
        const canvasContainer = canvas.parentElement;
        const scene = new THREE.Scene();
        
        // Camera Setup
        const camera = new THREE.PerspectiveCamera(45, canvasContainer.clientWidth / canvasContainer.clientHeight, 0.1, 100);
        camera.position.set(0, 0, 7);
        
        // Renderer Setup (with high antialiasing and alpha channel for light theme transparency)
        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
        renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Group for geometry transformations
        const meshGroup = new THREE.Group();
        scene.add(meshGroup);
        
        // Construct a complex, luxury geometry representation (Torus Knot)
        const geometry = new THREE.TorusKnotGeometry(1.2, 0.35, 120, 16);
        
        // Glassmorphic wireframe + face lighting material
        const material = new THREE.MeshPhysicalMaterial({
            color: 0x0052ff,
            emissive: 0x7d00ff,
            emissiveIntensity: 0.15,
            roughness: 0.1,
            metalness: 0.1,
            transmission: 0.6,
            opacity: 0.9,
            transparent: true,
            wireframe: true,
            side: THREE.DoubleSide
        });
        
        const torusMesh = new THREE.Mesh(geometry, material);
        meshGroup.add(torusMesh);
        
        // Add subtle lights for reflection accents
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
        scene.add(ambientLight);
        
        const pointLightBlue = new THREE.PointLight(0x0052ff, 1.5, 30);
        pointLightBlue.position.set(5, 5, 5);
        scene.add(pointLightBlue);
        
        const pointLightPurple = new THREE.PointLight(0x7d00ff, 1.2, 30);
        pointLightPurple.position.set(-5, -5, 5);
        scene.add(pointLightPurple);
        
        // Interactive Mouse Parallax
        let targetRotX = 0;
        let targetRotY = 0;
        let currentRotX = 0;
        let currentRotY = 0;
        
        let screenNormX = 0;
        let screenNormY = 0;
        
        window.addEventListener("mousemove", (e) => {
            screenNormX = (e.clientX / window.innerWidth) - 0.5;
            screenNormY = (e.clientY / window.innerHeight) - 0.5;
        });
        
        // Geometry Scaling on Click Event
        let scaleTarget = 1;
        let scaleCurrent = 1;
        
        canvas.addEventListener("mousedown", () => { scaleTarget = 1.15; });
        window.addEventListener("mouseup", () => { scaleTarget = 1.0; });
        canvas.addEventListener("touchstart", () => { scaleTarget = 1.12; });
        window.addEventListener("touchend", () => { scaleTarget = 1.0; });
        
        // Handle Canvas Resize
        window.addEventListener("resize", () => {
            camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
        });
        
        // Animation Loop
        const clock = new THREE.Clock();
        
        function renderLoop() {
            requestAnimationFrame(renderLoop);
            
            const elapsedTime = clock.getElapsedTime();
            
            // Slow continuous idle rotation
            torusMesh.rotation.y = elapsedTime * 0.15;
            torusMesh.rotation.x = elapsedTime * 0.08;
            
            // Mouse Parallax (damping/inertia)
            targetRotX = screenNormY * 0.7;
            targetRotY = screenNormX * 0.7;
            
            currentRotX += (targetRotX - currentRotX) * 0.05;
            currentRotY += (targetRotY - currentRotY) * 0.05;
            
            meshGroup.rotation.x = currentRotX;
            meshGroup.rotation.y = currentRotY;
            
            // Scale pulse transition
            scaleCurrent += (scaleTarget - scaleCurrent) * 0.1;
            meshGroup.scale.set(scaleCurrent, scaleCurrent, scaleCurrent);
            
            // Subtle breathing scale wobble
            const breathing = Math.sin(elapsedTime * 2) * 0.03;
            meshGroup.scale.addScalar(breathing);
            
            renderer.render(scene, camera);
        }
        
        renderLoop();
    }

    // 10. INTERACTIVE PRICING ESTIMATOR DYNAMICS
    const calcSlider = document.getElementById("calc-pages-slider");
    const calcPagesVal = document.getElementById("pages-val");
    const calcTotalText = document.getElementById("calc-total");
    const calcChecks = document.querySelectorAll(".calc-check-container input");
    const calcSummaryList = document.getElementById("calc-summary-list");
    
    function runCalculatorEstimation() {
        if (!calcSlider) return;
        
        const pages = parseInt(calcSlider.value);
        calcPagesVal.innerText = pages;
        
        let price = 3000 + (pages - 1) * 500;
        let summaryHTML = `<div class="selected-sum-item"><span>Pages (${pages})</span><span>+$${(pages - 1) * 500 + 3000}</span></div>`;
        
        calcChecks.forEach((chk) => {
            if (chk.checked) {
                if (chk.id === "calc-feat-seo") {
                    price += 1000;
                    summaryHTML += `<div class="selected-sum-item"><span>Advanced SEO Auditing</span><span>+$1,000</span></div>`;
                } else if (chk.id === "calc-feat-3d") {
                    price += 3000;
                    summaryHTML += `<div class="selected-sum-item"><span>Interactive Torus knots / Particles</span><span>+$3,000</span></div>`;
                } else if (chk.id === "calc-feat-cms") {
                    price += 2000;
                    summaryHTML += `<div class="selected-sum-item"><span>Headless CMS Dashboard</span><span>+$2,000</span></div>`;
                } else if (chk.id === "calc-feat-stripe") {
                    price += 2500;
                    summaryHTML += `<div class="selected-sum-item"><span>Stripe Integration API</span><span>+$2,500</span></div>`;
                } else if (chk.id === "calc-feat-ai") {
                    price += 4000;
                    summaryHTML += `<div class="selected-sum-item"><span>Neural LLM Agent</span><span>+$4,000</span></div>`;
                }
            }
        });
        
        calcTotalText.innerText = price.toLocaleString();
        calcSummaryList.innerHTML = summaryHTML;
        
        // Link to Contact Form budget setup
        const quoteBtn = document.getElementById("btn-submit-calc");
        if (quoteBtn) {
            quoteBtn.onclick = () => {
                const contactBudgetSelect = document.getElementById("contact-budget");
                if (contactBudgetSelect) {
                    contactBudgetSelect.value = "Custom Budget Mode";
                    // Focus message with details
                    const msgArea = document.getElementById("contact-message");
                    if (msgArea) {
                        msgArea.value = `Hello, I'd like to get a proposal for a customized website build: \n- Page count: ${pages} pages\n- Estimated Calculator Price: $${price.toLocaleString()}`;
                    }
                }
                window.location.hash = "contact";
            };
        }
    }
    
    if (calcSlider) {
        calcSlider.addEventListener("input", runCalculatorEstimation);
        calcChecks.forEach(chk => chk.addEventListener("change", runCalculatorEstimation));
        runCalculatorEstimation();
    }

    // Auto-select tier packages in contact budget
    const packageSelectionButtons = document.querySelectorAll("[data-tier]");
    packageSelectionButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const tier = btn.getAttribute("data-tier");
            const contactBudgetSelect = document.getElementById("contact-budget");
            if (contactBudgetSelect) {
                if (tier === "Launchpad") contactBudgetSelect.value = "Launchpad ($4,999)";
                else if (tier === "Growth") contactBudgetSelect.value = "Growth ($9,999)";
                else if (tier === "Elite") contactBudgetSelect.value = "Elite Custom ($19,999+)";
            }
        });
    });

    // 11. STATISTICS RUNNING COUNTERS (GSAP)
    function resetAndRunCounters() {
        const counters = document.querySelectorAll(".stat-number");
        counters.forEach((counter) => {
            const limit = parseInt(counter.getAttribute("data-count"));
            counter.innerText = "0";
            
            const obj = { val: 0 };
            gsap.to(obj, {
                val: limit,
                duration: 2.2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: counter,
                    start: "top 90%"
                },
                onUpdate: () => {
                    counter.innerText = Math.floor(obj.val);
                }
            });
        });
    }
    resetAndRunCounters();

    // 12. TESTIMONIAL SLIDER INTERACTION
    const slides = document.querySelectorAll(".testimonial-slide");
    const testPrev = document.getElementById("test-prev");
    const testNext = document.getElementById("test-next");
    let currentSlide = 0;
    
    function showTestimonialSlide(index) {
        slides[currentSlide].classList.remove("active");
        currentSlide = (index + slides.length) % slides.length;
        slides[currentSlide].classList.add("active");
    }
    
    if (testNext && testPrev) {
        testNext.addEventListener("click", () => showTestimonialSlide(currentSlide + 1));
        testPrev.addEventListener("click", () => showTestimonialSlide(currentSlide - 1));
        
        // Auto slide testimonials
        setInterval(() => {
            showTestimonialSlide(currentSlide + 1);
        }, 8000);
    }

    // 13. PORTFOLIO FILTER MECHANISM
    const filterButtons = document.querySelectorAll(".filter-btn");
    const portfolioCards = document.querySelectorAll(".portfolio-card-item");
    
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            // Remove active from buttons
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const category = btn.getAttribute("data-filter");
            
            portfolioCards.forEach((card) => {
                const cardCategory = card.getAttribute("data-category");
                
                if (category === "all" || cardCategory === category) {
                    card.classList.remove("hide");
                    // Fade in animations
                    gsap.fromTo(card, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.4 });
                } else {
                    card.classList.add("hide");
                }
            });
            ScrollTrigger.refresh();
        });
    });

    // 14. CONTACT FORM INTEGRATION
    const contactForm = document.getElementById("nexure-contact-form");
    const formSuccessScreen = document.getElementById("form-success-screen");
    const btnSuccessDismiss = document.getElementById("btn-success-dismiss");
    const emailPlaceholder = document.getElementById("success-email-placeholder");
    
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnHTML = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';
            
            const emailInput = document.getElementById("contact-email").value;
            emailPlaceholder.innerText = emailInput;
            
            const formData = new FormData(contactForm);
            
            fetch("https://formspree.io/f/xbdvyrad", {
                method: "POST",
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;
                
                if (response.ok) {
                    // Premium layout transition
                    gsap.to(contactForm, {
                        opacity: 0,
                        y: -10,
                        duration: 0.4,
                        ease: "power2.out",
                        onComplete: () => {
                            contactForm.style.display = "none";
                            formSuccessScreen.style.display = "flex";
                            formSuccessScreen.classList.add("active");
                            gsap.fromTo(formSuccessScreen, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
                        }
                    });
                } else {
                    response.json().then(data => {
                        if (Object.hasOwn(data, 'errors')) {
                            alert(data["errors"].map(error => error["message"]).join(", "));
                        } else {
                            alert("Oops! There was a problem submitting your form");
                        }
                    });
                }
            })
            .catch(error => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;
                alert("Oops! There was a network problem submitting your form. Please try again.");
            });
        });
        
        if (btnSuccessDismiss) {
            btnSuccessDismiss.addEventListener("click", () => {
                gsap.to(formSuccessScreen, {
                    opacity: 0,
                    y: 10,
                    duration: 0.3,
                    ease: "power2.out",
                    onComplete: () => {
                        formSuccessScreen.style.display = "none";
                        formSuccessScreen.classList.remove("active");
                        
                        // Show form again
                        contactForm.reset();
                        contactForm.style.display = "flex";
                        gsap.fromTo(contactForm, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4 });
                    }
                });
            });
        }
    }
});
