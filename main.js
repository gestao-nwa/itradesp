document.addEventListener('DOMContentLoaded', () => {
    // ===== Efeito do "scroll suggestion" (scroll-dot com pulsação) =====
    const scrollDot = document.querySelector('.scroll-dot');
    if (scrollDot) {
        // Inicia a animação do scroll-dot
        scrollDot.classList.add('pulse');

        // Interatividade ao clicar no scroll-dot
        scrollDot.addEventListener('click', () => {
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
        });

        // Para a animação quando o usuário começa a scrollar
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50 && scrollDot.classList.contains('pulse')) {
                scrollDot.classList.remove('pulse');
            }
        }, { once: true });
    }

    // ===== Sistema de Intersection Observer para animar elementos ao entrar no viewport =====
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                
                // Se é um elemento fade-in, adiciona a classe visible
                if (element.classList.contains('fade-in') && !element.classList.contains('visible')) {
                    setTimeout(() => {
                        element.classList.add('visible');
                    }, 50);
                }
                
                // Para elementos com data-stagger, adiciona atraso em cascata
                const staggerElements = element.querySelectorAll('[data-stagger]');
                if (staggerElements.length > 0) {
                    staggerElements.forEach((el, index) => {
                        setTimeout(() => {
                            el.classList.add('visible');
                        }, index * 100);
                    });
                }
            }
        });
    }, observerOptions);

    // Observa todos os elementos com fade-in
    const fadeInElements = document.querySelectorAll('.fade-in');
    fadeInElements.forEach(element => {
        observer.observe(element);
    });

    // ===== Efeito de Parallax suave nas imagens =====
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    if (parallaxElements.length > 0) {
        window.addEventListener('scroll', () => {
            parallaxElements.forEach(element => {
                const scrollPosition = window.scrollY;
                const elementOffset = element.offsetTop;
                const distance = scrollPosition - elementOffset;
                
                if (distance > -window.innerHeight && distance < window.innerHeight) {
                    const parallax = distance * 0.5;
                    element.style.transform = `translateY(${parallax}px)`;
                }
            });
        });
    }

    // ===== Efeito de hover nos botões com ripple =====
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
            this.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });

        // Efeito de click com ripple
        button.addEventListener('mousedown', function(e) {
            const rect = this.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.6)';
            ripple.style.width = ripple.style.height = '20px';
            ripple.style.pointerEvents = 'none';
            ripple.style.left = (e.clientX - rect.left - 10) + 'px';
            ripple.style.top = (e.clientY - rect.top - 10) + 'px';
            ripple.style.animation = 'rippleEffect 0.6s ease-out';
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            // 🔗 INTEGRAÇÃO KOMMO: Rastreia cliques em botões de WhatsApp
            if (window.KommoIntegration && kommoIntegration) {
                const buttonId = this.id || this.textContent;
                if (this.href && this.href.includes('wa.me')) {
                    kommoIntegration.trackConversion('Botão WhatsApp - ' + buttonId);
                }
            }
            
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // ===== Efeito de scroll suave nas seções =====
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#top') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ===== Animação de entrada para títulos em seções =====
    const sectionTitles = document.querySelectorAll('section h2');
    sectionTitles.forEach(title => {
        if (!title.classList.contains('fade-in')) {
            title.classList.add('fade-in');
            observer.observe(title);
        }
    });

    // ===== Adiciona atraso em cascata para elementos em grade =====
    const deviceItems = document.querySelectorAll('.device-item');
    deviceItems.forEach((item, index) => {
        item.style.animationDelay = (index * 0.1) + 's';
    });

    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach((item, index) => {
        item.style.animationDelay = (index * 0.1) + 's';
    });

    const benefitItems = document.querySelectorAll('.benefit');
    benefitItems.forEach((item, index) => {
        item.style.animationDelay = (index * 0.1) + 's';
    });

    // ===== Efeito de glow ao passar mouse sobre cards =====
    const offerCard = document.querySelector('.offer-card');
    if (offerCard) {
        offerCard.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const glowX = (x / rect.width) * 100;
            const glowY = (y / rect.height) * 100;
            
            this.style.background = `radial-gradient(
                circle at ${glowX}% ${glowY}%,
                rgba(212,175,55,0.15) 0%,
                rgba(31,31,31,0.95) 40%
            )`;
        });

        offerCard.addEventListener('mouseleave', function() {
            this.style.background = 'linear-gradient(180deg, rgba(31,31,31,0.95) 0%, rgba(19,19,19,0.95) 100%)';
        });
    }
});

// ===== Animação de ripple para iOS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleEffect {
        from {
            transform: scale(1);
            opacity: 1;
        }
        to {
            transform: scale(3);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== Handler para formulário de contato (Versão B do A/B Test) =====
function handleFormSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const submitButton = form.querySelector('button[type="submit"]');

    const data = {
        nome: form.querySelector('[name="nome"]').value.trim(),
        telefone: form.querySelector('[name="telefone"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        produto: form.querySelector('[name="produto"]').value
    };

    if (!data.nome || !data.telefone || !data.email || !data.produto) {
        alert('Preencha todos os campos.');
        return;
    }

    submitButton.disabled = true;
    submitButton.innerText = 'Enviando...';

    fetch('/api/kommo.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then((res) => {
        console.log('Resposta Kommo:', res);

        if (!res.success) {
            throw new Error(res.message || 'Erro desconhecido');
        }

        // rastreia conversão (A/B test)
        if (typeof ABTestManager !== 'undefined') {
            ABTestManager.trackConversion();
        }

        // feedback
        submitButton.innerText = '✓ Enviado!';

        setTimeout(() => {
            window.location.href = 'https://wa.me/5511978857470?text=Ol%C3%A1%2C+vim+atrav%C3%A9s+do+Google+e+gostaria+de+saber+mais+sobre+os+aparelhos.';
        }, 500);
    })
    .catch((err) => {
        console.error('Erro:', err);
        alert('Erro ao enviar. Tente novamente.');
        submitButton.disabled = false;
        submitButton.innerText = 'Enviar Solicitação';
    });
}