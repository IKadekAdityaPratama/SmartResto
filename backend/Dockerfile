FROM php:8.3-apache

RUN apt-get update && apt-get install -y \
    git unzip libzip-dev libicu-dev ca-certificates \
    && update-ca-certificates \
    && docker-php-ext-install pdo_mysql intl zip bcmath \
    && a2enmod rewrite headers \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
ENV PORT=10000

WORKDIR /var/www/html

COPY . .

RUN sed -ri 's!/var/www/html!/var/www/html/public!g' \
    /etc/apache2/sites-available/*.conf \
    /etc/apache2/apache2.conf

RUN composer install --no-dev --optimize-autoloader

RUN chown -R www-data:www-data storage bootstrap/cache

RUN sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
    && sed -i 's/:80>/:10000>/' /etc/apache2/sites-available/000-default.conf

EXPOSE 10000

CMD ["bash", "-c", "if [ -n \"$TIDB_CA_CERT\" ]; then printf '%b' \"$TIDB_CA_CERT\" > /tmp/tidb-ca.pem; fi; php artisan config:clear >/dev/null 2>&1 || true; php artisan storage:link >/dev/null 2>&1 || true; apache2-foreground"]
