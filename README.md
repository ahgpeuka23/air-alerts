# Голосовой монитор воздушных тревог Украины

## Файлы
- `index.html` — сайт для GitHub Pages.
- `worker.js` — Cloudflare Worker-прокси. API-токен хранится в Cloudflare Secret, а не в публичном репозитории.
- `.nojekyll` — служебный файл GitHub Pages.

## 1. Настройка Cloudflare Worker
1. В Cloudflare откройте **Workers & Pages** → **Create** → **Create Worker**.
2. Откройте редактор Worker, замените пример кода содержимым `worker.js` и нажмите **Deploy**.
3. Откройте настройки Worker → **Settings** → **Variables and Secrets** → **Add**.
4. Добавьте Secret с именем `ALERTS_API_TOKEN` и значением вашего личного токена alerts.in.ua. Не публикуйте токен и не отправляйте его в чат.
5. Сохраните Secret и скопируйте URL Worker (например, `https://имя-worker.имя-аккаунта.workers.dev`).

## 2. Подключение Worker к сайту
1. Откройте `index.html`.
2. Найдите строку `const WORKER_URL = "ВСТАВЬТЕ_URL_CLOUDFLARE_WORKER";`.
3. Замените текст внутри кавычек на URL своего Worker. Сохраните файл.

## 3. Публикация через GitHub Pages
1. В репозитории `ahgpeuka23/air-alerts` выберите **Add file** → **Upload files**.
2. Загрузите `index.html`, `worker.js`, `README.md` и `.nojekyll` из этой папки.
3. Нажмите **Commit changes**.
4. Откройте **Settings** → **Pages**. В разделе **Build and deployment** выберите **Deploy from a branch**, branch `main`, folder `/(root)`, затем **Save**.
5. После публикации сайт будет доступен по адресу `https://ahgpeuka23.github.io/air-alerts/`.

## Важно
Это вспомогательный неофициальный монитор, а не замена официальным оповещениям. Браузерная речь работает, пока страница открыта и браузер разрешает воспроизведение; фоновые оповещения при закрытой вкладке не гарантируются. Возможны задержки или сбои источника данных. Следуйте официальным сигналам и указаниям властей.
