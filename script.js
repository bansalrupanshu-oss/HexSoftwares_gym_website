window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');

    setTimeout(() => {
        preloader.classList.add('hidden');

        document.querySelectorAll('.hero-headline .line, .hero-eyebrow, .hero-sub, .hero-cta')
            .forEach(el => (el.style.animationPlayState = 'running'));
    }, 2000);
});


const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id], footer[id]');

function updateNav() {
    const y = window.scrollY;

    navbar.classList.toggle('scrolled', y > 50);


    document.getElementById('scrollTop').classList.toggle('show', y > 400);
    document.getElementById('stickyCta').classList.toggle('show', y > 600);

    let current = '';
    sections.forEach(sec => {
        if (y >= sec.offsetTop - 120) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
}

window.addEventListener('scroll', updateNav, { passive: true });
updateNav();


const hamburger = document.getElementById('hamburger');
const mobileLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    const isOpen = mobileLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
});


mobileLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
    });
});


document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
        mobileLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
    }
});



const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const html = document.documentElement;

const savedTheme = localStorage.getItem('apexTheme') || 'dark';
html.setAttribute('data-theme', savedTheme);
applyThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('apexTheme', next);
    applyThemeIcon(next);
});

function applyThemeIcon(theme) {
    themeIcon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}



let countersStarted = false;

function startCounters() {
    if (countersStarted) return;
    countersStarted = true;

    document.querySelectorAll('.counter').forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const duration = 2000;
        const step = Math.ceil(target / (duration / 16));
        let current = 0;

        const tick = () => {
            current = Math.min(current + step, target);
            counter.textContent = current.toLocaleString();
            if (current < target) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}


const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    const counterObserver = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) startCounters();
    }, { threshold: 0.5 });
    counterObserver.observe(heroStats);
}



const animateObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            animateObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('[data-animate]').forEach(el => {
    animateObserver.observe(el);
});



const slides = document.querySelectorAll('.testimonial-slide');
const dotsWrap = document.getElementById('testiDots');
const prevBtn = document.getElementById('testiPrev');
const nextBtn = document.getElementById('testiNext');
let currentSlide = 0;
let autoSlide;


slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsWrap.appendChild(dot);
});

function goToSlide(index) {
    slides[currentSlide].classList.remove('active');
    dotsWrap.children[currentSlide].classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    dotsWrap.children[currentSlide].classList.add('active');
}

function nextSlide() { goToSlide(currentSlide + 1); }

function prevSlide() { goToSlide(currentSlide - 1); }

prevBtn.addEventListener('click', () => {
    clearInterval(autoSlide);
    prevSlide();
    resetAuto();
});
nextBtn.addEventListener('click', () => {
    clearInterval(autoSlide);
    nextSlide();
    resetAuto();
});

// Keyboard support
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
});

// Touch / swipe support
let touchStartX = 0;
const track = document.getElementById('testimonialTrack');
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) dx < 0 ? nextSlide() : prevSlide();
});

function resetAuto() {
    autoSlide = setInterval(nextSlide, 5000);
}
resetAuto();


let bmiUnit = 'metric';

// Unit toggle buttons
document.querySelectorAll('.unit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        bmiUnit = btn.dataset.unit;

        const hUnit = document.getElementById('heightUnit');
        const wUnit = document.getElementById('weightUnit');
        const hInput = document.getElementById('bmiHeight');
        const wInput = document.getElementById('bmiWeight');

        if (bmiUnit === 'metric') {
            hUnit.textContent = 'cm';
            wUnit.textContent = 'kg';
            hInput.placeholder = 'e.g. 170';
            wInput.placeholder = 'e.g. 70';
        } else {
            hUnit.textContent = 'in';
            wUnit.textContent = 'lbs';
            hInput.placeholder = 'e.g. 67';
            wInput.placeholder = 'e.g. 154';
        }

        // Reset result
        resetBmiResult();
    });
});

document.getElementById('calcBmi').addEventListener('click', calculateBMI);

// Also allow Enter key on inputs
['bmiHeight', 'bmiWeight', 'bmiAge'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => {
        if (e.key === 'Enter') calculateBMI();
    });
});

