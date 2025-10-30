Предисловие для лучших на планете проверяющих☦✨💘

в controllers/authController.js, нужно будет вставить вашу почту и пароль, если вы пожелаете проверить как работает пасворд ресет и форгот пасворд

чтоб тестовые данные были коректны - запустите "node server.js" в терминале 2 раза (там подгрузятся тестовые данные) (к работе самого бэкэнд приложения этот шаг вообще никакого отношения не имеет и создан лишь для моего и вашего удобства) (я мб уберу его потом когда будет фронт)

если вы захотите протестить админ панель, то она у меня кастомная и ее прийдется смотреть через постмана, извините🌹

+ в папке датабасес в дб.джс поменяйте пароль от скюл на свой

+создайте в корневой папке .env файл и впишите туда эту тему - SECRET_KEY=myKey

Start server commands:
    -npm install
    -npm server.js
    -ctrl + c
    -npm server.js

All you need to know about project:

Core features:
Stack: Node.js, Express, MySQL.
Architecture: MVC, OOP, SOLID.
Roles: user and admin.
Authorization: JWT.

User capabilities:

register, log in/log out, reset password;
create/edit/delete own posts, view active posts of others;
add comments, like/dislike posts and comments;
sort and filter posts.

Admin capabilities:

manage users (CRUD, change roles);
view all posts and comments (including hidden ones), change their status;
manage categories and likes;
has an admin panel (custom) for CRUD operations.

Database:

Users: login, password (hashed), full name, email, profile picture, rating, role.
Post: author, title, publish date, status (active/hidden), content, categories.
Categories: title, description.
Comments: author, date, content, status.
Likes: author, date, post/comment ID, type (like/dislike).

also required tables:

Favorites: user, post, date added.
Password_reset_tokens: user, token, type (password reset / email confirm), created date.
Post_categories: post, category.
Reports: user, target (post/comment), reason, status, created date.
Tutorials: title, url, description, created date.


Extra features (creative):

favorite posts;
report post/comment;
tutorials;
custom admine panel

Details

Endpoints

Authentication Module

POST /api/auth/register – register a new user
POST /api/auth/login – log in a user
POST /api/auth/logout – log out authorized user
POST /api/auth/password-reset – send a password reset link to email

User Module

GET /api/users – get all users
GET /api/users/<user_id> – get specified user data
POST /api/users – create a new user (admin only)
PATCH /api/users/avatar – upload user avatar
PATCH /api/users/<user_id> – update user data
DELETE /api/users/<user_id> – delete user

Post Module

GET /api/posts – get all posts (public endpoint, implement pagination if too many posts)
GET /api/posts/<post_id> – get specified post data (public endpoint)
GET /api/posts/<post_id>/comments – get all comments for the specified post (public)
POST /api/posts/<post_id>/comments – create a new comment
GET /api/posts/<post_id>/categories – get all categories associated with the post
POST /api/posts – create a new post
PATCH /api/posts/<post_id> – update post (title, content, or categories, only for post creator)
DELETE /api/posts/<post_id> – delete a post

Categories Module

GET /api/categories – get all categories
GET /api/categories/<category_id> – get specified category data
GET /api/categories/<category_id>/posts – get all posts in the category
POST /api/categories – create a new category
PATCH /api/categories/<category_id> – update category data
DELETE /api/categories/<category_id> – delete a category

Comments Module

GET /api/comments/<comment_id> – get specified comment data
PATCH /api/comments/<comment_id> – update comment status (active/inactive)
DELETE /api/comments/<comment_id> – delete a comment

(CREATIVE)
Favorites Module

POST /api/posts/<post_id>/favorite – add a post to favorites (authorized user)
DELETE /api/posts/<post_id>/favorite – remove a post from favorites (authorized user)
GET /api/users/<user_id>/favorites – get all favorite posts of a user

Reports Module

POST /api/reports – create a new report (authorized user)
GET /api/reports – get all reports (admin only)
PATCH /api/reports/<report_id> – update report status (admin only)

Tutorials Module

POST /api/tutorials – create a tutorial (admin only)
GET /api/tutorials – get all tutorials (authorized users)
DELETE /api/tutorials/<tutorial_id> – delete a tutorial (admin only)





FOR TESTERS


1. Auth (регистрация и логин)

Регистрация

Метод: POST

URL: http://localhost:3000/api/auth/register

Body (JSON):

{
  "login": "user1",
  "password": "123456",
  "full_name": "Ім'я Прізвище",
  "email": "user1@example.com",
  "role": "user"
}


