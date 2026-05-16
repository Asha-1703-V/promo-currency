# Анализатор курсов валют (ЦБ РФ)

Скрипт получает курсы USD, EUR, CNY за последние 7 дней и считает средний, мин, макс.
Результат выводится в консоль и сохраняется в `currency_report.csv`.

## Запуск без Docker
```bash
pip install -r requirements.txt
python currency_analyzer.py
```

## Запуск в Docker
```bash
docker build -t currency-analyzer .
docker run --rm -v "$(pwd):/app" currency-analyzer
```

### Пример вывода
```
Валюта Средний    Мин        Макс       Тек.
------------------------------------------------
USD    73.3490    73.1275    73.7878    73.1275
EUR    86.1884    85.1830    87.3791    85.1830
CNY    10.7907    10.7318    10.8522    10.7318
...
Результат сохранён в currency_report.csv
```