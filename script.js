/*--------------------
Variables
--------------------*/
let currentSection = 0;
let isAnimating = false;
let touchStartY = 0;
let touchEndY = 0;
let isSoundOn = false;

/*--------------------
DOM Elements
--------------------*/
const sections = document.querySelectorAll('.story-section');
const container = document.getElementById('container');
const progressBar = document.getElementById('progressBar');
const navUp = document.getElementById('navUp');
const navDown = document.getElementById('navDown');
const soundToggle = document.getElementById('soundToggle');
const bgMusic = document.getElementById('bgMusic');
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

const totalSections = sections.length;

/*--------------------
Initialize
--------------------*/
function init() {
    updateSection(0);
    updateProgressBar();
    updateNavigationButtons();
    
    // Preload images for better performance
    preloadImages();
    
    // Set initial music volume
    bgMusic.volume = 0.3;
}

/*--------------------
Preload Images
--------------------*/
function preloadImages() {
    sections.forEach((section, index) => {
        const img = section.querySelector('.section-image');
        if (img && img.src) {
            const preloadImg = new Image();
            preloadImg.src = img.src;
        }
    });
}

/*--------------------
Update Section
--------------------*/
function updateSection(newIndex) {
    if (newIndex < 0 || newIndex >= totalSections || isAnimating) {
        return;
    }
    
    isAnimating = true;
    
    // Remove active class from all sections
    sections.forEach((section, index) => {
        section.classList.remove('active', 'prev');
        
        if (index === currentSection) {
            section.classList.add('prev');
        }
    });
    
    // Add active class to new section
    sections[newIndex].classList.add('active');
    
    // Update current section
    currentSection = newIndex;
    
    // Update UI elements
    updateProgressBar();
    updateNavigationButtons();
    
    // Reset animation lock after transition
    setTimeout(() => {
        isAnimating = false;
    }, 1000);
}

/*--------------------
Update Progress Bar
--------------------*/
function updateProgressBar() {
    const progress = ((currentSection + 1) / totalSections) * 100;
    progressBar.style.width = `${progress}%`;
}

/*--------------------
Update Navigation Buttons
--------------------*/
function updateNavigationButtons() {
    // Update up button
    if (currentSection === 0) {
        navUp.disabled = true;
        navUp.style.opacity = '0.3';
    } else {
        navUp.disabled = false;
        navUp.style.opacity = '1';
    }
    
    // Update down button
    if (currentSection === totalSections - 1) {
        navDown.disabled = true;
        navDown.style.opacity = '0.3';
    } else {
        navDown.disabled = false;
        navDown.style.opacity = '1';
    }
}

/*--------------------
Navigation Functions
--------------------*/
function goToNextSection() {
    if (currentSection < totalSections - 1) {
        updateSection(currentSection + 1);
    }
}

function goToPrevSection() {
    if (currentSection > 0) {
        updateSection(currentSection - 1);
    }
}

function goToSection(index) {
    if (index >= 0 && index < totalSections) {
        updateSection(index);
    }
}

/*--------------------
Mouse Wheel Handler
--------------------*/
function handleWheel(e) {
    e.preventDefault();
    
    if (isAnimating) return;
    
    const delta = Math.sign(e.deltaY);
    
    if (delta > 0) {
        // Scroll down
        goToNextSection();
    } else if (delta < 0) {
        // Scroll up
        goToPrevSection();
    }
}

/*--------------------
Touch Handlers
--------------------*/
function handleTouchStart(e) {
    touchStartY = e.touches[0].clientY;
}

function handleTouchMove(e) {
    // Prevent default scrolling
    e.preventDefault();
}

function handleTouchEnd(e) {
    touchEndY = e.changedTouches[0].clientY;
    handleSwipe();
}

function handleSwipe() {
    if (isAnimating) return;
    
    const swipeThreshold = 50;
    const difference = touchStartY - touchEndY;
    
    if (Math.abs(difference) > swipeThreshold) {
        if (difference > 0) {
            // Swipe up - go to next section
            goToNextSection();
        } else {
            // Swipe down - go to previous section
            goToPrevSection();
        }
    }
}

/*--------------------
Keyboard Navigation
--------------------*/
function handleKeyDown(e) {
    if (isAnimating) return;
    
    switch(e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ': // Spacebar
            e.preventDefault();
            goToNextSection();
            break;
        case 'ArrowUp':
        case 'PageUp':
            e.preventDefault();
            goToPrevSection();
            break;
        case 'Home':
            e.preventDefault();
            goToSection(0);
            break;
        case 'End':
            e.preventDefault();
            goToSection(totalSections - 1);
            break;
        case 'Escape':
            // Toggle sound on escape
            toggleSound();
            break;
    }
    
    // Number keys 1-9 for direct navigation
    if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key) - 1;
        if (index < totalSections) {
            e.preventDefault();
            goToSection(index);
        }
    }
}

/*--------------------
Sound Toggle
--------------------*/
function toggleSound() {
    isSoundOn = !isSoundOn;
    
    const soundOnIcon = soundToggle.querySelector('.sound-on');
    const soundOffIcon = soundToggle.querySelector('.sound-off');
    
    if (isSoundOn) {
        bgMusic.play().catch(err => {
            console.log('Audio play failed:', err);
            isSoundOn = false;
        });
        soundOnIcon.style.display = 'block';
        soundOffIcon.style.display = 'none';
    } else {
        bgMusic.pause();
        soundOnIcon.style.display = 'none';
        soundOffIcon.style.display = 'block';
    }
}

