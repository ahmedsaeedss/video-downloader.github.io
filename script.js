document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('downloadForm');
    const urlInput = document.getElementById('videoUrl');
    const submitBtn = document.getElementById('downloadBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    const loader = submitBtn.querySelector('.loader');
    const errorMsg = document.getElementById('errorMessage');

    const resultSection = document.getElementById('resultSection');
    const videoThumb = document.getElementById('videoThumb');
    const videoDuration = document.getElementById('videoDuration');
    const videoTitle = document.getElementById('videoTitle');
    const platformName = document.getElementById('platformName');
    const formatList = document.getElementById('formatList');

    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = themeToggleBtn.querySelector('i');

    const setTheme = (isDark) => {
        if (isDark) {
            document.body.setAttribute('data-theme', 'dark');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.removeAttribute('data-theme');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            localStorage.setItem('theme', 'light');
        }
    };

    // Initialize theme
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        setTheme(true);
    } else {
        setTheme(false); // Default to light if not specified
    }

    // Language Toggle Logic
    const langSelect = document.getElementById('langSelect');
    const htmlElement = document.documentElement;

    // Elements that need translation
    const translatableElements = document.querySelectorAll('[data-ur]');
    const translatableInputs = document.querySelectorAll('[data-placeholder-ur]');

    const setLanguage = (lang) => {
        if (lang === 'en') {
            htmlElement.setAttribute('lang', 'en');
            htmlElement.setAttribute('dir', 'ltr');

            translatableElements.forEach(el => el.textContent = el.getAttribute('data-en'));
            translatableInputs.forEach(el => el.placeholder = el.getAttribute('data-placeholder-en'));

        } else if (lang === 'ur') {
            htmlElement.setAttribute('lang', 'ur');
            htmlElement.setAttribute('dir', 'rtl');

            translatableElements.forEach(el => el.textContent = el.getAttribute('data-ur'));
            translatableInputs.forEach(el => el.placeholder = el.getAttribute('data-placeholder-ur'));

        } else if (lang === 'ar') {
            htmlElement.setAttribute('lang', 'ar');
            htmlElement.setAttribute('dir', 'rtl');

            translatableElements.forEach(el => el.textContent = el.getAttribute('data-ar'));
            translatableInputs.forEach(el => el.placeholder = el.getAttribute('data-placeholder-ar'));

        } else if (lang === 'hi') {
            htmlElement.setAttribute('lang', 'hi');
            htmlElement.setAttribute('dir', 'ltr');

            translatableElements.forEach(el => el.textContent = el.getAttribute('data-hi'));
            translatableInputs.forEach(el => el.placeholder = el.getAttribute('data-placeholder-hi'));
        }

        localStorage.setItem('lang', lang);
        if (langSelect) {
            langSelect.value = lang;
        }
    };

    // Initialize Language
    const savedLang = localStorage.getItem('lang') || 'en';
    setLanguage(savedLang);

    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }

    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.body.hasAttribute('data-theme');
        setTheme(!isDark);
    });

    const isValidUrl = (urlString) => {
        try {
            return Boolean(new URL(urlString));
        } catch (e) {
            return false;
        }
    };

    const setButtonState = (isLoading) => {
        const currentLang = htmlElement.getAttribute('lang');
        let loadingText = 'Searching...';
        let defaultText = 'Search';

        if (currentLang === 'ur') {
            loadingText = 'تلاش جاری ہے...';
            defaultText = 'تلاش کریں';
        } else if (currentLang === 'ar') {
            loadingText = 'جاري البحث...';
            defaultText = 'بحث';
        } else if (currentLang === 'hi') {
            loadingText = 'खोज रहा है...';
            defaultText = 'सर्च करें';
        }

        if (isLoading) {
            submitBtn.disabled = true;
            btnText.textContent = loadingText;
            btnIcon.classList.add('hidden');
            loader.classList.remove('hidden');
            submitBtn.style.opacity = '0.8';
        } else {
            submitBtn.disabled = false;
            btnText.textContent = defaultText;
            btnIcon.classList.remove('hidden');
            loader.classList.add('hidden');
            submitBtn.style.opacity = '1';
        }
    };

    const showError = (message) => {
        errorMsg.querySelector('span').textContent = message;
        errorMsg.classList.remove('hidden');
        setTimeout(() => errorMsg.classList.add('show'), 10);
        resultSection.classList.add('hidden');
    };

    const hideError = () => {
        errorMsg.classList.remove('show');
        setTimeout(() => errorMsg.classList.add('hidden'), 300);
    };

    const renderResult = (data) => {
        videoThumb.src = data.thumbnail;
        videoDuration.textContent = data.duration;
        videoTitle.textContent = data.title;
        platformName.textContent = data.platform;

        // Clear previous formats
        formatList.innerHTML = '';

        // Inject new formats
        data.formats.forEach(format => {
            const btn = document.createElement('a');
            btn.href = format.url;
            btn.className = 'format-btn';
            btn.target = '_blank'; // Open in new tab to let browser handle the download

            btn.innerHTML = `
                <span class="quality">${format.quality}</span>
                <span class="details">${format.type.toUpperCase()} • ${format.size}</span>
                <i class="fa-solid fa-download"></i>
            `;
            formatList.appendChild(btn);
        });

        resultSection.classList.remove('hidden');

        // Scroll to results smoothly
        setTimeout(() => {
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const url = urlInput.value.trim();
        const currentLang = htmlElement.getAttribute('lang');

        if (!isValidUrl(url)) {
            let errorMsg = 'Please enter a valid URL.';
            if (currentLang === 'ur') errorMsg = 'براہ کرم ایک درست لنک (URL) درج کریں۔';
            if (currentLang === 'ar') errorMsg = 'الرجاء إدخال رابط صحيح.';
            if (currentLang === 'hi') errorMsg = 'कृपया एक वैध लिंक (URL) दर्ज करें।';
            showError(errorMsg);
            return;
        }

        setButtonState(true);

        try {
            // In a real app, you would make an actual fetch request
            const response = await fetch('/api/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });

            const data = await response.json();

            if (data.error) {
                showError(data.error);
            } else if (data.formats && data.formats.length > 0) {
                renderResult(data);
            } else {
                let errorMsg = 'No downloadable format found.';
                if (currentLang === 'ur') errorMsg = 'ڈاؤنلوڈ کے لیے کوئی فارمیٹ نہیں ملا۔';
                if (currentLang === 'ar') errorMsg = 'لم يتم العثور على تنسيق قابل للتنزيل.';
                if (currentLang === 'hi') errorMsg = 'डाउनलोड करने के लिए कोई फॉर्मेट नहीं मिला।';
                showError(errorMsg);
            }
        } catch (error) {
            let errorMsg = 'Could not connect to server.';
            if (currentLang === 'ur') errorMsg = 'سرور سے رابطہ نہیں ہو سکا۔ تفتیش جاری ہے۔';
            if (currentLang === 'ar') errorMsg = 'تعذر الاتصال بالخادم. التحقيق جارٍ.';
            if (currentLang === 'hi') errorMsg = 'सर्वर से कनेक्ट नहीं हो सका। जांच जारी है।';
            showError(errorMsg);
            console.error(error);
        } finally {
            setButtonState(false);
        }
    });
});
