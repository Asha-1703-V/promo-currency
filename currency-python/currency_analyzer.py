import requests
import csv
from datetime import datetime, timedelta
import sys

API_BASE = "https://www.cbr-xml-daily.ru"
TARGET_CURRENCIES = ['USD', 'EUR', 'CNY']
DAYS = 7

def fetch_rates(date_str=None):
    """
    Запрашивает курсы валют с API ЦБ РФ.
    """
    url = f"{API_BASE}/archive/{date_str}/daily_json.js" if date_str else f"{API_BASE}/daily_json.js"
    try:
        resp = requests.get(url, timeout=10)
        resp.raise_for_status()
        return resp.json()
    except requests.exceptions.RequestException as e:
        print(f"Ошибка запроса ({url}): {e}")
        return None

def analyze():
    rates_data = []
    today = datetime.now().date()

    # Получаем текущие курсы
    current = fetch_rates()
    if not current:
        print("Не удалось получить текущие курсы. Прерывание.")
        sys.exit(1)
    rates_data.append(current)

    # Архив за предыдущие дни
    for i in range(1, DAYS):
        d = today - timedelta(days=i)
        date_str = d.strftime("%Y/%m/%d")
        data = fetch_rates(date_str)
        if data:
            rates_data.append(data)
        else:
            print(f"Данные за {date_str} пропущены.")

    # Сбор и агрегация
    stats = {cur: [] for cur in TARGET_CURRENCIES}
    for entry in rates_data:
        valutes = entry.get('Valute', {})
        for cur in TARGET_CURRENCIES:
            if cur in valutes:
                nominal = valutes[cur]['Nominal']
                value = valutes[cur]['Value']
                rate = value / nominal
                stats[cur].append(rate)

    # Вывод в консоль
    print(f"\n{'Валюта':<6} {'Средний':<10} {'Мин':<10} {'Макс':<10} {'Тек.':<10}")
    print("-" * 46)
    for cur in TARGET_CURRENCIES:
        if stats[cur]:
            avg = sum(stats[cur]) / len(stats[cur])
            min_v = min(stats[cur])
            max_v = max(stats[cur])
            current_v = stats[cur][0]
            print(f"{cur:<6} {avg:<10.4f} {min_v:<10.4f} {max_v:<10.4f} {current_v:<10.4f}")
        else:
            print(f"{cur:<6} {'нет данных':10}")

    # Сохранение в CSV
    filename = "currency_report.csv"
    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Валюта', 'Средний', 'Минимальный', 'Максимальный', 'Текущий'])
        for cur in TARGET_CURRENCIES:
            if stats[cur]:
                avg = sum(stats[cur]) / len(stats[cur])
                writer.writerow([cur,
                                 f"{avg:.4f}",
                                 f"{min(stats[cur]):.4f}",
                                 f"{max(stats[cur]):.4f}",
                                 f"{stats[cur][0]:.4f}"])
    print(f"\nРезультат сохранён в {filename}")

if __name__ == '__main__':
    analyze()