/*--------------------
Custom Cursor
--------------------*/
function handleMouseMove(e) {
    const x = e.clientX;
    const y = e.clientY;
    
    // Main cursor
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    
    // Follower cursor with delay
    setTimeout(() => {
        cursorFollower.style.left = `${x}px`;
        cursorFollower.style.top = `${y}px`;
    }, 100);
}

function handleMouseEnter() {
    cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
    cursorFollower.style.transform = 'translate(-50%, -50%) scale(1.5)';
}

function handleMouseLeave() {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursorFollower.style.transform = 'translate(-50%, -50%) scale(1)';
}

/*--------------------
Event Listeners
--------------------*/
// Navigation buttons
navUp.addEventListener('click', goToPrevSection);
navDown.addEventListener('click', goToNextSection);

// Sound toggle
soundToggle.addEventListener('click', toggleSound);

// Mouse wheel
let wheelTimeout;
document.addEventListener('wheel', (e) => {
    clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => {
        handleWheel(e);
    }, 50);
}, { passive: false });

// Touch events
document.addEventListener('touchstart', handleTouchStart, { passive: true });
document.addEventListener('touchmove', handleTouchMove, { passive: false });
document.addEventListener('touchend', handleTouchEnd, { passive: true });

// Keyboard navigation
document.addEventListener('keydown', handleKeyDown);

// Custom cursor
document.addEventListener('mousemove', handleMouseMove);

// Hover effects for interactive elements
const interactiveElements = document.querySelectorAll('button, a');
interactiveElements.forEach(element => {
    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);
});

// Click on sections to advance (optional)
sections.forEach((section, index) => {
    section.addEventListener('click', (e) => {
        // Only advance if clicking on the image area, not buttons
        if (e.target.closest('.image-wrapper') || e.target.closest('.content-wrapper')) {
            goToNextSection();
        }
    });
});

/*--------------------
Window Resize Handler
--------------------*/
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        updateProgressBar();
    }, 250);
});

/*--------------------
Prevent Default Scroll
--------------------*/
document.addEventListener('scroll', (e) => {
    window.scrollTo(0, 0);
});

/*--------------------
Page Visibility API
--------------------*/
document.addEventListener('visibilitychange', () => {
    if (document.hidden && isSoundOn) {
        bgMusic.pause();
    } else if (!document.hidden && isSoundOn) {
        bgMusic.play().catch(err => console.log('Resume play failed:', err));
    }
});

/*--------------------
Accessibility: Focus Management
--------------------*/
sections.forEach((section, index) => {
    section.setAttribute('tabindex', '-1');
    section.setAttribute('role', 'article');
    section.setAttribute('aria-label', `Story section ${index + 1} of ${totalSections}`);
});

// Update focus when section changes
function updateFocus() {
    sections[currentSection].focus();
}

/*--------------------
Auto-advance (Optional - Uncomment to enable)
--------------------*/
/*
let autoAdvanceInterval;
let autoAdvanceDelay = 8000; // 8 seconds

function startAutoAdvance() {
    autoAdvanceInterval = setInterval(() => {
        if (currentSection < totalSections - 1) {
            goToNextSection();
        } else {
            stopAutoAdvance();
        }
    }, autoAdvanceDelay);
}

function stopAutoAdvance() {
    clearInterval(autoAdvanceInterval);
}

// Start auto-advance after 3 seconds
setTimeout(startAutoAdvance, 3000);

// Stop auto-advance on user interaction
document.addEventListener('wheel', stopAutoAdvance, { once: true });
document.addEventListener('touchstart', stopAutoAdvance, { once: true });
document.addEventListener('keydown', stopAutoAdvance, { once: true });
*/

/*--------------------
Performance Optimization
--------------------*/
// Lazy load images
const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
        }
    });
}, {
    rootMargin: '50px'
});

// Observe all images (if using data-src for lazy loading)
document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
});

/*--------------------
Analytics & Debug (Optional)
--------------------*/
function logSectionView(sectionIndex) {
    console.log(`Viewing section ${sectionIndex + 1} of ${totalSections}`);
    // Add your analytics tracking here
    // Example: gtag('event', 'section_view', { section: sectionIndex + 1 });
}

// Track section changes
let previousSection = -1;
setInterval(() => {
    if (currentSection !== previousSection) {
        logSectionView(currentSection);
        previousSection = currentSection;
    }
}, 500);

/*--------------------
Easter Egg: Konami Code
--------------------*/
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        // Easter egg activated!
        document.body.style.filter = 'hue-rotate(180deg)';
        setTimeout(() => {
            document.body.style.filter = '';
        }, 3000);
        konamiCode = [];
    }
});

/*--------------------
Initialize on Load
--------------------*/
window.addEventListener('load', () => {
    init();
    
    // Add a small delay before allowing interactions
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 500);
});

/*--------------------
Service Worker Registration (Optional - for PWA)
--------------------*/
/*
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered:', registration))
            .catch(error => console.log('SW registration failed:', error));
    });
}
*/

/*--------------------
Export functions for external use
--------------------*/
window.storyNavigation = {
    next: goToNextSection,
    prev: goToPrevSection,
    goto: goToSection,
    getCurrentSection: () => currentSection,
    getTotalSections: () => totalSections,
    toggleSound: toggleSound
};