function calculateBMI() {
    const heightRaw = parseFloat(document.getElementById('bmiHeight').value);
    const weightRaw = parseFloat(document.getElementById('bmiWeight').value);

    if (!heightRaw || !weightRaw || heightRaw <= 0 || weightRaw <= 0) {
        document.getElementById('bmiCategory').textContent = 'Enter valid values';
        return;
    }

    let bmi;
    if (bmiUnit === 'metric') {
        const hm = heightRaw / 100; // cm → m
        bmi = weightRaw / (hm * hm);
    } else {
        // Imperial: 703 × lbs / in²
        bmi = (weightRaw / (heightRaw * heightRaw)) * 703;
    }

    bmi = Math.round(bmi * 10) / 10;

    // Set value text
    document.getElementById('bmiValue').textContent = bmi;

    // Category + tip
    let category, tip, needleAngle;
    if (bmi < 18.5) {
        category = 'Underweight';
        tip = '💡 Consider a calorie-surplus diet with strength training to build healthy mass.';
        needleAngle = mapRange(bmi, 10, 18.5, -90, -45); // left segment
    } else if (bmi < 25) {
        category = 'Normal Weight';
        tip = '✅ Great shape! Focus on maintaining with balanced nutrition and regular exercise.';
        needleAngle = mapRange(bmi, 18.5, 24.9, -45, 0);
    } else if (bmi < 30) {
        category = 'Overweight';
        tip = '⚡ A mix of cardio and strength training with a mild calorie deficit can help.';
        needleAngle = mapRange(bmi, 25, 29.9, 0, 45);
    } else {
        category = 'Obese';
        tip = '🩺 Consult a healthcare professional and consider our Transformation Program.';
        needleAngle = mapRange(bmi, 30, 40, 45, 90);
    }

    document.getElementById('bmiCategory').textContent = category;
    document.getElementById('bmiTip').textContent = tip;

    const needle = document.getElementById('bmiNeedle');
    needle.style.transform = `rotate(${needleAngle}deg)`;
}

function mapRange(value, inMin, inMax, outMin, outMax) {
    const clamped = Math.min(Math.max(value, inMin), inMax);
    return ((clamped - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}

function resetBmiResult() {
    document.getElementById('bmiValue').textContent = '—';
    document.getElementById('bmiCategory').textContent = 'Enter your details';
    document.getElementById('bmiTip').textContent = '';
    document.getElementById('bmiNeedle').style.transform = 'rotate(0deg)';
}


const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    // Name
    const name = document.getElementById('cName');
    const nameErr = document.getElementById('cNameErr');
    if (!name.value.trim() || name.value.trim().length < 2) {
        nameErr.textContent = 'Please enter your full name (min 2 characters).';
        name.classList.add('error');
        valid = false;
    } else {
        nameErr.textContent = '';
        name.classList.remove('error');
    }

    // Email
    const email = document.getElementById('cEmail');
    const emailErr = document.getElementById('cEmailErr');
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(email.value.trim())) {
        emailErr.textContent = 'Please enter a valid email address.';
        email.classList.add('error');
        valid = false;
    } else {
        emailErr.textContent = '';
        email.classList.remove('error');
    }

    // Message
    const msg = document.getElementById('cMsg');
    const msgErr = document.getElementById('cMsgErr');
    if (!msg.value.trim() || msg.value.trim().length < 10) {
        msgErr.textContent = 'Message must be at least 10 characters.';
        msg.classList.add('error');
        valid = false;
    } else {
        msgErr.textContent = '';
        msg.classList.remove('error');
    }

    if (!valid) return;

    // Success state
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;


    setTimeout(() => {
        contactForm.reset();
        submitBtn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
        submitBtn.disabled = false;

        const successBox = document.getElementById('formSuccess');
        successBox.textContent = '🎉 Message sent! We\'ll be in touch within 24 hours.';
        successBox.classList.add('show');

        setTimeout(() => successBox.classList.remove('show'), 6000);
    }, 1400);
});


['cName', 'cEmail', 'cMsg'].forEach(id => {
    document.getElementById(id).addEventListener('blur', () => {

        const el = document.getElementById(id);
        if (el.value.trim()) el.classList.remove('error');
    });
});



document.getElementById('scrollTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});


document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72);
        window.scrollTo({ top: offset, behavior: 'smooth' });
    });
});



if ('loading' in HTMLImageElement.prototype) {

} else {

    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) img.src = img.dataset.src;
                imgObserver.unobserve(img);
            }
        });
    });
    lazyImages.forEach(img => imgObserver.observe(img));
}