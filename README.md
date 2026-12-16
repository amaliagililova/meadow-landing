# MEAD OW. — лендинг

Лендинг платформы MEAD OW. для сбора заявок от первых пользователей.
Статический сайт без сборки: HTML, CSS и JavaScript, развёрнут на GitHub Pages.

## Структура

```
index.html        разметка всех секций и формы
css/style.css     стили: мобильная раскладка по умолчанию, десктопная — от 900 px
js/main.js        интерактив: лайк, DVD-логотип, вкладки интерфейса, форма
assets/           изображения (WebP), видео архива показа (MP4)
```

## Что где настраивается

- **Адрес для заявок** — `CONFIG.formEndpoint` в начале `js/main.js`
  (форма Formspree `xoewlkqq`, заявки приходят на почту владельца формы
  и видны в разделе Submissions на formspree.io).
- **Ссылка на Telegram** — `https://t.me/yesfashion1` в `index.html`.
- **Экраны интерфейса** — массив `SCREENS` в `js/main.js`.

## Локальный запуск

```
python3 -m http.server 8000
```

и открыть http://localhost:8000.