Логин

Метод: POST

URL: http://localhost:3000/api/auth/login

Body (JSON):

{
  "email": "user1@example.com",
  "password": "123456"
}


В ответе будет token — сохраняем для тестирования защищённых маршрутов (Authorization → Bearer Token).

Сброс пароля

Метод: POST

URL: http://localhost:3000/api/auth/password-reset

Body (JSON):

{
  "email": "user1@example.com"
}

2. Users

Получить всех пользователей

Метод: GET

URL: http://localhost:3000/api/users

Header: Authorization: Bearer <token> (только для админа)

Создать пользователя

Метод: POST

URL: http://localhost:3000/api/users

Body (JSON): как при регистрации

Header: Authorization: Bearer <token> (админ)

Обновить пользователя

Метод: PATCH

URL: http://localhost:3000/api/users/:id

Body (JSON):

{
  "full_name": "Нове ім'я"
}


Header: Authorization: Bearer <token>

Удалить пользователя

Метод: DELETE

URL: http://localhost:3000/api/users/:id

Header: Authorization: Bearer <token>

Загрузить аватар

Метод: PATCH

URL: http://localhost:3000/api/users/avatar-upload

Body → form-data → key: avatar → type: File

Header: Authorization: Bearer <token>

Получить конкретного пользователя

Метод: GET

URL: http://localhost:3000/api/users/:id

Header: Authorization: Bearer <token>

3. Posts

Создать пост

Метод: POST

URL: http://localhost:3000/api/posts

Body (JSON):

{
  "title": "Мій пост",
  "content": "Текст поста",
  "categories": [1, 2]
}


Header: Authorization: Bearer <token>

Получить все посты

Метод: GET

URL: http://localhost:3000/api/posts?page=1&limit=10

Получить пост по id

Метод: GET

URL: http://localhost:3000/api/posts/:id

Обновить пост

Метод: PATCH

URL: http://localhost:3000/api/posts/:id

Body (JSON):

{
  "title": "Оновлений заголовок",
  "content": "Оновлений текст"
}


Header: Authorization: Bearer <token>

Удалить пост

Метод: DELETE

URL: http://localhost:3000/api/posts/:id

Header: Authorization: Bearer <token>

Закрыть/открыть комментарии

Метод: PATCH

URL: http://localhost:3000/api/posts/:id/lock

Body (JSON):

{
  "locked": true
}


Header: Authorization: Bearer <token>

4. Comments

Добавить комментарий

Метод: POST

URL: http://localhost:3000/api/posts/:id/comments

Body (JSON):

{
  "content": "Мій коментар"
}


Header: Authorization: Bearer <token>

Получить комментарии поста

Метод: GET

URL: http://localhost:3000/api/posts/:id/comments

Обновить комментарий

Метод: PATCH

URL: http://localhost:3000/api/comments/:id

Body (JSON):

{
  "content": "Оновлений коментар"
}


Header: Authorization: Bearer <token>

Удалить комментарий

Метод: DELETE

URL: http://localhost:3000/api/comments/:id

Header: Authorization: Bearer <token>

5. Categories

Создать категорию

Метод: POST

URL: http://localhost:3000/api/categories

Body (JSON):

{
  "title": "Нова категорія"
}


Header: Authorization: Bearer <token> (админ)

Список категорий

Метод: GET

URL: http://localhost:3000/api/categories

Получить категорию по id

Метод: GET

URL: http://localhost:3000/api/categories/:id

Обновить категорию

Метод: PATCH

URL: http://localhost:3000/api/categories/:id

Body (JSON):

{
  "title": "Оновлена категорія"
}


Header: Authorization: Bearer <token> (админ)

Удалить категорию

Метод: DELETE

URL: http://localhost:3000/api/categories/:id

Header: Authorization: Bearer <token> (админ)

6. Likes / Dislikes

Лайк/дизлайк поста

Метод: POST

URL: http://localhost:3000/api/posts/:id/like

Body (JSON):

{
  "type": "like"
}


Header: Authorization: Bearer <token>

Получить лайки поста

Метод: GET

URL: http://localhost:3000/api/posts/:id/like

Удалить лайк поста

Метод: DELETE

URL: http://localhost:3000/api/posts/:id/like

Header: Authorization: Bearer <token>

Лайк/дизлайк комментария

Метод: POST

URL: http://localhost:3000/api/comments/:id/like

Body (JSON):

{
  "type": "like"
}


Header: Authorization: Bearer <token>

