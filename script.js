// Анимация частиц на фоне (умеренное количество точек)
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    // меньше точек, чтобы фон не отвлекал
    const particleCount = 18;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.opacity = Math.random() * 0.5 + 0.2;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        
        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Рисуем линии между близкими частицами (чуть меньше радиус)
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 80) {
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.25 * (1 - distance / 80)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Плавная прокрутка для навигации
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Анимация блюра хедера при скролле
let lastScroll = 0;
const header = document.querySelector('.page-header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
        header.style.backdropFilter = 'blur(25px) saturate(200%)';
        header.style.background = 'linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.85) 50%, rgba(15, 23, 42, 0.7) 100%)';
        header.style.borderBottomColor = 'rgba(148, 163, 184, 0.5)';
    } else {
        header.style.backdropFilter = 'blur(20px) saturate(180%)';
        header.style.background = 'linear-gradient(180deg, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.75) 50%, rgba(15, 23, 42, 0.5) 100%)';
        header.style.borderBottomColor = 'rgba(148, 163, 184, 0.3)';
    }
    
    lastScroll = currentScroll;
});

// Функции для модальных окон
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Закрытие модального окна при клике вне его
window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// Открытие квиза
function openQuiz() {
    openModal('quizModal');
    // Сброс результатов при открытии
    document.getElementById('quizResult').classList.remove('show');
    document.getElementById('quizResult').textContent = '';
    // Сброс формы
    document.querySelectorAll('#quizContent input').forEach(input => {
        input.checked = false;
    });
}

// Отправка квиза
function submitQuiz() {
    const budget = document.querySelector('input[name="budget"]:checked');
    const services = Array.from(document.querySelectorAll('input[name="services"]:checked')).map(cb => cb.value);
    
    if (!budget) {
        alert('Пожалуйста, выберите бюджет');
        return;
    }
    
    if (services.length === 0) {
        alert('Пожалуйста, выберите хотя бы одну услугу');
        return;
    }
    
    const resultDiv = document.getElementById('quizResult');
    let recommendation = '';
    
    // Логика рекомендаций
    if (budget.value === 'small' && services.includes('design')) {
        recommendation = 'Подойдет простая верстка или лендинг на чистом HTML/CSS/JS или легком фреймворке. Быстро и недорого';
    } else if (budget.value === 'medium' && services.length >= 2) {
        recommendation = 'Нужен React/Vue проект с бэкендом на Node.js. Полноценное приложение с базой данных и API';
    } else if (budget.value === 'large' || services.length === 3) {
        recommendation = 'Полноценный fullstack проект фронт + бэк + база + деплой + документация. Комплексное решение';
    } else {
        recommendation = 'Зависит от деталей задачи. Напиши в Telegram обсудим конкретно под твой проект';
    }
    
    resultDiv.textContent = recommendation;
    resultDiv.classList.add('show');
}

// Открытие чек-листа
function openChecklist() {
    openModal('checklistModal');
    updateChecklist();
}

// Обновление прогресса чек-листа
function updateChecklist() {
    const checkboxes = document.querySelectorAll('#checklistModal input[type="checkbox"]');
    const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
    const total = checkboxes.length;
    
    const progressFill = document.querySelector('.progress-fill');
    const progressPercent = (checked / total) * 100;
    progressFill.style.width = progressPercent + '%';
    
    const statusText = document.getElementById('checklistStatus');
    statusText.textContent = `Отмечено: ${checked} из ${total}`;
    
    if (checked === total) {
        statusText.style.color = '#10b981';
        statusText.textContent += ' ✓ Отлично! Код готов к деплою!';
    } else {
        statusText.style.color = '#6b7280';
    }
}

// Открытие гайда
function openGuide() {
    openModal('guideModal');
}

// Скачивание гайда
function downloadGuide() {
    const guideText = `КАК ОПИСАТЬ ЗАДАЧУ ПРОГРАММИСТУ

Шаг 1: Что нужно сделать
Опиши задачу простыми словами: что должно получиться в итоге, как это будет работать.

Шаг 2: Технологии
Укажи стек, если есть предпочтения (React, Vue, Node.js и т.д.). Если не знаешь — напиши "на твое усмотрение".

Шаг 3: Примеры и референсы
Пришли ссылки на похожие сайты или скриншоты — так проще понять, что ты хочешь.

Шаг 4: Сроки и бюджет
Когда нужно сдать и сколько готов платить. Будь реалистом — хороший код требует времени.

Шаг 5: Дополнительно
Нужна ли адаптивка, авторизация, админка, интеграции с API — все важные детали сразу.`;
    
    const blob = new Blob([guideText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kak_opisat_zadachu.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Анимация появления элементов при прокрутке
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Применение анимации к элементам портфолио
document.addEventListener('DOMContentLoaded', function() {
    // Инициализация темы
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    root.setAttribute('data-theme', savedTheme);

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }

    // Инициализация частиц
    initParticles();
    
    // Анимация элементов при прокрутке
    const portfolioItems = document.querySelectorAll('.portfolio-item, .interactive-item, .contact-item');
    portfolioItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(item);
    });
    
    // Анимация заголовков секций
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        title.style.opacity = '0';
        title.style.transform = 'translateY(20px)';
        title.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(title);
    });
    
    // Эффект курсора для интерактивных элементов
    const interactiveElements = document.querySelectorAll('.btn-primary, .btn-secondary, .portfolio-item, .interactive-item');
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', function(e) {
            this.style.cursor = 'pointer';
        });
    });
    
    // Добавление эффекта ripple для кнопок
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Добавление стилей для ripple эффекта
const style = document.createElement('style');
style.textContent = `
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
