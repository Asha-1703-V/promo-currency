// Переключение вкладок
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.querySelector(`.tab[onclick="switchTab('${tabName}')"]`).classList.add('active');
    document.getElementById(`tab-${tabName}`).classList.add('active');
    // Скрываем предыдущие ошибки/результаты
    document.getElementById('error-generate').style.display = 'none';
    document.getElementById('error-validate').style.display = 'none';
}

// Алгоритм Луна: контрольная сумма для цифровой строки
function luhnChecksum(digits) {
    let sum = 0;
    let alternate = false;
    for (let i = digits.length - 1; i >= 0; i--) {
        let n = parseInt(digits[i], 10);
        if (alternate) {
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
        alternate = !alternate;
    }
    return (sum * 9) % 10;
}

// Генерация случайной цифровой последовательности заданной длины
function randomDigits(length) {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += Math.floor(Math.random() * 10);
    }
    return result;
}

// Генерация промокода
function generatePromo() {
    const lengthInput = document.getElementById('length');
    const prefix = document.getElementById('prefix').value.trim();
    const errorDiv = document.getElementById('error-generate');
    const resultDiv = document.getElementById('result-generate');
    const codeSpan = document.getElementById('generated-code');

    errorDiv.style.display = 'none';
    resultDiv.style.display = 'none';

    const length = parseInt(lengthInput.value, 10);
    if (isNaN(length) || length < 4 || length > 20) {
        errorDiv.textContent = 'Длина должна быть числом от 4 до 20';
        errorDiv.style.display = 'block';
        return;
    }

    // Генерируем тело кода (без последней цифры, которая будет контрольной)
    const bodyDigits = randomDigits(length - 1);
    const checkDigit = luhnChecksum(bodyDigits);
    const numericPart = bodyDigits + checkDigit;

    const fullCode = prefix ? `${prefix}-${numericPart}` : numericPart;
    codeSpan.textContent = fullCode;
    resultDiv.style.display = 'flex';

    // Восстанавливаем текст кнопки копирования
    const copyBtn = document.getElementById('copy-btn');
    copyBtn.textContent = 'Копировать';
}

// Копирование кода в буфер обмена
function copyCode() {
    const code = document.getElementById('generated-code').textContent;
    navigator.clipboard.writeText(code).then(() => {
        const copyBtn = document.getElementById('copy-btn');
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => { copyBtn.textContent = 'Копировать'; }, 2000);
    }).catch(() => {
        alert('Не удалось скопировать');
    });
}

// Проверка промокода
function validatePromo() {
    const input = document.getElementById('code-to-check').value.trim();
    const errorDiv = document.getElementById('error-validate');
    const resultDiv = document.getElementById('result-validate');

    errorDiv.style.display = 'none';
    resultDiv.style.display = 'none';

    if (!input) {
        errorDiv.textContent = 'Введите код для проверки';
        errorDiv.style.display = 'block';
        return;
    }

    // Извлекаем только цифровую часть (игнорируем префикс и дефис)
    const match = input.match(/(\d+)$/);
    if (!match) {
        errorDiv.textContent = 'Код должен содержать цифровую часть';
        errorDiv.style.display = 'block';
        return;
    }

    const digits = match[1];
    if (digits.length < 2) {
        errorDiv.textContent = 'Цифровая часть слишком короткая для проверки';
        errorDiv.style.display = 'block';
        return;
    }

    const body = digits.slice(0, -1);
    const providedCheck = parseInt(digits.slice(-1), 10);
    const calculatedCheck = luhnChecksum(body);

    if (providedCheck === calculatedCheck) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = '<span style="color:green;">✔ Код корректен (алгоритм Луна пройден)</span>';
    } else {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = '<span style="color:red;">✘ Код некорректен (контрольная сумма не совпадает)</span>';
    }
}