Получить лайки комментария

Метод: GET

URL: http://localhost:3000/api/comments/:id/like

Удалить лайк комментария

Метод: DELETE

URL: http://localhost:3000/api/comments/:id/like

Header: Authorization: Bearer <token>

7. Favorites

Добавить в избранное

Метод: POST

URL: http://localhost:3000/api/posts/:id/favorite

Header: Authorization: Bearer <token>

Удалить из избранного

Метод: DELETE

URL: http://localhost:3000/api/posts/:id/favorite

Header: Authorization: Bearer <token>

Список избранных постов пользователя

Метод: GET

URL: http://localhost:3000/api/users/:id/favorites

Header: Authorization: Bearer <token>

8. Reports

Создать жалобу

Метод: POST

URL: http://localhost:3000/api/reports

Body (JSON):

{
  "target_type": "post",
  "target_id": 1,
  "reason": "Неправильний контент"
}


Header: Authorization: Bearer <token>

Получить все жалобы

Метод: GET

URL: http://localhost:3000/api/reports

Header: Authorization: Bearer <token> (админ)

Изменить статус жалобы

Метод: PATCH

URL: http://localhost:3000/api/reports/:id

Body (JSON):

{
  "status": "reviewed"
}


Header: Authorization: Bearer <token> (админ)

9. Tutorials

Создать урок

Метод: POST

URL: http://localhost:3000/api/tutorials

Body (JSON):

{
  "title": "Новий урок",
  "url": "https://example.com",
  "description": "Опис уроку"
}


Header: Authorization: Bearer <token> (админ)

Список уроков

Метод: GET

URL: http://localhost:3000/api/tutorials

Header: Authorization: Bearer <token> (для авторизованных)

Удалить урок

Метод: DELETE

URL: http://localhost:3000/api/tutorials/:id

Header: Authorization: Bearer <token> (админ)




Тестить Админ панель

Header: Authorization: Bearer <token> (админ)

users

GET /admin/api/users → список всех пользователей
GET /admin/api/users/:id → один пользователь
POST /admin/api/users → создать пользователя
PUT /admin/api/users/:id → обновить пользователя
DELETE /admin/api/users/:id → удалить пользователя

posts

GET /admin/api/posts → список всех постов
GET /admin/api/posts/:id → один пост
POST /admin/api/posts → создать пост
PUT /admin/api/posts/:id → обновить пост (title, content, status, locked)
DELETE /admin/api/posts/:id → удалить пост

likes

GET /admin/api/likes → список всех лайков
GET /admin/api/likes/:id → один лайк
POST /admin/api/likes → создать лайк
Пример тела (JSON):
{
  "post_id": 1,       // либо null, если лайк к комментарию
  "comment_id": null,  // либо id комментария
  "type": "like"       // "like" или "dislike"
}

PUT /admin/api/likes/:id → обновить лайк
Пример тела (JSON):
{
  "type": "dislike"
}

DELETE /admin/api/likes/:id → удалить лайк

categories

GET /admin/api/categories → список всех категорий с количеством постов в каждой
GET /admin/api/categories/:id → одна категория по ID
POST /admin/api/categories → создать категорию
Пример тела (JSON):
{
  "title": "Название категории",
  "description": "Описание категории"
}

PUT /admin/api/categories/:id → обновить категорию
Пример тела (JSON):
{
  "title": "Новое название",
  "description": "Новое описание"
}

DELETE /admin/api/categories/:id → удалить категорию

comments

GET /admin/api/comments → список всех комментариев
GET /admin/api/comments/:id → один комментарий
POST /admin/api/comments → создать комментарий
Пример тела (JSON):
{
  "post_id": 1,
  "content": "Текст комментария",
  "status": "active"   // опционально, default = "active"
}

PUT /admin/api/comments/:id → обновить комментарий
Пример тела (JSON):
{
  "content": "Обновленный текст",
  "status": "inactive"
}

DELETE /admin/api/comments/:id → удалить комментарий

reports

GET /admin/api/reports → список всех жалоб
GET /admin/api/reports/:id → одна жалоба
POST /admin/api/reports → создать жалобу
PUT /admin/api/reports/:id → обновить статус или причину жалобы
DELETE /admin/api/reports/:id → удалить жалобу

tutorials

GET /admin/api/tutorials → список всех туториалов
GET /admin/api/tutorials/:id → один туториал
POST /admin/api/tutorials → создать
PUT /admin/api/tutorials/:id → обновить
DELETE /admin/api/tutorials/:id → удалить