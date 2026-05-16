/**
 * Добавляет пользовательское меню при открытии таблицы.
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Курсы валют')
    .addItem('Обновить курсы', 'fetchCurrencyRates')
    .addToUi();
}

/**
 * Основная функция: запрос к API ЦБ РФ, парсинг и запись в лист.
 */
function fetchCurrencyRates() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  // Очистим предыдущий статус (столбец F, начиная со 2-й строки)
  sheet.getRange('F2:F').clearContent();

  const url = 'https://www.cbr-xml-daily.ru/daily_json.js';
  const options = {
    muteHttpExceptions: true // чтобы обрабатывать ошибки HTTP
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const statusCode = response.getResponseCode();

    if (statusCode !== 200) {
      sheet.getRange('F2').setValue(`Ошибка HTTP: ${statusCode}`);
      return;
    }

    const data = JSON.parse(response.getContentText());
    const date = new Date(data.Date);
    const valutes = data.Valute;

    const targetCodes = ['USD', 'EUR', 'CNY'];
    const rows = [];
    // Заголовки таблицы
    rows.push(['Дата', 'Код валюты', 'Номинал', 'Курс (RUB)', 'Статус']);

    targetCodes.forEach(code => {
      if (valutes && valutes[code]) {
        const v = valutes[code];
        rows.push([date, code, v.Nominal, v.Value, 'OK']);
      } else {
        rows.push([date, code, '-', '-', 'Валюта отсутствует в ответе']);
      }
    });

    // Запись начиная с A1
    const range = sheet.getRange(1, 1, rows.length, rows[0].length);
    range.setValues(rows);
    sheet.autoResizeColumns(1, 5); // подгоняем ширину столбцов

  } catch (e) {
    sheet.getRange('F2').setValue(`Критическая ошибка: ${e.message}`);
  }
}