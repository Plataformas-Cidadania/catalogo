FROM node:12.18-buster AS assets

ARG HTTP_PROXY
ARG HTTPS_PROXY
ARG NO_PROXY

ENV HTTP_PROXY=${HTTP_PROXY}
ENV HTTPS_PROXY=${HTTPS_PROXY}
ENV NO_PROXY=${NO_PROXY}

WORKDIR /app

COPY package*.json ./


RUN npm install --legacy-peer-deps

COPY . .

RUN npm run production



FROM php:8.1-apache

ARG HTTP_PROXY
ARG HTTPS_PROXY
ARG NO_PROXY

ENV HTTP_PROXY=${HTTP_PROXY}
ENV HTTPS_PROXY=${HTTPS_PROXY}
ENV NO_PROXY=${NO_PROXY}

RUN echo 'Acquire::http::Proxy "http://cache.ipea.gov.br:3128";' > /etc/apt/apt.conf.d/01proxy \
    && echo 'Acquire::https::Proxy "http://cache.ipea.gov.br:3128";' >> /etc/apt/apt.conf.d/01proxy \
    && echo 'Acquire::http::No-Cache "true";' >> /etc/apt/apt.conf.d/01proxy \
    && echo 'Acquire::http::Max-Age "0";' >> /etc/apt/apt.conf.d/01proxy \
    && echo 'Acquire::Check-Valid-Until "false";' >> /etc/apt/apt.conf.d/01proxy \
    && apt-get update \
    && apt-get install -y \
        git \
        unzip \
        zip \
        curl \
        libzip-dev \
        libpng-dev \
        libjpeg62-turbo-dev \
        libfreetype6-dev \
        libicu-dev \
        libxml2-dev \
        libonig-dev \
        libpq-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install \
        pdo \
        pdo_pgsql \
        pgsql \
        bcmath \
        exif \
        gd \
        intl \
        zip \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/apt/apt.conf.d/01proxy


COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

COPY composer.json composer.lock ./

RUN composer install \
        --ignore-platform-reqs \
        --no-dev \
        --optimize-autoloader \
        --no-interaction



COPY --from=assets /app/public ./public


RUN mkdir -p storage/framework/{cache,sessions,views} \
    && chown -R www-data:www-data storage bootstrap/cache


ENV APACHE_DOCUMENT_ROOT=/var/www/html/public

RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' \
    /etc/apache2/sites-available/*.conf \
    /etc/apache2/apache2.conf \
    /etc/apache2/conf-available/*.conf

EXPOSE 80

CMD ["apache2-foreground"]